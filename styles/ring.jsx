// A large dial. Everything there is to open sits on a ring behind the page; turn it, and what stops at the mark opens.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { Cover } from 'screens/library'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, clock } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Ring', about: 'A large dial to turn, the page in its middle', dark: true,
  colors: { bg: '#25131d', surface: '#321b28', raised: '#432737', line: '#5f3b4e', text: '#fbeee9', muted: '#cfb1b5', accent: '#ff9b78', onAccent: '#2a0f0a', good: '#9fd6a8', warn: '#ffd08a', bad: '#ff9c97' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 23, title: 32, hero: 56 }, weights: { title: 500, label: 500 },
  radius: { control: 18, card: 18, pill: 99 }, control: { h: 36, touch: 46, pad: 16 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  shadow: { card: null, pop: { y: 18, blur: 60, color: '#0a0307cc' } }, chart: ['accent', '#8fc1d9', '#e7c46b', '#9fd6a8', '#d59be0', '#fbeee9'], motion: 'spring',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const DEEP = '#170a11', BAND = '#3a2030', EDGE = '#6b4257'
const PLACES = [['home', 'home', 'Home'], ['chat', 'chat', 'Chats'], ['library', 'grid', 'Library'], ['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']]
const rad = a => a * Math.PI / 180

// What sits on the ring, in its order, and how far it is turned. A turn lets go at the nearest thing, and opens it.
function useDial(frame) {
  const { pages, chats, waits, busy, asks } = usePlaces(), at = frame.at
  const list = [...PLACES.slice(0, 1), ...pages.map(p => [p.id, p.icon ?? 'file', p.title, p.broken]), ...PLACES.slice(1)].map(([id, icon, title, bad]) => ({ id, icon, title, hot: bad || id === 'chat' && waits, page: pages.find(p => p.id === id) }))
  if (!list.some(l => l.id === at)) list.splice(1, 0, { id: at, icon: 'file', title: frame.title })
  const n = list.length, here = list.findIndex(l => l.id === at), [turn, setTurn] = useState(0), [picked, setPicked] = useState(null)
  useEffect(() => { setPicked(null); setTurn(0) }, [at])
  // A wheel turns it by one thing at a time, and lets go when it rests.
  const roll = useRef(0), [turns, setTurns] = useState(0)
  useInterval(() => { setTurns(0); if (picked !== null && picked !== here) go(list[picked]) }, turns ? 450 + turns % 2 : null)
  const on = picked ?? here, wrap = i => ((i % n) + n) % n
  return { list, n, on, here, turn, chats, waits, busy, asks, pages, wrap,
    // `step` is how far a hand moves from one thing to the next.
    drag: (step, sign, lazy) => (dx, dy, phase) => { const by = sign * (Math.abs(dx) > Math.abs(dy) ? dx : dy) / step; if (phase !== 'end') { setTurn(by); return } setTurn(0); const to = wrap(on - Math.round(by)); if (to === on) return; setPicked(to); if (!lazy) go(list[to]) },
    wheel: lazy => e => { roll.current += Math.abs(e.dx) > Math.abs(e.dy) ? e.dx : e.dy; if (Math.abs(roll.current) < 50) return; setPicked(wrap(on + Math.sign(roll.current))); roll.current = 0; if (!lazy) setTurns(turns + 1) },
    pick: i => setPicked(wrap(i)), open: l => go(l) }
  function go(l) { if (l.id === at) { setPicked(null); frame.setBrowse(false) } else frame.go(l.id, l.id === 'chat' ? {} : undefined) }
}

// Ticks between two circles, as on the edge of a dial.
const ticks = (cx, cy, r, from, to, every, turned, long) => { const out = [], first = Math.ceil((from - turned) / every); for (let i = first; i * every + turned <= to; i++) { const a = rad(i * every + turned), l = i % 5 === 0 ? long : long / 2; out.push(<Line key={i} x1={cx + r * Math.cos(a)} y1={cy + r * Math.sin(a)} x2={cx + (r - l) * Math.cos(a)} y2={cy + (r - l) * Math.sin(a)} stroke={i % 5 === 0 ? '#cfb1b5' : '#8a6073'} strokeW={1.2} />) } return out }

function Bead({ l, x, y, on, size = 40, w = 82, onPress, words = true }) {
  return (
    <Col x={Math.round(x - w / 2)} y={Math.round(y - size / 2 - (words ? 9 : 0))} w={w} gap={3} align="center" label={l.title} tip={l.title} motion="spring" onPress={onPress}>
      <Stack w={size} h={size} radius={size / 2} align="center" justify="center" bg={on ? 'accent' : 'bg'} border={on ? 'accent' : EDGE} hover={{ border: 'accent' }}><Icon name={l.icon} size={Math.round(size * 0.46)} color={on ? 'onAccent' : 'text'} />{l.hot && <Col x={size - 11} y={-1} w={11} h={11} radius={6} bg="warn" border={BAND} borderW={2} />}</Stack>
      {words && <Text size="xs" weight={on ? 600 : 400} color={on ? 'text' : 'muted'} align="center" lines={1}>{l.title}</Text>}
    </Col>
  )
}

const Round = ({ icon, label, on, tone, size, onPress }) => { const n = size ?? (screen.narrow ? 44 : 34); return <Stack w={n} h={n} radius={n / 2} align="center" justify="center" bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={18} color={tone ?? (on ? 'accent' : 'text')} /></Stack> }

function Env({ frame, children }) {
  const here = useRecord('session', 'this')
  return <Stack w="hug"><Row h={screen.narrow ? 44 : 36} gap={9} pad={[12, 0]} radius={18} bg={BAND} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={16} /><Text size="md" weight={600} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}{children}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
}

export function WideFrame({ frame }) {
  const d = useDial(frame), W = screen.width, H = screen.height, cx = W / 2, cy = H / 2 + 4, R = Math.max(cx - 46, 380), thick = 96, side = 128, dock = frame.docked ? Math.min(400, (W - side * 2) * 0.42) : 0, w = W - side * 2, h = H - 92, high = frame.room(h)
  // Only as many as stand clear of the page.
  const every = 66 / R * 180 / Math.PI, reach = Math.min(5, Math.floor((H / 2 - 60) / 66), Math.floor(Math.sqrt(R * R - (R - 38) * (R - 38)) / 64)), spot = a => ({ x: cx + R * Math.cos(rad(a)), y: cy + R * Math.sin(rad(a)) }), spin = d.drag(66, 1)
  // The left half is what there is to open, with the mark in its middle; the right half is what to do, and the last chats.
  const left = Array.from({ length: Math.min(d.n, reach * 2 + 1) }, (_, k) => k - Math.floor(Math.min(d.n, reach * 2 + 1) / 2)), tools = [
    { icon: 'search', title: 'Search', go: () => frame.setOver('search') }, { icon: 'edit', title: 'Change', on: frame.bar, go: () => frame.setBar(!frame.bar) }, frame.at !== 'chat' && { icon: 'chat', title: 'Beside', label: frame.docked ? 'Hide the chat' : 'Chat beside the page', on: frame.docked, go: frame.toggleChat }, { icon: 'undo', title: 'Undo', label: 'Undo the last change', go: () => app.do('undo') }, { icon: 'plus', title: 'New chat', go: frame.newChat },
    ...d.chats.slice(0, Math.max(0, reach * 2 - 4)).map(c => ({ key: c.id, icon: c.waits ? 'help' : c.status === 'running' ? 'activity' : 'note', title: c.title || 'New chat', hot: c.waits || c.unread, go: () => frame.openChat(c.id) }))].filter(Boolean)
  useCommands(frame, [{ id: 'up', title: 'Turn back by one', icon: 'arrow-up', keys: 'mod+up', run: () => d.open(d.list[d.wrap(d.here - 1)]) }, { id: 'down', title: 'Turn on by one', icon: 'arrow-down', keys: 'mod+down', run: () => d.open(d.list[d.wrap(d.here + 1)]) }, { id: 'side', title: frame.browse ? 'Back to the page' : 'The whole ring', icon: 'target', keys: 'mod+b', also: 'overview dial all', run: () => frame.setBrowse(!frame.browse) }])
  if (frame.browse) return <Dial frame={frame} d={d} />
  return (
    <Stack w="fill" h="fill" bg={DEEP} clip={!frame.menu && !frame.over}>
      <Draw w={W} h={H} x={0} y={0}>
        <Circle cx={cx} cy={cy} r={R} stroke={BAND} strokeW={thick} /><Circle cx={cx} cy={cy} r={R + thick / 2} stroke={EDGE} strokeW={1.5} /><Circle cx={cx} cy={cy} r={R - thick / 2} stroke={EDGE} strokeW={1.5} />
        {ticks(cx, cy, R + thick / 2 - 3, 135, 225, 1.5, (-d.turn * every) % 7.5, 6)}{ticks(cx, cy, R + thick / 2 - 3, -45, 45, 1.5, 0, 6)}
        <Poly closed points={[[0, cy - 8], [0, cy + 8], [11, cy]]} fill="accent" />
      </Draw>
      <Stack x={0} y={60} w={side} h={H - 120} cursor="grab" label="Turn the ring" onWheel={d.wheel()} onDrag={e => spin(0, e.dy, e.phase)} />
      {left.map(k => { const l = d.list[d.wrap(d.on + k)], p = spot(180 - (k + d.turn) * every); return Math.abs(k + d.turn) > reach + 0.4 ? null : <Bead key={l.id} l={l} {...p} on={k === 0} onPress={() => (k === 0 ? frame.setBrowse(true) : d.open(l))} /> })}
      {tools.slice(0, reach * 2 + 1).map((t, i, all) => <Bead key={t.key ?? t.title} l={t} {...spot((i - (all.length - 1) / 2) * every)} on={t.on} onPress={t.go} />)}
      <Row x={14} y={12} w={W - 28} h={36} justify="between"><Env frame={frame} />
        <Row gap={8}>{d.busy && <Spinner size={15} color="accent" />}{d.asks > 0 && <Button kind="primary" onPress={() => frame.go('questions')}>{d.asks === 1 ? 'One question' : `${d.asks} questions`}</Button>}</Row></Row>
      <Row x={W / 2 - 200} y={10} w={400} h={40} justify="center"><Stack w="hug"><Row h={38} gap={9} pad={[16, 0]} radius={19} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={19} weight={500} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack></Row>
      <Row x={side} y={58} w={w} h={h} gap={12} align="stretch">
        <Col w={w - (dock ? dock + 12 : 0)} h={h} gap={0} radius={26} bg="bg" shadow="pop" clip>
          <OfflineBar /><PageTrouble page={frame.at} />
          <Outlet w={w - (dock ? dock + 12 : 0)} h={high} radius={26} />
          <TryBar />{frame.bar && <Col w="fill" pad={[0, 14, 14, 14]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
        </Col>
        {dock > 0 && <Col w={dock} h={h} radius={26} bg="bg" shadow="pop" clip enter="slide"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      </Row>
    </Stack>
  )
}

// The whole dial, with nothing over it: all there is, around a picture of what the mark stands at.
function Dial({ frame, d }) {
  const phone = frame.phone, W = screen.width, H = screen.height, cx = !phone && W > 1050 ? (W - 280) / 2 : W / 2, cy = phone ? 330 : H / 2 + 6, R = phone ? Math.min(cx - 40, 160) : Math.min(H / 2 - 66, 340), size = phone ? 44 : 50, l = d.list[d.on], each = 360 / d.n, r = R - (phone ? 42 : 62), a = i => -90 + (i - d.on + d.turn) * each
  const step = R * 2 * Math.PI / d.n, spin = d.drag(step, 1, true), chats = d.chats.slice(0, phone ? 4 : 7), px = Math.round(r * 1.36), py = Math.round(r * 0.86)
  useKey(['left', 'up'], () => d.pick(d.on - 1)); useKey(['right', 'down'], () => d.pick(d.on + 1)); useKey('enter', () => d.open(l)); useKey('escape', () => frame.setBrowse(false))
  const chat = (c, i) => <Row key={c.id} w="fill" h={phone ? 46 : 40} gap={10} pad={[14, 0]} radius={20} hover={{ bg: 'raised' }} label={c.title} onPress={() => frame.openChat(c.id)}><Text size="sm" lines={1} grow>{c.title || 'New chat'}</Text>{c.waits ? <Text size={up(13)} color="warn">Needs you</Text> : c.status === 'running' ? <Spinner size={13} color="accent" /> : <Text size={up(13)} color="muted">{ago(c.at_ms)}</Text>}</Row>
  const list = <><Row w="fill" h={34} pad={[14, 0]}><Text size="sm" color="muted" grow>Last chats</Text><Round icon="plus" label="New chat" onPress={frame.newChat} /></Row>{chats.map(chat)}</>
  return (
    <Stack w="fill" h="fill" bg={DEEP}>
      <Draw w={W} h={H} x={0} y={0}><Circle cx={cx} cy={cy} r={R} stroke={BAND} strokeW={size + 30} /><Circle cx={cx} cy={cy} r={R + size / 2 + 15} stroke={EDGE} strokeW={1.5} /><Circle cx={cx} cy={cy} r={r + 12 - (phone ? 7 : 0)} stroke={EDGE} strokeW={1.5} />{ticks(cx, cy, R + size / 2 + 26, 0, 359, 3, a(d.on) + 90, 8)}<Poly closed points={[[cx - 9, cy - R - size / 2 - 34], [cx + 9, cy - R - size / 2 - 34], [cx, cy - R - size / 2 - 21]]} fill="accent" /></Draw>
      <Stack x={cx - R - 40} y={cy - R - 40} w={R * 2 + 80} h={R * 2 + 80} radius={R + 40} cursor="grab" label="Turn the dial" onWheel={d.wheel(true)} onDrag={e => spin(e.y > R + 40 ? -e.dx : e.dx, 0, e.phase)} />
      {d.list.map((x, i) => <Bead key={x.id} l={x} x={cx + R * Math.cos(rad(a(i)))} y={cy + R * Math.sin(rad(a(i)))} size={size} w={size} words={false} on={i === d.on} onPress={() => (i === d.on ? d.open(x) : d.pick(i))} />)}
      <Col x={Math.round(cx - px / 2)} y={Math.round(cy - r * 0.76)} w={px} gap={phone ? 8 : 14} align="center">
        <Stack w={px} h={py} radius={16} clip align="center" justify="center" bg="bg" label={`Open ${l.title}`} onPress={() => d.open(l)}>{l.page ? <Preview page={l.page.path ?? ''} w={px} h={py} view={phone ? [600, Math.round(600 * py / px)] : [900, Math.round(900 * py / px)]}><Cover name={l.title} w={px} h={py} /></Preview> : <Icon name={l.icon} size={Math.round(py * 0.4)} color="accent" stroke={1.1} />}</Stack>
        <Col w={px} align="center" gap={2}><Text size={phone ? 21 : 27} weight={500} lines={1} align="center">{l.title}</Text>{!phone && <Text size="sm" color="muted" lines={1} align="center">{l.page?.about ?? (l.id === 'chat' && d.waits ? 'One needs you' : l.id === frame.at ? 'You are here' : ' ')}</Text>}</Col>
        <Row w="hug" gap={8}><Button size={phone ? 'sm' : 'md'} kind="primary" onPress={() => d.open(l)}>{l.id === frame.at ? 'Go back in' : 'Open'}</Button></Row>
      </Col>
      <Row x={14} y={12} w={W - 28} h={44} justify="between"><Env frame={frame} /><Row gap={2}>{!phone && <Text size="md" color="muted">{clock(now())}</Text>}<Round icon="search" label="Search" onPress={() => frame.setOver('search')} /><Round icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Round icon="close" label="Back to the page" onPress={() => frame.setBrowse(false)} /></Row></Row>
      {!phone && W > 1050 && <Col x={W - 290} y={H - 60 - chats.length * 40} w={272} gap={0}>{list}</Col>}
      {!phone && d.asks > 0 && <Row x={18} y={H - 56} w={300} h={40}><Button kind="primary" onPress={() => frame.go('questions')}>{d.asks === 1 ? 'One question waits' : `${d.asks} questions wait`}</Button></Row>}
      {phone && <Col x={8} y={cy + R + 66} w={W - 16} gap={0}>{d.asks > 0 && <Row w="fill" h={50} pad={[14, 0]} gap={10} radius={25} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Icon name="help" size={19} color="onAccent" /><Text size={up(16)} weight={600} color="onAccent">{d.asks === 1 ? 'One question waits' : `${d.asks} questions wait`}</Text></Row>}{H > 760 && list}</Col>}
    </Stack>
  )
}

// On a phone the dial rises from the foot of the screen, under the thumb.
export function PhoneFrame({ frame }) {
  const d = useDial(frame), W = screen.width, H = screen.height, R = 330, cx = W / 2, foot = 118, cy = H - foot + R + 12, every = 14.5, spin = d.drag(R * rad(every), -1), high = frame.room(H - 52 - foot)
  if (frame.browse) return <Dial frame={frame} d={d} />
  const spot = k => { const a = -90 + (k - d.turn) * every; return { x: cx + (R - 34) * Math.cos(rad(a)), y: cy + (R - 34) * Math.sin(rad(a)) } }
  return (
    <Stack w="fill" h="fill" bg={DEEP}>
      <Col w="fill" h="fill" gap={0}>
        <Row w="fill" h={52} gap={0} pad={[6, 0]}><Stack w="hug"><Row h={44} gap={8} pad={[12, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size={20} weight={500} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={15} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space /><Round icon="search" label="Search" onPress={() => frame.setOver('search')} /><Round icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} /></Row>
        <OfflineBar /><PageTrouble page={frame.at} />
        <Outlet w={W} h={high} radius={[22, 22, 0, 0]} />
        <TryBar />{frame.bar ? <PageBar frame={frame} onClose={() => frame.setBar(false)} /> : <Space h={foot} />}
      </Col>
      {!frame.bar && <Stack x={0} y={H - foot} w={W} h={foot} clip>
        <Draw w={W} h={foot} x={0} y={0}><Rect x={0} y={0} w={W} h={foot} fill={DEEP} /><Circle cx={cx} cy={cy - H + foot} r={R} fill={BAND} stroke={EDGE} strokeW={1.5} />{ticks(cx, cy - H + foot, R - 3, -125, -55, 1.45, -(d.turn * every) % 7.25, 9)}<Circle cx={cx} cy={cy - H + foot} r={R - 76} fill="bg" stroke={EDGE} strokeW={1.5} /><Poly closed points={[[cx - 7, 1], [cx + 7, 1], [cx, 10]]} fill="accent" /></Draw>
        <Stack x={0} y={0} w={W} h={foot} label="Turn the dial" onWheel={d.wheel()} onDrag={e => spin(e.dx, 0, e.phase)} />
        {[-2, -1, 0, 1, 2].map(k => { const l = d.list[d.wrap(d.on + k)], p = spot(k); return <Bead key={l.id} l={l} x={p.x} y={p.y - H + foot + 4} size={k === 0 ? 48 : 44} w={48} words={false} on={k === 0} onPress={() => (k === 0 ? frame.setBrowse(true) : d.open(l))} /> })}
        <Row x={0} y={foot - 30} w={W} h={28} justify="center" label="Pages and the whole dial" onPress={() => frame.setBrowse(true)}><Text size="sm" weight={600} color={d.asks ? 'warn' : 'muted'}>{d.asks ? 'Something waits' : 'All of it'}</Text></Row>
      </Stack>}
    </Stack>
  )
}

// ---- parts: round

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'muted', hover: { bg: 'raised', color: 'text' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/15' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 13 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={22} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} />}</Row>
}

// Home is a day on a dial: what was used stands where the hour hand was, and what waits is read out beside it.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, W = Math.min(1040, screen.width - (phone ? 32 : 72)), two = W > 760, at = useNow(20000), size = phone ? W : Math.min(380, W * 0.42), c = size / 2, turn = ms => { const x = new Date(ms); return (x.getHours() % 12 + x.getMinutes() / 60) * 30 - 90 }
  const late = ms => at - ms < 12 * 36e5, marks = pages.filter(p => p.opened_ms && late(p.opened_ms)).slice(0, 5), dots = chats.filter(x => late(x.at_ms)).slice(0, 8), h = turn(at), tip = (a, r) => [c + r * Math.cos(rad(a)), c + r * Math.sin(rad(a))]
  const row = (key, mark, a, b, end, go) => <Row key={key} w="fill" minH={phone ? 54 : 48} gap={13} pad={[8, 5]} radius={24} hover={{ bg: 'surface' }} label={a} onPress={go}><Stack w={36} h={36} radius={18} align="center" justify="center" bg="surface">{mark}</Stack><Col grow gap={0}><Text weight={500} lines={1}>{a}</Text>{b && <Text size="sm" color="muted" lines={1}>{b}</Text>}</Col><Text size="sm" color="muted">{end}</Text><Space w={4} /></Row>
  const face = (
    <Draw w={size} h={size} label={`It is ${clock(at)}. What was used in the last twelve hours stands on the dial`}>
      <Circle cx={c} cy={c} r={c - 20} stroke={BAND} strokeW={38} />{ticks(c, c, c - 3, 0, 359, 6, 0, 9)}
      <Arc cx={c} cy={c} r={c - 20} from={h - 8} to={h} stroke="accent" strokeW={38} cap="butt" />
      {dots.map(x => { const [px, py] = tip(turn(x.at_ms), c - 58); return <Circle key={x.id} cx={px} cy={py} r={4} fill="#8fc1d9" /> })}
      {marks.map(p => { const [px, py] = tip(turn(p.opened_ms), c - 20), [qx, qy] = tip(turn(p.opened_ms), c - 40); return <Fragment key={p.id}><Circle cx={px} cy={py} r={7} fill="text" onPress={() => app.open(p.id)} /><Line x1={qx} y1={qy} x2={px} y2={py} stroke="text" strokeW={1.5} /></Fragment> })}
      <Label x={c} y={c - 4} anchor="center" size={phone ? 62 : 66} weight={300} font="geo" color="text">{clock(at)}</Label>
      <Label x={c} y={c + 28} anchor="center" size="md" font="geo" color="muted">{asks.length ? asks.length === 1 ? 'one question waits' : `${asks.length} questions wait` : working.length ? 'agents are at work' : 'nothing waits'}</Label>
    </Draw>
  )
  const ask = able ? <Col w="fill" gap={14}><Text size={phone ? 27 : 32} weight={400} leading={1.15}>What do you want to make?</Text><Row w="fill" minH={56} gap={8} pad={[7, 7, 7, 22]} radius={28} bg="surface" border="line" align={words.length > 60 ? 'end' : 'center'}><Entry grow lines={words.length > 60 ? 3 : 1} pad={[8, 0]} focus={!phone} size={16} label="Ask for anything" placeholder={phone ? 'A page, a change, an answer' : 'A page, a change, an answer, or something to do'} value={words} onChange={setWords} onEnter={send} /><Stack w={42} h={42} radius={21} align="center" justify="center" bg={words.trim() ? 'accent' : 'raised'} label="Ask" onPress={send}><Icon name="arrow-up" size={19} color={words.trim() ? 'onAccent' : 'text'} /></Stack></Row></Col> : <SetUp agents={agents} />
  const wait = asks[0] && <Col w="fill" gap={12} pad={20} radius={24} border="accent"><Question ask={asks[0]} />{asks.length > 1 && <Button size="sm" kind="quiet" onPress={() => app.open('questions')}>{`All ${asks.length} questions`}</Button>}</Col>
  const head = (t, end) => <Row w="fill" h={34} pad={[8, 0]}><Text size="lg" weight={500} grow>{t}</Text>{end}</Row>
  return (
    <Col w="fill" align="center" pad={[phone ? 22 : 40, 0, 48, 0]}><Col w={W} gap={phone ? 28 : 36}>
      {two ? <Row w="fill" gap={48} align="center">{face}<Col grow gap={24}>{ask}{wait}</Col></Row> : <>{ask}{wait}{face}</>}
      <Row w="fill" gap={36} align="start" wrap={!two}>
        <Col w={two ? (W - 36) / 2 : W} gap={2}>{head('Pages', <Button size="sm" kind="quiet" onPress={() => app.open('library')}>Library</Button>)}{pages.slice(0, 7).map(p => row(p.id, <Icon name={p.icon ?? 'file'} size={17} color="accent" />, p.title, p.about, ago(p.opened_ms), () => app.open(p.id)))}{!pages.length && <Text color="muted">Pages you make or keep stand here.</Text>}</Col>
        <Col w={two ? (W - 36) / 2 : W} gap={2}>{head('Chats', <Button size="sm" kind="quiet" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>)}{trouble.map(t => row(t.id, <Icon name="alert" size={17} color="bad" />, t.title, t.why, '', () => app.open('settings', { section: 'automations', item: t.id })))}{working.map(x => row(x.id, <Spinner size={16} color="accent" />, x.title, x.activity || 'Working', '', () => app.open('chat', { chat: x.id })))}{chats.slice(0, 6).map(x => row(x.id, <Icon name="chat" size={16} color={x.unread ? 'accent' : 'muted'} />, x.title || 'New chat', x.unread ? 'A new answer' : '', ago(x.at_ms), () => app.open('chat', { chat: x.id })))}{!trouble.length && !working.length && !chats.length && <Text color="muted">No chats yet.</Text>}</Col>
      </Row>
    </Col></Col>
  )
}
