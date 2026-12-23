// An endless plane. Pages, chats and places lie on it as cards; the open one is the card you stand close to, and its neighbours look in at the edges.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { Cover } from 'screens/library'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, count } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Canvas', about: 'Everything lies on one endless plane, near or far', dark: false,
  colors: { bg: '#ffffff', surface: '#ffffff', raised: '#ecedea', line: '#d3d5d0', text: '#191b1a', muted: '#555a57', accent: '#b23c0a', onAccent: '#ffffff', good: '#24693f', warn: '#7f5200', bad: '#b0261a' },
  fonts: { body: 'sans', title: 'grotesk' }, sizes: { xs: 11, sm: 13, md: 14, lg: 17, xl: 22, title: 32, hero: 48 }, weights: { title: 600, label: 500 },
  radius: { control: 8, card: 10, pill: 99 }, control: { h: 34, touch: 44, pad: 14 }, card: { bg: 'surface', border: 'line', pad: 16, shadow: null },
  shadow: { card: { y: 1, blur: 3, color: '#191b1a22' }, pop: { y: 18, blur: 50, color: '#191b1a44' } }, chart: ['accent', '#2f6f8f', '#8a8f3c', '#c98a1b', '#7a4a6d', '#4d5a55'], motion: 'spring',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const PLANE = '#c4c9c5', DOTS = '#98a09b', INK = '#191b1a', LIFT = { y: 2, blur: 8, color: '#191b1a26' }
const PLACES = [['home', 'home', 'Home'], ['chat', 'chat', 'Chats'], ['library', 'grid', 'Library'], ['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']]
const ZOOMS = [0.4, 0.6, 0.8, 1], CARD = 260

// Every card with the middle of where it lies. What a person has moved stays there, on every device.
function usePlane(frame) {
  const { pages, chats, waits, asks, pathOf } = usePlaces(), at = frame.at, apps = useRecords('topics').reduce((n, t) => n + t.count, 0), work = chats.filter(c => c.status === 'running' && !c.waits).length
  const [moved, setMoved] = useSaved('canvas', {})
  const say = { home: asks ? count(asks, 'question') : work ? `${count(work, 'chat')} at work` : 'Ask for anything', chat: waits ? 'One needs you' : count(chats.length, 'chat'), library: apps ? count(apps, 'app') : 'Apps to keep', styles: 'How all of it looks', settings: 'Agents, services, safety' }
  const cards = [
    ...PLACES.map(([id, icon, title], i) => ({ id, icon, title, about: say[id], kind: 'place', x: -290, y: i * 112 - 60, w: CARD, h: 88, mark: id === 'chat' && waits })),
    ...pages.map((p, i) => ({ id: p.id, icon: p.icon ?? 'file', title: p.title, page: p, kind: 'page', x: i % 3 * 286, y: Math.floor(i / 3) * 246, w: CARD, h: 220, mark: p.broken })),
    ...chats.slice(0, 16).map((c, i) => ({ id: `chat/${c.id}`, icon: 'chat', title: c.title || 'New chat', about: c.waits ? 'Needs you' : c.status === 'running' ? c.activity || 'Working' : c.unread ? 'A new answer' : ago(c.at_ms), chat: c, kind: 'chat', x: 862 + Math.floor(i / 8) * 286, y: i % 8 * 98 - 67, w: CARD, h: 78, mark: c.waits })),
  ]
  const id = at === 'chat' && cards.some(c => c.id === `chat/${app.params.chat}`) ? `chat/${app.params.chat}` : at
  if (!cards.some(c => c.id === id)) cards.push({ id, icon: 'file', title: frame.title, kind: 'place', about: at.startsWith('apps/') ? 'From the library' : '', x: 286, y: -190, w: CARD, h: 88 })
  const all = cards.map(c => ({ ...c, ...moved[c.id] })), cur = all.find(c => c.id === id)
  return { cards: all, cur, asks, waits, pathOf, tidy: Object.keys(moved).length ? () => setMoved({}) : null, move: (c, x, y) => setMoved({ ...moved, [c.id]: { x: Math.round(x), y: Math.round(y) } }), open: c => (c.chat ? frame.go('chat', { chat: c.chat.id }) : c.id === at ? frame.setBrowse(false) : frame.go(c.id)) }
}


function Dots({ w, h, x, y }) {
  const step = 26, ox = ((x % step) + step) % step, oy = ((y % step) + step) % step
  return <Draw w={w} h={h} x={0} y={0}>{Array.from({ length: Math.ceil(h / step) + 1 }, (_, i) => <Line key={i} x1={ox - step} y1={oy + (i - 1) * step} x2={w + step} y2={oy + (i - 1) * step} stroke={DOTS} strokeW={2} dash={[0.1, step - 0.1]} />)}</Draw>
}

function PlaneCard({ c, x, y, z, on, tip, flip, onPress, onDrag }) {
  const w = Math.round(c.w * z), h = Math.round(c.h * z), small = z < 0.5, pad = small ? 7 : 12, size = small ? 11 : 13, head = small ? 24 : 34
  const mark = c.kind === 'page' ? null : c.kind === 'place' ? <Stack w={small ? 22 : 44 * z} h={small ? 22 : 44 * z} radius={small ? 5 : 8} align="center" justify="center" bg={on ? 'accent' : 'raised'}><Icon name={c.icon} size={small ? 13 : 20 * z + 2} color={on ? 'onAccent' : 'text'} /></Stack> : c.chat.status === 'running' && !c.waits ? <Spinner size={small ? 11 : 15} color="accent" /> : <Icon name="chat" size={small ? 12 : 16} color={c.mark ? 'warn' : 'muted'} />
  return (
    <Col x={Math.round(x - w / 2)} y={Math.round(y - h / 2)} w={w} h={h} gap={0} bg="surface" radius={small ? 6 : 10} border={on ? 'accent' : '#ffffff'} borderW={on ? 2 : 1} shadow={LIFT} clip motion={onDrag ? undefined : 'spring'} hover={{ border: on ? 'accent' : INK }} label={`${c.title}${c.about ? `, ${c.about}` : ''}`} tip={tip && c.title} onPress={onPress} onDrag={onDrag}>
      {c.kind === 'page' ? <>
        <Row w="fill" h={head} gap={small ? 5 : 8} pad={[pad, 0]}>{!small && <Icon name={c.icon} size={15} color="muted" />}<Text size={size} weight={600} lines={1} grow>{c.title}</Text>{c.mark ? <Dot tone="bad" size={8} /> : !small && w > up(160) && <Text size="xs" color="muted">{ago(c.page.opened_ms)}</Text>}</Row>
        <Preview page={c.page.path ?? ''} w={w - 2} h={h - head - 2} view={[960, Math.round(960 * (h - head - 2) / (w - 2))]}><Cover name={c.title} w={w - 2} h={h - head - 2} /></Preview>
      </> : (
        <Row w="fill" h="fill" gap={small ? 6 : 12} pad={[pad, 0]}>
          {!flip && mark}
          <Col grow gap={1}><Text size={c.kind === 'place' && !small ? 15 : size} weight={600} lines={1}>{c.title}</Text>{!small && c.about && <Text size={up(12)} color={c.mark ? 'warn' : 'muted'} lines={1}>{c.about}</Text>}</Col>
          {c.mark && small && <Dot tone="warn" size={7} />}{flip && mark}
        </Row>
      )}
    </Col>
  )
}

// The whole plane in a corner: every card, and what is on screen now.
function Small({ plane, view, w, h, onGo }) {
  const xs = plane.cards.map(c => c.x), ys = plane.cards.map(c => c.y), x0 = Math.min(...xs) - 160, y0 = Math.min(...ys) - 130, k = Math.min(w / (Math.max(...xs) + 160 - x0), h / (Math.max(...ys) + 130 - y0)), ox = (w - (Math.max(...xs) + 160 - x0) * k) / 2, oy = (h - (Math.max(...ys) + 130 - y0) * k) / 2
  return (
    <Draw w={w} h={h} radius={8} bg="#ffffffd9" label="Map of the plane" onPress={e => onGo((e.x - ox) / k + x0, (e.y - oy) / k + y0)}>
      {plane.cards.map(c => <Rect key={c.id} x={ox + (c.x - c.w / 2 - x0) * k} y={oy + (c.y - c.h / 2 - y0) * k} w={c.w * k} h={c.h * k} r={1.5} fill={c === plane.cur ? 'accent' : c.kind === 'page' ? '#7d8580' : '#adb4af'} />)}
      {view && <Rect x={ox + (view.x - view.w / 2 - x0) * k} y={oy + (view.y - view.h / 2 - y0) * k} w={view.w * k} h={view.h * k} r={2} stroke={INK} strokeW={1.5} />}
    </Draw>
  )
}

const Pill = ({ children, ...rest }) => <Row w="hug" h={44} gap={2} pad={[5, 0]} radius={12} bg="surface" shadow={LIFT} {...rest}>{children}</Row>
const Knob = ({ icon, label, on, tone, off, onPress }) => <Stack w={screen.narrow ? 44 : 36} h={screen.narrow ? 44 : 34} align="center" justify="center" radius={8} bg={on ? 'raised' : undefined} hover={off ? undefined : { bg: 'raised' }} label={label} tip={label} onPress={off ? undefined : onPress}><Icon name={icon} size={18} color={tone ?? (off ? 'line' : 'text')} /></Stack>

function Plane({ frame }) {
  const plane = usePlane(frame), { cards, cur } = plane, here = useRecord('session', 'this'), phone = frame.phone, W = screen.width, H = screen.height, far = frame.browse
  const [zoom, setZoom] = useState(() => (phone ? 1 : Math.max(0, ZOOMS.findLastIndex(k => (Math.max(...cards.map(c => c.x)) - Math.min(...cards.map(c => c.x)) + CARD) * k < W - 40))))
  const [look, setLook] = useState(null) // the middle of what is on screen, from afar
  const [pan, setPan] = useState({ x: 0, y: 0 }) // how far the near card was pushed aside
  const [held, setHeld] = useState(null)
  const [pick, setPick] = useState('')
  useEffect(() => { setPan({ x: 0, y: 0 }); setLook(null); setPick('') }, [cur.id])
  // From afar the first time, all of it is on screen when it fits.
  const z = ZOOMS[zoom], xs = cards.map(c => c.x), ys = cards.map(c => c.y), whole = { x: (Math.min(...xs) + Math.max(...xs)) / 2, y: (Math.min(...ys) + Math.max(...ys)) / 2 }
  const v = look ?? ((Math.max(...xs) - Math.min(...xs) + CARD) * z < W ? whole : { x: cur.x + (phone ? 143 : 120), y: phone ? whole.y : cur.y + 120 }), at = c => ({ x: W / 2 + (c.x - v.x) * z, y: (H - 40) / 2 + (c.y - v.y) * z })
  const mx = phone ? 12 : 74, top = phone ? 12 : 40, foot = phone ? 70 : 68, sw = W - mx * 2, sh = H - top - (frame.bar && phone ? 8 : foot), dock = frame.docked ? Math.min(400, sw * 0.42) : 0
  const high = frame.room(sh - (phone ? 48 : 42))
  const near = c => { const dx = c.x - cur.x, dy = c.y - cur.y, push = (d, room, wide) => d + Math.sign(d) * Math.max(0, room / 2 - wide.b / 2) * Math.min(1, Math.abs(d) / ((wide.a + wide.b) / 2)); return { x: W / 2 + push(dx, sw, { a: c.w, b: cur.w }) + pan.x, y: top + sh / 2 + push(dy, sh, { a: c.h, b: cur.h }) + pan.y } }
  const slide = e => { if (e.phase === 'start') { setHeld(far ? v : pan); return } const from = held ?? (far ? v : pan); if (far) setLook({ x: from.x - e.dx / z, y: from.y - e.dy / z }); else setPan({ x: from.x + e.dx, y: from.y + e.dy }); if (e.phase === 'end') setHeld(null) }
  const carry = c => e => { if (e.phase === 'start') { setHeld({ x: c.x, y: c.y }); setLook(v); return } const from = held ?? c; plane.move(c, from.x + e.dx / z, from.y + e.dy / z); if (e.phase === 'end') setHeld(null) }
  // Keys, from afar: the arrows go to the next card that way, enter opens it.
  const chosen = cards.find(c => c.id === pick) ?? cur, step = (x, y) => { if (!far) return; const best = cards.filter(c => c !== chosen && (c.x - chosen.x) * x + (c.y - chosen.y) * y > 20).sort((a, b) => way(a) - way(b))[0]; function way(c) { const dx = c.x - chosen.x, dy = c.y - chosen.y; return Math.abs(dx) * (x ? 1 : 2.5) + Math.abs(dy) * (y ? 1 : 2.5) } if (best) { setPick(best.id); setLook({ x: best.x, y: best.y }) } }
  useKey('left', () => step(-1, 0)); useKey('right', () => step(1, 0)); useKey('up', () => step(0, -1)); useKey('down', () => step(0, 1))
  useKey('enter', () => far && plane.open(chosen)); useKey('escape', () => far && frame.setBrowse(false))
  useCommands(frame, [{ id: 'side', title: far ? 'Back to the page' : 'See all cards', icon: 'grid', keys: 'mod+b', also: 'overview zoom out canvas', run: () => frame.setBrowse(!far) }])
  const size = by => { if (!far) { if (by < 0) frame.setBrowse(true); return } if (by > 0 && zoom === 3) { plane.open(chosen); return } setLook(v); setZoom(Math.max(0, Math.min(3, zoom + by))) }
  // The wheel moves over the plane, and two fingers that spread go closer. A page in front keeps the wheel for itself.
  const spread = useRef(1), roll = e => {
    if (e.zoom !== 1) { spread.current *= e.zoom; if (spread.current > 1.3 || spread.current < 0.77) { size(spread.current > 1 ? 1 : -1); spread.current = 1 } return }
    if (far) setLook({ x: v.x + e.dx / z, y: v.y + e.dy / z }); else setPan({ x: pan.x - e.dx, y: pan.y - e.dy })
  }
  const out = far ? 'Back to the open card' : 'Pages and chats on the plane'
  const envs = <Stack w="hug"><Row h={phone ? 44 : 34} gap={9} pad={[10, 0]} radius={8} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={17} /><Text size="md" weight={600} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
  const wait = plane.asks > 0 && <Row h={phone ? 44 : 34} pad={[12, 0]} radius={8} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Text size="sm" weight={600} color="onAccent" lines={1}>{plane.asks === 1 ? 'One question' : `${plane.asks} questions`}</Text></Row>
  return (
    <Stack w="fill" h={H} bg={PLANE} color={INK} clip={!frame.menu && !frame.over}>
      <Stack x={0} y={0} w={W} h={H} clip onWheel={far ? roll : undefined}>
        <Stack x={0} y={0} w={W} h={H} cursor="grab" onWheel={far ? undefined : roll} onDrag={slide} label="The plane: drag to move over it"><Dots w={W} h={H} x={far ? W / 2 - v.x * z : pan.x} y={far ? H / 2 - v.y * z : pan.y} /></Stack>
        {far && [['Vampi', PLACES.map(p => p[0])], ['Pages', cards.filter(c => c.kind === 'page').map(c => c.id)], ['Chats', cards.filter(c => c.kind === 'chat').map(c => c.id)]].map(([t, ids]) => { const own = cards.filter(c => ids.includes(c.id)); if (!own.length) return null; const p = at({ x: Math.min(...own.map(c => c.x - c.w / 2)), y: Math.min(...own.map(c => c.y - c.h / 2)) }); return <Text key={t} x={Math.round(p.x)} y={Math.round(p.y - 26 - 22 * z)} font="grotesk" size={Math.round(18 + 12 * z)} weight={600} leading={1} lines={1} color={INK}>{t}</Text> })}
        {cards.filter(c => far || c !== cur).map(c => { const p = far ? at(c) : near(c); return p.x < -200 || p.x > W + 200 || p.y < -200 || p.y > H + 200 ? null : <PlaneCard key={c.id} c={c} {...p} z={far ? z : 1} on={far && c === chosen} tip={!far} flip={!far && c.x < cur.x} onPress={() => plane.open(c)} onDrag={far ? carry(c) : undefined} /> })}
      </Stack>
      {!far && (
        <Row key="near" x={mx + pan.x} y={top + pan.y} w={sw} h={sh} gap={phone ? 0 : 14} align="stretch">
          <Col w={sw - (dock ? dock + 14 : 0)} h={sh} gap={0} bg="surface" radius={12} shadow="pop" clip={!frame.menu} enter="pop">
            <Row w="fill" h={phone ? 48 : 42} gap={2} pad={[phone ? 4 : 5, 0]} border="line" borders="b">
              <Stack w="hug"><Row h={phone ? 44 : 32} gap={9} pad={[10, 0]} radius={8} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Icon name={cur.kind === 'chat' ? 'chat' : cur.icon} size={16} color="accent" /><Text size={up(phone ? 16 : 14)} weight={600} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={13} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
              <Row grow h="fill" cursor="grab" onDrag={slide} label="Move the card aside" />
              {!phone && <><Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />{frame.at !== 'chat' && <Knob icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat beside the page'} on={frame.docked} onPress={frame.toggleChat} />}</>}
              <Knob icon="minimize" label={phone ? 'Step back to the plane' : out} onPress={() => frame.setBrowse(true)} />
            </Row>
            <OfflineBar /><PageTrouble page={frame.at} />
            <Outlet w={sw - (dock ? dock + 14 : 0)} h={high} radius={[0, 0, 12, 12]} />
            <TryBar />
            {frame.bar && <Col w="fill" pad={phone ? 0 : [0, 10, 10, 10]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
          </Col>
          {dock > 0 && <Col w={dock} h={sh} gap={0} bg="surface" radius={12} shadow="pop" clip enter="slide"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
        </Row>
      )}
      {!(phone && frame.bar) && (phone ? (
        <Col x={0} y={H - 62} w={W} align="center"><Pill>
          <Knob icon={far ? 'maximize' : 'layout'} label={out} on={far} onPress={() => frame.setBrowse(!far)} />{far && <><Knob icon="minus" label="Further away" off={zoom === 0} onPress={() => size(-1)} /><Knob icon="plus" label="Closer" onPress={() => size(1)} /></>}
          <Knob icon="search" label="Search" onPress={() => frame.setOver('search')} />{!far && <><Knob icon="edit" label="Change this page" onPress={() => frame.setBar(true)} /><Knob icon="chat" label={plane.waits ? 'A chat needs you' : 'Chats'} tone={plane.waits ? 'accent' : undefined} onPress={() => frame.go('chat', {})} /></>}<Knob icon="undo" label="Undo the last change" onPress={() => app.do('undo')} />{!far && wait}
        </Pill></Col>
      ) : (
        <Row x={16} y={H - 56} w={W - 32} h={44} gap={10}>
          <Pill>{envs}</Pill>
          <Pill><Knob icon="minus" label={far ? 'Further away' : out} off={far && zoom === 0} onPress={() => size(-1)} /><Row h={34} w={104} justify="center" radius={8} hover={{ bg: 'raised' }} label={out} onPress={() => frame.setBrowse(!far)}><Text size="sm" weight={500} lines={1}>{far ? `${Math.round(z * 100)} percent` : 'Close up'}</Text></Row><Knob icon="plus" label="Closer" off={!far} onPress={() => size(1)} />{far && plane.tidy && <Knob icon="grid" label="Put every card back in its row" onPress={plane.tidy} />}</Pill>
          <Space />
          <Pill>{wait}<Knob icon="search" label="Search" onPress={() => frame.setOver('search')} /><Knob icon="plus" label="New chat" onPress={frame.newChat} /><Knob icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /></Pill>
        </Row>
      ))}
      {far && !phone && <Col x={W - 236} y={H - 214} w="hug"><Small plane={plane} w={220} h={144} view={{ ...v, w: W / z, h: H / z }} onGo={(x, y) => setLook({ x, y })} /></Col>}
      {far && phone && <Row x={12} y={12} w={W - 24} h={44} justify="between"><Pill pad={[2, 0]}>{envs}</Pill>{wait}</Row>}
    </Stack>
  )
}
export function WideFrame({ frame }) { return <Plane frame={frame} /> }
export function PhoneFrame({ frame }) { return <Plane frame={frame} /> }

// ---- parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'muted', hover: { bg: 'raised', color: 'text' } }, danger: { bg: 'bad/10', color: 'bad', hover: { bg: 'bad/20' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 40) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 10 : s.control.pad) : 0, 0]} gap={7} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} />}</Row>
}

// Home is a small plane of its own: cards of different sizes, set loosely beside each other.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, W = screen.width, pad = phone ? 12 : 28, cols = phone ? 1 : W >= 900 ? 3 : 2, gap = phone ? 12 : 18, each = Math.floor((W - pad * 2 - gap * (cols - 1)) / cols), high = phone ? undefined : Math.round(each * 0.62)
  const card = (key, kids, more) => <Col key={key} w="fill" gap={12} pad={18} radius={10} bg="surface" shadow={LIFT} {...more}>{kids}</Col>
  const line = (key, mark, title, about, go) => <Row key={key} w="fill" minH={phone ? 46 : 40} gap={12} pad={[8, 4]} radius={6} hover={{ bg: 'raised' }} label={title} onPress={go}><Stack w={16} align="center">{mark}</Stack><Col grow><Text size="sm" weight={500} lines={1}>{title}</Text></Col><Text size="xs" color="muted" lines={1} maxW={110}>{about}</Text></Row>
  const shot = (p, h) => <Col key={p.id} w="fill" gap={0} radius={10} bg="surface" shadow={LIFT} clip hover={{ opacity: 0.93 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Preview page={p.path ?? ''} w={each} h={h} view={phone ? [390, Math.round(390 * h / each)] : [960, Math.round(960 * h / each)]}><Cover name={p.title} w={each} h={h} /></Preview><Row w="fill" h={42} gap={9} pad={[14, 0]}><Icon name={p.icon ?? 'file'} size={15} color="muted" /><Text size="sm" weight={600} lines={1} grow>{p.title}</Text><Text size="xs" color="muted">{ago(p.opened_ms)}</Text></Row></Col>
  const ask = able ? <Col key="ask" w="fill" gap={14} pad={phone ? 18 : 22} radius={10} bg="accent" color="onAccent" shadow={LIFT}><Text font="grotesk" size={phone ? 26 : 30} weight={600} leading={1.1} color="onAccent">What do you want to make?</Text><Entry w="fill" lines={3} focus={!phone} size={16} label="Ask for anything" placeholder="A page, a change to one, an answer, or something to do" value={words} onChange={setWords} onEnter={send} /><Row w="fill" justify="end"><Row h={phone ? 44 : 36} pad={[18, 0]} radius={8} bg="onAccent" label="Ask" onPress={send}><Text size="sm" weight={600} color="accent">Ask</Text></Row></Row></Col> : <SetUp key="ask" agents={agents} />
  const wait = asks[0] && card('question', <><Question ask={asks[0]} />{asks.length > 1 && <Button size="sm" kind="quiet" onPress={() => app.open('questions')}>{`All ${asks.length} questions`}</Button>}</>)
  const now_ = (working.length > 0 || trouble.length > 0) && card('now', <><Text weight={600}>Going on</Text><Col w="fill" gap={0}>{working.map(c => line(c.id, <Spinner size={14} color="accent" />, c.title, c.activity || 'Working', () => app.open('chat', { chat: c.id })))}{trouble.map(t => line(t.id, <Icon name="alert" size={15} color="bad" />, t.title, 'Failed', () => app.open('settings', { section: 'automations', item: t.id })))}</Col></>)
  const talk = card('chats', <><Row w="fill"><Text weight={600} grow>Chats</Text><Button size="sm" kind="quiet" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button></Row><Col w="fill" gap={0}>{chats.slice(0, 6).map(c => line(c.id, <Icon name="chat" size={14} color={c.unread ? 'accent' : 'muted'} />, c.title || 'New chat', c.unread ? 'New answer' : ago(c.at_ms), () => app.open('chat', { chat: c.id })))}{!chats.length && <Text size="sm" color="muted">No chats yet.</Text>}</Col></>)
  const more = card('library', <><Text weight={600}>{pages.length ? 'Something else?' : 'Start with an app'}</Text><Text size="sm" color="muted">The library has apps to keep and change.</Text><Row><Button onPress={() => app.open('library')}>Open the library</Button></Row></>)
  const shots = pages.slice(0, phone ? 4 : 5).map((p, i) => shot(p, phone ? 190 : i % 2 ? Math.round(high * 0.8) : high)), piles = cols === 1 ? [[ask, wait, now_, ...shots, talk, more]] : cols === 2 ? [[ask, now_, talk, more], [wait, ...shots]] : [[ask, shots[1], now_, shots[4]], [shots[0], talk, shots[3]], [wait, shots[2], more]]
  return (
    <Stack w="fill" minH={screen.height} bg="#dfe2df">
      <Row w="fill" gap={gap} pad={[pad, pad, 48, pad]} align="start">{piles.map((l, i) => <Col key={i} w={each} gap={gap} pad={[phone ? 0 : [0, 34, 14][i], 0, 0, 0]}>{l}</Col>)}</Row>
    </Stack>
  )
}
