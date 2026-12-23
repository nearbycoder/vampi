// All of Vampi is one outline. Every line has a number, folds and unfolds, and a page opens inside its own line.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, thousands } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Outline', about: 'One numbered outline that unfolds, pages inside their lines', dark: false,
  colors: { bg: '#ffffff', surface: '#ffffff', raised: '#eef0f3', line: '#d4d8de', text: '#14181f', muted: '#535b67', accent: '#1d3f72', onAccent: '#ffffff', good: '#1f6844', warn: '#7a5300', bad: '#a92a20' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 11, sm: 13, md: 14, lg: 16, xl: 19, title: 24, hero: 36 }, weights: { title: 650, label: 500 },
  radius: { control: 3, card: 3, pill: 3 }, control: { h: 30, touch: 44, pad: 11 }, card: { bg: 'surface', border: 'line', pad: 14, shadow: null },
  shadow: { card: null, pop: { y: 10, blur: 30, color: '#14181f33' } }, chart: ['accent', '#c2703a', '#5b8f6a', '#b8952e', '#8c5a86', '#7b8794'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const MARKED = '#fff0a3', STEP = 26, NUM = 46
const SECTIONS = [['agents', 'Agents'], ['integrations', 'Integrations'], ['automations', 'Automations'], ['safety', 'Safety'], ['look', 'Look'], ['devices', 'Devices'], ['data', 'Data'], ['about', 'About']]

// The lines there are: { id, n, title, note, end, go, kids }. `open` is the path to what is on screen.
function useOutline(frame) {
  const { pages, chats, asks, waits, busy } = usePlaces(), topics = useRecords('topics'), styles = useRecords('styles'), at = frame.at, go = (id, p) => () => frame.go(id, p)
  const [unfolded, setUnfolded] = useState({ pages: true, chat: true })
  const chatEnd = c => (c.waits ? 'Needs you' : c.status === 'running' ? c.activity || 'Working' : c.unread ? 'New answer' : ago(c.at_ms))
  const top = [
    { id: 'home', title: 'Home', note: 'Ask for anything', go: go('home') },
    { id: 'questions', title: 'Questions', note: asks ? asks === 1 ? 'One waits for you' : `${asks} wait for you` : 'Nothing waits for you', hot: asks > 0, go: go('questions') },
    { id: 'pages', title: 'Pages', count: pages.length, kids: pages.map(p => ({ id: p.id, title: p.title, note: p.broken ? 'Its last change does not work' : p.about, hot: p.broken, end: ago(p.opened_ms), go: go(p.id) })) },
    { id: 'chat', title: 'Chats', count: chats.length, note: waits ? 'One needs you' : busy ? 'An agent is working' : '', hot: waits, go: go('chat', {}), kids: [{ id: 'chat/new', title: 'New chat', go: frame.newChat }, ...chats.slice(0, 24).map(c => ({ id: `chat/${c.id}`, title: c.title || 'New chat', end: chatEnd(c), hot: c.waits, go: () => frame.openChat(c.id) }))] },
    { id: 'library', title: 'Library', note: 'Apps to keep and change', go: go('library', {}), kids: topics.map(t => ({ id: `library/${t.id}`, title: t.title, end: thousands(t.count), go: go('library', { topic: t.id }) })) },
    { id: 'styles', title: 'Styles', note: 'How all of it looks', go: go('styles'), kids: styles.slice(0, 40).map(s => ({ id: `styles/${s.id}`, title: s.title, note: s.about, go: () => app.do('try_style', { style: s.id }) })) },
    { id: 'settings', title: 'Settings', note: 'Agents, integrations, safety', go: go('settings', {}), kids: SECTIONS.map(([id, title]) => ({ id: `settings/${id}`, title, go: go('settings', { section: id }) })) },
  ]
  if (!top.some(g => g.id === at || g.kids?.some(k => k.id === at))) { const g = top[at.startsWith('apps/') ? 4 : /^settings|^run/.test(at) ? 6 : 2]; g.kids = [...(g.kids ?? []), { id: at, title: frame.title, go: go(at) }] }
  const list = top.map((g, i) => ({ ...g, n: `${i + 1}`, deep: 0, kids: g.kids?.map((k, j) => ({ ...k, n: `${i + 1}.${j + 1}`, deep: 1 })) }))
  const group = list.find(g => g.id === at || g.kids?.some(k => k.id === at)), kid = group.id === at ? null : group.kids.find(k => k.id === at)
  return { list, group, kid, here: kid ?? group, unfolded, fold: id => setUnfolded({ ...unfolded, [id]: !unfolded[id] }), waits, asks, find: words => { const q = words.trim().replace(/\.$/, ''); return list.flatMap(g => [g, ...(g.kids ?? [])]).find(l => l.n === q) } }
}

const Fold = ({ open, none, label, onPress }) => <Stack w={18} h="fill" align="center" justify="center" label={none ? undefined : label} onPress={none ? undefined : onPress}><Draw w={10} h={10}>{none ? <Circle cx={5} cy={5} r={2} fill="muted" /> : <Poly closed points={open ? [[0.5, 2], [9.5, 2], [5, 8.5]] : [[2, 0.5], [2, 9.5], [8.5, 5]]} fill="text" />}</Draw></Stack>

// One line. `path` is a line that stands open around the page.
function OutlineLine({ l, h, o, path, on, onFold, onPress, children }) {
  const phone = screen.narrow, size = phone ? 'lg' : l.deep || h < 28 ? 'sm' : 'md', left = l.deep * (phone ? 20 : STEP), go = onPress ?? l.go ?? onFold
  return (
    <Row w="fill" h={h} gap={0} bg={on ? MARKED : undefined} hover={on ? undefined : { bg: 'raised' }}>
      <Row w={phone ? 40 : NUM} h="fill" justify="end" pad={[0, phone ? 6 : 8, 0, 0]}><Text font="mono" size={up(phone ? 12 : 11)} color="muted" lines={1}>{l.n}</Text></Row>
      <Space w={left} />
      {l.deep > 0 && <Col w={1} h="fill" bg="line" />}{l.deep > 0 && <Space w={8} />}
      <Fold open={path || o?.unfolded[l.id]} none={!l.kids?.length && !path} label={`${path || o?.unfolded[l.id] ? 'Fold' : 'Unfold'} ${l.title}`} onPress={onFold} />
      <Row grow h="fill" gap={12} pad={[6, 0]} label={l.title} onPress={go}>
        <Text size={size} weight={l.deep && !path ? 500 : 650} lines={1}>{l.title}</Text>
        {l.count !== undefined && <Text size="sm" color="muted">{l.count}</Text>}
        <Row grow>{l.note && !(phone && l.deep) && <Text size="sm" color={l.hot ? 'warn' : 'muted'} weight={l.hot ? 600 : 400} lines={1}>{l.note}</Text>}</Row>
        {l.end && <Text size="sm" color={l.hot ? 'warn' : 'muted'} lines={1} align="end" minW={phone ? Math.min(120, String(l.end).length * useStyle().sizes.sm * 0.62) : undefined} maxW={phone ? 120 : 190}>{l.end}</Text>}
      </Row>
      {children}<Space w={phone ? 4 : 10} />
    </Row>
  )
}

const Tool = ({ icon, label, on, children, onPress }) => <Row h={screen.narrow ? 44 : 26} minW={screen.narrow ? 44 : 28} gap={6} pad={[children ? 8 : 0, 0]} justify="center" radius={3} bg={on ? '#14181f14' : undefined} hover={{ bg: '#14181f14' }} label={label} tip={label} onPress={onPress}>{icon && <Icon name={icon} size={screen.narrow ? 18 : 15} color="text" />}{children && <Text size="sm" weight={500} lines={1}>{children}</Text>}</Row>

// The line everything hangs on: the machine, and one field for a number or any words.
function Root({ frame, o, h }) {
  const here = useRecord('session', 'this'), phone = frame.phone, [words, setWords] = useState('')
  const go = () => { const l = o.find(words); setWords(''); if (l?.go) l.go(); else if (l) { if (!o.unfolded[l.id]) o.fold(l.id); frame.setBrowse(true) } else frame.setOver('search') }
  return (
    <Row w="fill" h={h} gap={phone ? 0 : 4} border="text" borders="b" borderW={2} pad={[0, phone ? 4 : 10, 0, phone ? 6 : 16]}>
      <Stack w="hug"><Row h={phone ? 44 : 30} gap={9} pad={[6, 0]} radius={3} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={16} /><Text size="lg" weight={700} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
      {phone ? <Space /> : <Row grow gap={10} pad={[10, 0]} justify="end"><Row w={250} h={28} gap={8} pad={[10, 0]} radius={3} bg="raised"><Entry grow size={13} label="Go to a number" placeholder="A number, such as 3.2" value={words} onChange={setWords} onEnter={go} /><Text size="xs" color="muted">Enter</Text></Row></Row>}
      <Tool icon="search" label="Search" onPress={() => frame.setOver('search')}>{!phone && 'Search'}</Tool><Tool icon="undo" label="Undo the last change" onPress={() => app.do('undo')}>{!phone && 'Undo'}</Tool>
      {!frame.browse && !phone && <Tool icon={frame.slim ? 'rows' : 'collapse'} label={frame.slim ? 'Show the lines around the page' : 'Hide the lines around the page'} onPress={() => frame.fold(!frame.slim)} />}
    </Row>
  )
}

// All of it unfolded, with the page put away. The arrows move, right unfolds, enter opens.
function Whole({ frame, o }) {
  const phone = frame.phone, rows = o.list.flatMap(g => [g, ...(o.unfolded[g.id] ? g.kids ?? [] : [])]), [pick, setPick] = useState(''), i = Math.max(0, rows.findIndex(l => l.id === (pick || o.here.id))), one = rows[i]
  const move = by => setPick(rows[Math.max(0, Math.min(rows.length - 1, i + by))].id), open = l => (l.id === frame.at ? frame.setBrowse(false) : l.go ? l.go() : o.fold(l.id))
  useKey('down', () => move(1)); useKey('up', () => move(-1)); useKey('enter', () => open(one)); useKey('escape', () => frame.setBrowse(false))
  useKey('right', () => one.kids?.length && !o.unfolded[one.id] && o.fold(one.id)); useKey('left', () => { if (o.unfolded[one.id]) o.fold(one.id); else if (one.deep) setPick(o.list.find(g => g.kids?.includes(one)).id) })
  return <Scroll w="fill" h="fill" gap={0} pad={[phone ? 6 : 14, 0, 40, 0]}>{rows.map(l => <OutlineLine key={l.id} l={l} o={o} h={phone ? 46 : l.deep ? 30 : 36} on={l === one} onFold={l.kids?.length ? () => o.fold(l.id) : undefined} onPress={() => open(l)} />)}</Scroll>
}

export function WideFrame({ frame }) {
  const o = useOutline(frame), { group, kid, here } = o, W = screen.width, H = screen.height, row = 25, at = o.list.indexOf(group), less = frame.slim
  const before = less ? [] : o.list.slice(0, at), after = less ? [] : o.list.slice(at + 1), kids = kid ? group.kids.filter(k => k !== kid) : [], shown = !less && kids.length > 0 && o.unfolded.more
  const left = NUM + here.deep * STEP + (here.deep ? 18 : 9), dock = frame.docked ? Math.min(400, W * 0.4) : 0, w = W - left - 10, lines = 1 + (kid ? 1 : 0) + before.length + after.length + (kids.length && !less ? 1 : 0)
  const high = frame.room(H - 42 - lines * row - 20), i = kid ? group.kids.indexOf(kid) : 0, step = by => kid && group.kids[(i + by + group.kids.length) % group.kids.length].go()
  useCommands(frame, [{ id: 'side', title: less ? 'Show the lines around the page' : 'Hide the lines around the page', icon: 'list', keys: 'mod+b', also: 'toggle outline navigation', run: () => frame.fold(!less) }, ...(kid ? [{ id: 'up', title: 'The line before', icon: 'arrow-up', keys: 'mod+up', run: () => step(-1) }, { id: 'down', title: 'The next line', icon: 'arrow-down', keys: 'mod+down', run: () => step(1) }] : [])])
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      <Root frame={frame} o={o} h={42} />
      {frame.browse ? <Whole frame={frame} o={o} /> : <>
        <Space h={4} />
        {before.map(l => <OutlineLine key={l.id} l={l} o={{ unfolded: {} }} h={row} onFold={l.kids?.length ? () => { if (!o.unfolded[l.id]) o.fold(l.id); frame.setBrowse(true) } : undefined} onPress={l.go ?? (() => frame.setBrowse(true))} />)}
        {kid && <OutlineLine key={group.id} l={group} o={o} path h={row} onFold={() => frame.setBrowse(true)} onPress={group.go ?? (() => frame.setBrowse(true))} />}
        <OutlineLine key="here" l={{ ...here, end: undefined }} path on h={row + 5} onFold={() => frame.setBrowse(true)} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}>
          <Tool icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)}>Change</Tool>{frame.at !== 'chat' && <Tool icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat beside the page'} on={frame.docked} onPress={frame.toggleChat}>Chat</Tool>}
          <Stack w="hug"><Tool icon="more" label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')} />{frame.menu && <PageMenu frame={frame} />}</Stack>
        </OutlineLine>
        <Row w="fill" h="fill" gap={0} align="stretch" pad={[6, 10, 6, left]}>
          <Col w={w} h="fill" gap={0} border="accent" borders="l" borderW={2}>
            <OfflineBar /><PageTrouble page={frame.at} />
            <Row w="fill" h="fill" gap={0} align="stretch"><Outlet w={w - 2 - dock} h={high} />{dock > 0 && <Col w={dock} h="fill" border="line" borders="l"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}</Row>
            <TryBar />{frame.bar && <Col w="fill" pad={[0, 0, 4, 10]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
          </Col>
        </Row>
        {shown && <Scroll w="fill" maxH={Math.round(H * 0.34)} gap={0}>{kids.map(l => <OutlineLine key={l.id} l={l} h={row} />)}</Scroll>}
        {kids.length > 0 && !less && <OutlineLine key="more" l={{ id: 'more', n: '', deep: 1, title: shown ? 'Fewer' : `${kids.length} more ${group.id === 'pages' ? 'pages' : group.id === 'library' ? 'topics' : 'lines'}`, note: shown ? '' : kids.slice(0, 5).map(k => k.title).join(', '), kids: [1] }} o={{ unfolded: { more: shown } }} h={row} onFold={() => o.fold('more')} />}
        {after.map(l => <OutlineLine key={l.id} l={l} o={{ unfolded: {} }} h={row} onFold={l.kids?.length ? () => { if (!o.unfolded[l.id]) o.fold(l.id); frame.setBrowse(true) } : undefined} onPress={l.go ?? (() => frame.setBrowse(true))} />)}
        <Space h={4} />
      </>}
    </Col>
  )
}

// On a phone the page's own line stands over it, and the rest of the outline folds into one line under it.
export function PhoneFrame({ frame }) {
  const o = useOutline(frame), W = screen.width, high = frame.room(screen.height - 48 - 48 - 52)
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      <Root frame={frame} o={o} h={48} />
      {frame.browse ? <Whole frame={frame} o={o} /> : <>
        <Row w="fill" h={48} gap={0} bg={MARKED}>
          <Row w={40} h="fill" justify="end" pad={[0, 6, 0, 0]}><Text font="mono" size={up(12)} color="muted">{o.here.n}</Text></Row><Fold open label={`Fold ${frame.title}`} onPress={() => frame.setBrowse(true)} />
          <Stack grow><Row w="fill" h={48} pad={[8, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size="lg" weight={650} lines={1}>{frame.title}</Text></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
          <Tool icon="edit" label="Change this page" onPress={() => frame.setBar(!frame.bar)} /><Tool icon="chat" label={o.waits ? 'A chat needs you' : 'Chats'} onPress={() => frame.go('chat', {})} /><Space w={4} />
        </Row>
        <OfflineBar /><PageTrouble page={frame.at} />
        <Row w="fill" h="fill" gap={0} align="stretch"><Col w={3} h="fill" bg="accent" /><Outlet w={W - 3} h={high} /></Row>
        <TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
        {!frame.bar && <Col w="fill" border="line" borders="t"><OutlineLine l={{ id: 'all', n: '', deep: 0, title: 'Pages and the rest', note: '', end: o.asks ? `${o.asks} waiting` : '', hot: o.asks > 0, kids: [1] }} o={{ unfolded: {} }} h={52} onFold={() => frame.setBrowse(true)} /></Col>}
      </>}
    </Col>
  )
}

// ---- parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 4, md: s.control.h, lg: s.control.h + 8 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised', color: 'accent' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 40) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 8 : s.control.pad) : 0, 0]} gap={7} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={15} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={15} />}</Row>
}
export function Section({ title, action, children, gap = 8, ...rest }) {
  return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" gap={8}><Draw w={10} h={10}><Poly closed points={[[0.5, 2], [9.5, 2], [5, 8.5]]} fill="text" /></Draw>{title && <Text size="lg" weight={650} grow>{title}</Text>}{action}</Row>}<Col w="fill" gap={gap} pad={[0, 0, 0, screen.narrow ? 0 : 18]}>{children}</Col></Col>
}

// Home goes on in the same way: what to ask, what waits, what is under way and what was used last.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, pad = phone ? 14 : 22, [shut, setShut] = useState({})
  const last = [...pages.map(p => ({ key: p.id, title: p.title, about: p.about, ms: p.opened_ms, go: () => app.open(p.id) })), ...chats.map(c => ({ key: 'c' + c.id, title: c.title || 'New chat', about: c.unread ? 'A new answer' : 'Chat', ms: c.at_ms, go: () => app.open('chat', { chat: c.id }) }))].sort((a, b) => (b.ms ?? 0) - (a.ms ?? 0)).slice(0, 12)
  const line = (l, mark) => <Row key={l.key} w="fill" h={phone ? 46 : 30} gap={10} hover={{ bg: 'raised' }} label={l.title} onPress={l.go}><Stack w={14} align="center">{mark ?? <Col w={4} h={4} radius={2} bg="muted" />}</Stack><Text weight={500} lines={1} w={phone ? undefined : Math.min(300, screen.width * 0.32)} grow={phone}>{l.title}</Text>{!phone && <Text size="sm" color="muted" lines={1} grow>{l.about}</Text>}<Text size="sm" color="muted" w={phone ? undefined : 76} align="end" lines={1}>{l.ms ? ago(l.ms) : ''}</Text><Space w={6} /></Row>
  const part = (id, title, kids) => <Col key={id} w="fill" gap={4}><Row w="fill" h={phone ? 44 : 30} gap={8} label={title} onPress={() => setShut({ ...shut, [id]: !shut[id] })}><Draw w={11} h={11}><Poly closed points={shut[id] ? [[2, 0.5], [2, 10], [9, 5.2]] : [[0.5, 2], [10.5, 2], [5.5, 9]]} fill="text" /></Draw><Text size="lg" weight={650}>{title}</Text></Row>{!shut[id] && <Row w="fill" gap={0} align="stretch"><Space w={5} /><Col w={1} bg="line" h="fill" /><Col grow gap={0} pad={[2, 0, 6, phone ? 8 : 16]}>{kids}</Col></Row>}</Col>
  return (
    <Col w="fill" gap={phone ? 10 : 14} pad={[phone ? 12 : 16, pad, 40, pad]}>
      {part('ask', 'What do you want to make?', able ? <Row w="fill" minH={phone ? 52 : 44} gap={10} pad={[12, 8]} radius={3} bg={MARKED} align="end"><Entry grow lines={phone || words.length > 80 ? 3 : 1} focus={!phone} size={phone ? 16 : 15} label="Ask for anything" placeholder={phone ? 'A page, a change, an answer' : 'A page, a change to one, an answer, or something to do'} value={words} onChange={setWords} onEnter={send} /><Button kind="primary" size="sm" off={!words.trim()} onPress={send}>Ask</Button></Row> : <SetUp agents={agents} />)}
      {asks.length > 0 && part('waits', asks.length === 1 ? 'One question waits for you' : `${asks.length} questions wait for you`, <Col w="fill" gap={16} pad={[4, 0]}>{asks.slice(0, 2).map(a => <Question key={a.id} ask={a} />)}{asks.length > 2 && <Row><Button size="sm" onPress={() => app.open('questions')}>All questions</Button></Row>}</Col>)}
      {(working.length > 0 || trouble.length > 0) && part('now', 'Going on', <>{working.map(c => line({ key: c.id, title: c.title, about: c.activity || 'Working', go: () => app.open('chat', { chat: c.id }) }, <Spinner size={13} color="accent" />))}{trouble.map(t => line({ key: t.id, title: t.title, about: t.why, go: () => app.open('settings', { section: 'automations', item: t.id }) }, <Icon name="alert" size={14} color="bad" />))}</>)}
      {part('last', last.length ? 'Used last' : 'Nothing here yet', last.length ? last.map(l => line(l)) : <Row><Button onPress={() => app.open('library')}>Start from the library</Button></Row>)}
    </Col>
  )
}
