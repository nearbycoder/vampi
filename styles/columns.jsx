// Every thing that is opened stands in a column of its own, to the right of where it was opened from. Columns slide sideways, and are made narrow, wide or put away.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands, ChatState } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Columns', about: 'Each thing opens in a coloured column beside the last', dark: false,
  colors: { bg: '#ffffff', surface: '#ffffff', raised: '#efeff1', line: '#d9d9de', text: '#15151a', muted: '#575760', accent: '#15151a', onAccent: '#ffffff', good: '#1e6b41', warn: '#7a5200', bad: '#b3231b' },
  fonts: { body: 'sans', title: 'condensed' }, sizes: { xs: 12, sm: 13, md: 14, lg: 17, xl: 23, title: 38, hero: 60 }, weights: { title: 600, label: 500 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 36, touch: 46, pad: 14 }, card: { bg: 'raised', border: 'raised', pad: 16, shadow: null },
  shadow: { card: null, pop: { y: 14, blur: 40, color: '#15151a40' } }, chart: ['#15151a', '#ef8a62', '#6fa9d6', '#7fb87a', '#b18fd0', '#e0a92e'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const sized = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
// The colours of columns. A page keeps its own wherever it is named.
const INK = '#15151a', HUES = ['#f7cd4b', '#f29b7b', '#93c6e8', '#a3d39c', '#cdb0e4', '#f3b0c3', '#b9d6cf'], OWN = { home: '#dcdad3', chat: '#93c6e8', library: '#a3d39c', styles: '#cdb0e4', settings: '#c3c7cf', questions: '#f7cd4b' }
const PLACES = [['home', 'home', 'Home'], ['chat', 'chat', 'Chats'], ['library', 'grid', 'Library'], ['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']]
const hueOf = (id, pages) => { const i = pages.findIndex(p => p.id === id); return OWN[id] ?? HUES[i < 0 ? [...id].reduce((n, c) => n + c.charCodeAt(0), 0) % HUES.length : i % HUES.length] }
const iconOf = (id, pages) => PLACES.find(p => p[0] === id)?.[1] ?? pages.find(p => p.id === id)?.icon ?? 'file'
const nameOf = (id, pages) => PLACES.find(p => p[0] === id)?.[2] ?? pages.find(p => p.id === id)?.title ?? id.split('/').pop().replaceAll('-', ' ')
const STRIP = 92, HEAD = 52

// The columns that are open, in their order. What is opened goes to the right of the one in use, unless it has a column already.
function useColumns(frame) {
  const at = frame.at, [cols, setCols] = useState([{ id: at === 'home' ? 'chat' : 'home' }, { id: at }].slice(at === 'home' ? 1 : 0)), [last, setLast] = useState(at)
  const all = cols.some(c => c.id === at) ? cols : [...cols.slice(0, cols.findIndex(c => c.id === last) + 1 || cols.length), { id: at }, ...cols.slice(cols.findIndex(c => c.id === last) + 1 || cols.length)]
  useEffect(() => { setCols(all.map(c => c.id === at ? { ...c, thin: false, params: { ...app.params } } : c).slice(-9)); setLast(at) }, [at])
  const set = (id, f) => setCols(all.map(c => c.id === id ? { ...c, ...f } : c)), show = c => (c.id === at ? set(at, { thin: false }) : frame.go(c.id, c.params))
  const shut = id => { const i = all.findIndex(c => c.id === id), rest = all.filter(c => c.id !== id); if (!rest.length) { frame.go('home'); return } setCols(rest); if (id === at) { setLast(rest[Math.max(0, i - 1)].id); show(rest[Math.max(0, i - 1)]) } }
  return { all, set, show, shut, i: all.findIndex(c => c.id === at) }
}

const Knob = ({ icon, label, on, ink = INK, onPress }) => <Stack w={screen.narrow ? 44 : 32} h={screen.narrow ? 44 : 32} align="center" justify="center" bg={on ? '#15151a22' : undefined} hover={{ bg: `${ink}1f` }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={17} color={ink} stroke={1.9} /></Stack>
const Name = ({ children, size = 23, ...rest }) => <Text font="condensed" size={size} weight={600} leading={1.05} color={INK} {...rest}>{children}</Text>

export function WideFrame({ frame }) {
  const { pages, waits, pathOf } = usePlaces(), t = useColumns(frame), W = screen.width, H = screen.height, side = frame.slim ? 56 : 208, room = W - side, at = frame.at, beside = frame.docked ? 380 : 0
  const [slid, setSlid] = useState(null), [held, setHeld] = useState(null)
  useEffect(() => { setSlid(null) }, [at, frame.docked])
  // The one in use gets the most. The nearest others stay open while there is room, and the rest are strips of their colour.
  const least = beside ? 420 : Math.min(740, room - (t.all.length > 1 ? STRIP : 0)), slim = {}; let left = room - beside - least - t.all.reduce((n, c) => n + (c.id === at ? 0 : c.thin || !c.w ? STRIP : c.w), 0)
  for (const c of [...t.all.slice(0, t.i).reverse(), ...t.all.slice(t.i + 1)]) { slim[c.id] = c.thin || !c.w && left < 340 - STRIP; if (!slim[c.id] && !c.w) left -= 340 - STRIP }
  const thin = c => (c.id === at ? c.thin : slim[c.id]), other = c => (thin(c) ? STRIP : c.w ?? 340), fit = Math.max(Math.min(least, room), room - beside - t.all.reduce((n, c) => n + (c.id === at ? 0 : other(c)), 0))
  const wide = c => (c.id !== at ? other(c) : c.thin ? STRIP : c.w ?? fit)
  let x = 0; const set = t.all.flatMap(c => { const one = { ...c, x, wide: wide(c), thin: thin(c) }; x += one.wide; if (c.id !== at || !beside) return [one]; const chat = { beside: true, id: 'beside', x, wide: beside }; x += beside; return [one, chat] })
  // It slides just so far that the column in use is seen whole, or as far as a person slid it.
  const cur = set.find(c => c.id === at), end = cur.x + cur.wide + beside, most = Math.max(0, x - room), off = Math.max(0, Math.min(most, slid ?? (end > room ? end - room : 0)))
  const slide = e => { if (e.phase === 'start') { setHeld(off); return } setSlid((held ?? off) - e.dx); if (e.phase === 'end') setHeld(null) }
  const size = c => e => { if (e.phase === 'start') { setHeld(c.wide); return } t.set(c.id, { w: Math.max(300, Math.min(room, (held ?? c.wide) + e.dx)) }); if (e.phase === 'end') setHeld(null) }
  useCommands(frame, [{ id: 'side', title: frame.slim ? 'Make the first column wide' : 'Make the first column narrow' }, { id: 'left', title: 'The column to the left', icon: 'arrow-left', keys: 'mod+left', run: () => t.i > 0 && t.show(t.all[t.i - 1]) }, { id: 'right', title: 'The column to the right', icon: 'arrow-right', keys: 'mod+right', run: () => t.i < t.all.length - 1 && t.show(t.all[t.i + 1]) }, { id: 'shut', title: 'Close this column', icon: 'close', keys: 'mod+w', run: () => t.shut(at) }])
  const high = H - (most > 0 ? 14 : 0), body = frame.room(high - HEAD)
  return (
    <Row w="fill" h="fill" gap={0} align="stretch">
      <Index frame={frame} w={side} open={t.all.map(c => c.id)} />
      <Stack w={room} h={H} bg="#efeff1" clip={!frame.menu}>
        {set.map(c => {
          if (c.beside) return <Col key="beside" x={c.x - off} y={0} w={c.wide} h={high} gap={0} bg="surface" border={INK} borders="l" motion={held === null ? 'smooth' : undefined}><Chat docked chat={frame.chat} about={{ id: at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>
          const hue = hueOf(c.id, pages), front = c.id === at, title = front ? frame.title : nameOf(c.id, pages), page = pages.find(p => p.id === c.id), mark = page?.broken || c.id === 'chat' && waits, near = c.x - off < room && c.x + c.wide > off
          if (!near) return null
          if (c.thin) return <Col key={c.id} x={c.x - off} y={0} w={STRIP} h={high} gap={12} pad={[16, 12]} bg={hue} border="#ffffff" borders="r" borderW={2} hover={{ opacity: 0.9 }} label={`${title}: make it wide again`} onPress={() => (front ? t.set(c.id, { thin: false }) : t.show({ ...c, thin: false }))}><Row w="fill"><Icon name={iconOf(c.id, pages)} size={20} color={INK} stroke={1.8} /><Space />{mark && <Col w={9} h={9} radius={5} bg={INK} />}</Row><Name size={19} lines={4}>{title}</Name></Col>
          return (
            <Col key={c.id} x={c.x - off} y={0} w={c.wide} h={high} gap={0} bg="bg" motion={held === null ? 'smooth' : undefined}>
              <Row w="fill" h={HEAD} gap={0} pad={[0, 8, 0, 14]} bg={hue}>
                {front ? <Stack w="hug"><Row h={36} gap={10} label={`${title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Icon name={iconOf(c.id, pages)} size={19} color={INK} stroke={1.8} /><Name lines={1}>{title}</Name><Icon name="chevron-down" size={14} color={INK} stroke={2} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
                  : <Row h={36} gap={10} maxW={c.wide - 90} label={`${title}: go there`} onPress={() => t.show(c)}><Icon name={iconOf(c.id, pages)} size={19} color={INK} stroke={1.8} /><Name lines={1} weight={500}>{title}</Name>{mark && <Col w={9} h={9} radius={5} bg={INK} />}</Row>}
                <Row grow h="fill" minW={12} cursor="grab" label="Slide the columns" onDrag={slide} />
                {front && <><Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />{at !== 'chat' && <Knob icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat in a column beside it'} on={frame.docked} onPress={frame.toggleChat} />}</>}
                {t.all.length > 1 && <Knob icon="collapse" label={`Make ${title} narrow`} onPress={() => t.set(c.id, { thin: true })} />}<Knob icon="close" label={`Close ${title}`} onPress={() => t.shut(c.id)} />
              </Row>
              {front && <><OfflineBar /><PageTrouble page={at} /></>}
              <Outlet key="page" page={front && app.page.id.includes('/') ? app.page.id : pathOf(c.id)} params={front ? app.params : c.params} keys={front} w={c.wide - 1} h={front ? body : high - HEAD}><Row pad={24}><Spinner /></Row></Outlet>
              {front && <TryBar />}{front && frame.bar && <Col w="fill" pad={[0, 10, 10, 10]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
              <Stack x={c.wide - 7} y={HEAD} w={8} h={high - HEAD} align="end" cursor="ew-resize" hover={{ bg: '#15151a1f' }} label={`Width of ${title}`} onDrag={size(c)}><Col w={1} h={high - HEAD} bg="line" /></Stack>
            </Col>
          )
        })}
        {most > 0 && <Row x={0} y={high} w={room} h={14} gap={0} bg="#ffffff">{set.map(c => <Col key={c.id} w={c.wide / x * room} h={14} pad={[4, 1]} label={c.beside ? 'The chat beside it' : `Go to ${nameOf(c.id, pages)}`} onPress={() => (c.beside ? setSlid(most) : t.show(c))}><Col w="fill" h={6} bg={c.beside ? '#8a8a94' : hueOf(c.id, pages)} border={c.id === at ? INK : undefined} borders="b" borderW={2} /></Col>)}</Row>}
      </Stack>
    </Row>
  )
}

// The first column never closes: everything there is to open.
function Index({ frame, w, open }) {
  const { pages, chats, asks, busy } = usePlaces(), here = useRecord('session', 'this'), slim = w < 100, phone = frame.phone, white = '#ffffff', dim = '#b9b9c4'
  const row = (id, icon, title, go, end) => { const on = frame.at === id, up = open.includes(id); return (
    <Row key={id} w="fill" h={phone ? 48 : 32} gap={11} pad={[slim ? 0 : phone ? 18 : 14, 0]} justify={slim ? 'center' : undefined} bg={on ? hueOf(id, pages) : undefined} hover={on ? undefined : { bg: '#2d2d35' }} label={title} tip={slim ? title : undefined} onPress={go}>
      <Icon name={icon} size={phone ? 19 : 16} color={on ? INK : up ? hueOf(id, pages) : dim} stroke={1.8} />{!slim && <Text size={sized(phone ? 16 : 13)} weight={on ? 600 : 500} lines={1} grow color={on ? INK : white}>{title}</Text>}{!slim && end}
    </Row>
  ) }
  const head = (title, icon, label, go) => <Row w="fill" h={phone ? 48 : 36} pad={[0, phone ? 6 : 6, 0, phone ? 18 : 14]}><Text font="condensed" size={sized(phone ? 19 : 16)} weight={600} grow color={dim}>{title}</Text><Knob icon={icon} label={label} ink={white} onPress={go} /></Row>
  return (
    <Col w={w} h="fill" gap={0} bg={INK} color={white}>
      <Stack w="fill" color="text"><Row w="fill" h={HEAD} gap={10} pad={[slim ? 0 : phone ? 18 : 14, 0]} justify={slim ? 'center' : undefined} hover={{ bg: '#2d2d35' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={18} color={HUES[0]} />{!slim && <><Text font="condensed" size={23} weight={600} lines={1} color={white}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone={HUES[1]} size={9} />}</>}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
      {asks > 0 && <Row w="fill" h={phone ? 50 : 38} gap={10} pad={[slim ? 0 : phone ? 18 : 14, 0]} justify={slim ? 'center' : undefined} bg={HUES[0]} label="Open questions" onPress={() => frame.go('questions')}><Icon name="help" size={17} color={INK} stroke={2} />{!slim && <Text size={sized(phone ? 16 : 13)} weight={600} color={INK}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Text>}</Row>}
      <Scroll w="fill" h="fill" gap={0} pad={[8, 0]}>
        {row('search', 'search', 'Search', () => frame.setOver('search'), !phone && <Text size="xs" color={frame.at === 'search' ? INK : dim}>{app.mac ? 'Cmd K' : 'Ctrl K'}</Text>)}
        {PLACES.map(([id, icon, title]) => row(id, icon, title, () => frame.go(id, {}), id === 'chat' && busy && <Spinner size={13} color={HUES[2]} />))}
        {slim ? <Space h={12} /> : head('Pages', 'plus', 'New page', () => frame.go('home'))}{pages.map(p => row(p.id, p.icon ?? 'file', p.title, () => frame.go(p.id), p.broken && <Dot tone={HUES[1]} size={8} />))}
        {!slim && head('Chats', 'plus', 'New chat', frame.newChat)}{!slim && chats.slice(0, phone ? 8 : 14).map(c => <Row key={c.id} w="fill" h={phone ? 46 : 30} gap={8} pad={[phone ? 18 : 14, 0]} hover={{ bg: '#2d2d35' }} label={c.title} onPress={() => frame.openChat(c.id)}><Text size={sized(phone ? 15 : 13)} lines={1} grow color="#e4e4ea">{c.title || 'New chat'}</Text>{c.waits ? <Col w={8} h={8} radius={4} bg={HUES[0]} /> : c.status === 'running' ? <Spinner size={12} color={dim} /> : c.unread && <Col w={7} h={7} radius={4} bg={HUES[2]} />}</Row>)}
      </Scroll>
      {slim ? <Col w="fill" align="center" pad={6}><Knob icon="undo" ink={white} label="Undo the last change" onPress={() => app.do('undo')} /><Knob icon="expand" ink={white} label="Make this column wide" onPress={() => frame.fold(false)} /></Col>
        : <Row w="fill" h={phone ? 54 : 44} gap={2} pad={[phone ? 10 : 8, 0]}><Row h={phone ? 46 : 32} gap={9} pad={[8, 0]} hover={{ bg: '#2d2d35' }} label="Undo the last change" onPress={() => app.do('undo')}><Icon name="undo" size={16} color={dim} /><Text size={sized(phone ? 16 : 13)} color={white}>Undo</Text></Row><Space />{!phone && <Knob icon="collapse" ink={white} label="Make this column narrow" onPress={() => frame.fold(true)} />}</Row>}
    </Col>
  )
}

// On a phone one column fills the screen between the edges of its neighbours. The row of colours at the foot is all that is open.
export function PhoneFrame({ frame }) {
  const { pages, waits, asks } = usePlaces(), t = useColumns(frame), W = screen.width, hue = hueOf(frame.at, pages), before = t.all[t.i - 1], after = t.all[t.i + 1], edge = 10, w = W - (before ? edge : 0) - (after ? edge : 0), high = frame.room(screen.height - 56 - 58)
  const [slide, setSlide] = useState(0)
  const swipe = e => { if (e.phase !== 'end') { setSlide(e.dx); return } setSlide(0); const to = e.dx > 60 ? before : e.dx < -60 ? after : null; if (to) t.show(to) }
  const side = c => c && <Col w={edge} h="fill" bg={hueOf(c.id, pages)} label={`Go to ${nameOf(c.id, pages)}`} onPress={() => t.show(c)} />
  return (
    <Col w="fill" h="fill" gap={0} bg={INK}>
      {frame.browse ? <Index frame={frame} w={W} open={t.all.map(c => c.id)} /> : (
        <Row w="fill" h="fill" gap={0} align="stretch">
          {side(before)}
          <Col w={w} h="fill" gap={0} bg="bg" opacity={Math.max(0.5, 1 - Math.abs(slide) / 400)}>
            <Row w="fill" h={56} gap={0} pad={[0, 4, 0, 14]} bg={hue}>
              <Stack w="hug"><Row h={46} gap={10} maxW={w - 150} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Name size={25} lines={1}>{frame.title}</Name><Icon name="chevron-down" size={15} color={INK} stroke={2} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
              <Row grow h="fill" minW={20} onDrag={swipe} label="Swipe to the next column" /><Knob icon="search" label="Search" onPress={() => frame.setOver('search')} /><Knob icon="edit" label="Change this page" onPress={() => frame.setBar(!frame.bar)} />{t.all.length > 1 && <Knob icon="close" label={`Close ${frame.title}`} onPress={() => t.shut(frame.at)} />}
            </Row>
            <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={w} h={high} /><TryBar />
            {frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
          </Col>
          {side(after)}
        </Row>
      )}
      {!frame.bar && <Row w="fill" h={58} gap={0} bg={INK}>
        <Row h={58} gap={8} pad={[16, 0]} bg={frame.browse ? '#ffffff' : INK} label={frame.browse ? 'Back to the page' : 'Pages and chats to open'} onPress={() => frame.setBrowse(!frame.browse)}><Icon name={frame.browse ? 'close' : 'plus'} size={20} color={frame.browse ? INK : '#ffffff'} stroke={2} /><Text font="condensed" size={19} weight={600} color={frame.browse ? INK : '#ffffff'}>{frame.browse ? 'Close' : 'Open'}</Text>{!frame.browse && (asks > 0 || waits) && <Col w={9} h={9} radius={5} bg={HUES[0]} label="Something waits for you" />}</Row>
        <Scroll dir="x" grow h={58} gap={0}>{t.all.map(c => { const on = !frame.browse && c.id === frame.at; return <Row key={c.id} h={58} w={on ? 'hug' : 54} maxW={190} gap={9} pad={[on ? 16 : 0, 0]} justify="center" bg={hueOf(c.id, pages)} border={on ? INK : hueOf(c.id, pages)} borders="t" borderW={4} label={nameOf(c.id, pages)} onPress={() => { frame.setBrowse(false); if (c.id !== frame.at) t.show(c) }}><Icon name={iconOf(c.id, pages)} size={19} color={INK} stroke={1.8} />{on && <Name size={19} lines={1}>{frame.title}</Name>}</Row> })}</Scroll>
      </Row>}
    </Col>
  )
}

// ---- parts: flat, with a dark line under what can be written in

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.86 } }, plain: { bg: 'raised', color: 'text', border: 'line', hover: { border: 'text' } }, outline: { color: 'text', border: 'text', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { bg: 'bad', color: '#ffffff', hover: { opacity: 0.9 } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 11 : s.control.pad) : 0, 0]} gap={8} justify="center" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  const s = useStyle()
  return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? s.control.touch : s.control.h + 2)} gap={10} pad={[10, rest.lines ? 9 : 0]} bg="raised" border="text" borders="b" borderW={2}>{icon && <Icon name={icon} size={16} color="text" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row>
}

export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), order = usePlaces().pages, phone = screen.width < 560, W = screen.width, two = W >= 860, pad = phone ? 16 : 28
  const row = (key, hue, icon, title, about, end, go) => (
    <Row key={key} w="fill" h={58} gap={14} hover={{ bg: 'raised' }} label={title} onPress={go}>
      <Stack w={58} h={58} align="center" justify="center" bg={hue}>{typeof icon === 'string' ? <Icon name={icon} size={22} color={INK} stroke={1.7} /> : icon}</Stack>
      <Col grow gap={0}><Text font="condensed" size={21} weight={600} lines={1} leading={1.15}>{title}</Text>{about && <Text size="sm" color="muted" lines={1}>{about}</Text>}</Col>
      <Text size="sm" color="muted" lines={1}>{end}</Text><Space w={6} />
    </Row>
  )
  const part = (title, action, kids) => <Col w="fill" gap={10}><Row w="fill" h={30}><Text font="condensed" size="xl" weight={600} grow>{title}</Text>{action}</Row><Col w="fill" gap={2}>{kids}</Col></Col>
  const lists = <>
    {(working.length > 0 || trouble.length > 0) && part('Going on', null, <>{working.map(c => row(c.id, '#efeff1', <Spinner size={18} color={INK} />, c.title, c.activity || 'Working', '', () => app.open('chat', { chat: c.id })))}{trouble.map(t => row(t.id, HUES[1], 'alert', t.title, t.why, '', () => app.open('settings', { section: 'automations', item: t.id })))}</>)}
    {part('Chats', <Button size="sm" kind="quiet" icon="plus" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>, <>{chats.slice(0, 6).map(c => <Row key={c.id} w="fill" h={phone ? 48 : 42} gap={12} border="line" borders="b" hover={{ bg: 'raised' }} label={c.title} onPress={() => app.open('chat', { chat: c.id })}><Text grow lines={1} weight={c.unread ? 600 : 400}>{c.title || 'New chat'}</Text><ChatState chat={c} /><Text size="sm" color="muted">{ago(c.at_ms)}</Text></Row>)}{!chats.length && <Text color="muted">No chats yet.</Text>}</>)}
  </>
  const mine = part('Pages', <Button size="sm" kind="quiet" onPress={() => app.open('library')}>Library</Button>, <>{pages.map(p => row(p.id, hueOf(p.id, order), p.icon ?? 'file', p.title, p.about, W > 460 ? ago(p.opened_ms) : '', () => app.open(p.id)))}{!pages.length && <Text color="muted">Pages you make or keep stand here.</Text>}</>)
  return (
    <Col w="fill" gap={phone ? 26 : 34} pad={[0, 0, 48, 0]}>
      {able ? <Col w="fill" gap={12} pad={[phone ? 20 : 30, pad]} bg={OWN.home}><Text font="condensed" size={phone ? 32 : 46} weight={600} leading={1} color={INK}>What do you want to make?</Text><Row w="fill" gap={0} align="stretch"><Row grow minH={56} pad={[16, 10]} bg="#ffffff"><Entry grow lines={words.length > 70 ? 3 : 1} focus={!phone} size={16} label="Ask for anything" placeholder={W > 640 ? 'A page, a change to one, an answer, or something to do' : 'A page, a change, an answer'} value={words} onChange={setWords} onEnter={send} /></Row><Stack w={64} minH={56} align="center" justify="center" bg={INK} label="Ask" onPress={send}><Icon name="arrow-right" size={22} color="#ffffff" stroke={2} /></Stack></Row></Col> : <Col w="fill" pad={pad}><SetUp agents={agents} /></Col>}
      {asks[0] && <Col w="fill" pad={[0, pad]}><Col w="fill" gap={12} pad={18} border={HUES[0]} borders="l" borderW={8} bg="raised"><Question ask={asks[0]} />{asks.length > 1 && <Button size="sm" kind="quiet" onPress={() => app.open('questions')}>{`All ${asks.length} questions`}</Button>}</Col></Col>}
      {two ? <Row w="fill" gap={36} pad={[pad, 0]} align="start"><Col grow gap={32}>{mine}</Col><Col w={Math.round(W * 0.38)} gap={32}>{lists}</Col></Row> : <Col w="fill" gap={30} pad={[pad, 0]}>{mine}{lists}</Col>}
    </Col>
  )
}
