// Vampi as the map of a railway. Each kind of thing is a line, each page and chat a station on it, and Home is where all lines meet.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, clock } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Metro', about: 'A map of lines, a station for every page', dark: false,
  colors: { bg: '#ffffff', surface: '#f3f5f7', raised: '#e7eaee', line: '#d3d8de', text: '#12161b', muted: '#55606b', accent: '#0f57bd', onAccent: '#ffffff', good: '#0a7343', warn: '#8a5a00', bad: '#c3242c' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 23, title: 34, hero: 56 }, weights: { title: 800, label: 600 },
  radius: { control: 6, card: 8, pill: 99 }, control: { h: 36, touch: 46, pad: 15 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  shadow: { card: null, pop: { y: 14, blur: 44, color: '#12161b40' } }, chart: ['#0f57bd', '#d3272f', '#0a7f49', '#f0b400', '#7b4bb3', '#55606b'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const INK = '#12161b', LINES = { ask: '#f0b400', place: '#0a7f49', page: '#d3272f', chat: '#0f57bd' }, NAMES = { ask: 'Needs you', place: 'Vampi', page: 'Pages', chat: 'Chats' }
const PLACES = [['library', 'grid', 'Library'], ['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']]

// The network: every line with its stations, and where the person is on it.
function useNetwork(frame, most = 8) {
  const p = usePlaces(), at = frame.at, stop = (id, title, go, more) => ({ id, title, go, on: id === at, ...more })
  const page = p.pages.map(x => stop(x.id, x.title, () => frame.go(x.id), { end: x.broken ? 'Broken' : ago(x.opened_ms), hot: x.broken })), chat = p.chats.slice(0, most).map(c => stop(c.id, c.title || 'New chat', () => frame.openChat(c.id), { on: at === 'chat' && app.params.chat === c.id, hot: c.waits, busy: c.status === 'running' && !c.waits, fresh: c.unread, end: c.waits ? 'Needs you' : ago(c.at_ms) }))
  const known = ['home', 'chat', 'questions', ...PLACES.map(x => x[0]), ...page.map(x => x.id)].includes(at)
  if (!known) page.unshift(stop(at, frame.title, () => {}, { end: '' }))
  const lines = [['ask', p.asks ? [stop('questions', p.asks === 1 ? 'One question' : `${p.asks} questions`, () => frame.go('questions'), { hot: true })] : []], ['place', PLACES.map(([id, , title]) => stop(id, title, () => frame.go(id)))], ['page', page], ['chat', [stop('chat', 'All chats', () => frame.go('chat', {}), { on: at === 'chat' && !chat.some(c => c.on) }), ...chat]]].filter(l => l[1].length).map(([id, stops]) => ({ id, stops, color: LINES[id] }))
  const line = lines.find(l => l.stops.some(s => s.on)), i = line ? line.stops.findIndex(s => s.on) : -1
  return { ...p, lines, line, color: line?.color ?? INK, step: n => (line ? line.stops[i + n] ?? stop('home', 'Home', () => frame.go('home')) : lines.find(l => l.id === 'page')?.stops[n > 0 ? 0 : 1])?.go(), near: line ? line.stops.slice(Math.max(0, i - 1), i + 2) : [] }
}

const Ring = ({ size = 18, on, hot, color = INK, ...rest }) => <Col w={size} h={size} radius={size / 2} bg={on ? INK : hot ? '#ffd147' : '#ffffff'} border={color} borderW={size > 20 ? 5 : size > 12 ? 4 : 3} {...rest} />
const Knob = ({ icon, label, on, onPress }) => { const n = screen.narrow ? 44 : 34; return <Stack w={n} h={n} radius={6} align="center" justify="center" bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={18} stroke={2.1} color={on ? 'accent' : 'text'} /></Stack> }
function Env({ frame }) {
  const here = useRecord('session', 'this')
  return <Stack w="hug"><Row h={screen.narrow ? 44 : 36} gap={9} pad={[8, 0]} radius={6} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={18} /><Text size={up(17)} weight={800} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
}

// The strip map: lines run side by side down from Home. Where one ends, the next moves over and takes its place.
function Strip({ net, frame, w }) {
  const phone = frame.phone, row = phone ? 46 : 33, jog = phone ? 40 : 34, X = phone ? 68 : 58, GAP = 14, top = phone ? 30 : 24, draw = [], stops = []
  let y = top
  net.lines.forEach((l, i) => {
    const from = y + (i ? 6 : 10)
    // This line and all that are still to come make the same move to the right.
    net.lines.slice(i).forEach((m, k) => { const x = X - k * GAP, before = i ? x - GAP : x; draw.push(<Path key={`${l.id}-${m.id}`} d={`M${before} ${y} L${before} ${from} L${x} ${from + (x - before)} L${x} ${y + jog + l.stops.length * row - (m === l ? row * 0.5 : 0)}`} stroke={m.color} strokeW={7} />) })
    l.stops.forEach((s, k) => stops.push({ ...s, y: y + jog + k * row, line: l, first: k === 0 })); y += jog + l.stops.length * row
  })
  const left = X - (net.lines.length - 1) * GAP, home = frame.at === 'home'
  return (
    <Stack w={w} h={y + 16}>
      <Draw x={0} y={0} w={w} h={y + 16}>{draw}</Draw>
      {stops.map(s => (
        <Row key={s.line.id + s.id} x={X - 9} y={s.y} w={w - X + 1} h={row} gap={12} label={s.title} onPress={s.go}><Ring size={18} on={s.on} hot={s.hot} />
          <Row grow h={row - 5} gap={8} pad={[8, 0]} radius={5} bg={s.on ? INK : undefined} hover={{ bg: s.on ? INK : 'raised' }}><Text size={up(phone ? 16 : 14)} weight={s.on || s.hot ? 700 : 500} color={s.on ? '#ffffff' : 'text'} lines={1} grow>{s.title}</Text>{s.busy ? <Spinner size={13} color={s.on ? '#ffffff' : 'accent'} /> : phone && s.end ? <Text size="sm" color={s.on ? '#ffffff' : 'muted'} lines={1}>{s.end}</Text> : s.fresh ? <Dot tone="accent" size={7} /> : null}</Row></Row>
      ))}
      <Row x={left - 11} y={top - 13} w={w - left + 3} h={26} gap={12} label="Home" onPress={() => frame.go('home')}><Col w={X - left + 22} h={24} radius={12} bg={home ? INK : '#ffffff'} border={INK} borderW={4} /><Text size={up(phone ? 20 : 17)} weight={800}>Home</Text></Row>
    </Stack>
  )
}

export function WideFrame({ frame }) {
  const net = useNetwork(frame), W = screen.width, H = screen.height, side = W < 1000 ? 232 : 268, w = W - side, dock = frame.docked ? Math.min(400, w * 0.4) : 0, high = frame.room(H - 64), at = useNow(20000)
  useCommands(frame, [{ id: 'up', title: 'The stop before', icon: 'arrow-up', keys: 'mod+up', run: () => net.step(-1) }, { id: 'down', title: 'The next stop', icon: 'arrow-down', keys: 'mod+down', run: () => net.step(1) }, { id: 'side', title: frame.browse ? 'Back to the page' : 'The whole network', icon: 'map', keys: 'mod+b', also: 'map all pages', run: () => frame.setBrowse(!frame.browse) }]); useKey('escape', () => frame.browse && frame.setBrowse(false))
  if (frame.browse) return <Map frame={frame} net={net} />
  return (
    <Row w="fill" h="fill" gap={0} align="stretch" bg="bg">
      <Col w={side} h="fill" gap={0} bg="surface">
        <Row w="fill" h={54} pad={[10, 0]} gap={0}><Env frame={frame} /><Space />{net.busy && <Row pad={[8, 0]}><Spinner size={15} color="accent" /></Row>}<Knob icon="map" label="The whole map" onPress={() => frame.setBrowse(true)} /></Row>
        <Scroll w="fill" h="fill" pad={0} gap={0}><Strip net={net} frame={frame} w={side - 10} /></Scroll>
        <Row w="fill" h={48} pad={[10, 0]} gap={2} border="line" borders="t"><Knob icon="search" label="Search" onPress={() => frame.setOver('search')} /><Knob icon="plus" label="New chat" onPress={frame.newChat} /><Knob icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Space /><Text size="md" weight={700}>{clock(at)}</Text><Space w={6} /></Row>
      </Col>
      <Col w={w} h="fill" gap={0}>
        <Stack w="fill" h={64}>
          <Col x={0} y={48} w={w} h={8} bg={net.color} />
          <Row x={0} y={0} w={w} h={46} gap={2} pad={[0, 12, 0, 54]}><Stack w="hug"><Row h={38} gap={8} pad={[8, 0]} radius={6} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={21} weight={800} lines={1} track={-0.3}>{frame.title}</Text><Icon name="chevron-down" size={15} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space />
            {net.line && <><Knob icon="arrow-left" label="The station before" onPress={() => net.step(-1)} /><Knob icon="arrow-right" label="The next station" onPress={() => net.step(1)} /><Space w={8} /></>}<Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />{frame.at !== 'chat' && <Knob icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat beside the page'} on={frame.docked} onPress={frame.toggleChat} />}</Row>
          <Ring x={22} y={40} size={24} />
        </Stack>
        <Row w="fill" h="fill" gap={0} align="stretch">
          <Col grow h="fill" gap={0}><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w - dock} h={high} /><TryBar />{frame.bar && <Col w="fill" pad={[0, 14, 14, 14]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}</Col>
          {dock > 0 && <Col w={dock} h="fill" border="line" borders="l" enter="slide"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
        </Row>
      </Col>
    </Row>
  )
}

// The whole map. All lines leave Home at 45 degrees and run on level; names stand above and below by turns.
function Map({ frame, net }) {
  const H = screen.height, longest = Math.max(...net.lines.map(l => l.stops.length)), pitch = 104, W = Math.max(screen.width, 400 + longest * pitch), y0 = H * 0.5, x0 = 96, level = { page: H * 0.27, place: y0, chat: H * 0.72, ask: H * 0.88 }, home = frame.at === 'home'
  const laid = net.lines.map(l => { const y = Math.round(level[l.id]), rise = Math.abs(y - y0), start = x0 + rise + 86, room = W - start - 170, gap = l.id === 'place' ? 190 : Math.min(150, room / Math.max(1, l.stops.length - 1)), end = start + (l.stops.length - 1) * gap; return { ...l, y, rise, start, gap, end } })
  return (
    <Stack w="fill" h="fill" bg="bg">
      <Scroll dir="x" w="fill" h="fill" gap={0} pad={0}><Stack w={W} h={H}>
        <Draw x={0} y={0} w={W} h={H}>
          <Path d={`M${W * 0.42} ${H} L${W * 0.42} ${H * 0.86} L${W * 0.42 + H * 0.26} ${H * 0.6} L${W * 0.8} ${H * 0.6} L${W * 0.8 + H * 0.24} ${H * 0.36} L${W} ${H * 0.36}`} stroke="#e4eef6" strokeW={46} />
          {laid.map(l => <Path key={l.id} d={`M${x0} ${y0} ${l.y === Math.round(y0) ? '' : `L${x0 + l.rise} ${l.y}`} L${l.end} ${l.y}`} stroke={l.color} strokeW={11} />)}
        </Draw>
        {laid.map(l => <Row key={'n' + l.id} x={l.end + 26} y={l.y - 14} w="hug" h={28} pad={[11, 0]} radius={5} bg={l.color}><Text size={up(14)} weight={800} color={l.id === 'ask' ? INK : '#ffffff'} lines={1}>{NAMES[l.id]}</Text></Row>)}
        {laid.map(l => l.stops.map((s, i) => { const x = l.start + i * l.gap, up = l.id !== 'place' && l.id !== 'ask' && i % 2 === 0, wide = Math.min(180, l.gap * (l.id === 'place' || l.id === 'ask' ? 1 : 2) - 14); return (
          <Col key={l.id + s.id} x={Math.round(x - 14)} y={up ? l.y - 78 : l.y - 14} w={Math.min(Math.max(120, wide), W - Math.round(x) + 8)} h={92} gap={0} justify={up ? 'end' : 'start'} label={s.title} onPress={s.on ? () => frame.setBrowse(false) : s.go}>
            {!up && <Ring size={28} on={s.on} hot={s.hot} />}
            <Col w="fill" h={62} gap={1} justify={up ? 'end' : 'start'} pad={up ? [0, 0, 7, 3] : [7, 0, 0, 3]}><Text size="md" weight={700} lines={2} leading={1.15} underline={s.on}>{s.title}</Text>{s.busy ? <Spinner size={13} color="accent" /> : s.end ? <Text size="xs" weight={s.hot ? 700 : 400} color={s.hot ? 'warn' : 'muted'} lines={1}>{s.end}</Text> : null}</Col>
            {up && <Ring size={28} on={s.on} hot={s.hot} />}
          </Col>
        ) }))}
        <Col x={x0 - 24} y={y0 - 24} w={48} h={48} radius={24} bg={home ? INK : '#ffffff'} border={INK} borderW={8} label="Home" onPress={() => frame.go('home')} /><Text x={x0 - 62} y={y0 + 34} w={70} size={20} weight={800}>Home</Text>
      </Stack></Scroll>
      <Row x={10} y={9} w={screen.width - 20} h={40} gap={2}><Env frame={frame} /><Space /><Knob icon="search" label="Search" onPress={() => frame.setOver('search')} /><Knob icon="plus" label="New chat" onPress={frame.newChat} /><Knob icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Knob icon="close" label="Back to the page" onPress={() => frame.setBrowse(false)} /></Row>
    </Stack>
  )
}

// On a phone the line the person is on runs along the foot, with the stations before and after under the thumbs.
export function PhoneFrame({ frame }) {
  const net = useNetwork(frame, 12), W = screen.width, H = screen.height, foot = 76, high = frame.room(H - 58 - foot), near = net.near.length ? net.near : [{ id: 'home', title: 'Home', on: true, go: () => {} }, ...net.lines.find(l => l.id === 'page')?.stops.slice(0, 1) ?? []], third = (W - 104) / 3, off = net.near.length && near[0].on ? 1 : 0
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      {frame.browse ? <>
        <Row w="fill" h={54} pad={[8, 0]} gap={0}><Env frame={frame} /><Space /><Knob icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Knob icon="plus" label="New chat" onPress={frame.newChat} /></Row>
        <Scroll w="fill" h="fill" gap={0} pad={[0, 0, 20, 0]}><Strip net={net} frame={frame} w={W - 12} /></Scroll>
      </> : <>
        <Stack w="fill" h={58}><Col x={0} y={45} w={W} h={7} bg={net.color} /><Row x={0} y={0} w={W} h={46} gap={0} pad={[0, 4, 0, 42]}><Stack w="hug"><Row h={44} gap={8} pad={[8, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size={20} weight={800} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={15} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space /><Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} /></Row><Ring x={16} y={37} size={22} /></Stack>
        <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W} h={high} /><TryBar />
      </>}
      {frame.bar && !frame.browse ? <PageBar frame={frame} onClose={() => frame.setBar(false)} /> : (
        <Stack w="fill" h={foot} bg="surface">
          {!frame.browse && <Col x={52} y={20} w={W - 104} h={8} bg={net.color} />}{!frame.browse && near.map((s, i) => <Col key={s.id} x={52 + (i + off) * third} y={6} w={third} h={66} gap={4} align="center" label={s.on ? `You are at ${s.title}` : `Go to ${s.title}`} onPress={s.on ? () => frame.setBrowse(true) : s.go}><Stack h={36} w={36} align="center" justify="center"><Ring size={s.on ? 28 : 20} on={s.on} hot={s.hot && !s.on} /></Stack><Text size="xs" weight={s.on ? 700 : 500} lines={1} align="center">{s.title}</Text></Col>)}
          <Col x={0} y={0} w={56} h={foot} gap={7} align="center" justify="center" bg="surface" label={frame.browse ? 'Back to the page' : 'Pages and the whole map'} onPress={() => frame.setBrowse(!frame.browse)}><Stack w={32} h={32} radius={6} align="center" justify="center" bg={net.asks && !frame.browse ? LINES.ask : INK}><Icon name={frame.browse ? 'close' : 'map'} size={18} color={net.asks && !frame.browse ? INK : '#ffffff'} /></Stack><Text size="xs" weight={700}>{frame.browse ? 'Close' : 'Map'}</Text></Col>
          <Col x={W - 56} y={0} w={56} h={foot} gap={7} align="center" justify="center" bg="surface" label="Search" onPress={() => frame.setOver('search')}><Stack w={32} h={32} align="center" justify="center"><Icon name="search" size={21} stroke={2.2} /></Stack><Text size="xs" weight={700}>Find</Text></Col>
        </Stack>
      )}
    </Col>
  )
}

// ---- parts: flat and bold, with the weight of a sign

export function Section({ title, action, children, gap = 12, ...rest }) {
  return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={36} gap={10} border="text" borders="b" borderW={3}><Text size="lg" weight={800} grow>{title}</Text>{action}</Row>}{children}</Col>
}

// Home: where to go, and a board of what leaves next.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), at = useNow(20000), phone = screen.width < 640, W = Math.min(1040, screen.width - (phone ? 24 : 64)), two = W > 780, half = two ? (W - 20) / 2 : W
  const row = (key, color, a, b, end, go, tone = '#ffd147') => <Row key={key} w="fill" h={phone ? 58 : 52} gap={14} pad={[16, 0]} border="#343b44" borders="t" hover={{ bg: '#232a32' }} label={a} onPress={go}><Ring size={16} color={color} /><Col grow gap={0}><Text size={up(16)} weight={700} color="#ffffff" lines={1}>{a}</Text>{b && <Text size="sm" color="#b9c2cc" lines={1}>{b}</Text>}</Col><Text size={up(14)} weight={700} color={tone} lines={1}>{end}</Text></Row>
  const board = (title, end, rows, none) => <Col w={half} gap={0} radius={8} bg={INK} clip><Row w="fill" h={50} pad={[0, 8, 0, 16]}><Text size="lg" weight={800} color="#ffffff" grow>{title}</Text>{end}</Row>{rows.length ? rows : <Row h={52} pad={[16, 0]} w="fill" border="#343b44" borders="t"><Text color="#b9c2cc">{none}</Text></Row>}</Col>
  const more = (words, go) => <Row h={36} pad={[10, 0]} radius={5} hover={{ bg: '#343b44' }} label={words} onPress={go}><Text size={up(14)} weight={600} color="#ffffff">{words}</Text></Row>
  const talk = [...trouble.map(t => row(t.id, LINES.page, t.title, t.why, 'Failed', () => app.open('settings', { section: 'automations', item: t.id }), '#ff9a94')), ...working.map(c => row(c.id, LINES.chat, c.title, c.activity || 'Working', 'Working', () => app.open('chat', { chat: c.id }))), ...chats.slice(0, 7).map(c => row(c.id, LINES.chat, c.title || 'New chat', c.unread ? 'A new answer' : '', c.waits ? 'Needs you' : ago(c.at_ms), () => app.open('chat', { chat: c.id })))]
  return (
    <Col w="fill" align="center" pad={[phone ? 22 : 40, 0, 48, 0]}><Col w={W} gap={phone ? 22 : 30}>
      <Row w="fill" align="end"><Text size={phone ? 40 : 60} weight={800} leading={1} track={-1.5} grow>Where to?</Text><Text size={phone ? 20 : 27} weight={800}>{clock(at)}</Text></Row>
      {able ? <Row w="fill" minH={60} gap={8} pad={[9, 9, 9, 18]} radius={8} border="text" borderW={3} align={words.length > 60 ? 'end' : 'center'}><Entry grow lines={words.length > 60 ? 3 : 1} pad={[8, 0]} size={17} focus={!phone} label="Ask for anything" placeholder={phone ? 'A page, a change, an answer' : 'A page, a change to one, an answer, or something to do'} value={words} onChange={setWords} onEnter={send} /><Button kind="primary" onPress={send}>Ask</Button></Row> : <SetUp agents={agents} />}
      {asks[0] && <Col w="fill" gap={0} radius={8} bg="surface" clip><Row w="fill" h={44} gap={10} pad={[0, 8, 0, 16]} bg={LINES.ask}><Icon name="help" size={18} stroke={2.4} color={INK} /><Text size={up(16)} weight={800} color={INK} grow>{asks.length === 1 ? 'One question waits' : `${asks.length} questions wait`}</Text>{asks.length > 1 && <Row h={34} pad={[10, 0]} label="All questions" onPress={() => app.open('questions')}><Text size={up(14)} weight={700} color={INK}>All</Text></Row>}</Row><Col w="fill" pad={18}><Question ask={asks[0]} /></Col></Col>}
      <Row w="fill" gap={20} align="start" wrap={!two}>{board('Pages', more('Library', () => app.open('library')), pages.slice(0, 8).map(p => row(p.id, LINES.page, p.title, p.about, ago(p.opened_ms), () => app.open(p.id))), 'Pages you make or keep stand here.')}{board('Chats', more('New chat', () => app.open('chat', { chat: 'new' })), talk, 'No chats yet.')}</Row>
    </Col></Col>
  )
}
