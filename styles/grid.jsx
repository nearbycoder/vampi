// All of Vampi in cells. Columns have letters and rows have numbers, a page fills a merged range, and the bar on top takes what is typed.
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
  title: 'Grid', about: 'Lettered columns, numbered rows, a bar that takes the prompts', dark: false,
  colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f1f3', line: '#cfd3d8', text: '#1b1e22', muted: '#596069', accent: '#a5156b', onAccent: '#ffffff', good: '#1c6e45', warn: '#8a5200', bad: '#bf2525' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 14, lg: 16, xl: 20, title: 26, hero: 44 }, weights: { title: 700, label: 500 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 32, touch: 44, pad: 13 }, card: { bg: 'surface', border: 'line', pad: 16, shadow: null },
  shadow: { card: null, pop: { y: 8, blur: 28, color: '#1b1e2233' } }, chart: ['accent', '#2c6fb3', '#c78a1c', '#3a8a63', '#6c5bb0', '#596069'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const HEAD = '#eceef1', EDGE = '#b9bfc6', ROW = 28, NUM = 40, COL = 100, A = 128, B = 90
const PLACES = [['home', 'Home'], ['chat', 'Chats'], ['library', 'Library'], ['styles', 'Styles'], ['settings', 'Settings']]
const letter = n => (n < 26 ? '' : String.fromCharCode(64 + Math.floor(n / 26))) + String.fromCharCode(65 + (n % 26))

// The letters over the columns, and the numbers down the side. What the open range covers is lit.
const Letters = ({ xs, lit, h = 24 }) => <Row w="fill" h={h} gap={0} bg={HEAD} border={EDGE} borders="b">{xs.map((w, i) => <Stack key={i} w={w} h={h} align="center" justify="center" bg={lit(i) ? '#f3dbe8' : undefined} border={i ? EDGE : undefined} borders="l"><Text size="xs" weight={lit(i) ? 700 : 500} color={lit(i) ? 'accent' : 'muted'}>{letter(i)}</Text></Stack>)}</Row>
const Numbers = ({ h, from = 1, lit = () => true, row = ROW, w = NUM }) => <Col w={w} h={h} gap={0} bg={HEAD} clip>{Array.from({ length: Math.ceil(h / row) }, (_, i) => <Stack key={i} w={w} h={row} align="center" justify="center" bg={lit(i) ? '#f3dbe8' : undefined} border={EDGE} borders="b"><Text size="xs" weight={lit(i) ? 700 : 500} color={lit(i) ? 'accent' : 'muted'}>{String(from + i)}</Text></Stack>)}</Col>
const Tool = ({ icon, label, on, onPress }) => { const w = screen.narrow ? 44 : 34, h = screen.narrow ? 44 : 32; return <Stack w={w} h={h} align="center" justify="center" bg={on ? '#f3dbe8' : undefined} hover={{ bg: 'raised' }} label={label} tip={label} onPress={onPress}><Icon name={icon} size={16} color={on ? 'accent' : 'text'} /></Stack> }

function Env({ frame }) {
  const here = useRecord('session', 'this')
  return <Stack w="hug"><Row h={screen.narrow ? 44 : 32} gap={8} pad={[10, 0]} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={15} /><Text size="md" weight={700} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
}

// What the bar means: with = in front it changes the page that is open, without it is a new thing to ask.
function useFormula(frame) {
  const [words, setWords] = useState(''), chats = useRecords('chats'), own = [...PLACES.map(p => p[0]), 'questions'].includes(frame.at), change = words.trim().startsWith('='), text = words.trim().replace(/^=\s*/, '')
  return { words, setWords, own, change, send: () => {
    if (!text) return
    setWords('')
    if (change && !own) { app.ask(text, { chat: chats.add({ title: text.slice(0, 80), page: frame.at, page_title: frame.title, status: 'idle' }), page: frame.at, quiet: true }); frame.setBar(true); return }
    const id = chats.add({ title: text.slice(0, 80), status: 'idle' }); app.ask(text, { chat: id }); frame.openChat(id)
  } }
}
function Formula({ frame, h }) {
  const f = useFormula(frame), phone = frame.phone
  return <><Stack w={phone ? 38 : 40} h={h} align="center" justify="center" border="line" borders="r" bg={f.change ? '#f3dbe8' : undefined} label="Change this page with these words" tip="Change this page" onPress={() => f.setWords(f.change ? f.words.replace(/^\s*=\s*/, '') : `=${f.words}`)}><Text font="mono" size={21} weight={700} color="accent">=</Text></Stack><Entry grow lines={1} size={phone ? 16 : 14} pad={[14, 0]} label="Ask or change" placeholder={phone ? 'Ask, or = to change this' : f.own ? 'Ask for a page, an answer, or something to do' : `Ask for anything, or start with = to change ${frame.title}`} value={f.words} onChange={f.setWords} onEnter={f.send} />{f.words.trim() !== '' && <Stack w={h} h={h} align="center" justify="center" bg="accent" label="Enter" onPress={f.send}><Icon name="check" size={17} color="onAccent" /></Stack>}</>
}

export function WideFrame({ frame }) {
  const { pages, chats, waits, busy, asks } = usePlaces(), W = screen.width, H = screen.height, at = useNow(20000), here = frame.at, top = 34 + 34 + 24, foot = 34, h = H - top - foot, across = W - NUM, dock = frame.docked ? 4 * COL : 0
  // The first two columns hold the lists; the page is merged over all that is left of them.
  const side = frame.slim ? 0 : 2, px = side ? A + B : 0, more = Math.ceil((across - px) / COL), cols = side + more, xs = [...(side ? [A, B] : []), ...Array.from({ length: more }, (_, i) => Math.min(COL, across - px - i * COL))], w = across - px - dock, high = frame.room(h), last = letter(cols - 1 - (dock ? 4 : 0)), range = `${letter(side)}1:${last}${Math.ceil(h / ROW)}`
  const sheets = [...PLACES.slice(0, 1).map(([id, title]) => ({ id, title })), ...(here === 'home' || pages.some(p => p.id === here) ? [] : [{ id: here, title: frame.title }]), ...pages], i = sheets.findIndex(s => s.id === here), step = n => frame.go(sheets[(i + n + sheets.length) % sheets.length].id)
  useCommands(frame, [{ id: 'left', title: 'The sheet before', icon: 'arrow-left', keys: 'mod+left', run: () => step(-1) }, { id: 'right', title: 'The next sheet', icon: 'arrow-right', keys: 'mod+right', run: () => step(1) }, { id: 'side', title: frame.slim ? 'Show the first columns' : 'Hide the first columns', icon: 'sidebar', keys: 'mod+b', also: 'toggle navigation lists', run: () => frame.fold(!frame.slim) }])
  const cells = [
    ...(asks ? [{ id: 'questions', a: 'Questions', b: `${asks} open`, hot: true, go: () => frame.go('questions') }] : []), ...PLACES.map(([id, title]) => ({ id, a: title, b: id === 'chat' && waits ? 'Needs you' : '', hot: id === 'chat' && waits, on: here === id, go: () => frame.go(id, {}) })), null,
    { head: 'Pages', b: 'Used' }, ...pages.map(p => ({ id: p.id, a: p.title, b: p.broken ? 'Broken' : ago(p.opened_ms), hot: p.broken, on: p.id === here, go: () => frame.go(p.id) })), null,
    { head: 'Chats', b: '' }, ...chats.slice(0, 30).map(c => ({ id: c.id, a: c.title || 'New chat', b: c.waits ? 'Needs you' : c.status === 'running' ? 'Working' : ago(c.at_ms), hot: c.waits, on: here === 'chat' && app.params.chat === c.id, go: () => frame.openChat(c.id) }))]
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      <Row w="fill" h={34} gap={0} pad={[4, 0]} bg={HEAD} border={EDGE} borders="b">
        <Env frame={frame} /><Col w={1} h={18} bg={EDGE} /><Space w={4} /><Tool icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Tool icon="search" label="Search" onPress={() => frame.setOver('search')} /><Tool icon="plus" label="New chat" onPress={frame.newChat} /><Tool icon="edit" label="Change this page" on={frame.bar} onPress={() => frame.setBar(!frame.bar)} />{here !== 'chat' && <Tool icon="chat" label={frame.docked ? 'Hide the chat' : 'Chat beside the page'} on={frame.docked} onPress={frame.toggleChat} />}<Tool icon="sidebar" label={side ? 'Hide columns A and B' : 'Show columns A and B'} on={!!side} onPress={() => frame.fold(!!side)} />
        <Space />{busy && <Row pad={[10, 0]}><Spinner size={14} color="accent" /></Row>}<Text size="sm" color="muted">{clock(at)}</Text><Space w={10} />
      </Row>
      <Row w="fill" h={34} gap={0} border={EDGE} borders="b">
        <Stack w={NUM + A + B} h={33} border="line" borders="r"><Row w="fill" h={33} gap={8} pad={[12, 0]} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size="md" weight={700} lines={1} grow>{frame.title}</Text><Text font="mono" size="xs" color="muted" lines={1}>{range}</Text><Icon name="chevron-down" size={13} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
        <Formula frame={frame} h={33} />
      </Row>
      <Row w="fill" h={24} gap={0}><Stack w={NUM} h={24} bg={HEAD} border={EDGE} borders="b" /><Letters xs={xs} lit={i => i >= side && (i - side) * COL < w - 1} /></Row>
      <Row w="fill" h={h} gap={0} align="stretch">
        <Numbers h={h} />
        {side > 0 && <Scroll w={px} h={h} gap={0} pad={0} border={EDGE} borders="l">{Array.from({ length: Math.max(cells.length, Math.ceil(h / ROW)) }, (_, k) => { const c = cells[k], cell = (words, w_, more) => <Row w={w_} h={ROW} pad={[8, 0]} border="line" borders="rb" bg={c?.on ? '#f8e6ef' : c?.head ? HEAD : undefined}><Text size="sm" lines={1} {...more}>{words ?? ''}</Text></Row>; return <Row key={c?.id ?? 'r' + k} w={px} h={ROW} gap={0} hover={c?.go ? { bg: 'raised' } : undefined} label={c?.a} onPress={c?.go}>{cell(c?.head ?? c?.a, A, { weight: c?.head || c?.on ? 700 : 400, color: c?.on ? 'accent' : 'text' })}{cell(c?.b, B, { color: c?.hot ? 'warn' : 'muted', weight: c?.hot ? 600 : 400 })}</Row> })}</Scroll>}
        <Stack w={w} h={h}><Col w={w} h={h} gap={0}><OfflineBar /><PageTrouble page={here} /><Outlet w={w} h={high} /><TryBar />{frame.bar && <Col w="fill" pad={[0, 14, 14, 14]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}</Col>
          <Col x={0} y={0} w={w} h={2} bg="accent" /><Col x={0} y={h - 2} w={w} h={2} bg="accent" /><Col x={0} y={0} w={2} h={h} bg="accent" /><Col x={w - 2} y={0} w={2} h={h} bg="accent" /></Stack>
        {dock > 0 && <Col w={dock} h={h} enter="slide"><Chat docked chat={frame.chat} about={{ id: here, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      </Row>
      <Row w="fill" h={foot} gap={0} bg={HEAD} border={EDGE} borders="t">
        <Tool icon="arrow-left" label="The sheet before" onPress={() => step(-1)} /><Tool icon="arrow-right" label="The next sheet" onPress={() => step(1)} />
        <Scroll dir="x" grow h={33} gap={0} pad={0}>{sheets.map(s => <Row key={s.id} h={33} pad={[15, 0]} bg={s.id === here ? 'bg' : undefined} border={s.id === here ? 'accent' : EDGE} borders={s.id === here ? 'b' : 'r'} borderW={s.id === here ? 3 : 1} hover={{ bg: 'bg' }} label={`Sheet ${s.title}`} onPress={() => frame.go(s.id)}><Text size="sm" weight={s.id === here ? 700 : 500} color={s.id === here ? 'accent' : 'text'} lines={1}>{s.title}</Text></Row>)}</Scroll>
        <Row h={33} pad={[14, 0]} gap={8} hover={{ bg: 'bg' }} label="More pages in the library" onPress={() => frame.go('library')}><Icon name="plus" size={14} color="muted" /><Text size="sm" color="muted">Library</Text></Row>
        {asks > 0 && <Row h={33} pad={[14, 0]} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Text size="sm" weight={600} color="onAccent" lines={1}>{asks === 1 ? 'One question waits' : `${asks} questions wait`}</Text></Row>}
      </Row>
    </Col>
  )
}

// On a phone: the bar on top, the letters, the page in its range, and the sheets under the thumb.
export function PhoneFrame({ frame }) {
  const { pages, chats, waits, asks } = usePlaces(), W = screen.width, H = screen.height, here = frame.at, top = 48 + 22, foot = 52, high = frame.room(H - top - foot), n = 4, xs = Array.from({ length: n }, () => W / n)
  const sheets = [{ id: 'home', title: 'Home' }, { id: 'chat', title: 'Chats', hot: waits }, ...(['home', 'chat'].includes(here) || pages.some(p => p.id === here) ? [] : [{ id: here, title: frame.title }]), ...pages], first = sheets.filter(s => s.id === here), rest = sheets.filter(s => s.id !== here)
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      {frame.browse ? <>
        <Row w="fill" h={48} gap={0} bg={HEAD} border={EDGE} borders="b"><Env frame={frame} /><Space /><Tool icon="undo" label="Undo the last change" onPress={() => app.do('undo')} /><Tool icon="plus" label="New chat" onPress={frame.newChat} /><Tool icon="search" label="Search" onPress={() => frame.setOver('search')} /></Row>
        <Sheet cells={[...(asks ? [{ id: 'q', a: 'Questions', b: `${asks} open`, hot: true, go: () => frame.go('questions') }] : []), ...PLACES.map(([id, title]) => ({ id, a: title, b: id === 'chat' && waits ? 'Needs you' : '', hot: true, on: here === id, go: () => frame.go(id, {}) })), { head: 'Pages', b: 'Used' }, ...pages.map(p => ({ id: p.id, a: p.title, b: p.broken ? 'Broken' : ago(p.opened_ms), hot: p.broken, on: p.id === here, go: () => frame.go(p.id) })), { head: 'Chats', b: '' }, ...chats.slice(0, 20).map(c => ({ id: c.id, a: c.title || 'New chat', b: c.waits ? 'Needs you' : c.status === 'running' ? 'Working' : ago(c.at_ms), hot: c.waits, go: () => frame.openChat(c.id) }))]} />
      </> : <>
        <Row w="fill" h={48} gap={0} border={EDGE} borders="b"><Formula frame={frame} h={47} /></Row>
        <Letters xs={xs} h={22} lit={() => true} />
        <OfflineBar /><PageTrouble page={here} /><Outlet w={W} h={high} /><TryBar />
      </>}
      {frame.bar && !frame.browse ? <PageBar frame={frame} onClose={() => frame.setBar(false)} /> : (
        <Row w="fill" h={foot} gap={0} bg={HEAD} border={EDGE} borders="t">
          <Stack w={52} h={51} align="center" justify="center" bg={frame.browse ? 'accent' : undefined} border={EDGE} borders="r" label={frame.browse ? 'Back to the page' : 'Pages and everything else'} onPress={() => frame.setBrowse(!frame.browse)}><Icon name={frame.browse ? 'close' : 'table'} size={20} color={frame.browse ? 'onAccent' : asks ? 'warn' : 'text'} /></Stack>
          <Scroll dir="x" grow h={51} gap={0} pad={0}>
            {first.map(s => <Stack key={s.id} w="hug"><Row h={51} gap={7} pad={[15, 0]} bg="bg" border="accent" borders="b" borderW={3} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size={up(15)} weight={700} color="accent" lines={1}>{frame.title}</Text><Icon name="chevron-up" size={13} color="accent" /></Row></Stack>)}
            {rest.map(s => <Row key={s.id} h={51} pad={[15, 0]} border={EDGE} borders="r" label={`Sheet ${s.title}`} onPress={() => frame.go(s.id, s.id === 'chat' ? {} : undefined)}><Text size={up(15)} weight={500} color={s.hot ? 'warn' : 'text'} lines={1}>{s.title}</Text></Row>)}
          </Scroll>
          {frame.menu && <PageMenu frame={frame} />}
        </Row>
      )}
    </Col>
  )
}

// A plain sheet of two columns, as on the phone: what it is, and what is known of it.
function Sheet({ cells, row = 46, num = 34 }) {
  const W = screen.width, b = 108, a = W - num - b
  return <><Row w="fill" h={22} gap={0}><Stack w={num} h={22} bg={HEAD} border={EDGE} borders="b" /><Letters xs={[a, b]} h={22} lit={() => false} /></Row><Scroll w="fill" h="fill" gap={0} pad={[0, 0, 30, 0]}>{cells.map((c, i) => <Row key={c.id ?? c.head} w="fill" h={row} gap={0} bg={c.on ? '#f8e6ef' : c.head ? HEAD : undefined} label={c.a} onPress={c.go}><Stack w={num} h={row} bg={HEAD} align="center" justify="center" border={EDGE} borders="rb"><Text size="xs" weight={c.on ? 700 : 500} color={c.on ? 'accent' : 'muted'}>{String(i + 1)}</Text></Stack><Row w={a} h={row} pad={[12, 0]} border="line" borders="rb"><Text size="lg" weight={c.head || c.on ? 700 : 400} color={c.on ? 'accent' : 'text'} lines={1}>{c.head ?? c.a}</Text></Row><Row w={b} h={row} pad={[12, 0]} border="line" borders="b"><Text size="md" weight={c.hot ? 600 : 400} color={c.hot ? 'warn' : 'muted'} lines={1}>{c.b}</Text></Row></Row>)}</Scroll></>
}

// ---- parts: every one a cell

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 4, md: s.control.h, lg: s.control.h + 8 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'surface', color: 'text', border: 'muted', hover: { bg: 'raised' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 10 : s.control.pad) : 0, 0]} gap={7} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={15} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={15} />}</Row>
}

// Home is a sheet as well: a merged range to ask in, and a table each for what waits, pages and chats.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), W = screen.width, phone = W < 640, two = W > 820, half = two ? Math.floor(W / 2) : W, row = phone ? 46 : 32
  const cell = (w, text, more, box) => <Row w={w} h={row} pad={[12, 0]} border="line" borders="rb" {...box}><Text lines={1} {...more}>{text}</Text></Row>
  const table = (title, head, rows, end, none) => { const w = half, last = 104, a = phone ? w - last : Math.round(w * 0.42), b = phone ? 0 : w - a - last; return (
    <Col w={w} gap={0}>
      <Row w={w} h={phone ? 48 : 40} pad={[0, 4, 0, 12]} border="line" borders="rb"><Text size="lg" weight={700} grow>{title}</Text>{end}</Row>
      <Row w={w} h={26} gap={0} bg={HEAD}>{[[a, head[0]], [b, head[1]], [last, head[2]]].map(([x, t]) => x > 0 && <Row key={t} w={x} h={26} pad={[12, 0]} border="line" borders="rb"><Text size="xs" weight={600} color="muted">{t}</Text></Row>)}</Row>
      {rows.map(r => <Row key={r.id} w={w} h={row} gap={0} hover={{ bg: 'raised' }} label={r.a} onPress={r.go}>{cell(a, r.a, { weight: 600 })}{b > 0 && cell(b, r.b ?? '', { size: 'sm', color: 'muted' })}{cell(last, r.c, { size: 'sm', color: r.tone ?? 'muted', weight: r.tone ? 600 : 400 })}</Row>)}
      {!rows.length && cell(w, none, { color: 'muted' })}{Array.from({ length: Math.max(0, 9 - rows.length) }, (_, i) => !phone && <Row key={'e' + i} w={w} h={row} gap={0}>{cell(a, '')}{cell(b, '')}{cell(last, '')}</Row>)}
    </Col>
  ) }
  const talk = c => app.open('chat', { chat: c.id })
  return (
    <Col w="fill" gap={0} pad={[2, 0, 40, 0]}>
      <Row w="fill" gap={0} align="stretch" wrap={!two}>
        <Col w={asks[0] && two ? W - Math.floor(W / 2) : W} gap={14} pad={phone ? 16 : 22} border="line" borders="rb"><Text size={phone ? 24 : 28} weight={700}>What do you want to make?</Text>
          {able ? <Col w="fill" gap={0} border="accent" borderW={2}><Entry w="fill" lines={3} focus={!phone} size={16} pad={12} label="Ask for anything" placeholder="A page, a change to one, an answer, or something to do" value={words} onChange={setWords} onEnter={send} /><Row w="fill" justify="end"><Button kind="primary" onPress={send}>Ask</Button></Row></Col> : <SetUp agents={agents} />}</Col>
        {asks[0] && <Col w={half} gap={12} pad={phone ? 16 : 22} bg="#fdf6e3" border="line" borders="rb"><Row w="fill" h={24}><Text size="sm" weight={700} color="warn" grow>{asks.length === 1 ? 'One question waits' : `${asks.length} questions wait`}</Text>{asks.length > 1 && <Button size="sm" kind="quiet" onPress={() => app.open('questions')}>All</Button>}</Row><Question ask={asks[0]} /></Col>}
      </Row>
      <Row w="fill" gap={0} align="start" wrap={!two}>
        {table('Pages', ['Name', 'What it is', 'Used'], pages.slice(0, 12).map(p => ({ id: p.id, a: p.title, b: p.about, c: ago(p.opened_ms), go: () => app.open(p.id) })), <Button size="sm" kind="quiet" onPress={() => app.open('library')}>Library</Button>, 'Pages you make or keep stand here.')}
        {table('Chats', ['Name', 'State', 'When'], [...trouble.map(t => ({ id: t.id, a: t.title, b: t.why, c: 'Failed', tone: 'bad', go: () => app.open('settings', { section: 'automations', item: t.id }) })), ...working.map(c => ({ id: c.id, a: c.title, b: c.activity, c: 'Working', tone: 'accent', go: () => talk(c) })), ...chats.slice(0, 10).map(c => ({ id: c.id, a: c.title || 'New chat', b: c.unread ? 'A new answer' : '', c: ago(c.at_ms), go: () => talk(c) }))], <Button size="sm" kind="quiet" onPress={() => app.open('chat', { chat: 'new' })}>New chat</Button>, 'No chats yet.')}
      </Row>
    </Col>
  )
}
