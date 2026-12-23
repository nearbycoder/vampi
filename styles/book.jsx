// A book: the contents on the left page, what is read on the right, and leaves to turn.
import { useHome, SetUp } from 'screens/home'
import { usePlaces, useCommands } from 'screens/shell'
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
  title: 'Book', about: 'Contents on the left page, the chapter on the right', dark: false,
  colors: { bg: '#fbf5e6', surface: '#fdf9ee', raised: '#efe5cd', line: '#cdbd99', text: '#2b2115', muted: '#625338', accent: '#7a2230', onAccent: '#fdf6e6', good: '#3d6331', warn: '#7d4f00', bad: '#9c2418' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 13, sm: 14, md: 16, lg: 19, xl: 23, title: 34, hero: 54 }, weights: { title: 600, label: 600 },
  radius: { control: 4, card: 3, pill: 99 }, control: { h: 36, touch: 46, pad: 16 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  shadow: { card: null, pop: { y: 10, blur: 32, color: '#2b1a0855' } }, chart: ['accent', '#3f6173', '#3d6331', '#a8741a', '#6b4a7a', '#8a7a58'], motion: 'smooth',
}
// The frame's own words grow with the size of text a person chose.
const up = n => Math.round(n * 2 * useStyle().sizes.md / style.sizes.md) / 2
const CLOTH = { from: '#4a1722', to: '#351019', angle: 150 }, ROMAN = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii']

// Chapters: the pages with numbers, and what belongs to the book itself with small roman ones.
function useBook(frame) {
  const { pages, ...rest } = usePlaces()
  const front = [['home', 'Title page'], ['chat', 'Chats'], ['styles', 'Styles'], ['settings', 'Settings']].map(([id, title], i) => ({ id, title, leaf: ROMAN[i] })), body = pages.map((p, i) => ({ id: p.id, title: p.title, about: p.about, broken: p.broken, leaf: String(i + 1) }))
  const all = [front[0], ...body, ...front.slice(1)], i = all.findIndex(l => l.id === frame.at)
  return { ...rest, front, body, i, leaf: all[i]?.leaf ?? '', before: i > 0 ? all[i - 1] : null, next: i >= 0 ? all[i + 1] : all[0] }
}
function Leaf({ l, on, big, onPress }) {
  return (
    <Row w="fill" minH={big ? 48 : 32} gap={8} align="center" label={l.title} onPress={onPress}>
      <Text size={up(big ? 19 : 17)} italic={on} weight={on ? 600 : 400} color={l.broken ? 'bad' : on ? 'accent' : 'text'} lines={1} hover={{ color: 'accent' }}>{l.title}</Text>
      <Draw grow h={12} minW={20}>{({ w }) => <Line x1={2} x2={w - 2} y1={9} y2={9} stroke="muted" strokeW={1.3} dash={[0.1, 6]} />}</Draw>
      <Text size={up(big ? 17 : 15)} color={on ? 'accent' : 'muted'} weight={on ? 600 : 400}>{l.leaf}</Text>
    </Row>
  )
}
function Contents({ frame, book, big }) {
  const chats = [...book.chats].slice(0, big ? 5 : Math.max(0, Math.min(7, Math.floor((screen.height - 520 - book.body.length * 32) / 30))))
  return (
    <>
      <Col w="fill" gap={0}>{book.front.slice(0, 1).map(l => <Leaf key={l.id} l={l} big={big} on={!frame.browse && frame.at === l.id} onPress={() => frame.go(l.id)} />)}{book.body.map(l => <Leaf key={l.id} l={l} big={big} on={!frame.browse && frame.at === l.id} onPress={() => frame.go(l.id)} />)}</Col>
      <Row w="fill" justify="center" h={18}><Text color="muted" size={up(15)}>*   *   *</Text></Row>
      <Col w="fill" gap={0}>{book.front.slice(1).map(l => <Leaf key={l.id} l={l} big={big} on={!frame.browse && frame.at === l.id} onPress={() => frame.go(l.id, {})} />)}</Col>
      {chats.length > 0 && <Col w="fill" gap={0}><Row w="fill" h={34}><Text size={up(15)} italic color="muted" grow>Lately said</Text><Text size={up(15)} italic color="accent" hover={{ color: 'text' }} label="New chat" onPress={frame.newChat}>New chat</Text></Row>{chats.map(c => <Row key={c.id} w="fill" h={big ? 44 : 30} gap={10} label={c.title} onPress={() => frame.openChat(c.id)}><Text size={up(15)} lines={1} grow hover={{ color: 'accent' }}>{c.title || 'New chat'}</Text>{c.waits ? <Text size="xs" weight={600} color="warn">Needs you</Text> : c.status === 'running' ? <Spinner size={13} /> : c.unread && <Dot label="New answer" />}</Row>)}</Col>}
    </>
  )
}
const Small = ({ children, label, on, tone, onPress }) => <Row h={screen.narrow ? 44 : 34} label={label ?? children} onPress={onPress}><Text size={up(15)} italic lines={1} color={tone ?? (on ? 'accent' : 'muted')} weight={on ? 600 : 400} hover={{ color: 'accent' }}>{children}</Text></Row>

export function WideFrame({ frame }) {
  useCommands(frame, [{ id: 'side', title: `${frame.slim ? 'Show' : 'Hide'} the contents` }])
  const book = useBook(frame), here = useRecord('session', 'this'), W = screen.width, H = screen.height, pad = 22, single = frame.slim, left = single ? 0 : Math.round(Math.max(300, Math.min(430, W * 0.29))), dock = frame.docked ? Math.min(390, W * 0.32) : 0, right = W - pad * 2 - left - (dock ? dock + 12 : 0), high = H - pad * 2
  return (
    <Row w="fill" h="fill" gap={12} pad={pad} bg={CLOTH} align="stretch">
      <Row w={left + right} h="fill" gap={0} align="stretch" radius={5} bg="bg" shadow={{ y: 12, blur: 34, color: '#12040899' }}>
        {left > 0 && (
          <Stack w={left} h={high}>
            <Col w="fill" h={high} gap={14} pad={[26, 44, 14, 40]}>
              <Stack w="fill"><Row w="fill" h={40} gap={12} justify="center" label={`${here?.env_name ?? 'Vampi'}: environments`} onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')}><Logo size={17} /><Text size={22} weight={600} lines={1}>{here?.env_name ?? 'Vampi'}</Text>{here && here.link !== 'online' && <Dot tone="warn" size={8} />}</Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
              <Scroll w="fill" h="fill" gap={12}>
                {book.asks > 0 && <Row w="fill" minH={42} pad={[14, 8]} gap={10} radius={3} bg="accent" label="Open questions" onPress={() => frame.go('questions')}><Text size="md" color="onAccent" grow>{book.asks === 1 ? 'One question waits for you' : `${book.asks} questions wait for you`}</Text><Icon name="arrow-right" size={16} color="onAccent" /></Row>}
                <Contents frame={frame} book={book} />
              </Scroll>
              <Row w="fill" h={34} justify="between"><Small onPress={() => frame.setOver('search')}>Search</Small><Small label="Undo the last change" onPress={() => app.do('undo')}>Undo</Small><Small label="Fold the contents away" onPress={() => frame.fold(true)}>Fold away</Small></Row>
            </Col>
            <Col x={left - 34} y={0} w={34} h={high} bg={{ from: '#fbf5e600', to: '#8a6f3f55', angle: 90 }} /><Col x={left - 1} y={0} w={1} h={high} bg="#a88f5f" />
          </Stack>
        )}
        <Col w={right} h="fill" gap={0}>
          <Row w="fill" h={46} gap={20} pad={[30, 0]}>
            {single && <Small label="Show the contents" onPress={() => frame.fold(false)}>Contents</Small>}
            <Stack w="hug"><Row h={34} gap={6} label={`${frame.title}: page menu`} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}><Text size="md" italic lines={1} hover={{ color: 'accent' }}>{frame.at === 'home' ? 'Title page' : frame.title}</Text><Icon name="chevron-down" size={13} color="muted" /></Row>{frame.menu && <PageMenu frame={frame} />}</Stack>
            <Space />{book.busy && <Spinner size={14} />}<Small on={frame.bar} onPress={() => frame.setBar(!frame.bar)}>{right < up(620) ? 'Change' : 'Change this page'}</Small>{frame.at !== 'chat' && <Small on={frame.docked} onPress={frame.toggleChat}>{frame.docked ? (right < up(620) ? 'Hide chat' : 'Hide the chat') : 'Chat in the margin'}</Small>}
          </Row>
          <OfflineBar /><PageTrouble page={frame.at} /><Outlet w={right} h="fill" /><TryBar />{frame.bar && <Col w="fill" pad={[0, 24]}><PageBar frame={frame} onClose={() => frame.setBar(false)} /></Col>}
          <Row w="fill" h={42} pad={[30, 0]}><Row grow>{book.before && <Small label={`Turn back to ${book.before.title}`} onPress={() => frame.go(book.before.id, {})}>{`‹  ${book.before.title}`}</Small>}</Row><Text size={up(15)} color="muted">{book.leaf}</Text><Row grow justify="end">{book.next && <Small label={`Turn to ${book.next.title}`} onPress={() => frame.go(book.next.id, {})}>{`${book.next.title}  ›`}</Small>}</Row></Row>
        </Col>
      </Row>
      {dock > 0 && <Col w={dock} h="fill" gap={0} radius={5} bg="surface" shadow={{ y: 12, blur: 34, color: '#12040899' }} clip><Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} /></Col>}
    </Row>
  )
}

export function PhoneFrame({ frame }) {
  const book = useBook(frame), here = useRecord('session', 'this')
  return (
    <Col w="fill" h="fill" gap={0} pad={[0, 0, 0, 7]} bg={CLOTH}><Col w="fill" h="fill" gap={0} bg="bg" radius={[4, 0, 0, 4]}>
      <Row w="fill" h={48} gap={14} pad={[18, 0]}><Stack grow><Row h={44} gap={6} label={`${frame.title}: page menu`} onPress={() => frame.setMenu('main')}><Text size={up(17)} italic lines={1}>{frame.browse ? 'Contents' : frame.at === 'home' ? 'Title page' : frame.title}</Text>{!frame.browse && <Icon name="chevron-down" size={13} color="muted" />}</Row>{frame.menu && <PageMenu frame={frame} />}</Stack><Small onPress={() => frame.setOver('search')}>Search</Small></Row>
      <Row w="fill" pad={[18, 0]}><Col w="fill" h={1} bg="line" /></Row>
      {frame.browse ? <Scroll w="fill" h="fill" gap={16} pad={[14, 22, 30, 22]}>
        <Stack w="fill"><Row w="fill" h={48} gap={12} justify="center" label="Environments" onPress={() => frame.setOver('environments')}><Logo size={18} /><Text size={24} weight={600}>{here?.env_name ?? 'Vampi'}</Text></Row>{frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}</Stack>
        {book.asks > 0 && <Row w="fill" h={50} pad={[16, 0]} bg="accent" radius={3} label="Open questions" onPress={() => frame.go('questions')}><Text color="onAccent">{book.asks === 1 ? 'One question waits for you' : `${book.asks} questions wait for you`}</Text></Row>}
        <Contents frame={frame} book={book} big /><Small label="Undo the last change" onPress={() => app.do('undo')}>Undo the last change</Small>
      </Scroll> : <><OfflineBar /><PageTrouble page={frame.at} /><Outlet w={screen.width - 7} h="fill" /><TryBar />{frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}</>}
      {!frame.bar && <><Row w="fill" pad={[18, 0]}><Col w="fill" h={1} bg="line" /></Row><Row w="fill" h={54} pad={[10, 0]} gap={2}>
        <Stack w={44} h={44} align="center" justify="center" label={book.before ? `Turn back to ${book.before.title}` : 'The first page'} opacity={book.before ? 1 : 0.35} onPress={() => book.before && frame.go(book.before.id, {})}><Icon name="chevron-left" size={20} /></Stack>
        <Row grow h={44} justify="between" pad={[6, 0]}><Small on={frame.browse} tone={frame.browse ? undefined : 'text'} onPress={() => frame.setBrowse(!frame.browse)}>Contents</Small><Small tone="text" onPress={() => { frame.setBrowse(false); frame.setBar(true) }}>Change</Small><Small tone={book.waits ? 'accent' : 'text'} on={book.waits} onPress={() => frame.go('chat', {})}>{book.waits ? 'Needs you' : 'Chats'}</Small></Row>
        <Stack w={44} h={44} align="center" justify="center" label={book.next ? `Turn to ${book.next.title}` : 'The last page'} opacity={book.next ? 1 : 0.35} onPress={() => book.next && frame.go(book.next.id, {})}><Icon name="chevron-right" size={20} /></Stack>
      </Row></>}
    </Col></Col>
  )
}

// The title page.
export function Home() {
  const { pages, chats, working, asks, trouble, agents, able, words, setWords, send } = useHome(), here = useRecord('session', 'this'), phone = screen.narrow, [last, ...more] = pages
  const note = (key, a, b, go) => <Row key={key} w="fill" gap={14} align="start" pad={[0, 7]} border="line" borders="t" label={a} onPress={go}><Text grow hover={{ color: 'accent' }}>{a}</Text><Text size="sm" italic color="muted" align="end" maxW="50%">{b}</Text></Row>
  return (
    <Col w="fill" align="center" pad={[phone ? 34 : 52, phone ? 22 : 40, 56, phone ? 22 : 40]}><Col w="fill" maxW={560} gap={phone ? 30 : 40}>
      <Col w="fill" align="center" gap={14}><Text size={phone ? 40 : 56} weight={400} leading={1.02} align="center">{here?.env_name ?? 'Vampi'}</Text><Col w={56} h={1} bg="accent" /><Text italic size={up(18)} color="muted" align="center">{pages.length ? `In ${pages.length} ${pages.length === 1 ? 'chapter' : 'chapters'}` : 'Nothing is written yet'}</Text></Col>
      {able ? <Col w="fill" gap={8}><Text size={19}>What should be written next?</Text><Row w="fill" gap={12} align="end" border="text" borders="b" pad={[0, 6]}><Entry grow lines={2} focus={!phone} size={18} label="Ask for anything" placeholder="A page, a change to one, an answer, or something to do" value={words} onChange={setWords} onEnter={send} /><Button kind="primary" size="sm" off={!words.trim()} onPress={send}>Ask</Button></Row></Col> : <SetUp agents={agents} />}
      {asks[0] && <Col w="fill" pad={18} border="accent" borderW={1}><Question ask={asks[0]} /></Col>}
      {!pages.length && <Col w="fill" gap={10}><Text italic color="muted">Or begin with a page someone else wrote</Text><FindMore /></Col>}
      {last && <Col w="fill" gap={10}><Text italic color="muted">Where you were</Text><Col w="fill" gap={4} label={`Open ${last.title}`} onPress={() => app.open(last.id)}><Text size={27} weight={600} color="accent" leading={1.1}>{last.title}</Text><Text color="muted">{`${last.about ?? ''}${last.opened_ms ? `. ${ago(last.opened_ms)}` : ''}`}</Text></Col><Col w="fill" gap={0}>{more.slice(0, 3).map(p => note(p.id, p.title, ago(p.opened_ms), () => app.open(p.id)))}</Col></Col>}
      {(working.length > 0 || trouble.length > 0 || chats.length > 0) && <Col w="fill" gap={10}><Text italic color="muted">In the margin</Text><Col w="fill" gap={0}>{trouble.map(t => note(t.id, t.title, t.why, () => app.open('settings', { section: 'automations', item: t.id })))}{working.map(c => note(c.id, c.title, c.activity || 'Working', () => app.open('chat', { chat: c.id })))}{chats.slice(0, 4).map(c => note(c.id, c.title || 'New chat', c.unread ? 'A new answer' : ago(c.at_ms), () => app.open('chat', { chat: c.id })))}</Col></Col>}
    </Col></Col>
  )
}

// ---- parts

export function Button({ kind = 'plain', size = 'md', icon, iconEnd, onPress, off, wide, label, children, ...rest }) {
  const s = useStyle(), high = { sm: s.control.h - 6, md: s.control.h, lg: s.control.h + 10 }[size], words = children !== undefined && children !== null
  const skin = off ? { bg: 'raised', color: 'muted' } : { primary: { bg: 'accent', color: 'onAccent', hover: { opacity: 0.9 } }, plain: { color: 'text', border: 'muted', hover: { bg: 'raised' } }, outline: { color: 'text', border: 'line', hover: { bg: 'raised' } }, quiet: { color: 'accent', hover: { bg: 'raised' } }, danger: { color: 'bad', border: 'bad', hover: { bg: 'bad/10' } } }[kind]
  return <Row h={screen.narrow ? Math.max(high, 42) : high} minW={words ? undefined : high} pad={[words ? (kind === 'quiet' ? 8 : 16) : 0, 0]} gap={7} justify="center" radius="control" w={wide ? 'fill' : 'hug'} label={label} onPress={off ? undefined : onPress} {...skin} {...rest}>{icon && <Icon name={icon} size={16} stroke={1.4} />}{words && <Text size="sm" weight={600} italic={kind === 'quiet'} lines={1}>{children}</Text>}{iconEnd && <Icon name={iconEnd} size={16} stroke={1.4} />}</Row>
}
export function Input({ icon, label, wide = true, w, grow, end, h, ...rest }) {
  return <Row w={w ?? (wide && !grow ? 'fill' : undefined)} grow={grow} minH={h ?? (screen.narrow ? 44 : 36)} gap={9} pad={[2, rest.lines ? 6 : 0]} border="muted" borders="b">{icon && <Icon name={icon} size={16} color="muted" stroke={1.4} />}<Entry grow label={label ?? rest.placeholder} {...rest} />{end}</Row>
}
export function Prompt({ message, last, onEdit }) {
  return <Row w="fill" gap={12} align="start" pad={[0, 4]}><Text size={34} weight={600} color="accent" leading={0.9}>“</Text><Text select grow italic size={19} leading={1.4}>{message.text}</Text>{last && <Button kind="quiet" size="sm" label="Edit and send again" onPress={onEdit}>Edit</Button>}</Row>
}
export function SettingGroup({ title, about, action, children, plain }) {
  const rows = [children].flat(9).filter(x => x !== null && x !== undefined && x !== false && x !== '')
  if (!rows.length) return null
  return <Col w="fill" gap={6}><Row w="fill" gap={12} align="end"><Col grow gap={2}><Text size={22} weight={600}>{title}</Text>{about && <Text size="sm" italic color="muted">{about}</Text>}</Col>{action}</Row>{plain ? children : <Col w="fill" gap={0} border="text" borders="t">{rows.map((r, i) => <Col key={r.props?.key ?? i} w="fill" border={i ? 'line' : undefined} borders="t">{r}</Col>)}</Col>}</Col>
}
