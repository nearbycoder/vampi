// One thing at a time. The page has the whole window; one line at the foot goes, finds, asks and changes. Pressed, it is all there is.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
import { Cover } from 'screens/pictures'
import { useSearch, commandsOf } from 'screens/search'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { PageTrouble } from 'screens/notices'
import { FindMore } from 'screens/paste'
import { TryBar } from 'screens/styles'
import { Question } from 'screens/questions'
import { ago } from 'kit/words'
import Chat from 'screens/chat'

export const style = {
  title: 'Focus', about: 'One thing at a time, one line to reach the rest', dark: false,
  colors: { bg: '#e6e8e1', surface: '#f2f4ee', raised: '#d7dbd0', line: '#c1c7b8', text: '#1a201a', muted: '#4f584d', accent: '#28382b', onAccent: '#f4f6f0', good: '#2c6040', warn: '#7a4d00', bad: '#a02a2a' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 25, title: 36, hero: 60 }, weights: { title: 400, label: 500 },
  radius: { control: 12, card: 16, pill: 99 }, control: { h: 40, touch: 48, pad: 18 }, card: { bg: 'surface', border: 'surface', pad: 22, shadow: null },
  shadow: { card: null, pop: { y: 18, blur: 60, color: '#1a201a33' } }, chart: ['accent', '#b0713f', '#4e8a86', '#a5536e', '#7f8a45', '#4f584d'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const LINE = 52

function Title({ frame, size }) {
  return <Stack w="hug"><Row h={44} gap={8} pad={[12, 0]} radius={12} hover={{ bg: 'raised' }} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size={size} weight={600} lines={1}>{frame.title}</Text><Icon name="chevron-up" size={14} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
}
const Waits = ({ asks, onPress }) => <Row h={36} gap={9} pad={[14, 0]} radius={18} bg="accent" label="Open questions" onPress={onPress}><Text size="sm" weight={600} color="onAccent" lines={1}>{asks === 1 ? 'One question' : `${asks} questions`}</Text></Row>

export function WideFrame({ frame }) {
  const { pages, asks, busy } = usePlaces(), here = useRecord('session', 'this'), W = screen.width, H = screen.height, bare = frame.slim, foot = bare ? 14 : LINE, dock = frame.docked ? Math.min(440, W * 0.4) : 0, high = frame.room(H - foot), i = pages.findIndex(p => p.id === frame.at), step = n => { const to = pages[(i + n + pages.length) % pages.length]; if (to) frame.go(to.id) }
  useCommands(frame, [{ id: 'left', title: 'The page before', icon: 'arrow-left', keys: 'mod+left', run: () => step(-1) }, { id: 'right', title: 'The next page', icon: 'arrow-right', keys: 'mod+right', run: () => step(1) }, { id: 'side', title: bare ? 'Show the line at the foot' : 'Hide the line at the foot', icon: 'minus', keys: 'mod+b', also: 'toggle bar', run: () => frame.fold(!bare) }])
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      <Row w="fill" h="fill" gap={0} align="stretch">
        <Col grow h="fill" gap={0}><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W - dock} h={high} /><TryBar />{frame.bar && <Col w="fill" pad={[0, 16, 6, 16]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}</Col>
        {dock > 0 && <Col w={dock} h="fill" bg="surface" enter="slide"><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
      </Row>
      {bare ? <Row w="fill" h={14} justify="center" hover={{ bg: 'raised' }} label="Show the line" onPress={() => frame.fold(false)}><Col w={64} h={4} radius={2} bg="muted" /></Row> : (
        <Row w="fill" h={LINE} gap={4} pad={[10, 0]}>
          <Stack w="hug"><Row h={44} gap={7} pad={[11, 0]} radius={12} hover={{ bg: 'raised' }} label={`${here?.env_name ?? 'Vampi'}: environments`} tip={here?.env_name} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={17} />{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
          <Title frame={frame} size={16} />
          <Row grow h={44} gap={12} pad={[14, 0]} radius={12} hover={{ bg: 'raised' }} label="Pages, search, ask or change" onPress={() => frame.setOver('search')}><Text size="md" color="muted" lines={1} grow>Go, find, ask or change</Text><Text size={up(13)} color="muted">{app.mac ? '⌘ K' : 'Ctrl K'}</Text></Row>
          {busy && <Row w={34} justify="center"><Spinner size={15} color="accent" /></Row>}{asks > 0 && <Waits asks={asks} onPress={() => frame.go('questions')} />}
        </Row>
      )}
    </Col>
  )
}

export function PhoneFrame({ frame }) {
  const { asks, waits } = usePlaces(), W = screen.width, H = screen.height, foot = 60, high = frame.room(H - foot)
  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={W} h={high} /><TryBar />
      {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
      {frame.bar ? <PageBar frame={frame} onClose={() => frame.setBar(false)} /> : (
        <Row w="fill" h={foot} gap={0} pad={[6, 0]}>
          <Title frame={frame} size={16} />
          <Row grow h={48} pad={[10, 0]} label="Pages, search, ask or change" onPress={() => frame.setOver('search')}><Text size={up(15)} color="muted" lines={1} grow>Go or ask</Text></Row>
          {asks > 0 ? <Waits asks={asks} onPress={() => frame.go('questions')} /> : waits ? <Dot tone="warn" size={9} /> : null}<Space w={6} />
        </Row>
      )}
    </Col>
  )
}

// The line, opened: nothing but words, the likely one dark. Arrows or a finger move along them; what is typed goes in below.
export function SearchLayer({ frame, onClose }) {
  const [q, setQ] = useState(''), [at, setAt] = useState(0), phone = screen.narrow, W = screen.width, H = screen.height, { asks, chats } = usePlaces(), { pages } = useHome(), here = useRecord('session', 'this'), found = useSearch(frame, q)
  const go = (id, title, icon) => ({ id: 'go/' + id, title, icon, group: 'Go', run: () => frame.go(id, {}) }), words = q.trim()
  const rows = words ? found : [
    ...(asks ? [go('questions', asks === 1 ? 'One question waits' : `${asks} questions wait`, 'help')] : []), ...pages.filter(p => p.id !== frame.at).slice(0, 12).map(p => ({ id: p.id, title: p.title, icon: p.icon ?? 'file', group: 'Page', detail: ago(p.opened_ms), run: () => frame.go(p.id) })),
    go('home', 'Home', 'home'), go('chat', 'Chats', 'chat'), go('styles', 'Styles', 'palette'), go('settings', 'Settings', 'settings'),
    ...commandsOf(frame).filter(c => !['home', 'styles', 'settings'].includes(c.id)).map(c => ({ ...c, group: 'Do' })), { id: 'env', title: `${here?.env_name ?? 'Vampi'}, change environment`, icon: 'server', group: 'Do', run: () => frame.setOver('environments') },
    ...chats.slice(0, 6).map(c => ({ id: 'c' + c.id, title: c.title || 'New chat', icon: 'chat', group: 'Chat', detail: c.waits ? 'Needs you' : ago(c.at_ms), run: () => frame.openChat(c.id) })),
  ]
  const on = Math.min(at, rows.length - 1), first = Math.max(0, on - 5), run = r => { if (!r) return; onClose(); r.run() }, size = phone ? 23 : 30, side = phone ? 20 : Math.round(W * 0.16)
  useKey('down', () => setAt(on >= rows.length - 1 ? 0 : on + 1)); useKey('up', () => setAt(on <= 0 ? rows.length - 1 : on - 1)); useKey('escape', onClose)
  return (
    <Layer place="top" onClose={onClose}>
      <Col w={W} h={H} gap={0} bg="bg" enter="fade">
        <Row w="fill" h={phone ? 56 : 64} pad={[0, 8, 0, side]}><Text size="sm" color="muted" grow lines={1}>{words ? rows.length ? 'What this can mean' : 'Nothing by that name' : `From ${frame.title}`}</Text><Stack w={48} h={48} radius={24} align="center" justify="center" hover={{ bg: 'raised' }} label="Close" onPress={onClose}><Icon name="close" size={20} /></Stack></Row>
        <Scroll w="fill" h="fill" gap={0} pad={[0, phone ? 12 : side, 20, side]}>
          {first > 0 && <Row w="fill" h={40} label="Back to the first" onPress={() => setAt(0)}><Text size="sm" color="muted">{`${first} before`}</Text></Row>}
          {rows.slice(first).map((r, k) => { const now_ = first + k === on; return (
            <Row key={r.id} w="fill" minH={phone ? 50 : 52} gap={16} hover={{ color: 'text' }} color={now_ ? 'text' : 'muted'} label={r.title} onPress={() => run(r)}>
              <Text size={size} weight={now_ ? 500 : 300} color={now_ ? 'text' : undefined} lines={1} grow track={-0.4}>{r.words ? `${r.title}: ${r.words}` : r.title}</Text>{now_ && !phone && <Text size="sm" color="muted" lines={1}>{r.keys ? r.keys.replace('mod', app.mac ? '⌘' : 'Ctrl') : r.group}</Text>}{r.detail && (phone || r.group !== 'Do') && !(now_ && !phone && r.group === 'Pages') && <Text size="sm" color="muted" lines={1}>{r.detail}</Text>}
            </Row>
          ) })}
        </Scroll>
        <Row w="fill" minH={phone ? 72 : 96} gap={14} pad={[phone ? 8 : 16, phone ? 12 : side, phone ? 12 : 26, side]} border="line" borders="t"><Entry grow focus lines={1} size={phone ? 21 : 30} label="Search" placeholder={phone ? 'Go, find, ask or change' : 'Say where to go, or what you want'} value={q} onChange={v => { setQ(v); setAt(0) }} onEnter={() => run(rows[on])} /><Stack w={48} h={48} radius={24} align="center" justify="center" bg="accent" label="Do it" onPress={() => run(rows[on])}><Icon name="arrow-right" size={21} color="onAccent" /></Stack></Row>
      </Col>
    </Layer>
  )
}

// ---- parts: soft, and few at a time

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { bg: 'raised', color: 'text', hover: { bg: 'line' } }, outline: { color: 'text', border: 'muted', hover: { bg: 'raised' } }, quiet: { color: 'text', hover: { bg: 'raised' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 44) : high} minW={words ? undefined : high} pad={[words ? (size === 'sm' ? 14 : s.control.pad) : 0, 0]} gap={8} justify="center" radius={high / 2 + 4} w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={17} />}{words && <Text size="sm" weight={600} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={17} />}</Row>
}

// Home: a line to write on, and under it the one thing that comes first. The next comes when this one is done or put off.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), [i, setI] = useState(0), phone = screen.width < 640, W = Math.min(780, screen.width - (phone ? 40 : 96)), talk = c => app.open('chat', { chat: c.id })
  const things = [
    ...asks.map(a => ({ id: a.id, ask: a, why: 'Waits for you' })), ...trouble.map(t => ({ id: t.id, title: t.title, about: t.why, why: 'Failed', bad: true, go: () => app.open('settings', { section: 'automations', item: t.id }), word: 'Look at it' })),
    ...chats.filter(c => c.unread).map(c => ({ id: c.id, title: c.title, about: 'There is an answer you have not read.', why: 'New answer', go: () => talk(c), word: 'Read it' })), ...working.map(c => ({ id: c.id, title: c.title, about: c.activity || 'Working', why: 'At work', busy: true, go: () => talk(c), word: 'Watch' })),
    ...pages.slice(0, 7).map(p => ({ id: p.id, page: p, title: p.title, about: p.about, why: p.opened_ms ? `Used ${ago(p.opened_ms) === 'now' ? 'just now' : ago(p.opened_ms).match(/min|h$/) ? `${ago(p.opened_ms)} ago` : ago(p.opened_ms)}` : 'Not yet used', go: () => app.open(p.id), word: 'Open' })),
  ], n = things.length, on = Math.min(i, n - 1), t = things[on], pic = phone ? W : 330, tall = Math.round(pic * 0.62)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={[phone ? 28 : 40, 0]}><Col w={W} gap={phone ? 44 : 72}>
      {able ? <Col w="fill" gap={0}><Row w="fill" minH={phone ? 60 : 76} gap={12} border="text" borders="b" borderW={1.5} align={words.length > 50 ? 'end' : 'center'}><Entry grow lines={words.length > 50 ? 3 : 1} pad={0} focus={!phone} size={phone ? 21 : 36} label="Ask for anything" placeholder="What do you want to make?" value={words} onChange={setWords} onEnter={send} /><Stack w={48} h={48} radius={24} align="center" justify="center" bg={words.trim() ? 'accent' : 'raised'} label="Ask" onPress={send}><Icon name="arrow-right" size={21} color={words.trim() ? 'onAccent' : 'text'} /></Stack></Row></Col> : <SetUp agents={agents} />}
      {!pages.length && !t && <FindMore justify="center" />}
      {t && <Col w="fill" gap={phone ? 20 : 26} minH={phone ? 0 : 270}>
        <Row w="fill" h={44} gap={4}><Text size={up(15)} weight={600} color={t.bad ? 'bad' : t.ask ? 'warn' : 'muted'} lines={1}>{t.why}</Text>{t.busy && <Spinner size={14} color="accent" />}<Space /><Text size="sm" color="muted">{`${on + 1} of ${n}`}</Text><Space w={6} /><Button kind="quiet" icon="arrow-left" label="The one before" off={on === 0} onPress={() => setI(on - 1)} /><Button kind="quiet" icon="arrow-right" label="The next one" off={on === n - 1} onPress={() => setI(on + 1)} /></Row>
        {t.ask ? <Question ask={t.ask} /> : <Row w="fill" gap={36} wrap={phone} align="center">
          {t.page && <Stack w={pic} h={tall} radius={16} border="line" clip label={`Open ${t.title}`} onPress={t.go}><Preview page={t.page.path ?? ''} w={pic} h={tall} view={phone ? [390, 242] : [1000, 620]}><Cover name={t.title} w={pic} h={tall} /></Preview></Stack>}
          <Col grow minW={phone ? W : 200} gap={18}><Col w="fill" gap={8}><Text size={phone ? 28 : 36} weight={400} leading={1.15} track={-0.6}>{t.title}</Text>{t.about && <Text size={up(17)} color="muted">{t.about}</Text>}</Col><Button kind="primary" size="lg" onPress={t.go}>{t.word}</Button></Col>
        </Row>}
      </Col>}
    </Col></Col>
  )
}
