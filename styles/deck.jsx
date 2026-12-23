// A hand of cards. The open one lies in front; the others show their edges on both sides, and one press or a swipe turns to them.
import { useHome, SetUp, Start } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Deck', about: 'Pages as cards in a hand, on dark cloth', dark: true,
  colors: { bg: '#182b3f', surface: '#21384f', raised: '#2d4863', line: '#46637f', text: '#f6efe0', muted: '#b9c5cf', accent: '#f0b44c', onAccent: '#1b1405', good: '#93d6a8', warn: '#ffd27d', bad: '#ff9f92' },
  fonts: { body: 'sans', title: 'slab' }, sizes: { xs: 12, sm: 13, md: 14, lg: 17, xl: 22, title: 32, hero: 52 }, weights: { title: 700, label: 600 },
  radius: { control: 8, card: 14, pill: 99 }, control: { h: 36, touch: 46, pad: 15 }, card: { bg: 'surface', border: 'surface', pad: 16, shadow: { y: 3, blur: 8, color: '#00000040' } },
  shadow: { card: { y: 3, blur: 8, color: '#00000040' }, pop: { y: 22, blur: 60, color: '#000000a0' } }, chart: ['accent', '#7fb6e6', '#f08a6c', '#93d6a8', '#c9a2e8', '#f6efe0'], motion: 'spring',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const CLOTH = { from: '#0d1a28', to: '#13263a', angle: 160 }
// The edge of a card: its ground and what is written on it.
const SUITS = [['#e9c46a', '#231a05'], ['#d9644a', '#1d0804'], ['#7fb6c9', '#06202a'], ['#b7d08a', '#16200a'], ['#e9b7a8', '#2a120b'], ['#a99ad6', '#150c33'], ['#efe6d2', '#241d10']]
const OWN = { home: 6, library: 3, chat: 2, styles: 5, settings: 4 }
const suit = (id, i) => SUITS[OWN[id] ?? i % SUITS.length]

function useDeck(frame) {
  const { pages, ...rest } = usePlaces(), at = frame.at
  const cards = [{ id: 'home', icon: 'home', title: 'Table' }, ...pages, { id: 'library', icon: 'grid', title: 'Library' }, { id: 'chat', icon: 'chat', title: 'Chats' }, { id: 'styles', icon: 'palette', title: 'Styles' }, { id: 'settings', icon: 'settings', title: 'Settings' }]
  const all = cards.some(c => c.id === at) ? cards : [cards[0], { id: at, icon: 'file', title: frame.title }, ...cards.slice(1)], i = all.findIndex(c => c.id === at)
  return { ...rest, pages, cards: all, i, turn: by => frame.go(all[(i + by + all.length) % all.length].id) }
}

export function WideFrame({ frame }) {
  const d = useDeck(frame), here = useRecord('session', 'this'), W = screen.width, H = screen.height, n = d.cards.length, room = W - 28, front = Math.min(room - (n - 1) * 26, frame.slim ? room - (n - 1) * 26 : Math.max(room * 0.66, room - (n - 1) * 58)), edge = Math.floor((room - front) / (n - 1)), top = 62, high = H - top - 14, dock = frame.docked ? Math.min(400, front * 0.44) : 0
  useCommands(frame, [{ id: 'side', title: frame.slim ? 'Fan the cards out' : 'Push the cards together' }, { id: 'left', title: 'The card before', icon: 'arrow-left', keys: 'mod+left', run: () => d.turn(-1) }, { id: 'right', title: 'The next card', icon: 'arrow-right', keys: 'mod+right', run: () => d.turn(1) }])
  return (
    <Stack w="fill" h="fill" bg={CLOTH}>
      <Row w="fill" h={top} gap={8} pad={[18, 0]}>
        <Stack w="hug"><Row h={38} gap={10} pad={[10, 0]} radius={8} hover={{ bg: 'raised/60' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={19} /><Text font="slab" size={19} weight={700}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        <Space />
        {d.asks > 0 && <Button kind="primary" onPress={() => frame.go('questions')}>{d.asks === 1 ? 'One question waits' : `${d.asks} questions wait`}</Button>}
        {d.busy && <Row gap={8} pad={[8, 0]}><Spinner size={15} color="accent" /><Text size="sm" color="muted">An agent is working</Text></Row>}
        <Button kind="quiet" icon="search" label="Search" tip="Search (mod+k)" onPress={() => frame.setOver('search')} /><Button kind="quiet" icon="undo" label="Undo the last change" tip="Undo the last change" onPress={() => app.do('undo')} />
      </Row>
      {[...d.cards.slice(0, d.i), ...d.cards.slice(d.i + 1).reverse()].map(c => {
        const i = d.cards.indexOf(c), [bg, ink] = suit(c.id, i), x = 14 + (i <= d.i ? i * edge : front + (i - 1) * edge)
        // A card behind reaches under the one in front, so that its corner shows.
        const left = i < d.i
        return (
          <Col key={c.id} x={left ? x : x - 26} y={top + 10} w={edge + 26} h={high - 20} gap={8} align={left ? 'start' : 'end'} pad={left ? [14, 0, 14, 0] : [14, 0, 14, 26]} bg={bg} radius={14} shadow={{ x: left ? -2 : 2, y: 4, blur: 14, color: '#00000055' }} motion="spring" hover={{ opacity: 0.92 }} label={c.title} tip={c.title} onPress={() => frame.go(c.id)}>
            <Col w={edge} align="center" gap={8}><Icon name={c.icon ?? 'file'} size={Math.min(20, edge - 8)} color={ink} stroke={1.9} />{c.broken || (c.id === 'chat' && d.waits) ? <Col w={9} h={9} radius={5} bg={ink} /> : null}
              {edge > 40 && [...c.title.toUpperCase()].slice(0, Math.floor((high - 110) / 15)).map((l, k) => <Text key={k} font="slab" size="sm" weight={700} color={ink} leading={1.12}>{l === ' ' ? '\u00a0' : l}</Text>)}</Col>
          </Col>
        )
      })}
      <Col key="front" x={14 + d.i * edge} y={top} w={front} h={high} gap={0} bg="bg" radius={16} shadow="pop" border="#5d7a96" motion="spring" clip={!frame.menu}>
        <Row w="fill" h={52} gap={6} pad={[10, 0]} bg={suit(frame.at, d.i)[0]} radius={[15, 15, 0, 0]}>
          <Stack w="hug"><Row h={38} gap={10} pad={[8, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Icon name={d.cards[d.i].icon ?? 'file'} size={19} color={suit(frame.at, d.i)[1]} stroke={1.9} /><Text font="slab" size={20} weight={700} color={suit(frame.at, d.i)[1]} lines={1}>{frame.at === 'home' ? 'Table' : frame.title}</Text><Icon name="chevron-down" size={15} color={suit(frame.at, d.i)[1]} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
          <Space />{[['chevron-left', 'The card before', () => d.turn(-1)], ['chevron-right', 'The next card', () => d.turn(1)], ['edit', 'Change this page', () => frame.setBar(!frame.bar)], frame.at !== 'chat' && ['chat', frame.docked ? 'Hide the chat' : 'Chat beside the page', frame.toggleChat]].filter(Boolean).map(([icon, t, go]) => <Stack key={icon} w={36} h={36} radius={8} align="center" justify="center" hover={{ bg: '#00000022' }} label={t} tip={t} onPress={go}><Icon name={icon} size={18} color={suit(frame.at, d.i)[1]} stroke={1.9} /></Stack>)}
        </Row>
        <OfflineBar /><PageTrouble page={frame.at} />
        <Row w="fill" h="fill" gap={0} align="stretch"><Outlet w={front - 2 - dock} h="fill" radius={[0, 0, dock ? 0 : 15, 15]} />{dock > 0 && <Col w={dock} h="fill" border="line" borders="l"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}</Row>
        <TryBar />{frame.bar && <Col w="fill" pad={[0, 10, 10, 10]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
      </Col>
    </Stack>
  )
}

// On a phone the hand is a stack: the names of the others stand under the open card, and all of them fan out when asked.
export function PhoneFrame({ frame }) {
  const d = useDeck(frame), here = useRecord('session', 'this'), W = screen.width, [bg, ink] = suit(frame.at, d.i), next = [1, 2].map(k => ({ ...d.cards[(d.i + k) % d.cards.length], n: (d.i + k) % d.cards.length }))
  const [slide, setSlide] = useState(0)
  const swipe = e => { if (e.phase === 'end') { setSlide(0); if (Math.abs(e.dx) > 60) d.turn(e.dx < 0 ? 1 : -1) } else setSlide(e.dx) }
  if (frame.browse) return (
    <Col w="fill" h="fill" gap={0} bg={CLOTH}>
      <Row w="fill" h={56} gap={4} pad={[12, 0]}><Stack grow><Row h={44} gap={10} label="Environments" onPress={() => frame.setOver('environments')}><Logo size={19} /><Text font="slab" size={20} weight={700}>{here?.env_name ?? 'Vampi'}</Text><Icon name="chevron-down" size={14} color="muted" /></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack><Button kind="quiet" icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Button kind="quiet" icon="close" label="Back to the card" onPress={() => frame.setBrowse(false)} /></Row>
      <Scroll w="fill" h="fill" pad={[4, 12, 24, 12]} gap={0}>
        {d.asks > 0 && <Row w="fill" h={52} pad={[16, 0]} radius={12} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Text weight={700} color="onAccent">{d.asks === 1 ? 'One question waits for you' : `${d.asks} questions wait for you`}</Text></Row>}<Space h={10} />
        {d.cards.map((c, i) => { const [b, k] = suit(c.id, i); return <Row key={c.id} w="fill" h={i === d.cards.length - 1 ? 110 : 62} pad={[18, 0, 6, 18]} gap={14} align="start" radius={[16, 16, i === d.cards.length - 1 ? 16 : 0, i === d.cards.length - 1 ? 16 : 0]} bg={b} border="#00000030" borders="t" borderW={2} label={c.title} onPress={() => frame.go(c.id)}><Icon name={c.icon ?? 'file'} size={20} color={k} stroke={1.9} /><Text font="slab" size={19} weight={700} leading={1.1} color={k} grow lines={1}>{c.title}</Text>{i === d.i && <Icon name="check" size={18} color={k} stroke={2.2} />}</Row> })}
      </Scroll>
    </Col>
  )
  return (
    <Col w="fill" h="fill" gap={0} bg={CLOTH} pad={[8, 0, 0, 0]}>
      <Col w={W} h="fill" gap={0} pad={[6, 0]}>
        <Col w="fill" h="fill" gap={0} radius={[18, 18, 0, 0]} bg="bg" opacity={Math.max(0.55, 1 - Math.abs(slide) / 500)}>
          <Row w="fill" h={52} gap={2} pad={[8, 0]} bg={bg} radius={[18, 18, 0, 0]}>
            <Stack w="hug"><Row h={44} gap={10} pad={[8, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text font="slab" size={20} weight={700} color={ink} lines={1}>{frame.at === 'home' ? 'Table' : frame.title}</Text><Icon name="chevron-down" size={15} color={ink} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
            <Row grow h={52} justify="center" onDrag={swipe} label="Swipe to the next card"><Col w={34} h={5} radius={3} bg={ink} opacity={0.45} /></Row>
            <Stack w={44} h={44} align="center" justify="center" label="Search" onPress={() => frame.setOver('search')}><Icon name="search" size={20} color={ink} stroke={1.9} /></Stack><Stack w={44} h={44} align="center" justify="center" label="Change this page" onPress={() => frame.setBar(!frame.bar)}><Icon name="edit" size={20} color={ink} stroke={1.9} /></Stack>
          </Row>
          <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W - 12} h="fill" /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
        </Col>
      </Col>
      {!frame.bar && <Col w="fill" gap={0} pad={[6, 0]} shadow={{ y: -8, blur: 18, color: '#00000066' }}>
        {next.map(c => { const [b, k] = suit(c.id, c.n); return <Row key={c.id} w="fill" h={34} pad={[16, 0]} gap={10} radius={[12, 12, 0, 0]} bg={b} border="#00000040" borders="t" label={c.title} onPress={() => frame.go(c.id)}><Icon name={c.icon ?? 'file'} size={15} color={k} stroke={1.9} /><Text font="slab" size="md" weight={700} color={k} lines={1}>{c.title}</Text></Row> })}
        <Row w="fill" h={52} bg="surface" pad={[4, 0]} gap={0}>{[['layers', 'All cards', () => frame.setBrowse(true)], ['home', 'Table', () => frame.go('home'), frame.at === 'home'], ['chat', d.waits ? 'Needs you' : 'Chats', () => frame.go('chat', {}), frame.at === 'chat', d.waits]].map(([icon, t, go, on, hot]) => <Row key={icon} grow h={52} gap={8} justify="center" label={t} onPress={go}><Icon name={icon} size={18} color={on || hot ? 'accent' : 'muted'} /><Text size="sm" weight={600} color={on || hot ? 'accent' : 'text'}>{t}</Text></Row>)}</Row>
      </Col>}
    </Col>
  )
}

// The table: what is asked and what goes on, laid out as cards of their own.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), phone = screen.narrow, w = Math.min(980, screen.width - (phone ? 28 : 56)), gap = phone ? 10 : 16, cols = phone ? 2 : Math.max(3, Math.floor(w / 176)), each = Math.floor((w - gap * (cols - 1)) / cols)
  const small = (key, mark, a, b, go) => <Row key={key} w="fill" minH={48} gap={12} pad={[14, 8]} radius={10} bg="surface" hover={{ bg: 'raised' }} label={a} onPress={go}>{mark}<Col grow gap={0}><Text weight={600} lines={1}>{a}</Text><Text size="sm" color="muted" lines={1}>{b}</Text></Col></Row>
  return (
    <Col w="fill" align="center" pad={[phone ? 18 : 32, 14, 48, 14]}><Col w={w} gap={phone ? 24 : 32}>
      {able ? <Col w="fill" gap={12} pad={phone ? 16 : 22} radius={16} bg="#f3ead8" color="#231c10"><Text font="slab" size={phone ? 24 : 30} weight={700} leading={1.1}>What do you want to make?</Text><Row w="fill" gap={12} align="end"><Entry grow lines={2} focus={!phone} size={17} label="Ask for anything" placeholder="A page, a change to one, an answer, or something to do" value={words} onChange={setWords} onEnter={send} /><Row h={42} pad={[20, 0]} radius={10} bg={words.trim() ? '#231c10' : '#dccfb4'} label="Ask" onPress={send}><Text weight={700} color={words.trim() ? '#f3ead8' : '#5a4d34'}>Ask</Text></Row></Row></Col> : <SetUp agents={agents} />}
      {asks[0] && <Col w="fill" pad={18} radius={14} bg="surface" border="accent" borderW={2}><Question ask={asks[0]} /></Col>}
      {!pages.length && <Start onPick={able && setWords} w={w} />}
      <Row w="fill" gap={gap} wrap align="start">{pages.map((p, i) => { const [bg, ink] = suit(p.id, [...pages].sort((a, b) => a.order - b.order).indexOf(p) + 1); return (
        <Col key={p.id} w={each} h={Math.round(each * 1.32)} pad={14} justify="between" radius={14} bg={bg} color={ink} shadow={{ y: 6, blur: 16, color: '#00000055' }} hover={{ opacity: 0.94 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}>
          <Row w="fill"><Icon name={p.icon ?? 'file'} size={22} color={ink} stroke={1.8} /><Space /><Text size="xs" weight={600} color={ink}>{ago(p.opened_ms)}</Text></Row>
          <Row w="fill" justify="center"><Icon name={p.icon ?? 'file'} size={Math.round(each * 0.4)} color={ink} stroke={1} /></Row>
          <Text font="slab" size={up(18)} weight={700} leading={1.1} lines={2} color={ink}>{p.title}</Text>
        </Col>
      ) })}</Row>
      <Grid cols={phone ? 1 : 2} gap={10}>{trouble.map(t => small(t.id, <Icon name="alert" size={17} color="bad" />, t.title, t.why, () => app.open('settings', { section: 'automations', item: t.id })))}{working.map(c => small(c.id, <Spinner size={17} color="accent" />, c.title, c.activity || 'Working', () => app.open('chat', { chat: c.id })))}{chats.slice(0, 5).map(c => small(c.id, <Icon name="chat" size={17} color={c.unread ? 'accent' : 'muted'} />, c.title || 'New chat', c.unread ? 'A new answer' : ago(c.at_ms), () => app.open('chat', { chat: c.id })))}</Grid>
    </Col></Col>
  )
}

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', shadow: { y: 2, blur: 0, color: '#00000055' }, hover: { opacity: 0.92 } }, plain: { bg: 'raised', color: 'text', shadow: { y: 2, blur: 0, color: '#00000055' }, hover: { bg: 'line' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { bg: 'bad/15', color: 'bad', hover: { bg: 'bad/25' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 11 : s.control.pad) : 0, 0]} gap={8} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={17} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} />}</Row>
}
export function Prompt({ message, last, docked, onEdit }) {
  return <Col w="fill" align="end" gap={6}><Col w="hug" maxW={docked || screen.narrow ? '90%' : 560} pad={[18, 14]} bg="#f3ead8" radius={14} shadow="card"><Text select font="slab" size="lg" color="#231c10">{message.text}</Text></Col>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Col>
}
