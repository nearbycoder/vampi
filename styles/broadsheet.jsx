// A newspaper: a nameplate, sections across the page, and a front page set in columns with rules between them.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { Picture } from 'screens/library'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, clock } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Broadsheet', about: 'A front page, columns and rules', dark: false,
  colors: { bg: '#f7f3ea', surface: '#f7f3ea', raised: '#e9e2d2', line: '#2a2620', text: '#17140f', muted: '#4f483d', accent: '#8d1c12', onAccent: '#fdf8ee', good: '#2b5f3c', warn: '#774c00', bad: '#9a1b10' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 25, title: 40, hero: 68 }, weights: { title: 800, label: 600 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 34, touch: 46, pad: 14 }, card: { bg: 'surface', border: 'line', pad: 16, shadow: null },
  shadow: { card: null, pop: { x: 6, y: 6, blur: 0, color: '#17140f33' } }, chart: ['text', 'accent', '#8a7f6a', '#40618a', '#5f7d4f', '#b0843a'],
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const dateline = ms => { const d = new Date(ms); return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}` }
const Rule = ({ double }) => (double ? <Col w="fill" gap={2}><Col w="fill" h={3} bg="line" /><Col w="fill" h={1} bg="line" /></Col> : <Col w="fill" h={1} bg="line" />)
const Word = ({ children, on, tone, label, onPress, size = 'sm' }) => <Row h={screen.narrow ? 44 : 32} label={label ?? children} onPress={onPress}><Text size={size} weight={on ? 700 : 500} italic={on} color={tone ?? (on ? 'accent' : 'text')} lines={1} hover={{ color: 'accent' }}>{children}</Text></Row>

// The nameplate: large on the front page, one line high above the others.
function Nameplate({ frame, asks, busy }) {
  const here = useRecord('session', 'this'), front = frame.at === 'home', name = here?.env_name ?? 'Vampi', at = useNow(20000)
  const env = (
    <Stack w="hug">
      <Row h={front ? 82 : 46} gap={12} label={`${name}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Text font="didone" size={front ? 72 : 30} weight={900} leading={1} lines={1} track={front ? -1.5 : -0.5}>{`The ${name}`}</Text></Row>
      {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
    </Stack>
  )
  const left = (
    <Row w={300} gap={16}>
      <Text size="sm" italic color="muted" lines={1}>{front ? dateline(at) : `${dateline(at).split(',')[0]}, ${clock(at)}`}</Text>
      {here && here.link !== 'online' && <Text size="sm" weight={700} color="bad">{here.link === 'offline' ? 'Offline' : 'Connecting'}</Text>}
    </Row>
  )
  return (
    <Row w="fill" pad={[0, front ? 10 : 4]} align="center">
      {left}<Row grow justify="center">{env}</Row>
      <Row w={300} gap={16} justify="end">{busy && <Spinner size={14} />}{asks > 0 && <Word tone="accent" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Word>}<Word onPress={() => frame.setOver('search')}>Search</Word></Row>
    </Row>
  )
}

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', keys: 'mod+b' }])
  const { pages, asks, busy } = usePlaces(), W = screen.width, side = 36, dock = frame.docked ? (frame.roomy ? 400 : Math.min(400, W * 0.44)) : 0
  const few = Math.max(2, Math.floor((W - 640) / 120)), sections = [{ id: 'home', title: 'Front page' }, ...pages.slice(0, few)]
  return (
    <Col w="fill" h="fill" gap={0} pad={[side, 0]}>
      <Nameplate frame={frame} asks={asks} busy={busy} />
      <Rule double />
      <Row w="fill" h={38} gap={22}>
        {sections.map(x => <Word key={x.id} on={frame.at === x.id} onPress={() => frame.go(x.id)}>{x.title}</Word>)}
        {pages.length > few && <Word onPress={() => frame.setOver('search')}>{`${pages.length - few} more`}</Word>}
        <Space />
        {[['library', 'Library'], ['chat', 'Chats'], ['styles', 'Styles'], ['settings', 'Settings']].map(([id, t]) => <Word key={id} on={frame.at === id} onPress={() => frame.go(id, {})}>{t}</Word>)}
      </Row>
      <Rule />
      <OfflineBar /><PageTrouble page={frame.at} />
      <Row w="fill" h="fill" gap={0} align="stretch">
        <Outlet w={W - side * 2 - (dock ? dock + 21 : 0)} h="fill" />{dock > 0 && <Space w={20} />}
        {dock > 0 && <Col w={dock + 1} h="fill" border="line" borders="l"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      </Row>
      <TryBar />
      {frame.bar && <Col w="fill" pad={[0, 0, 8, 0]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
      <Rule />
      <Row w="fill" h={36} gap={22}>
        <Stack w="hug"><Word size="sm" label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}>{frame.at === 'home' ? 'Front page' : frame.title}</Word>{frame.menu && <PageMenu frame={frame} />}</Stack>
        <Space />
        <Word on={frame.bar} onPress={() => frame.setBar(!frame.bar)}>Change this page</Word>{frame.at !== 'chat' && <Word on={frame.docked} onPress={frame.toggleChat}>{frame.docked ? 'Hide the chat' : 'Chat beside it'}</Word>}<Word label="Undo the last change" onPress={() => app.do('undo')}>Undo</Word>
      </Row>
    </Col>
  )
}

export function PhoneFrame({ frame }) {
  const { pages, asks, waits } = usePlaces(), here = useRecord('session', 'this'), name = here?.env_name ?? 'Vampi'
  return (
    <Col w="fill" h="fill" gap={0}>
      <Col w="fill" gap={0} pad={[16, 0]}>
        <Row w="fill" h={54} gap={8} align="center">
          <Stack grow><Row h={54} label={`${name}: environments`} onPress={() => frame.setOver('environments')}><Text font="didone" size={29} weight={900} lines={1} track={-0.5}>{`The ${name}`}</Text></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
          <Word onPress={() => frame.setOver('search')}>Search</Word>
        </Row>
        <Rule double />
        <Scroll dir="x" w="fill" h={44} gap={20} align="center">{[{ id: 'home', title: 'Front page' }, ...pages].map(x => <Word key={x.id} on={!frame.browse && frame.at === x.id} onPress={() => frame.go(x.id)}>{x.title}</Word>)}</Scroll>
        <Rule />
      </Col>
      {frame.browse ? <Contents frame={frame} pages={pages} asks={asks} /> : <><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={screen.width} h="fill" /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}</>}
      {!frame.bar && <Col w="fill" gap={0} pad={[16, 0]}><Rule /><Row w="fill" h={54} justify="between"><Word on={frame.browse} onPress={() => frame.setBrowse(!frame.browse)}>Contents</Word><Stack w="hug"><Word label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}>This page</Word>{frame.menu && <PageMenu frame={frame} />}</Stack><Word onPress={() => { frame.setBrowse(false); frame.setBar(true) }}>Change</Word><Word on={frame.at === 'chat'} tone={waits ? 'accent' : undefined} onPress={() => frame.go('chat', {})}>{waits ? 'Needs you' : 'Chats'}</Word></Row></Col>}
    </Col>
  )
}
function Contents({ frame, pages, asks }) {
  const row = (id, title, about, go) => <Col key={id} w="fill" gap={2} pad={[0, 12]} border="line" borders="b" label={title} onPress={go}><Text font="didone" size={21} weight={700}>{title}</Text>{about && <Text size="sm" color="muted" lines={1}>{about}</Text>}</Col>
  return (
    <Scroll w="fill" h="fill" gap={0} pad={[6, 16, 24, 16]}>
      {asks > 0 && row('questions', asks === 1 ? 'One question waits for you' : `${asks} questions wait for you`, 'An agent goes on as soon as you answer', () => frame.go('questions'))}
      {pages.map(p => row(p.id, p.title, p.broken ? 'Its last change does not work' : p.about, () => frame.go(p.id)))}
      {row('library', 'Library', 'Apps to keep and change', () => frame.go('library'))}{row('styles', 'Styles', 'How all of it looks', () => frame.go('styles'))}{row('settings', 'Settings', 'Agents, integrations, safety', () => frame.go('settings'))}{row('undo', 'Undo the last change', '', () => app.do('undo'))}
    </Scroll>
  )
}

// ---- the front page

const Kicker = ({ children, tone = 'accent' }) => <Text size="xs" weight={700} upper track={1.1} color={tone} lines={1}>{children}</Text>
function Story({ page: p, w, size = 24, words }) {
  return (
    <Col w={w} gap={8} label={`Open ${p.title}`} onPress={() => app.open(p.id)}>
      {!words && <Picture of={p} w={w} view={screen.narrow ? [390, 300] : [960, 560]} />}
      <Text font="didone" size={size} weight={800} leading={1.08} hover={{ color: 'accent' }}>{p.title}</Text>
      <Text size="sm" leading={1.4} lines={3}>{p.about}<Text color="muted" italic>{p.opened_ms ? `  ${ago(p.opened_ms)}` : ''}</Text></Text>
    </Col>
  )
}
function Commission({ h }) {
  return (
    <Col w="fill" gap={10} pad={14} border="line" borderW={3}>
      <Text font="didone" size={24} weight={800} leading={1.1}>What should be made?</Text>
      <Entry w="fill" lines={3} size={16} focus={!screen.narrow} label="Ask for anything" placeholder="A page, a change to one, an answer, or something to do" value={h.words} onChange={h.setWords} onEnter={h.send} />
      <Button kind="primary" wide off={!h.words.trim()} onPress={h.send}>Ask an agent</Button>
    </Col>
  )
}
function Column({ title, action, onAction, children }) {
  return <Col w="fill" gap={0}><Rule double /><Row w="fill" h={36}><Text font="didone" size={19} weight={800} grow>{title}</Text>{action && <Word onPress={onAction}>{action}</Word>}</Row>{children}</Col>
}
const Brief = ({ title, about, tone, onPress }) => <Col w="fill" gap={1} pad={[0, 9]} border="line" borders="t" label={title} onPress={onPress}><Text weight={600} leading={1.25} color={tone ?? 'text'} hover={{ color: 'accent' }}>{title}</Text>{about && <Text size="sm" color="muted" italic lines={2}>{about}</Text>}</Col>

export function Home() {
  const h = useHome(), { pages, chats, working, asks, trouble, agents, able } = h, W = screen.width, phone = screen.narrow, pad = phone ? 16 : 0, w = W - pad * 2
  const side = phone ? w : Math.min(330, Math.round(w * 0.26)), gap = 28, main = phone ? w : w - side * 2 - gap * 4 - 2, [lead, ...rest] = pages, pair = main > up(300), half = pair ? Math.floor((main - gap) / 2) : main
  const letters = <Column title="Chats" action="New chat" onAction={() => app.open('chat', { chat: 'new' })}>{[...working, ...chats].slice(0, 7).map(c => <Brief key={c.id} title={c.title || 'New chat'} tone={c.unread ? 'accent' : undefined} about={c.status === 'running' ? c.activity || 'Working' : c.unread ? 'A new answer' : ago(c.at_ms)} onPress={() => app.open('chat', { chat: c.id })} />)}{!chats.length && !working.length && <Text size="sm" color="muted">No chats yet.</Text>}</Column>
  const wants = asks.length > 0 && <Column title="Waits for you" action={asks.length > 1 && `All ${asks.length}`} onAction={() => app.open('questions')}><Col w="fill" pad={[0, 10]}><Question ask={asks[0]} /></Col></Column>
  const wrong = trouble.length > 0 && <Column title="Needs repair">{trouble.map(t => <Brief key={t.id} title={t.title} about={t.why} tone="bad" onPress={() => app.open('settings', { section: 'automations', item: t.id })} />)}</Column>
  const order = able ? <Commission h={h} /> : <SetUp agents={agents} />
  const story = lead ? (
    <Col w={main} gap={gap}>
      <Col w="fill" gap={12} label={`Open ${lead.title}`} onPress={() => app.open(lead.id)}>
        <Text font="didone" size={phone ? 38 : main > 600 ? 62 : 46} weight={900} leading={1.02} align={phone ? 'start' : 'center'} w="fill" track={-0.8} hover={{ color: 'accent' }}>{lead.title}</Text>
        <Text size={up(phone ? 17 : 19)} italic color="muted" align={phone ? 'start' : 'center'} w="fill">{lead.about}{lead.opened_ms ? `. Opened ${ago(lead.opened_ms) === 'now' ? 'just now' : `${ago(lead.opened_ms)}${/min|h$/.test(ago(lead.opened_ms)) ? ' ago' : ''}`}` : ''}</Text>
        <Picture of={lead} w={main} view={phone ? [390, 340] : [1100, 640]} />
      </Col>
      <Rule />
      {phone ? rest.slice(0, 5).map(p => <Story key={p.id} page={p} w={main} words />) : <Grid cols={pair ? 2 : 1} gap={[gap, 26]}>{rest.slice(0, 6).map(p => <Story key={p.id} page={p} w={half} />)}</Grid>}
    </Col>
  ) : <Col w={main} gap={10}><Text font="didone" size={phone ? 38 : 58} weight={900} leading={1.04}>Nothing has been made yet</Text><Text size="lg">Say what you need, or take an app from the library and change it.</Text><Row><Button onPress={() => app.open('library')}>Open the library</Button></Row></Col>
  if (phone) return <Col w="fill" gap={24} pad={[16, 16, 40, 16]}>{wants}{story}{order}{wrong}{letters}</Col>
  return (
    <Row w="fill" gap={gap} align="stretch" pad={[20, 0, 40, 0]}>
      <Col w={side} gap={24}>{order}{wrong}{letters}</Col><Col w={1} h="fill" bg="line" />
      {story}<Col w={1} h="fill" bg="line" />
      <Col w={side} gap={24}>{wants}<Column title="From the library" action="All" onAction={() => app.open('library')}><FromShelf w={side} /></Column></Col>
    </Row>
  )
}
function FromShelf({ w }) {
  const apps = useRecords('library'), at = now() / 864e5 | 0
  return <Col w="fill" gap={18} pad={[0, 8]}>{Array.from({ length: Math.min(3, apps.length) }, (_, i) => apps[(at * 5 + i * 7) % apps.length]).filter(Boolean).map(a => <Row key={a.id} w="fill" gap={12} align="start" label={a.title} onPress={() => app.open('library', { q: a.title })}><Picture of={a} w={96} view={[960, 760]} /><Col grow gap={2}><Text font="didone" size={up(18)} weight={700} leading={1.1}>{a.title}</Text><Text size="sm" color="muted" lines={2}>{a.about}</Text></Col></Row>)}</Col>
}

// ---- parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 8 }[size], words = children !== undefined && children !== null
  const skin = off ? { color: 'muted', border: 'muted' } : { primary: { bg: 'text', color: 'bg', border: 'text', hover: { bg: 'accent', border: 'accent' } }, plain: { color: 'text', border: 'line', hover: { bg: 'raised' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { color: 'accent' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return (
    <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (kind === 'quiet' ? 4 : 14) : 0, 0]} gap={7} justify="center" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>
      {icon && <Icon name={icon} size={15} stroke={1.4} />}{words && <Text size="sm" weight={600} italic={kind === 'quiet'} underline={kind === 'quiet'} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={15} stroke={1.4} />}
    </Row>
  )
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? 44 : 34)} gap={8} pad={[2, rest.lines ? 6 : 0]} border="line" borders="b">{icon && <Icon name={icon} size={15} color="muted" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row>
}
export function Card({ children, onPress, hover, ...rest }) { return <Col w="fill" gap={8} pad={[0, 14, 14, 0]} border="line" borderW={1} borders="t" onPress={onPress} hover={hover} {...rest}>{children}</Col> }
export function Page({ title, about, actions, children, maxW = 1080, pad, gap = 24, ...rest }) {
  return (
    <Col w="fill" align="center" pad={pad ?? (screen.narrow ? [16, 20] : [24, 30])} {...rest}><Col w="fill" maxW={maxW} gap={gap}>
      {(title || actions) && <Col w="fill" gap={8}><Row w="fill" gap={12} align="end" wrap={screen.narrow}><Col grow gap={4} minW={160}><Text font="title" size={screen.narrow ? 36 : 50} weight={900} leading={1.02} track={-0.6}>{title}</Text>{about && <Text italic color="muted">{about}</Text>}</Col>{actions && <Row gap={8}>{actions}</Row>}</Row><Rule double /></Col>}
      {children}
    </Col></Col>
  )
}
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={0}><Rule double /><Row w="fill" gap={12} pad={[0, 10]}><Col grow gap={2}><Text font="didone" size={23} weight={800}>{title}</Text>{about && <Text size="sm" italic color="muted">{about}</Text>}</Col>{action}</Row>{plain ? children : rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border="line" borders="t">{r}</Col>)}</Col>
}
export function Prompt({ message, last, onEdit }) {
  return <Row w="fill" gap={12} align="start" pad={[0, 12]} border="line" borders="t"><Text font="didone" size={24} weight={800} leading={1.2} select grow>{message.text}</Text>{last && <Button kind="quiet" size="sm" label="Edit and send again" onPress={onEdit}>Edit</Button>}</Row>
}
