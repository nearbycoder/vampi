import { ago, count } from 'kit/words'
import { PasteButton } from 'screens/paste'
import { Picture } from 'screens/pictures'
import { Question } from 'screens/questions'
import { ChatState } from 'screens/shell'

// Where a day starts: ask for anything, see what waits and what works, go on with a page or a chat.
export const page = { title: 'Home', icon: 'home', about: 'Ask for anything, or go on where you were' }
const T = 1798018860000, MIN = 60000, DAY = 864e5
export const samples = {
  pages: [
    { id: 'board', path: 'apps/board', title: 'Launch board', icon: 'board', about: 'Launch work by stage', order: 1, opened_ms: T - 4 * MIN },
    { id: 'pulls', path: 'pages/pulls', title: 'Pull requests', icon: 'git-pull-request', about: 'Open ones, those that wait on me first', order: 2, opened_ms: T - 26 * MIN },
    { id: 'metronome', path: 'apps/metronome', title: 'Metronome', icon: 'music', about: 'Keep time, tap a tempo', order: 3, opened_ms: T - 3 * 60 * MIN },
    { id: 'invoices', path: 'pages/invoices', title: 'Invoices', icon: 'receipt', about: 'Sent, due and paid', order: 4, opened_ms: T - 26 * 60 * MIN },
    { id: 'reading', path: 'pages/reading', title: 'Reading list', icon: 'book', about: 'What to read, and notes on it', order: 5, opened_ms: T - 3 * DAY },
    { id: 'calendar', path: 'pages/calendar', title: 'Launch calendar', icon: 'calendar', about: 'Milestones by week', order: 6, opened_ms: T - 5 * DAY },
    { id: 'metrics', path: 'pages/metrics', title: 'Weekly metrics', icon: 'chart', about: 'Sign-ups, active users and revenue', order: 7, opened_ms: T - 9 * DAY },
  ],
  chats: [
    { id: 'c1', title: 'Filters on the launch board', agent: 'claude', status: 'running', activity: 'Editing Launch board', page: 'board', page_title: 'Launch board', at_ms: T - MIN, started_ms: T - 2 * MIN },
    { id: 'c2', title: 'Remind the team about Friday', agent: 'claude', status: 'running', waits: true, at_ms: T - 6 * MIN, started_ms: T - 8 * MIN },
    { id: 'c3', title: 'Why sign-ups fell last week', agent: 'codex', status: 'idle', unread: true, at_ms: T - 50 * MIN },
    { id: 'c4', title: 'Import invoices from the old sheet', agent: 'claude', status: 'idle', at_ms: T - DAY },
    { id: 'c5', title: 'A calendar for the launch', agent: 'claude', status: 'idle', at_ms: T - DAY - 40 * MIN },
    { id: 'c6', title: 'Compare the two pricing pages', agent: 'antigravity', status: 'idle', at_ms: T - 3 * DAY },
  ],
  asks: [{ id: 'a1', chat: 'c2', kind: 'allow', status: 'pending', title: 'Send a message to #launch in Slack', service: 'Slack', detail: 'Launch review is on Friday at 10:00. Please update your cards on the board before then.', options: [{ id: 'once', name: 'Allow once' }, { id: 'always', name: 'Always allow', always: true }, { id: 'no', name: 'Do not allow' }], at_ms: T - 6 * MIN }],
  automations: [{ id: 't1', title: 'Pull requests from GitHub', status: 'failing', why: 'GitHub refused the key. Sign in again.', at_ms: T - 30 * MIN }],
  agents: [{ id: 'claude', name: 'Claude Code', status: 'ready', account: 'in' }, { id: 'codex', name: 'Codex', status: 'ready', account: 'in' }],
}

// ---- asking

const IDEAS = [
  ['git-pull-request', 'My open pull requests', 'Build a live page of my open pull requests: title, repository, review state and checks, with the ones that wait on me first.'],
  ['calendar', 'A calendar for a launch', 'Make a launch calendar: dated milestones grouped by week, each with an owner and a status, and a form to add one.'],
  ['chart', 'Weekly numbers', 'Make a weekly metrics page. I enter sign-ups, active users and revenue once a week, and it charts each of them over time.'],
  ['receipt', 'Invoices that are late', 'Make a page for invoices: client, amount, due date and state, with what is late on top and a total of what is owed.'],
]

export function AskBox({ words, onChange, onSend }) {
  const s = useStyle(), phone = screen.narrow
  return (
    <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="card" shadow={s.card.shadow}>
      <Entry w="fill" lines={phone ? 3 : 2} focus={!phone} size={phone ? 16 : 'lg'} pad={[16, 18, 4, 18]} label="Ask for anything" placeholder="A page, a change to one, a question, or something to do" value={words} onChange={onChange} onEnter={onSend} />
      <Row w="fill" gap={8} pad={[4, 10, 10, 18]}>
        <Row grow>{!phone && <Text size="sm" color="muted" lines={1}>Enter sends, shift and enter starts a line</Text>}</Row>
        <PasteButton kind="quiet" />
        <Button kind="primary" iconEnd="arrow-up" off={!words.trim()} onPress={onSend}>Ask</Button>
      </Row>
    </Col>
  )
}

// Letters that are all as wide as an m need more room beside each other.
const wideLetters = s => ['type', 'mono', 'terminal'].includes(s.fonts?.body)

export function Ideas({ onPick, w }) {
  const s = useStyle()
  return (
    <Grid w="fill" cols={w >= (wideLetters(s) ? 1100 : 860) ? 4 : w >= 440 ? 2 : 1} gap={w >= 440 ? 12 : 8}>
      {IDEAS.map(([icon, title, words]) => (
        <Row key={title} h={42} gap={10} pad={[14, 0]} radius="control" border="line" borderW={useStyle().line} hover={{ bg: 'raised' }} label={title} onPress={() => onPick(words)}>
          <Icon name={icon} size={16} color="muted" /><Text size="sm" lines={1}>{title}</Text>
        </Row>
      ))}
    </Grid>
  )
}

// In place of the box while no agent can work.
export function SetUp({ agents }) {
  const out = agents.find(a => a.status === 'ready' && a.account === 'out')
  return (
    <Card gap={16} pad={24}>
      <Col w="fill" gap={6}>
        <Text size="lg" weight={useStyle().weights.title}>{out ? `Sign in to ${out.name}` : 'Choose an agent to begin'}</Text>
        <Text color="muted">{out ? 'It is installed, and not signed in yet. Sign in, then ask for any page or change.' : 'An agent makes what you ask for. Claude Code, Codex, Antigravity, OpenCode, Gemini CLI, Ollama and LM Studio work here — cloud or local. Vampi helps you set one up.'}</Text>
      </Col>
      <Row><Button kind="primary" onPress={() => app.open('settings', { section: 'agents', agent: out?.id })}>{out ? 'Sign in' : 'Set up an agent'}</Button></Row>
    </Card>
  )
}

const QUICK_ACTIONS = [
  ['grid', 'Gallery', () => app.open('gallery')],
  ['sliders', 'Style Studio', () => app.open('screens/style-studio')],
  ['bolt', 'Quick capture', () => app.open('quick-capture')],
]

export function QuickActions() {
  const s = useStyle()
  return (
    <Row w="fill" gap={8} wrap>
      <Text size="xs" weight={s.weights.label} color="muted">Quick actions</Text>
      {QUICK_ACTIONS.map(([icon, title, run]) => (
        <Button key={title} size="sm" kind="plain" icon={icon} label={title} onPress={run}>{title}</Button>
      ))}
    </Row>
  )
}

export function SyncBanner({ conflicts = [], pending = 0 }) {
  const s = useStyle()
  if (!conflicts.length && !pending) return null
  const summary = conflicts.length > 0 && pending > 0
    ? `${count(conflicts.length, 'sync conflict')} and ${count(pending, 'offline edit')} waiting.`
    : conflicts.length > 0
      ? `${count(conflicts.length, 'sync conflict')} waiting to resolve.`
      : `${count(pending, 'offline edit')} queued to sync.`
  return (
    <Row w="fill" gap={10} pad={[10, 14]} radius="card" bg="surface" border="warn/50" borderW={s.line} wrap>
      <Dot tone="warn" />
      <Text size="sm" grow minW={180}>{summary}</Text>
      <Row gap={6} wrap>
        {pending > 0 && !conflicts.length && <Button size="sm" kind="plain" icon="refresh" onPress={() => app.do('sync_now')}>Sync now</Button>}
        <Button size="sm" kind={conflicts.length > 0 ? 'primary' : 'quiet'} onPress={() => app.open('screens/offline')}>
          {conflicts.length > 0 ? 'Resolve conflicts' : 'Review'}
        </Button>
      </Row>
    </Row>
  )
}

// ---- what goes on

export function HomeSection({ title, action, children, gap = 14 }) {
  return (
    <Col w="fill" gap={gap}>
      <Row w="fill" h={22}><Text size="sm" weight={useStyle().weights.label} color="muted" grow>{title}</Text>{action}</Row>
      {children}
    </Col>
  )
}

export const More = ({ children, onPress }) => <Text size="sm" color="muted" hover={{ color: 'text' }} onPress={onPress}>{children}</Text>

export function NowList({ asks, busy, trouble }) {
  return (
    <HomeSection title="Now">
      <Col w="fill" gap={10}>
        {asks.slice(0, 3).map(a => <Card key={a.id} pad={16} label={undefined}><Question ask={a} /></Card>)}
        {asks.length > 3 && <More onPress={() => app.open('questions')}>{`All ${asks.length} questions`}</More>}
        <Col w="fill" gap={0}>
          {busy.map(c => <NowRow key={c.id} mark={<Spinner size={14} />} title={c.title} about={c.activity || 'Working'} onPress={() => app.open('chat', { chat: c.id })} />)}
          {trouble.map(t => <NowRow key={t.id} mark={<Icon name="alert" size={15} color="bad" />} title={t.title} about={t.why} onPress={() => app.open('settings', { section: 'automations', automation: t.id })} />)}
        </Col>
      </Col>
    </HomeSection>
  )
}

export function NowRow({ mark, title, about, onPress }) {
  return (
    <Row w="fill" minH={52} gap={12} pad={[0, 8]} border="line" borders="b" align="start" label={title} onPress={onPress}>
      <Stack w={16} h={20} align="center" justify="center">{mark}</Stack>
      <Col grow gap={1}><Text size="sm" weight={500} lines={1}>{title}</Text><Text size="sm" color="muted" lines={2}>{about}</Text></Col>
    </Row>
  )
}

export function RecentPages({ pages, w }) {
  const phone = screen.narrow, cols = phone ? 2 : w > 620 ? 3 : 2, gap = phone ? 14 : 20, each = Math.floor((w - gap * (cols - 1)) / cols)
  return (
    <HomeSection title="Pages">
      <Grid w="fill" cols={cols} gap={[gap, 22]}>
        {pages.slice(0, phone ? 4 : 6).map(p => (
          <Col key={p.id} w={each} gap={9} label={`Open ${p.title}`} hover={{ opacity: 0.86 }} onPress={() => app.open(p.id)}>
            <Picture of={p} w={each} view={phone ? [390, 340] : [960, 640]} />
            <Row w="fill" gap={8}><Text size="sm" weight={useStyle().weights.title} lines={1} grow>{p.title}</Text><Text size="xs" color="muted">{ago(p.opened_ms)}</Text></Row>
          </Col>
        ))}
      </Grid>
    </HomeSection>
  )
}

export function RecentChats({ chats }) {
  return (
    <HomeSection title="Chats" gap={6} action={<More onPress={() => app.open('chat', { chat: 'new' })}>New chat</More>}>
      <Col w="fill" gap={0}>
        {chats.map(c => (
          <Row key={c.id} w="fill" h={screen.narrow ? 50 : 40} gap={12} border="line" borders="b" label={c.title} hover={{ bg: 'raised/50' }} onPress={() => app.open('chat', { chat: c.id })}>
            <Text size="sm" lines={1} grow>{c.title || 'New chat'}</Text>
            <ChatState chat={c} />
            <Text size="xs" color="muted">{ago(c.at_ms)}</Text>
          </Row>
        ))}
      </Col>
    </HomeSection>
  )
}

const BEGIN = [
  ['grid', 'Browse the gallery', 'Install, remix, or share apps and styles', () => app.open('gallery')],
  ['clipboard', 'Paste a page or a style', 'Copied on the website, or in another Vampi', () => app.do('paste')],
  ['palette', 'Choose how it looks', 'Dark, light, or in your own words', () => app.open('styles')],
  ['plug', 'Connect a service', 'So that pages show your real work', () => app.open('settings', { section: 'integrations' })],
]
// Ways to begin that need no words.
export function Beginnings({ w }) {
  // As high as its words are in this style, all of one row alike.
  const s = useStyle(), one = w < 440, word = Math.ceil(s.sizes.sm * 1.6), four = w >= (wideLetters(s) ? 86 : 66) * s.sizes.sm
  return (
    <Grid w="fill" cols={four ? 4 : one ? 1 : 2} gap={one ? 8 : 12}>
      {BEGIN.map(([icon, title, about, run]) => (
        <Row key={title} h={one ? Math.max(66, 2 * word + 26) : 68 + (four ? 3 : 2) * word} gap={one ? 14 : 0} pad={one ? [14, 16] : 16} radius="card" bg="surface" border="line" borderW={s.line} hover={{ border: 'muted' }} align={one ? 'center' : 'start'} label={title} onPress={run}>
          {one && <Icon name={icon} size={18} color="muted" />}
          <Col grow h={one ? undefined : 'fill'} gap={2}>
            {!one && <Icon name={icon} size={18} color="muted" />}
            {!one && <Space h={14} />}
            <Text size="sm" weight={s.weights.title} lines={1}>{title}</Text>
            <Text size="sm" color="muted" lines={four ? 2 : 1}>{about}</Text>
          </Col>
        </Row>
      ))}
    </Grid>
  )
}

// What stands on Home before there are pages: things to ask for, and other ways to begin. `onPick` gets the words.
export function Start({ onPick, w }) { return <Col w="fill" gap={screen.narrow ? 14 : 16}>{onPick && <Ideas onPick={onPick} w={w} />}<Beginnings w={w} /></Col> }

// What Home knows and does, for a style that draws one of its own.
export function useHome() {
  const pages = useRecords('pages', { sort: '-opened_ms' }).filter(p => !p.ships && !p.hidden), all = useRecords('chats', { sort: '-at_ms' }), open = all.filter(c => !c.archived)
  const asks = useRecords('asks', { where: { status: 'pending' }, sort: '-at_ms' }), agents = useRecords('agents'), trouble = useRecords('automations', { where: { status: ['failing', 'refused'] } })
  const conflicts = useRecords('conflicts'), here = useRecord('session', 'this'), pending = Number(here?.pending ?? 0)
  const [words, setWords] = useState('')
  const send = () => {
    const text = words.trim()
    if (!text) return
    const id = all.add({ title: text.slice(0, 80), status: 'idle' })
    app.ask(text, { chat: id }); setWords(''); app.open('chat', { chat: id })
  }
  return { pages, chats: open.filter(c => c.status !== 'running'), working: open.filter(c => c.status === 'running' && !c.waits), asks, trouble, conflicts, pending, agents, words, setWords, send, able: agents.length === 0 || agents.some(a => a.status === 'looking' || (a.status === 'ready' && a.account !== 'out')) }
}

export default function Home() {
  const s = useStyle(), { pages, chats: rest, working: busy, asks, trouble, conflicts, pending, agents, able, words, setWords, send } = useHome()
  const phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1080, screen.width - 2 * pad), split = w >= 860, side = 320, left = split ? w - side - 48 : w
  const now_ = (asks.length > 0 || busy.length > 0 || trouble.length > 0) && <NowList asks={asks} busy={busy} trouble={trouble} />
  const recent = rest.length > 0 && <RecentChats chats={rest.slice(0, 6)} />
  return (
    <Col w="fill" align="center" pad={[phone ? 24 : 56, pad, 64, pad]}>
      <Col w={w} gap={phone ? 32 : 44}>
        <Col w="fill" gap={phone ? 14 : 18}>
          <Text size={phone ? 24 : 'title'} font="title" weight={s.weights.title} leading={1.15}>What do you want to make?</Text>
          {able ? <AskBox words={words} onChange={setWords} onSend={send} /> : <SetUp agents={agents} />}
          <SyncBanner conflicts={conflicts} pending={pending} />
          <QuickActions />
          {able && pages.length < 3 && <Ideas onPick={setWords} w={w} />}
        </Col>
        {pages.length < 3 && <Beginnings w={w} />}
        {split ? (pages.length > 0 || now_ || recent) && (
          <Row w="fill" gap={48} align="start">
            <Col w={left}>{pages.length > 0 && <RecentPages pages={pages} w={left} />}</Col>
            <Col w={side} gap={36}>{now_}{recent}</Col>
          </Row>
        ) : <>{now_}{pages.length > 0 && <RecentPages pages={pages} w={w} />}{recent}</>}
      </Col>
    </Col>
  )
}

// Further pictures for the lab.
export const states = {
  first: { records: { pages: [], chats: [], asks: [], automations: [] } },
  'no agent': { records: { pages: [], chats: [], asks: [], automations: [], agents: [{ id: 'claude', name: 'Claude Code', status: 'ready', account: 'out' }] } },
  conflicts: {
    records: {
      session: [{ id: 'this', env_name: 'Studio', link: 'online', pending: 2 }],
      conflicts: [{ id: 'ob1', kind: 'cards', rec_id: 'c1', op: 'put', base: { title: 'Draft' }, local: { title: 'Local title' }, remote: { title: 'Server title' }, fields: ['title'], at_ms: T - 3 * MIN }],
    },
  },
}
