// A desktop: icons, a bar, and pages in windows that are moved, sized and put in front of each other.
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
  title: 'Desk', about: 'A desktop with icons, a bar and windows to move', dark: false,
  colors: { bg: '#f8f8f5', surface: '#ffffff', raised: '#e7ebe6', line: '#a9b4ae', text: '#17211d', muted: '#3f4c46', accent: '#1d5c4d', onAccent: '#ffffff', good: '#1f6b3f', warn: '#7d5200', bad: '#a92b1c' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 11, sm: 13, md: 13, lg: 15, xl: 18, title: 21, hero: 34 }, weights: { title: 650, label: 500 },
  radius: { control: 5, card: 4, pill: 5 }, control: { h: 30, touch: 44, pad: 13 }, card: { bg: 'surface', border: 'line', pad: 14, shadow: null },
  shadow: { card: { y: 1, blur: 2, color: '#17211d22' }, pop: { y: 14, blur: 34, color: '#0d1a1555' } }, chart: ['accent', '#c0622b', '#48708f', '#8a7a1f', '#7c4f86', '#4f8a72'],
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const GROUND = '#a9beb4', RINGS = '#9ab1a6', BAR = 44
const FIXED = [['home', 'home', 'Start'], ['chat', 'chat', 'Chats'], ['library', 'grid', 'Library'], ['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']]
const iconOf = (id, pages) => FIXED.find(f => f[0] === id)?.[1] ?? pages.find(p => p.id === id)?.icon ?? 'file'
const nameOf = (id, pages) => FIXED.find(f => f[0] === id)?.[2] ?? pages.find(p => p.id === id)?.title ?? id.split('/').pop()

function Ground({ w, h }) {
  const s = [[0.78, 0.2, 7], [0.16, 0.92, 6]]
  return <Draw w={w} h={h} x={0} y={0} bg={GROUND}>{s.flatMap(([x, y, n], k) => Array.from({ length: n }, (_, i) => <Circle key={`${k}.${i}`} cx={w * x} cy={h * y} r={50 + i * 62} stroke={RINGS} strokeW={18} />))}</Draw>
}

function DeskIcon({ icon, title, on, mark, w = 88, onPress }) {
  return (
    <Col w={w} h={80} align="center" justify="center" gap={6} radius={6} hover={{ bg: '#ffffff44' }} label={title} onPress={onPress}>
      <Stack w={40} h={36} align="center" justify="center" radius={7} bg={on ? 'accent' : 'surface'} border={on ? 'accent' : '#5d7268'} shadow={{ y: 2, blur: 4, color: '#17211d33' }}>
        <Icon name={icon} size={19} color={on ? 'onAccent' : 'text'} />
        {mark && <Col x={33} y={-4} w={11} h={11} radius={6} bg="warn" border="surface" borderW={2} />}
      </Stack>
      <Text size={up(12)} weight={600} align="center" lines={1} color="#10201a">{title}</Text>
    </Col>
  )
}

const Knob = ({ icon, label, front, onPress }) => (
  <Stack w={26} h={22} align="center" justify="center" radius={4} hover={{ bg: front ? '#ffffff33' : 'line' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={13} stroke={2} color={front ? 'onAccent' : 'muted'} /></Stack>
)

function Window({ frame, title, icon, x, y, w, h, front, menu, onFront, onDrag, onSize, onLow, onFull, onClose, children }) {
  return (
    <Col x={x} y={y} w={w} h={h} gap={0} bg="surface" border={front ? '#123a31' : '#6d8278'} radius={7} shadow={front ? 'pop' : { y: 5, blur: 14, color: '#0d1a1533' }} clip={!menu}>
      <Row w="fill" h={32} gap={2} pad={[4, 0, 4, 10]} bg={front ? 'accent' : 'raised'} radius={[6, 6, 0, 0]}>
        <Row grow h="fill" gap={8} cursor="move" onDrag={onDrag} onPress={onFront} label={`${title}: window`}>
          <Icon name={icon} size={14} color={front ? 'onAccent' : 'muted'} /><Text size="md" weight={600} lines={1} color={front ? 'onAccent' : 'muted'}>{title}</Text>
        </Row>
        {menu && <Stack w="hug"><Knob icon="more" label={`${title}: page menu`} front={front} onPress={() => frame.setMenu(frame.menu ? '' : 'main')} />{frame.menu && <PageMenu frame={frame} />}</Stack>}
        {menu && <Knob icon="edit" label="Change this page" front={front} onPress={() => frame.setBar(!frame.bar)} />}
        {onLow && <Knob icon="minus" label={`Put ${title} away`} front={front} onPress={onLow} />}
        {onFull && <Knob icon="maximize" label={`Make ${title} fill the desk`} front={front} onPress={onFull} />}
        <Knob icon="close" label={`Close ${title}`} front={front} onPress={onClose} />
      </Row>
      {children}
      {onSize && <Stack x={w - 20} y={h - 20} w={18} h={18} cursor="nwse-resize" onDrag={onSize} label={`Size of ${title}`}><Draw w={18} h={18}>{[6, 10, 14].map(k => <Line key={k} x1={16} y1={k} x2={k} y2={16} stroke="muted" strokeW={1.2} />)}</Draw></Stack>}
    </Col>
  )
}

// Where a window stands when it is opened first: each a little further than the one before.
const place = (id, n, W, H, left) => id === 'chat' ? { id, x: W - 470, y: 118, w: 440, h: Math.min(660, H - 150) } : { id, x: left + n % 6 * 34, y: 26 + n % 6 * 30, w: Math.min(960, W - left - 100), h: Math.min(720, H - 100) }

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', keys: 'mod+b' }])
  const { pages, waits, busy, asks, pathOf } = usePlaces(), W = screen.width, H = screen.height - BAR, at = frame.at
  const list = [...FIXED.map(([id, icon, title]) => ({ id, icon, title })), ...pages], per = Math.max(1, Math.floor((H - 16) / 84)), left = 24 + Math.min(3, Math.ceil(list.length / per)) * 92
  const [wins, setWins] = useState(() => { const last = [...pages].sort((a, b) => (b.opened_ms ?? 0) - (a.opened_ms ?? 0)).find(p => p.id !== at); return [last && place(last.id, 0, W, H, left), at !== 'chat' && place('chat', 1, W, H, left)].filter(Boolean) })
  const [held, setHeld] = useState(null)
  const [side, setSide] = useState({ x: W - 440, y: 40 })
  const all = wins.some(w => w.id === at) ? wins : [...wins, place(at, wins.length, W, H, left)], mine = all.find(w => w.id === at)
  useEffect(() => { setWins([...all.filter(w => w.id !== at), { ...mine, low: false, params: { ...app.params } }]) }, [at])
  const set = (id, f) => setWins(all.map(w => w.id === id ? { ...w, ...f } : w)), go = w => (w.id === at ? set(at, { low: false }) : frame.go(w.id, w.params))
  const shut = id => { const next = all.filter(w => w.id !== id && !w.low); if (id !== at) setWins(all.filter(w => w.id !== id)); else if (next.length) { setWins(all.filter(w => w.id !== id)); go(next[next.length - 1]) } else set(id, { low: true }) }
  const drag = (w, what) => e => {
    if (e.phase === 'start') { setHeld({ x: w.x, y: w.y, w: w.w, h: w.h }); return }
    const from = held ?? w
    if (what === 'size') set(w.id, { w: Math.max(340, from.w + e.dx), h: Math.max(220, from.h + e.dy), full: false }); else set(w.id, { x: Math.max(60 - w.w, Math.min(W - 60, from.x + e.dx)), y: Math.max(0, Math.min(H - 40, from.y + e.dy)), full: false })
    if (e.phase === 'end') setHeld(null)
  }
  const order = [...all.filter(w => w.id !== at), mine].filter(w => !w.low)
  return (
    <Col w="fill" h="fill" gap={0}>
      <Stack w="fill" h={H}>
        <Ground w={W} h={H} />
        {list.map((p, i) => <Col key={'icon-' + p.id} x={12 + Math.floor(i / per) * 92} y={12 + i % per * 84} w={88}><DeskIcon icon={p.icon ?? 'file'} title={p.title} on={p.id === at} mark={p.broken || (p.id === 'chat' && waits)} onPress={() => go(all.find(w => w.id === p.id) ?? p)} /></Col>)}
        {order.map(w => {
          const front = w.id === at, title = front ? frame.title === 'Home' ? 'Start' : frame.title : nameOf(w.id, pages), box = w.full ? { x: 0, y: 0, w: W, h: H } : { x: Math.min(w.x, W - 60), y: Math.min(w.y, H - 40), w: Math.min(w.w, W), h: Math.min(w.h, H) }
          return (
            <Window key={w.id} frame={frame} title={title} icon={iconOf(w.id, pages)} {...box} front={front} menu={front} onFront={() => !front && go(w)} onDrag={drag(w)} onSize={w.full ? undefined : drag(w, 'size')} onLow={() => set(w.id, { low: true })} onFull={() => set(w.id, { full: !w.full })} onClose={() => shut(w.id)}>
              {front && <><OfflineBar /><PageTrouble page={at} /></>}
              <Outlet key="page" page={front && app.page.id.includes('/') ? app.page.id : pathOf(w.id)} params={front ? app.params : w.params} keys={front} w={box.w - 2} h={front ? 'fill' : box.h - 34}><Row pad={24}><Spinner /></Row></Outlet>
              {front && <TryBar />}
              {front && frame.bar && <Col w="fill" pad={[0, 8, 8, 8]} bg="raised"><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
            </Window>
          )
        })}
        {frame.docked && (
          <Window key="beside" frame={frame} title={`Chat about ${frame.title}`} icon="chat" x={side.x} y={side.y} w={410} h={Math.min(700, H - side.y - 10)} front onDrag={e => { if (e.phase === 'start') setHeld(side); else setSide({ x: Math.max(0, Math.min(W - 80, (held ?? side).x + e.dx)), y: Math.max(0, Math.min(H - 240, (held ?? side).y + e.dy)) }) }} onClose={() => frame.setDock(false)}>
            <Col w="fill" h="fill" bg="bg"><Chat docked chat={frame.chat} about={{ id: at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>
          </Window>
        )}
      </Stack>
      <DeskBar frame={frame} asks={asks} waits={waits} busy={busy}>
        {all.map(w => <BarWindow key={w.id} icon={iconOf(w.id, pages)} title={nameOf(w.id, pages)} on={w.id === at && !w.low} low={w.low} onPress={() => (w.id === at && !w.low ? set(at, { low: true }) : go(w))} />)}
      </DeskBar>
    </Col>
  )
}

const BarWindow = ({ icon, title, on, low, onPress }) => (
  <Row h={30} maxW={170} gap={7} pad={[10, 0]} radius={5} bg={on ? 'surface' : undefined} border={on ? 'line' : '#a9b4ae00'} hover={{ bg: 'surface' }} label={title} onPress={onPress}><Icon name={icon} size={14} color={on ? 'accent' : 'muted'} /><Text size={up(12)} weight={on ? 600 : 500} lines={1} color={low ? 'muted' : 'text'}>{title}</Text></Row>
)

function DeskBar({ frame, asks, busy, children }) {
  const here = useRecord('session', 'this'), at = useNow(20000)
  return (
    <Row w="fill" h={BAR} gap={6} pad={[8, 0]} bg="#dfe6e0" border="#6d8278" borders="t">
      <Stack w="hug">
        <Row h={32} gap={8} pad={[10, 0]} radius={5} bg="accent" label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={15} color="onAccent" /><Text size="md" weight={600} color="onAccent" lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="#ffd27a" size={8} />}</Row>
        {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
      </Stack>
      <Col w={1} h={24} bg="line" />
      <Scroll dir="x" grow h={34} gap={4} align="center">{children}</Scroll>
      {asks > 0 && <Button size="sm" bg="warn" color="onAccent" border="warn" onPress={() => frame.go('questions')}>{asks === 1 ? 'One question' : `${asks} questions`}</Button>}
      {busy && <Spinner size={15} />}
      <Button kind="quiet" size="sm" icon="search" label="Search" tip="Search (mod+k)" onPress={() => frame.setOver('search')} />
      <Button kind="quiet" size="sm" icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat beside this page'} tip="Chat about this page (mod+j)" onPress={frame.toggleChat} />
      <Button kind="quiet" size="sm" icon="undo" label="Undo the last change" tip="Undo the last change" onPress={() => app.do('undo')} />
      <Text size="md" weight={600}>{clock(at)}</Text><Space w={4} />
    </Row>
  )
}

// On a phone each window fills the screen, and the desk with its icons lies under it.
export function PhoneFrame({ frame }) {
  const { pages, waits, asks } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, desk = frame.browse, each = Math.floor((W - 24) / 4)
  return (
    <Col w="fill" h="fill" gap={0} bg={GROUND}>
      {desk ? (
        <Stack w="fill" h="fill">
          <Ground w={W} h={screen.height} />
          <Scroll w="fill" h="fill" gap={14} pad={[14, 12, 20, 12]}>
            <Stack w="hug">
              <Row h={44} gap={9} pad={[14, 0]} radius={6} bg="accent" label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver('environments')}><Logo size={17} color="onAccent" /><Text size="lg" weight={600} color="onAccent">{here?.env_name ?? 'Vampi'}</Text><Icon name="chevron-down" size={14} color="onAccent" /></Row>
              {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
            </Stack>
            {asks > 0 && <Row w="fill" h={48} gap={10} pad={[14, 0]} radius={6} bg="surface" border="warn" borderW={1.5} label="Open questions" onPress={() => frame.go('questions')}><Icon name="help" size={18} color="warn" /><Text weight={600} grow>{asks === 1 ? 'One question waits for you' : `${asks} questions wait for you`}</Text><Icon name="chevron-right" size={16} color="muted" /></Row>}
            <Grid cols={4} gap={[0, 10]}>{[...FIXED.map(([id, icon, title]) => ({ id, icon, title })), ...pages].map(p => <DeskIcon key={p.id} w={each} icon={p.icon ?? 'file'} title={p.title} on={p.id === frame.at} mark={p.broken || (p.id === 'chat' && waits)} onPress={() => frame.go(p.id)} />)}</Grid>
          </Scroll>
        </Stack>
      ) : (
        <Col w="fill" h="fill" pad={[6, 6, 0, 6]}>
          <Col w="fill" h="fill" gap={0} radius={[8, 8, 0, 0]} border="#123a31" bg="surface">
            <Row w="fill" h={44} pad={[0, 2, 0, 12]} gap={2} bg="accent" radius={[7, 7, 0, 0]}>
              <Icon name={iconOf(frame.at, pages)} size={16} color="onAccent" /><Space w={6} /><Text size="lg" weight={600} color="onAccent" lines={1} grow>{frame.title === 'Home' ? 'Start' : frame.title}</Text>
              <Stack w="hug"><PhoneKnob icon="more" label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')} />{frame.menu && <PageMenu frame={frame} />}</Stack>
              <PhoneKnob icon="close" label="Close, and show the desk" onPress={() => frame.setBrowse(true)} />
            </Row>
            <OfflineBar /><PageTrouble page={frame.at} />
            <Outlet w={W - 14} h="fill" />
            <TryBar />
            {frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
          </Col>
        </Col>
      )}
      {!frame.bar && (
        <Row w="fill" h={56} gap={4} pad={[6, 0]} bg="#dfe6e0" border="#6d8278" borders="t">
          <BarTab icon="layout" title="Desk" on={desk} onPress={() => frame.setBrowse(!desk)} /><BarTab icon="search" title="Search" onPress={() => frame.setOver('search')} /><BarTab icon="edit" title="Change" onPress={() => { frame.setBrowse(false); frame.setBar(true) }} />
          <BarTab icon="chat" title={waits ? 'Needs you' : 'Chats'} on={!desk && frame.at === 'chat'} mark={waits} onPress={() => frame.go('chat', {})} /><BarTab icon="undo" title="Undo" onPress={() => app.do('undo')} />
        </Row>
      )}
    </Col>
  )
}
const PhoneKnob = ({ icon, label, onPress }) => <Stack w={42} h={42} align="center" justify="center" label={label} onPress={onPress}><Icon name={icon} size={18} color="onAccent" stroke={2} /></Stack>
const BarTab = ({ icon, title, on, mark, onPress }) => <Col grow h={46} align="center" justify="center" gap={3} radius={6} bg={on ? 'surface' : undefined} border={on ? 'line' : '#a9b4ae00'} label={title} onPress={onPress}><Icon name={icon} size={18} color={mark ? 'warn' : on ? 'accent' : 'text'} /><Text size="xs" weight={600} lines={1} color={mark ? 'warn' : 'text'}>{title}</Text></Col>

// ---- parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 4, md: s.control.h, lg: s.control.h + 8 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted', border: 'line' } : {
    primary: { bg: 'accent', color: 'onAccent', border: 'accent', hover: { opacity: 0.9 } }, plain: { bg: 'surface', color: 'text', border: 'line', shadow: { y: 1, blur: 0, color: '#17211d33' }, hover: { bg: 'raised' } },
    outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'muted', hover: { bg: 'line/50', color: 'text' } }, danger: { bg: 'surface', color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return (
    <Row h={screen.narrow ? Math.max(high, 40) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 10 : s.control.pad) : 0, 0]} gap={7} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>
      {icon && <Icon name={icon} size={15} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={15} />}
    </Row>
  )
}

// The start window: files as in a cabinet, and what waits beside them.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, wide = screen.width >= 760
  const head = (a, b, c) => <Row w="fill" h={26} pad={[12, 0]} gap={12} bg="raised" border="line" borders="b"><Text size="xs" weight={600} color="muted" grow>{a}</Text>{wide && <Text size="xs" weight={600} color="muted" w={220}>{b}</Text>}<Text size="xs" weight={600} color="muted" w={76}>{c}</Text></Row>
  const file = (key, icon, title, about, when, go, end) => <Row key={key} w="fill" h={phone ? 46 : 32} pad={[12, 0]} gap={12} hover={{ bg: 'raised' }} label={title} onPress={go}><Row grow gap={10}><Icon name={icon} size={16} color="accent" /><Text size="sm" weight={500} lines={1}>{title}</Text>{end}</Row>{wide && <Text size="sm" color="muted" lines={1} w={220}>{about}</Text>}<Text size="xs" color="muted" w={76} lines={1}>{when}</Text></Row>
  const box = (title, end, kids) => <Col w="fill" gap={0} border="line" bg="surface" radius="card" clip><Row w="fill" h={34} pad={[12, 0]}><Text weight={600} grow>{title}</Text>{end}</Row>{kids}</Col>
  return (
    <Col w="fill" pad={phone ? 12 : 18} gap={14}>
      {able ? <Row w="fill" gap={8} align="end"><Row grow minH={phone ? 44 : 36} pad={[12, 7]} bg="surface" border="line" radius="control"><Entry grow lines={words.length > 70 ? 3 : 1} focus={!phone} label="Ask for anything" placeholder={phone ? 'Ask for a page or a change' : 'Ask for a page, a change, an answer, or something to do'} value={words} onChange={setWords} onEnter={send} /></Row><Button kind="primary" h={phone ? 44 : 36} off={!words.trim()} onPress={send}>Ask</Button></Row> : <SetUp agents={agents} />}
      {asks.length > 0 && box(asks.length === 1 ? 'One question waits for you' : `${asks.length} questions wait for you`, asks.length > 1 && <Button size="sm" kind="quiet" onPress={() => app.open('questions')}>All</Button>, <Col w="fill" pad={12} border="line" borders="t"><Question ask={asks[0]} /></Col>)}
      {(working.length > 0 || trouble.length > 0) && box('Going on', null, <Col w="fill" gap={0}>{working.map(c => <Row key={c.id} w="fill" minH={34} pad={[12, 4]} gap={10} border="line" borders="t" label={c.title} onPress={() => app.open('chat', { chat: c.id })}><Spinner size={14} /><Text size="sm" weight={500} lines={1}>{c.title}</Text><Text size="sm" color="muted" lines={1} grow>{c.activity || 'Working'}</Text></Row>)}
        {trouble.map(t => <Row key={t.id} w="fill" minH={34} pad={[12, 4]} gap={10} border="line" borders="t" label={t.title} onPress={() => app.open('settings', { section: 'automations', item: t.id })}><Icon name="alert" size={14} color="bad" /><Text size="sm" weight={500} lines={1}>{t.title}</Text><Text size="sm" color="muted" lines={1} grow>{t.why}</Text></Row>)}</Col>)}
      {box('Pages', <Button size="sm" kind="quiet" onPress={() => app.open('library')}>From the library</Button>, <Col w="fill" gap={0} border="line" borders="t">{head('Name', 'What it is', 'Opened')}{pages.map(p => file(p.id, p.icon ?? 'file', p.title, p.about, ago(p.opened_ms), () => app.open(p.id)))}{!pages.length && <Row pad={12}><Text size="sm" color="muted">Pages you make or keep stand here.</Text></Row>}</Col>)}
      {box('Chats', <Button size="sm" kind="quiet" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>, <Col w="fill" gap={0} border="line" borders="t">{chats.slice(0, 6).map(c => file(c.id, 'chat', c.title || 'New chat', c.page_title ?? '', ago(c.at_ms), () => app.open('chat', { chat: c.id }), c.unread && <Dot label="New answer" />))}{!chats.length && <Row pad={12}><Text size="sm" color="muted">No chats yet.</Text></Row>}</Col>)}
    </Col>
  )
}
