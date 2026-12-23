// A wall of tiles. Everything there is has a tile of its own colour; a page opens in the colour of its tile.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago, clock, count } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Tiles', about: 'A wall of bold tiles, one for each thing', dark: false,
  colors: { bg: '#f4ecdf', surface: '#fffaf1', raised: '#e8dcc8', line: '#cdbfa7', text: '#211a14', muted: '#5c5044', accent: '#c2391c', onAccent: '#ffffff', good: '#1f6b45', warn: '#7d5200', bad: '#a82a18' },
  fonts: { body: 'geo', title: 'condensed' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 24, title: 40, hero: 72 }, weights: { title: 600, label: 500 },
  radius: { control: 3, card: 3, pill: 3 }, control: { h: 38, touch: 48, pad: 16 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: null },
  shadow: { card: null, pop: { y: 12, blur: 30, color: '#211a1444' } }, chart: ['#c2391c', '#1d4f91', '#1f6b45', '#b57a00', '#6b3a78', '#211a14'], motion: 'spring',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
// Glazes: the ground of a tile and the words on it.
const GLAZE = [['#c2391c', '#ffffff'], ['#1d4f91', '#ffffff'], ['#f0b429', '#211a14'], ['#1f6b45', '#ffffff'], ['#6b3a78', '#ffffff'], ['#f3a7a0', '#211a14'], ['#211a14', '#fff6e6'], ['#8fc5c9', '#211a14']]
const OWN = { home: 6, paste: 3, styles: 5, settings: 6, chat: 1, questions: 2, search: 7 }
const glaze = id => GLAZE[OWN[id] ?? [...id].reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 9973, 7) % GLAZE.length]

function Tile({ id, icon, title, note, x, y, w, h, onPress, children }) {
  const [bg, ink] = glaze(id), big = Math.min(w, h) > 200, small = h < 110
  return (
    <Stack x={x} y={y} w={w} h={h} bg={bg} color={ink} clip label={note ? `${title}, ${note}` : title} hover={{ opacity: 0.93 }} motion="spring" enter="pop" onPress={onPress}>
      {icon && <Col x={w - (big ? 132 : small ? 50 : 74)} y={small ? h / 2 - 17 : big ? 18 : 12} w="hug" opacity={big ? 0.9 : 1}><Icon name={icon} size={big ? 112 : small ? 34 : 56} stroke={big ? 1 : 1.3} color={ink} /></Col>}
      <Col w={w} h={h} pad={big ? 20 : 14} justify={small ? 'center' : 'end'} gap={2}>
        {children ?? <><Text font="condensed" size={big ? 46 : small ? 23 : w > 200 ? 32 : Math.min(25, Math.floor((w - 92) / (Math.max(...String(title).split(' ').map(word => word.length)) * 0.5)))} weight={600} leading={1} lines={2} color={ink} maxW={small ? w - 80 : big ? w - 28 : w - 92}>{title}</Text>{note && !small && <Text size={up(big ? 16 : 13)} color={ink} lines={big ? 2 : 1}>{note}</Text>}</>}
      </Col>
    </Stack>
  )
}

// Puts tiles of different sizes in the first room they fit, row by row.
const lay = (list, cols) => { const full = new Set(), at = (x, y) => full.has(`${x},${y}`); let rows = 0
  const out = list.map(t => { const tw = Math.min(cols, t.tw), th = t.th; for (let y = 0; ; y++) for (let x = 0; x + tw <= cols; x++) { let free = true; for (let i = 0; i < tw; i++) for (let k = 0; k < th; k++) if (at(x + i, y + k)) free = false; if (!free) continue; for (let i = 0; i < tw; i++) for (let k = 0; k < th; k++) full.add(`${x + i},${y + k}`); rows = Math.max(rows, y + th); return { ...t, cx: x, cy: y, tw } } })
  return { out, rows } }

export function Home() {
  const h = useHome(), { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = h, phone = screen.narrow, pad = phone ? 10 : 24, gap = phone ? 8 : 10
  const cols = phone ? 4 : Math.max(6, Math.floor((screen.width - pad * 2) / 150)), unit = Math.floor((screen.width - pad * 2 - gap * (cols - 1)) / cols), high = phone ? unit : Math.min(unit, 138), at = useNow(20000), open = (id, p) => () => app.open(id, p)
  const list = [
    { id: 'ask', tw: 4, th: 2, ask: true }, ...(asks[0] ? [{ id: 'questions', tw: phone ? 4 : 3, th: phone ? 3 : 2, question: asks[0] }] : []),
    ...pages.map((p, i) => ({ id: p.id, icon: p.icon ?? 'file', title: p.title, note: p.broken ? 'Its last change does not work' : i < 4 || !p.opened_ms ? p.about : ago(p.opened_ms), tw: i === 0 && !phone ? 3 : 2, th: i === 0 ? 2 : i % 5 === 3 && !phone ? 2 : phone ? 2 : 1, go: open(p.id) })),
    { id: 'chat', icon: 'chat', title: working.length ? working[0].title : chats.find(c => c.unread)?.title ?? 'Chats', note: working.length ? working[0].activity || 'Working' : chats.find(c => c.unread) ? 'A new answer' : count(chats.length, 'chat'), tw: 2, th: phone ? 2 : 1, go: open('chat', {}) },
    ...trouble.map(t => ({ id: 'home', key: t.id, icon: 'alert', title: t.title, note: t.why, tw: 2, th: phone ? 2 : 1, go: open('settings', { section: 'automations', item: t.id }) })),
    { id: 'paste', icon: 'clipboard', title: 'Paste', note: 'A copied page or style', tw: 2, th: phone ? 2 : 1, go: () => app.do('paste') }, { id: 'clock', tw: phone ? 4 : 2, th: phone ? 2 : 1, clock: true },
    { id: 'styles', icon: 'palette', title: 'Styles', tw: 2, th: 1, go: open('styles') }, { id: 'settings', icon: 'settings', title: 'Settings', tw: 2, th: 1, go: open('settings') }, { id: 'new', icon: 'plus', title: 'New chat', tw: 2, th: 1, go: open('chat', { chat: 'new' }) }, { id: 'undo', icon: 'undo', title: 'Undo', tw: 2, th: 1, go: () => app.do('undo') },
  ]
  const { out, rows } = lay(list, cols)
  return (
    <Col w="fill" pad={[pad, pad]} gap={gap}>
      {!able && <SetUp agents={agents} />}
      <Stack w="fill" h={rows * (high + gap) - gap}>
        {out.map(t => {
          const box = { x: t.cx * (unit + gap), y: t.cy * (high + gap), w: t.tw * unit + (t.tw - 1) * gap, h: t.th * high + (t.th - 1) * gap }
          if (t.ask) return (
            <Col key="ask" {...box} bg="surface" pad={phone ? 14 : 20} gap={6}>
              <Text font="condensed" size={phone ? 27 : 34} weight={600} leading={1}>What do you want to make?</Text>
              <Row w="fill" grow align="end" gap={10}><Entry grow lines={phone ? 2 : 4} focus={!phone} size={phone ? 16 : 18} label="Ask for anything" placeholder="A page, a change, an answer, or something to do" value={words} onChange={setWords} onEnter={send} /><Stack w={56} h={56} align="center" justify="center" bg={words.trim() ? 'accent' : 'raised'} label="Ask" onPress={send}><Icon name="arrow-up" size={26} color={words.trim() ? 'onAccent' : 'muted'} /></Stack></Row>
            </Col>
          )
          if (t.question) return <Scroll key="question" {...box} bg="surface" border="#f0b429" borderW={6} pad={phone ? 12 : 16} gap={8}><Question ask={t.question} />{asks.length > 1 && <Row onPress={open('questions')} label="All questions"><Text size="sm" weight={600} underline>{`All ${asks.length} questions`}</Text></Row>}</Scroll>
          if (t.clock) return <Row key="clock" {...box} pad={[phone ? 14 : 20, 0]} gap={14} bg="raised"><Text font="condensed" size={phone ? 84 : 76} weight={600} leading={1}>{clock(at)}</Text></Row>
          return <Tile key={t.key ?? t.id} id={t.id} icon={t.icon} title={t.title} note={t.note} {...box} onPress={t.go} />
        })}
      </Stack>
    </Col>
  )
}

const BarTile = ({ icon, label, on, ink, w = 48, h = 48, onPress, mark }) => <Stack w={w} h={h} align="center" justify="center" bg={on ? `${ink}33` : undefined} hover={{ bg: `${ink}2b` }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={21} color={ink} />{mark && <Col x={w / 2 + 5} y={h / 2 - 14} w={10} h={10} radius={5} bg="#f0b429" border="#211a14" borderW={1.5} />}</Stack>

function Band({ frame, h }) {
  const { waits, asks } = usePlaces(), [bg, ink] = glaze(frame.at), here = useRecord('session', 'this'), home = frame.at === 'home', phone = frame.phone
  return (
    <Row w="fill" h={h} gap={0} bg={home ? 'bg' : bg} color={home ? '#211a14' : ink}>
      {home ? <Stack w="hug"><Row h={h} gap={10} pad={[phone ? 14 : 24, 0]} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={18} color="#c2391c" /><Text font="condensed" size={phone ? 26 : 28} weight={600} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="bad" size={9} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        : <><BarTile icon="grid" label="Back to the wall" ink={ink} w={h} h={h} onPress={() => frame.go('home')} /><Stack w="hug"><Row h={h} gap={10} pad={[6, 0]} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text font="condensed" size={phone ? 26 : 34} weight={600} lines={1} color={ink}>{frame.title}</Text><Icon name="chevron-down" size={17} color={ink} /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack></>}
      <Space />
      {asks > 0 && !home && !phone && <Row h={h} pad={[18, 0]} bg="#f0b429" label="Open questions" onPress={() => frame.go('questions')}><Text weight={600} color="#211a14">{asks === 1 ? 'One question' : `${asks} questions`}</Text></Row>}
      <BarTile icon="search" label="Search" ink={home ? '#211a14' : ink} w={h} h={h} onPress={() => frame.setOver('search')} />
      {!phone && <BarTile icon="edit" label="Change this page" on={frame.bar} ink={home ? '#211a14' : ink} w={h} h={h} onPress={() => frame.setBar(!frame.bar)} />}
      {!phone && frame.at !== 'chat' && <BarTile icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat beside the page'} on={frame.docked} mark={waits} ink={home ? '#211a14' : ink} w={h} h={h} onPress={frame.toggleChat} />}
    </Row>
  )
}

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', keys: 'mod+b' }])
  const dock = frame.docked ? Math.min(410, screen.width * 0.45) : 0
  return (
    <Col w="fill" h="fill" gap={0}>
      <Band frame={frame} h={frame.at === 'home' ? 56 : 68} />
      <OfflineBar /><PageTrouble page={frame.at} />
      <Row w="fill" h="fill" gap={0} align="stretch"><Outlet w={screen.width - dock} h="fill" />{dock > 0 && <Col w={dock} h="fill" bg="surface"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}</Row>
      <TryBar />
      {frame.bar && <Col w="fill" bg="raised" pad={[0, 0, 10, 0]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
    </Col>
  )
}
export function PhoneFrame({ frame }) {
  const { waits } = usePlaces(), tab = (id, icon, title, go, on, mark) => { const [bg, ink] = glaze(id); return <Stack grow h={60} bg={bg} align="center" justify="center" label={title} opacity={1} onPress={go}><Col w="hug" align="center" gap={2}><Icon name={icon} size={20} color={ink} /><Text size="xs" weight={600} color={ink}>{title}</Text></Col>{on && <Col x={0} y={0} w="fill" h={4} bg="#f0b429" />}{mark && <Col x={12} y={12} w={10} h={10} radius={5} bg="#f0b429" border="#211a14" borderW={1.5} />}</Stack> }
  return (
    <Col w="fill" h="fill" gap={0}>
      <Band frame={frame} h={54} />
      <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={screen.width} h="fill" /><TryBar />
      {frame.bar ? <PageBar frame={frame} onClose={() => frame.setBar(false)} /> : <Row w="fill" gap={0}>{tab('home', 'layout', 'Wall', () => frame.go('home'), frame.at === 'home')}{tab('paste', 'edit', 'Change', () => frame.setBar(true))}{tab('chat', 'chat', waits ? 'Needs you' : 'Chats', () => frame.go('chat', {}), frame.at === 'chat', waits)}</Row>}
    </Col>
  )
}

// ---- parts: flat blocks

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 12 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'text', color: 'bg', hover: { opacity: 0.88 } }, outline: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { bg: 'bad', color: 'bg', hover: { opacity: 0.9 } } }[kind]
  return (
    <Row h={screen.narrow ? Math.max(high, 44) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 12 : 18) : 0, 0]} gap={8} justify="center" w={wide ? 'fill' : 'hug'} radius="control" label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>
      {icon && <Icon name={icon} size={17} />}{words && <Text size={size === 'lg' ? 'md' : 'sm'} weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} />}
    </Row>
  )
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? 48 : 40)} gap={10} pad={[14, rest.lines ? 10 : 0]} bg="raised" border="text" borderW={3} borders="b">{icon && <Icon name={icon} size={17} color="muted" />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row>
}
export function Prompt({ message, last, docked, onEdit }) {
  return <Col w="fill" align="end" gap={6}><Row w="hug" maxW={docked || screen.narrow ? '92%' : 600} gap={10} align="start" pad={[18, 14]} bg="#1d4f91"><Text select color="#ffffff" size="lg" weight={500}>{message.text}</Text></Row>{last && <Button kind="quiet" size="sm" icon="edit" label="Edit and send again" onPress={onEdit} />}</Col>
}
