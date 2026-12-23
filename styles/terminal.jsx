// A terminal. What is typed on the left drives everything; the page stands in the pane beside it.
import { SITE } from 'screens/paste'
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { commandsOf, score } from 'screens/search'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, clock } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Terminal', about: 'Type a command, and it is done', dark: true,
  colors: { bg: '#0c0a06', surface: '#0c0a06', raised: '#2a210f', line: '#5a4820', text: '#ffc45e', muted: '#d09a45', accent: '#ffc45e', onAccent: '#140e02', good: '#b9d873', warn: '#fff0b8', bad: '#ff9477' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 12, sm: 13, md: 13, lg: 14, xl: 15, title: 15, hero: 24 }, weights: { title: 700, label: 400 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 26, touch: 44, pad: 8 }, card: { bg: 'surface', border: 'line', pad: 12, shadow: null },
  shadow: { card: null, pop: null }, chart: ['accent', '#b9d873', '#ff9477', '#8fc7c0', '#fff0b8', '#c99be0'], motion: 'none',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2

const PLACES = { home: 'home', styles: 'styles', settings: 'settings', questions: 'questions', environments: 'environments' }
const HELP = [['ls', 'pages'], ['open NAME', 'a page, by its name or number'], ['find WORDS', 'look through everything'], ['ask WORDS', 'a new chat with an agent'], ['change WORDS', 'change the page on screen'], ['chats', 'chats; chat NAME opens one'], ['paste', 'add a page or style that was copied'], ['copy', 'copy this page, to pass it on'], ['styles', 'how it looks'], ['settings', 'agents, integrations, safety'], ['questions', 'what waits for you'], ['side', 'chat beside the page'], ['env', 'other machines'], ['menu', 'rename, versions, delete'], ['undo', 'take back the last change'], ['clear', 'empty this pane']]

// What a line of words means. It gives the lines to print; what a line does when it is pressed is a command too.
function run(line, { frame, pages, chats, styles, sections }) {
  const [word, ...rest] = line.trim().split(/\s+/), what = rest.join(' '), to = word.toLowerCase()
  const pick = (list, q) => (/^\d+$/.test(q) ? list[q - 1] : list.map(x => [score(q.toLowerCase().split(/\s+/), x.title ?? ''), x]).filter(([n]) => n).sort((a, b) => b[0] - a[0])[0]?.[1])
  const rows = (list, cmd, note) => list.map((x, i) => ({ n: i + 1, text: x.title || 'New chat', note: note(x), cmd: `${cmd} ${x.id}` })), said = text => [{ text }]
  const open = p => { frame.go(p.id); return said(`opened ${p.title}`) }
  if (to === 'help' || to === '?') return HELP.map(([a, b]) => ({ text: a, note: b, cmd: a.includes(' ') ? undefined : a }))
  if (to === 'ls' || to === 'pages') return pages.length ? rows(pages, 'open', p => p.about) : said('no pages yet. Ask for one, or paste one')
  if (to === 'open' || to === 'cd') { const p = pages.get(what) ?? pick(pages, what); if (p) return open(p); if (PLACES[what]) { frame.go(what); return said(`opened ${what}`) } return [{ text: `no page is called "${what}"`, bad: true }, { text: 'ls', note: 'shows them', cmd: 'ls' }] }
  if (to === 'chats') return rows(chats.slice(0, 12), 'chat', c => (c.waits ? 'needs you' : c.status === 'running' ? 'working' : ago(c.at_ms)))
  if (to === 'chat') { if (!what || what === 'new') { frame.newChat(); return said('a new chat') } const c = chats.get(what) ?? pick(chats, what); if (!c) return [{ text: `no chat is called "${what}"`, bad: true }]; frame.openChat(c.id); return said(`opened the chat ${c.title}`) }
  if (to === 'ask' && what) { app.ask(what); frame.go('chat', {}); return said('asked in a new chat') }
  if (to === 'change' || to === 'edit') { if (what) app.ask(what, { page: frame.at, quiet: true }); frame.setBar(true); return said(what ? `asked for a change of ${frame.title}` : 'say what should change, at the foot of the page') }
  if (to === 'paste') { app.do('paste'); return said('looking at the clipboard') } if (to === 'copy') { app.do('copy_out', { page: frame.at }); return said(`copying ${frame.title}`) }
  if (to === 'website') { app.link(SITE); return said('opened the website') }
  if ((to === 'style' || to === 'styles') && what) { const s = styles.get(what) ?? pick(styles, what); if (!s) return [{ text: `no style is called "${what}"`, bad: true }]; app.do('try_style', { style: s.id }); return said(`trying ${s.title}. Keep it, or go back, below the page`) }
  if (to === 'settings' && what) { const s = sections.find(x => x.startsWith(what.toLowerCase())); frame.go('settings', { section: s ?? '' }); return said(`settings ${s ?? ''}`) }
  if (PLACES[to]) { frame.go(to); return said(`opened ${to}`) }
  if (to === 'side') { frame.toggleChat(); return said('chat beside the page') } if (to === 'env') { frame.setOver('environments'); return said('environments') }
  if (to === 'menu') { frame.setMenu('main'); return said(`what can be done with ${frame.title}`) } if (to === 'versions') { frame.setMenu('versions'); return said('versions') }
  if (to === 'select') { frame.select(); return said('press what you want to change') } if (to === 'undo') { app.do('undo'); return said('took back the last change') }
  if (to === 'keys' || to === 'search') { frame.setOver(to); return [] } if (to === 'back') { app.back(); return said('back') }
  const q = to === 'find' ? what : line.trim(), words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const hits = [...pages.map(p => [score(words, p.title, p.about), { text: p.title, note: 'page', cmd: `open ${p.id}` }]), ...chats.map(c => [score(words, c.title ?? ''), { text: c.title, note: 'chat', cmd: `chat ${c.id}` }]), ...commandsOf(frame).map(c => [score(words, c.title, c.also), { text: c.title, note: 'do', cmd: { change: 'change', select: 'select', 'new-chat': 'chat new', chat: 'side', side: 'side' }[c.id] ?? c.id }])].filter(([n]) => n).sort((a, b) => b[0] - a[0]).slice(0, 8).map(([, x], i) => ({ n: i + 1, ...x }))
  return [...(hits.length ? hits : [{ text: `nothing here is called "${q}"` }]), { text: 'search', note: 'also looks in records and in what was said', cmd: 'search' }, { text: `ask ${q}`, note: 'gives it to an agent', cmd: `ask ${q}` }]
}

function useTerminal(frame) {
  const { pages, chats, waits, busy, asks } = usePlaces(), styles = useRecords('styles')
  const [log, setLog] = useState([{ in: 'help', out: HELP.map(([a, b]) => ({ text: a, note: b, cmd: a.includes(' ') ? undefined : a })) }])
  const [line, setLine] = useState('')
  const [back, setBack] = useState(-1)
  const past = log.map(l => l.in).filter(l => l !== 'help').reverse()
  const enter = text => { const cmd = text.trim(); if (!cmd) return; setLine(''); setBack(-1); if (cmd === 'clear') { setLog([]); return } setLog([...log.slice(-14), { in: cmd, at: frame.at, out: run(cmd, { frame, pages, chats, styles, sections: ['agents', 'integrations', 'automations', 'safety', 'look', 'devices', 'data', 'about'] }) }]) }
  const step = by => { if (!past.length || (line && back < 0)) return; const i = Math.max(-1, Math.min(past.length - 1, back + by)); setBack(i); setLine(i < 0 ? '' : past[i]) }
  const words = line.trim().toLowerCase(), first = words.split(' ')[0], rest = words.slice(first.length).trim()
  const guess = !words ? ['ls', 'chats', 'paste', 'change', 'undo'] : [...(['open', 'cd'].includes(first) ? pages.filter(p => p.title.toLowerCase().includes(rest)).map(p => `open ${p.title}`) : first === 'chat' ? chats.filter(c => (c.title ?? '').toLowerCase().includes(rest)).map(c => `chat ${c.title}`) : ['style', 'styles'].includes(first) ? styles.filter(s => s.title.toLowerCase().includes(rest)).map(s => `style ${s.title}`) : HELP.map(h => h[0].split(' ')[0]).filter(h => h.startsWith(words) && h !== words))].slice(0, 5)
  return { log, line, setLine, enter, step, guess, pages, waits, busy, asks }
}

function Line({ t, l }) {
  return (
    <Row w="fill" minH={screen.narrow ? 34 : 20} gap={10} align="start" hover={l.cmd ? { bg: 'raised' } : undefined} label={l.cmd ? l.text : undefined} onPress={l.cmd ? () => t.enter(l.cmd) : undefined}>
      {l.n && <Text size="md" color="muted" w={20} align="end">{l.n}</Text>}<Text size="md" color={l.bad ? 'bad' : 'text'} w={l.note ? 132 : undefined} lines={1}>{l.text}</Text>{l.note && <Text size="md" color="muted" grow lines={2}>{l.note}</Text>}
    </Row>
  )
}
function Scrollback({ t, here }) {
  return (
    <Scroll w="fill" h="fill" stick="end" gap={12} pad={[10, 12]}>
      {t.log.map((l, i) => <Col key={i} w="fill" gap={1}><Text size="md" weight={700}><Text color="good">{here}</Text>{' $ ' + l.in}</Text>{l.out.map((o, k) => <Line key={k} t={t} l={o} />)}</Col>)}
    </Scroll>
  )
}
function CommandLine({ t, frame, here, focus }) {
  useKey('up', () => t.step(1)); useKey('down', () => t.step(-1))
  return (
    <Col w="fill" gap={0} border="line" borders="t">
      <Row w="fill" h={screen.narrow ? 40 : 28} gap={screen.narrow ? 4 : 14} pad={[12, 0]}>{t.guess.map(g => <Row key={g} h="fill" pad={[screen.narrow ? 8 : 0, 0]} label={g} hover={{ bg: 'raised' }} onPress={() => (['change'].includes(g) ? t.setLine(g + ' ') : t.enter(g))}><Text size="md" color="muted" underline lines={1}>{g}</Text></Row>)}</Row>
      <Row w="fill" h={screen.narrow ? 48 : 38} gap={8} pad={[12, 0]} bg="raised">{here && <Text size={up(screen.narrow ? 15 : 13)} weight={700} color="good" lines={1}>{here}</Text>}<Text size={up(screen.narrow ? 15 : 13)} weight={700}>$</Text><Entry grow focus={focus} size={screen.narrow ? 16 : 13} label="Command" placeholder={here?.length > 8 ? 'a command, any words' : screen.narrow ? 'a command, or any words' : 'a command, a name, or any words'} value={t.line} onChange={t.setLine} onEnter={t.enter} /></Row>
    </Col>
  )
}
// A pane with its name set into its upper line.
function Pane({ title, end, on, children, ...rest }) {
  return <Col gap={0} border={on ? 'accent' : 'line'} {...rest}><Row w="fill" h={26} pad={[10, 0]} gap={8} bg={on ? 'accent' : 'raised'}><Row grow>{typeof title === 'string' ? <Text size="md" weight={700} lines={1} color={on ? 'onAccent' : 'text'}>{title}</Text> : title}</Row>{end}</Row>{children}</Col>
}
const Cap = ({ children, label, on, onPress }) => <Row h={26} pad={[8, 0]} hover={{ bg: on ? '#00000022' : 'line' }} label={label ?? children} onPress={onPress}><Text size="md" weight={700} lines={1} color={on ? 'onAccent' : 'text'}>{children}</Text></Row>
const where = frame => `~/${frame.at}`

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the command pane` }])
  const t = useTerminal(frame), here = useRecord('session', 'this'), W = screen.width, side = frame.slim ? 0 : Math.round(Math.min(460, W * 0.33)), dock = frame.docked && frame.roomy ? 400 : 0, name = (here?.env_name ?? 'vampi').toLowerCase(), at = useNow(20000)
  const wide = W - 16 - (side ? side + 8 : 0) - (dock ? dock + 8 : 0)
  return (
    <Col w="fill" h="fill" gap={8} pad={8}>
      <Row w="fill" h="fill" gap={8} align="stretch">
        {side > 0 && <Pane w={side} h="fill" title="command" end={<Cap label="Hide the command pane" onPress={() => frame.fold(true)}>hide</Cap>}><Scrollback t={t} here={where(frame)} /><CommandLine t={t} frame={frame} here={where(frame)} focus={frame.at !== 'chat'} /></Pane>}
        <Pane w={wide} h="fill" on title={frame.title.toLowerCase()} end={<Row h={26} gap={0}><Cap on onPress={() => frame.setBar(!frame.bar)}>change</Cap><Stack w="hug"><Cap on label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}>menu</Cap>{frame.menu && <PageMenu frame={frame} />}</Stack>{frame.at !== 'chat' && <Cap on label={frame.docked ? 'Hide the chat' : 'Show the chat'} onPress={frame.toggleChat}>chat</Cap>}</Row>}>
          <OfflineBar /><PageTrouble page={frame.at} />
          <Outlet w={wide - 2} h="fill" />
          <TryBar />
          {frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
        </Pane>
        {dock > 0 && <Pane w={dock} h="fill" title={`chat about ${frame.title.toLowerCase()}`} end={<Cap label="Hide the chat" onPress={() => frame.setDock(false)}>close</Cap>}><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Pane>}
      </Row>
      {side === 0 && <Col w="fill" border="line"><CommandLine t={t} frame={frame} here={where(frame)} /></Col>}
      <Row w="fill" h={26} gap={0} bg="raised">
        <Stack w="hug"><Row h={26} pad={[10, 0]} bg="good" label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Text size="md" weight={700} color="onAccent" lines={1}>{name + (here && here.link !== 'online' ? ` (${here.link})` : '')}</Text></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        {['home', 'styles', 'settings', 'chat'].map(id => <Row key={id} h={26} pad={[10, 0]} hover={{ bg: 'line' }} label={id} onPress={() => frame.go(id)}><Text size="md" weight={frame.at === id ? 700 : 400} color={frame.at === id ? 'warn' : 'text'} underline={frame.at === id}>{id}</Text></Row>)}
        <Space />
        {t.busy && W > up(1040) && <Text size="md" color="muted" lines={1}>an agent is working  </Text>}
        {t.asks > 0 && <Row h={26} pad={[10, 0]} bg="warn" label="Open questions" onPress={() => frame.go('questions')}><Text size="md" weight={700} color="onAccent">{t.asks === 1 ? '1 question waits' : `${t.asks} questions wait`}</Text></Row>}
        <Cap label="Search" onPress={() => frame.setOver('search')}>search</Cap><Cap label="Undo the last change" onPress={() => app.do('undo')}>undo</Cap><Text size="md" color="muted" lines={1}>{`  ${clock(at)}  `}</Text>
      </Row>
    </Col>
  )
}

export function PhoneFrame({ frame }) {
  const t = useTerminal(frame), here = useRecord('session', 'this')
  return (
    <Col w="fill" h="fill" gap={0}>
      <Row w="fill" h={44} gap={0} bg="accent">
        <Stack w="hug"><Row h={44} pad={[12, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={up(15)} weight={700} color="onAccent" lines={1}>{frame.browse ? 'command' : frame.title.toLowerCase()}</Text></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
        <Space />
        {t.asks > 0 && <Row h={44} pad={[10, 0]} bg="onAccent" label="Open questions" onPress={() => frame.go('questions')}><Text size="md" weight={700} color="warn">{t.asks} waiting</Text></Row>}
        <Row h={44} pad={[14, 0]} label={frame.browse ? 'Show the page' : 'Show the command pane'} onPress={() => frame.setBrowse(!frame.browse)}><Text size={up(15)} weight={700} color="onAccent">{frame.browse ? 'page' : 'log'}</Text></Row>
      </Row>
      {frame.browse ? <>
        <Stack w="fill"><Row w="fill" h={44} pad={[12, 0]} border="line" borders="b" label="Environments" onPress={() => frame.setOver('environments')}><Text size="md" color="good" weight={700} grow>{(here?.env_name ?? 'vampi').toLowerCase()}</Text><Text size="md" color="muted">{here?.link ?? 'online'}</Text></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Scrollback t={t} here={where(frame)} />
      </> : <><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={screen.width} h="fill" /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}</>}
      {!frame.bar && <CommandLine t={{ ...t, enter: x => { t.enter(x); if (/^(help|ls|pages|chats|find)/.test(x.trim())) frame.setBrowse(true) } }} frame={frame} />}
    </Col>
  )
}

// ---- parts: brackets in place of boxes

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = s.control.h - (size === 'sm' ? 2 : 0), words = children !== undefined && children !== null, solid = kind === 'primary' && !off
  const ink = off ? 'muted' : solid ? 'onAccent' : kind === 'danger' ? 'bad' : kind === 'quiet' ? 'muted' : 'text', { color, ...more } = rest
  return (
    <Row h={screen.narrow ? Math.max(high, 40) : high} minW={screen.narrow ? 40 : 26} pad={[words ? 6 : 4, 0]} gap={6} justify="center" w={wide ? 'fill' : 'hug'} bg={solid ? 'accent' : undefined} hover={{ bg: solid ? 'text' : 'raised' }} label={label ?? (typeof children === 'string' ? children : undefined)} onPress={off ? undefined : onPress} {...more}>
      {words && !solid && kind !== 'quiet' && <Text size={13} color="muted">[</Text>}
      {icon && <Icon name={icon} size={14} color={color ?? ink} />}{words && <Text size={13} weight={solid ? 700 : 400} underline={kind === 'quiet'} color={color ?? ink} lines={1}>{typeof children === 'string' ? children.toLowerCase() : children}</Text>}{iconEnd && <Icon name={iconEnd} size={14} color={color ?? ink} />}
      {words && !solid && kind !== 'quiet' && <Text size={13} color="muted">]</Text>}
    </Row>
  )
}
export function Check({ checked, onChange, children, label, off, round, ...rest }) {
  return <Row gap={8} minH={screen.narrow ? 40 : 22} label={label ?? (typeof children === 'string' ? children : 'Tick')} onPress={off ? undefined : () => onChange?.(!checked)} {...rest}><Text weight={700} color={off ? 'muted' : 'text'}>{checked ? '[x]' : '[ ]'}</Text>{typeof children === 'string' ? <Text color={checked ? 'muted' : 'text'}>{children}</Text> : children}</Row>
}
export function Switch({ checked, onChange, children, label, off }) {
  return <Row gap={10} minH={screen.narrow ? 40 : 22} label={label ?? (typeof children === 'string' ? children : 'Switch')} onPress={off ? undefined : () => onChange?.(!checked)}><Row h={22} pad={[6, 0]} bg={checked ? 'accent' : undefined} border={checked ? 'accent' : 'line'}><Text size={13} weight={700} color={checked ? 'onAccent' : 'muted'}>{checked ? 'on ' : 'off'}</Text></Row>{typeof children === 'string' ? <Text>{children}</Text> : children}</Row>
}
export function Choice({ value, options, onChange, wide }) {
  return <Row w={wide ? 'fill' : 'hug'} h={screen.narrow ? 40 : 24} gap={2}>{options.map(o => (o !== null && typeof o === 'object' ? o : { value: o, label: String(o) })).map(o => <Row key={o.value} grow={wide} h="fill" pad={[8, 0]} justify="center" bg={o.value === value ? 'accent' : undefined} hover={o.value === value ? undefined : { bg: 'raised' }} label={o.label} onPress={() => onChange?.(o.value)}><Text size={13} lines={1} weight={o.value === value ? 700 : 400} underline={o.value !== value} color={o.value === value ? 'onAccent' : 'muted'}>{(o.label || o.value || '').toString().toLowerCase()}</Text></Row>)}</Row>
}
export function Progress({ value = 0, color = 'accent', h = 8 }) {
  return <Draw w="fill" h={Math.max(8, h)}>{({ w }) => { const n = Math.max(4, Math.floor(w / 7)); return Array.from({ length: n }, (_, i) => <Rect key={i} x={i * 7} y={0} w={5} h={Math.max(8, h)} fill={(i + 0.5) / n < value ? color : 'raised'} />) }}</Draw>
}
export function Section({ title, action, children, gap = 8, ...rest }) {
  return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={8} minH={26}>{title && <Text weight={700}>{`-- ${title.toLowerCase()} `}</Text>}<Divider w={undefined} grow />{action}</Row>}{children}</Col>
}
export function SearchRow({ row, on, onPress }) {
  return <Row w="fill" h={screen.narrow ? 44 : 24} gap={10} pad={[10, 0]} bg={on ? 'accent' : undefined} label={row.title} onPress={onPress}><Text weight={on ? 700 : 400} color={on ? 'onAccent' : 'text'} lines={1}>{(on ? '> ' : '  ') + row.title}</Text><Row grow><Text color={on ? 'onAccent' : 'muted'} lines={1}>{row.words ? `"${row.words}"` : row.detail}</Text></Row>{row.keys && !screen.narrow && <Text color={on ? 'onAccent' : 'muted'}>{row.keys.replace('mod', app.mac ? 'Cmd' : 'Ctrl')}</Text>}</Row>
}
export function SearchGroup({ title }) { return <Row h={24} pad={[10, 0]}><Text color="muted">{`# ${title.toLowerCase()}`}</Text></Row> }
export function Prompt({ message, last, onEdit }) {
  return <Row w="fill" gap={10} align="start" pad={[8, 6]} bg="raised"><Text weight={700} color="good">$</Text><Text select grow weight={700}>{message.text}</Text>{last && <Button kind="quiet" size="sm" label="Edit and send again" onPress={onEdit}>edit</Button>}</Row>
}
export function Answer({ message }) {
  return <Col w="fill" pad={[0, 0, 0, 12]} gap={6} border="line" borders="l"><Markdown w="fill" text={message.text ?? ''} />{message.status === 'stopped' && <Text color="muted">stopped by you</Text>}</Col>
}

// Home prints what there is.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow
  const line = (key, a, b, c, go, tone) => <Row key={key} w="fill" minH={phone ? 40 : 22} gap={12} hover={{ bg: 'raised' }} label={a} onPress={go}><Text lines={1} w={phone ? undefined : 260} grow={phone} color={tone ?? 'text'}>{a}</Text>{!phone && <Text color="muted" lines={1} grow>{b}</Text>}<Text color="muted" w={76} align="end" lines={1}>{c}</Text></Row>
  return (
    <Col w="fill" gap={24} pad={phone ? [16, 12] : [22, 24]}>
      <Row w="fill" gap={16} align="end"><Text font="terminal" size={phone ? 44 : 60} leading={0.9}>{clock(now())}</Text><Col grow gap={2}><Text>{`${pages.length} pages, ${chats.length + working.length} chats, ${agents.filter(a => a.status === 'ready').length} agents`}</Text><Text color="muted">{asks.length ? 'something waits for you' : 'nothing waits for you'}</Text></Col></Row>
      {asks[0] && <Col w="fill" pad={14} border="warn"><Question ask={asks[0]} /></Col>}
      {!able ? <SetUp agents={agents} /> : phone && <Row w="fill" minH={46} pad={[12, 0]} gap={8} border="line"><Text color="good" weight={700}>ask</Text><Entry grow size={16} label="Ask for anything" placeholder="a page, a change, an answer" value={words} onChange={setWords} onEnter={send} /></Row>}
      {(working.length > 0 || trouble.length > 0) && <Section title="Now" gap={2}>{working.map(c => line(c.id, c.title, c.activity || 'working', 'running', () => app.open('chat', { chat: c.id })))}{trouble.map(t => line(t.id, t.title, t.why, 'failed', () => app.open('settings', { section: 'automations', item: t.id }), 'bad'))}</Section>}
      <Section title="Pages" gap={2} action={<Button kind="quiet" size="sm" onPress={() => app.do('paste')}>paste</Button>}>{pages.map(p => line(p.id, p.title, p.about, ago(p.opened_ms), () => app.open(p.id)))}{!pages.length && <Text color="muted">none yet</Text>}</Section>
      <Section title="Chats" gap={2} action={<Button kind="quiet" size="sm" onPress={() => app.open('chat', { chat: 'new' })}>new</Button>}>{chats.slice(0, 8).map(c => line(c.id, c.title || 'New chat', c.unread ? 'a new answer' : '', ago(c.at_ms), () => app.open('chat', { chat: c.id })))}{!chats.length && <Text color="muted">none yet</Text>}</Section>
    </Col>
  )
}
