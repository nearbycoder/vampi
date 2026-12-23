// A card catalogue. Drawers down the side hold one card for each page and chat; the card that is pulled out is the page.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, count } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Index', about: 'A cabinet of drawers, a typed card for everything', dark: false,
  colors: { bg: '#fcf7e8', surface: '#fffdf5', raised: '#f1e8d2', line: '#d8cbae', text: '#2a2018', muted: '#69593f', accent: '#9a2d20', onAccent: '#fff9ee', good: '#3c6a3a', warn: '#8a5300', bad: '#a8231c' },
  fonts: { body: 'sans', title: 'type' }, sizes: { xs: 12, sm: 13, md: 15, lg: 17, xl: 21, title: 29, hero: 46 }, weights: { title: 700, label: 500 },
  radius: { control: 3, card: 5, pill: 3 }, control: { h: 36, touch: 46, pad: 15 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: { y: 1, blur: 3, color: '#2a201822' } },
  shadow: { card: { y: 1, blur: 3, color: '#2a201822' }, pop: { y: 14, blur: 40, color: '#1a0f0866' } }, chart: ['accent', '#3f6c8f', '#b98a2f', '#5c7f4f', '#7b5a7d', '#69593f'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const WOOD = '#5a3823', EDGE = '#3c2415', DARK = '#24150c', BRASS = '#c9a45c', TABLE = '#cdbfa6', RULE = '#c4473a', LINE = '#bcd0dd', LABEL = '#fbf3dc', INK = '#2a2018'
const DRAWERS = [['pages', 'Pages'], ['chat', 'Chats'], ['home', 'Home'], ['library', 'Library'], ['styles', 'Styles'], ['settings', 'Settings']]
const PLACES = ['home', 'library', 'styles', 'settings', 'questions', 'search', 'run', 'models']

// Every card there is: a number, a title, and what else is known.
function useCards(frame) {
  const p = usePlaces(), at = frame?.at
  const pages = p.pages.map((x, i) => ({ id: x.id, no: String(i + 1), title: x.title, about: x.about, icon: x.icon ?? 'file', end: x.broken ? 'Broken' : ago(x.opened_ms), hot: x.broken, on: x.id === at, go: () => (frame ? frame.go(x.id) : app.open(x.id)) }))
  const chats = p.chats.map((c, i) => ({ id: c.id, no: String(i + 1), chat: true, title: c.title || 'New chat', icon: 'chat', about: c.waits ? 'Needs you' : c.status === 'running' ? c.activity || 'Working' : c.unread ? 'A new answer' : c.page_title ?? '', hot: c.waits, busy: c.status === 'running' && !c.waits, end: c.waits ? 'Waits' : ago(c.at_ms), on: at === 'chat' && app.params.chat === c.id, go: () => (frame ? frame.openChat(c.id) : app.open('chat', { chat: c.id })) }))
  return { ...p, cards: { pages, chat: chats } }
}

// The brass frame on a drawer, with a typed label in it.
const Plate = ({ children, w, hot, on }) => <Row w={w} h={28} pad={[9, 0]} justify="center" radius={2} bg={hot ? '#ffd591' : on ? '#ffffff' : LABEL} border={BRASS} borderW={2}><Text font="type" size={up(14)} weight={700} color={INK} lines={1}>{children}</Text></Row>
const Pull = () => <Col w={22} h={9} radius={[0, 0, 9, 9]} bg={BRASS} />
const Knob = ({ icon, label, on, onPress, color = 'text' }) => { const n = screen.narrow ? 44 : 32; return <Stack w={n} h={n} radius={3} align="center" justify="center" bg={on ? 'raised' : undefined} hover={{ bg: color === 'text' ? 'raised' : EDGE }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={17} color={on ? 'accent' : color} /></Stack> }
const waitsFor = n => (n === 1 ? 'One question waits' : `${n} questions wait`)

function Env({ frame }) {
  const here = useRecord('session', 'this')
  return <Stack w="hug" color="text"><Row h={screen.narrow ? 44 : 36} gap={9} pad={[8, 0]} radius={3} hover={{ bg: EDGE }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={17} color={BRASS} /><Text font="type" size="lg" weight={700} lines={1} color={LABEL}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="#ffb454" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
}

// One of the two deep drawers. Open, the tops of its cards show, one behind the other.
function Drawer({ id, title, open, hot, cards, h, onPress, onNew }) {
  return (
    <Col w="fill" h={open ? h : 58} gap={0} bg={open ? DARK : WOOD} radius={4} border={EDGE} clip motion="smooth">
      <Row w="fill" h={56} gap={10} pad={[10, 0]} bg={WOOD}><Row grow h={56} gap={8} label={`${title} drawer`} onPress={onPress}><Plate w={up(96)} hot={hot}>{title}</Plate><Pull /><Space /><Text font="type" size="sm" w={28} align="end" lines={1} color="#e6cfa8">{String(cards.length)}</Text></Row><Knob icon="plus" color={LABEL} label={id === 'chat' ? 'New chat' : 'A new page'} onPress={onNew} /></Row>
      {open && <Scroll w="fill" h="fill" gap={0} pad={[8, 0, 0, 0]}>
        {cards.slice(0, 60).map((c, i) => <Row key={c.id} w="fill" h={36} gap={0} pad={[0, c.on ? 0 : 10, 0, 8]} label={c.title} onPress={c.go}><Row grow h={36} gap={9} pad={[10, 0]} radius={[4, c.on ? 0 : 4, 0, 0]} bg={c.on ? 'bg' : i % 2 ? '#efe4ca' : '#e6d9bb'} hover={{ bg: '#fff9ea' }} border={DARK} borders="t"><Text font="type" size="xs" color={c.on ? 'accent' : '#6b5638'} w={18}>{c.no}</Text><Text size="sm" weight={c.on ? 600 : 500} color={INK} lines={1} grow>{c.title}</Text>{c.busy ? <Spinner size={12} color={INK} /> : c.hot ? <Dot tone="accent" size={8} /> : null}</Row></Row>)}
      </Scroll>}
    </Col>
  )
}

export function WideFrame({ frame }) {
  const W = screen.width, H = screen.height, { cards, waits, busy, asks } = useCards(frame), at = frame.at, [pull, setPull] = useState(at === 'chat' ? 'chat' : 'pages'), side = W < 1000 ? 212 : 246, w = W - side - 14, h = H - 26, dock = frame.docked ? Math.min(390, w * 0.4) : 0, high = frame.room(h - 50)
  useEffect(() => setPull(at === 'chat' ? 'chat' : cards.pages.some(p => p.id === at) ? 'pages' : pull), [at])
  const numbers = n => () => cards.pages[n - 1]?.go(), step = n => { const l = cards.pages, i = l.findIndex(p => p.on); l[(i + n + l.length) % l.length]?.go() }
  useKey('mod+1', numbers(1)); useKey('mod+2', numbers(2)); useKey('mod+3', numbers(3)); useKey('mod+4', numbers(4)); useCommands(frame, [{ id: 'up', title: 'The card before', icon: 'arrow-up', keys: 'mod+up', run: () => step(-1) }, { id: 'down', title: 'The next card', icon: 'arrow-down', keys: 'mod+down', run: () => step(1) }, { id: 'side', title: frame.browse ? 'Back to the page' : 'Lay out all cards', icon: 'grid', keys: 'mod+b', also: 'overview drawers', run: () => frame.setBrowse(!frame.browse) }]); useKey('escape', () => frame.browse && frame.setBrowse(false))
  const deep = H - 48 - 58 - 6 * 4 - 46 * 2 - 48 - (asks ? 46 : 0), here = cards.pages.find(p => p.on)
  return (
    <Row w="fill" h="fill" gap={0} align="stretch" bg={TABLE}>
      <Col w={side} h="fill" gap={6} pad={[0, 0, 0, 0]} bg={EDGE} color={LABEL}>
        <Row w="fill" h={48} pad={[6, 0]} gap={0}><Env frame={frame} /><Space />{busy && <Row pad={[6, 0]}><Spinner size={14} color={BRASS} /></Row>}<Knob icon="search" color={LABEL} label="Search" onPress={() => frame.setOver('search')} /></Row>
        {asks > 0 && <Row w="fill" h={40} pad={[14, 0]} gap={10} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Icon name="help" size={16} color="onAccent" /><Text size={up(14)} weight={600} color="onAccent" lines={1}>{waitsFor(asks)}</Text></Row>}
        <Col w="fill" gap={6} pad={[6, 0]}>
          <Drawer id="pages" title="Pages" open={pull === 'pages'} h={deep} cards={cards.pages} onPress={() => (pull === 'pages' ? frame.setBrowse(!frame.browse) : setPull('pages'))} onNew={() => frame.go('home')} />
          <Drawer id="chat" title="Chats" open={pull === 'chat'} h={deep} hot={waits} cards={cards.chat} onPress={() => (pull === 'chat' ? frame.go('chat', {}) : setPull('chat'))} onNew={frame.newChat} />
          <Grid cols={2} gap={6}>{DRAWERS.slice(2).map(([id, title]) => <Row key={id} w="fill" h={46} justify="center" radius={4} bg={at === id ? '#7b5236' : WOOD} border={at === id ? BRASS : EDGE} hover={{ bg: '#6b4730' }} label={title} onPress={() => frame.go(id, {})}><Plate w={up(92)} on={at === id}>{title}</Plate></Row>)}</Grid>
        </Col>
        <Space /><Row w="fill" h={42} pad={[8, 0, 6, 8]}><Row h={32} gap={9} pad={[8, 0]} radius={3} hover={{ bg: WOOD }} label="Undo the last change" onPress={() => app.do('undo')}><Icon name="undo" size={15} color={LABEL} /><Text size="sm" color={LABEL}>Undo</Text></Row><Space /><Knob icon="table" color={LABEL} label={frame.browse ? 'Put the cards back' : 'Lay out all cards'} onPress={() => frame.setBrowse(!frame.browse)} /></Row>
      </Col>
      {frame.browse ? <Cards frame={frame} first={pull} w={W - side} h={H} /> : <Stack w={W - side} h="fill" color="text" clip={!frame.menu}>
        <Col x={18} y={5} w={w - 16} h={40} radius={5} bg="#ece0c4" border="#b9a888" /><Col x={9} y={11} w={w - 6} h={40} radius={5} bg="#f5ebd3" border="#b9a888" />
        <Row x={0} y={18} w={w + 2} h={h} gap={0} align="stretch" radius={[0, 5, 5, 0]} bg="bg" shadow={{ y: 3, blur: 14, color: '#2a201844' }}>
          <Col w={w - dock} h={h} gap={0} radius={5} clip={!frame.menu}>
            <Row w="fill" h={48} gap={2} pad={[0, 10, 0, 18]} border={RULE} borders="b" borderW={2}><Text font="type" size="lg" weight={700} color="accent" w={here ? 30 : 0}>{here?.no ?? ''}</Text><Stack w="hug" maxW={w - dock - 240}><Row h={36} gap={9} pad={[0, 8, 0, 0]} radius={3} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text font="type" size={20} weight={700} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space /><Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />{at !== 'chat' && <Knob icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat beside the page'} on={frame.docked} onPress={frame.toggleChat} />}</Row>
            <OfflineBar /><PageTrouble page={at} /><Outlet w={w - dock} h={high} radius={[0, 0, 5, 0]} /><TryBar />{frame.bar && <Col w="fill" pad={[0, 14, 14, 14]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
          </Col>
          {dock > 0 && <Col w={dock} h={h} bg="surface" border="line" borders="l" enter="slide"><Chat docked chat={frame.chat} about={{ id: at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
        </Row>
      </Stack>}
    </Row>
  )
}

// One card, as large as a real one: the number and title over a red rule, the rest on blue lines.
function IndexCard({ c, h = 152 }) {
  return (
    <Col w="fill" h={h} gap={0} radius={4} bg={c.on ? 'surface' : 'bg'} border={c.on ? 'accent' : '#c9ba99'} shadow={{ y: 2, blur: 5, color: '#2a201826' }} hover={{ bg: '#ffffff' }} clip label={c.title} onPress={c.go}>
      <Row w="fill" h={42} gap={10} pad={[14, 0]} border={RULE} borders="b" borderW={1.5}><Text font="type" size={up(16)} weight={700} lines={1} grow>{c.title}</Text><Text font="type" size="sm" color="accent">{c.no}</Text></Row>
      <Stack w="fill" h={h - 44}><Draw w="fill" h={h - 44}>{({ w }) => Array.from({ length: Math.floor((h - 46) / 24) }, (_, i) => <Line key={i} x1={0} y1={24 * (i + 1)} x2={w} y2={24 * (i + 1)} stroke={LINE} />)}</Draw>
        <Col w="fill" h={h - 44} pad={[1, 14, (h - 44) % 24 + 1, 14]} gap={0}><Text size="sm" color="muted" leading={24 / 13} lines={Math.max(1, Math.floor((h - 46) / 24) - 1)}>{c.about || ' '}</Text><Space /><Row w="fill" h={23} gap={8}><Icon name={c.icon} size={15} color={c.hot ? 'accent' : 'muted'} /><Space />{c.busy ? <Spinner size={13} color="accent" /> : <Text font="type" size="sm" weight={c.hot ? 700 : 400} color={c.hot ? 'accent' : 'muted'} lines={1}>{c.end}</Text>}</Row></Col></Stack>
    </Col>
  )
}

// The drawers turned out on the table, with letters to thumb through.
function Cards({ frame, first, w, h }) {
  const { cards } = useCards(frame), phone = frame.phone, [kind, setKind] = useState(first ?? 'pages'), [letter, setLetter] = useState(''), all = cards[kind] ?? cards.pages, of = c => c.title.trim().slice(0, 1).toUpperCase(), letters = [...new Set(all.map(of))].sort(), some = letter && letters.includes(letter) ? all.filter(c => of(c) === letter) : all
  return (
    <Col w={w} h={h ?? 'fill'} gap={0} bg={TABLE} color="text">
      <Row w="fill" h={phone ? 56 : 58} gap={6} pad={[phone ? 10 : 22, 0]}>{[['pages', 'Pages'], ['chat', 'Chats']].map(([id, title]) => <Row key={id} h={phone ? 44 : 36} pad={[14, 0]} radius={3} bg={kind === id ? INK : undefined} hover={{ bg: kind === id ? INK : '#bfb094' }} label={`${title} cards`} onPress={() => { setKind(id); setLetter('') }}><Text font="type" size={up(16)} weight={700} color={kind === id ? LABEL : INK}>{`${title} ${cards[id].length}`}</Text></Row>)}<Space />{!phone && <Knob icon="close" label="Put the cards back" onPress={() => frame.setBrowse(false)} />}</Row>
      <Scroll dir="x" w="fill" h={phone ? 46 : 34} gap={2} pad={[phone ? 10 : 22, 0]}>{['', ...letters].map(l => <Stack key={l || 'all'} w={l ? phone ? 44 : 34 : 50} h={phone ? 46 : 34} align="center" justify="center" radius={[5, 5, 0, 0]} bg={letter === l ? 'bg' : '#e0d4bb'} hover={{ bg: 'bg' }} label={l ? `Cards under ${l}` : 'All letters'} onPress={() => setLetter(l)}><Text font="type" size="md" weight={700} color={letter === l ? 'accent' : INK}>{l || 'All'}</Text></Stack>)}</Scroll>
      <Scroll w="fill" h="fill" bg="#e0d4bb" pad={phone ? [12, 10, 24, 10] : [18, 22, 32, 22]}>{some.length ? <Grid minCol={phone ? 280 : 236} gap={phone ? 10 : 14}>{some.slice(0, 120).map(c => <IndexCard key={c.id} c={c.on ? { ...c, go: () => frame.setBrowse(false) } : c} h={phone ? 118 : 150} />)}</Grid> : <Text size="md">No cards here yet.</Text>}</Scroll>
    </Col>
  )
}

// On a phone the cabinet is at the foot: a drawer front, with the plates to pull.
export function PhoneFrame({ frame }) {
  const { cards, waits, asks } = useCards(frame), W = screen.width, H = screen.height, foot = 64, high = frame.room(H - 52 - foot), at = frame.at, here = cards.pages.find(p => p.on), kind = at === 'chat' ? 'chat' : 'pages'
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      {frame.browse ? <>
        <Row w="fill" h={52} pad={[6, 0]} gap={0} bg={EDGE}><Env frame={frame} /><Space /><Knob icon="undo" color={LABEL} label="Undo the last change" onPress={() => app.do('undo')} /><Knob icon="plus" color={LABEL} label="New chat" onPress={frame.newChat} /></Row>
        {asks > 0 && <Row w="fill" h={48} pad={[16, 0]} gap={12} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Icon name="help" size={18} color="onAccent" /><Text size={up(16)} weight={600} color="onAccent">{waitsFor(asks)}</Text></Row>}
        <Col w="fill" pad={6} bg={EDGE}><Grid cols={2} gap={6}>{DRAWERS.slice(2).map(([id, title]) => <Row key={id} w="fill" h={52} gap={12} justify="center" radius={4} bg={at === id ? '#7b5236' : WOOD} border={at === id ? BRASS : EDGE} label={title} onPress={() => frame.go(id, {})}><Plate w={up(104)} on={at === id}>{title}</Plate><Pull /></Row>)}</Grid></Col>
        <Cards frame={frame} first={kind} w="fill" />
      </> : <>
        <Row w="fill" h={52} gap={0} pad={[0, 4, 0, 8]} border={RULE} borders="b" borderW={2}><Stack w="hug"><Row h={44} gap={9} pad={[8, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}>{here && <Text font="type" size="lg" weight={700} color="accent">{here.no}</Text>}<Text font="type" size={20} weight={700} lines={1}>{frame.title}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Space /><Knob icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} /></Row>
        <OfflineBar /><PageTrouble page={at} /><Outlet w={W} h={high} /><TryBar />
      </>}
      {frame.bar && !frame.browse ? <PageBar frame={frame} onClose={() => frame.setBar(false)} /> : (
        <Row w="fill" h={foot} gap={0} pad={[6, 0]} bg={WOOD} border={EDGE} borders="t" borderW={3}>
          <Col grow h={58} gap={5} align="center" justify="center" label={frame.browse ? 'Put the cards back' : 'Pages and the cabinet'} onPress={() => frame.setBrowse(!frame.browse)}><Plate w={up(108)} hot={asks > 0 && !waits && !frame.browse}>{frame.browse ? 'Close' : 'Pages'}</Plate><Pull /></Col>
          <Col grow h={58} gap={5} align="center" justify="center" label="Chats" onPress={() => frame.go('chat', {})}><Plate w={up(108)} hot={waits}>Chats</Plate><Pull /></Col>
          <Col grow h={58} gap={5} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Plate w={up(108)}>Search</Plate><Pull /></Col>
        </Row>
      )}
    </Col>
  )
}

// ---- parts: typed, and ruled in red and blue

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', border: 'muted', hover: { bg: 'surface' } }, outline: { color: 'text', border: 'muted', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 11 : s.control.pad) : 0, 0]} gap={8} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} />}{words && <Text font="type" size={size === 'sm' ? 'sm' : 'md'} weight={700} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} />}</Row>
}
export function Section({ title, action, children, gap = 12, ...rest }) {
  return <Col w="fill" gap={gap} {...rest}>{(title || action) && <Row w="fill" minH={34} gap={10} border={RULE} borders="b" borderW={1.5}><Text font="type" size="lg" weight={700} grow>{title}</Text>{action}</Row>}{children}</Col>
}

// Home: a blank card to write on, and the cards last used.
export function Home() {
  const { pages, asks, trouble, agents, able, words, setWords, send } = useHome(), { cards } = useCards(), phone = screen.width < 640, W = Math.min(1060, screen.width - (phone ? 24 : 56)), two = W > 820, near = pages.map(p => cards.pages.find(c => c.id === p.id)).filter(Boolean).slice(0, phone ? 6 : 8)
  const line = (c, go) => <Row key={c.id} w="fill" h={phone ? 50 : 42} gap={11} pad={[14, 0]} border={LINE} borders="b" hover={{ bg: 'raised' }} label={c.title} onPress={go ?? c.go}><Text weight={500} lines={1} grow>{c.title}</Text>{c.busy ? <Spinner size={14} color="accent" /> : <Text size="sm" weight={c.hot ? 600 : 400} color={c.hot ? 'accent' : 'muted'} lines={1}>{c.end}</Text>}</Row>
  const paper = { radius: 4, bg: 'surface', border: '#c9ba99', shadow: { y: 2, blur: 6, color: '#2a201826' }, clip: true }
  const ask = able ? (
    <Col w="fill" gap={0} {...paper}><Row w="fill" h={48} pad={[18, 0]} border={RULE} borders="b" borderW={2}><Text font="type" size={up(phone ? 18 : 21)} weight={700} grow>What do you want to make?</Text></Row>
      <Entry w="fill" lines={phone ? 3 : 2} size={17} focus={!phone} pad={[14, 18, 6, 18]} label="Ask for anything" placeholder="A page, a change to one, an answer, or something to do" value={words} onChange={setWords} onEnter={send} /><Row w="fill" pad={[6, 12, 12, 18]} border={LINE} borders="t"><Text size="sm" color="muted" grow lines={1}>{count(cards.pages.length, 'page')}</Text><Button kind="primary" onPress={send}>Ask</Button></Row></Col>
  ) : <SetUp agents={agents} />
  const wait = asks[0] && <Col w="fill" gap={0} {...paper} border="accent"><Row w="fill" h={40} pad={[16, 0]} bg="accent"><Text font="type" size="md" weight={700} color="onAccent" grow>{waitsFor(asks.length)}</Text>{asks.length > 1 && <Row h={40} label="All questions" onPress={() => app.open('questions')}><Text size={up(14)} weight={600} color="onAccent" underline>All</Text></Row>}</Row><Col w="fill" pad={16}><Question ask={asks[0]} /></Col></Col>
  const talk = <Col w="fill" gap={0} {...paper}><Row w="fill" h={44} pad={[0, 6, 0, 14]} border={RULE} borders="b" borderW={1.5}><Text font="type" size="lg" weight={700} grow>Chats</Text><Button size="sm" kind="quiet" onPress={() => app.open('chat', { chat: 'new' })}>New</Button></Row>{trouble.map(t => line({ id: t.id, title: t.title, end: 'Failed', hot: true }, () => app.open('settings', { section: 'automations', item: t.id })))}{cards.chat.slice(0, 8).map(c => line(c))}{!cards.chat.length && <Row pad={14}><Text color="muted">No chats yet.</Text></Row>}<Space h={14} /></Col>
  const mine = <Col w="fill" gap={12}><Row w="fill" h={34}><Text font="type" size={19} weight={700} grow>Pages</Text><Button size="sm" kind="quiet" onPress={() => app.open('library')}>Library</Button></Row>{near.length ? <Grid minCol={phone ? 280 : 210} gap={12}>{near.map(c => <IndexCard key={c.id} c={c} h={phone ? 118 : 128} />)}</Grid> : <Text color="muted">Pages you make or keep get a card here.</Text>}</Col>
  return <Col w="fill" align="center" pad={[phone ? 14 : 28, 0, 44, 0]}><Col w={W} gap={phone ? 20 : 26}>{two ? <Row w="fill" gap={26} align="start"><Col grow gap={26}>{ask}{mine}</Col><Col w={Math.round(W * 0.36)} gap={22}>{wait}{talk}</Col></Row> : <>{ask}{wait}{mine}{talk}</>}</Col></Col>
}
