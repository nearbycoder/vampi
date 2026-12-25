import { count, daysAgo, idOf } from 'kit/words'
import { SearchLayer, ShortcutsLayer } from 'screens/search'
import { PageBar, PageMenu } from 'screens/page-bar'
import { EnvironmentMenu, EnvironmentName } from 'screens/environments'
import { OfflineBar } from 'screens/offline'
import { NoticeStack, PageTrouble } from 'screens/notices'
import { TryBar } from 'screens/styles'
import { DevToolsDrawer } from 'screens/devtools'
import Chat from 'screens/chat'

// The frame around every page. `frame` goes to every part here: what is open, and how to change it.
export const page = { title: 'Frame', icon: 'layout', about: 'What stands around every page' }
const T = 1798018860000, MIN = 60000, DAY = 864e5
export const samples = {
  session: [{ id: 'this', env: 'studio', env_name: 'Studio', url: 'studio.local:1897', link: 'online' }],
  environments: [
    { id: 'studio', name: 'Studio', url: 'studio.local:1897', link: 'online', current: true, asks: 1 },
    { id: 'office', name: 'Office server', url: 'vampi.example.com', link: 'online', asks: 0 },
    { id: 'laptop', name: 'Laptop', url: '192.168.1.24:1897', link: 'offline', asks: 0 },
  ],
  pages: [
    { id: 'board', path: 'apps/board', title: 'Launch board', icon: 'board', about: 'Launch work by stage', order: 1, opened_ms: T - 4 * MIN },
    { id: 'pulls', path: 'pages/pulls', title: 'Pull requests', icon: 'git-pull-request', about: 'Open ones, those that wait on me first', order: 2, opened_ms: T - 26 * MIN },
    { id: 'metronome', path: 'apps/metronome', title: 'Metronome', icon: 'music', about: 'Keep time, tap a tempo', order: 3, opened_ms: T - 3 * 60 * MIN },
    { id: 'invoices', path: 'pages/invoices', title: 'Invoices', icon: 'receipt', about: 'Sent, due and paid', order: 4, opened_ms: T - 26 * 60 * MIN },
    { id: 'reading', path: 'pages/reading', title: 'Reading list', icon: 'book', about: 'What to read, and notes on it', order: 5, opened_ms: T - 3 * DAY },
    { id: 'calendar', path: 'pages/calendar', title: 'Launch calendar', icon: 'calendar', about: 'Milestones by week', order: 6, opened_ms: T - 5 * DAY },
    { id: 'metrics', path: 'pages/metrics', title: 'Weekly metrics', icon: 'chart', about: 'Sign-ups, active users and revenue', order: 7, opened_ms: T - 9 * DAY },
  ],
  versions: [{ id: 'v3', of: 'apps/board', n: 3, at_ms: T - 3 * MIN, who: 'Claude Code', about: 'Cards show who owns them', now: true }, { id: 'v2', of: 'apps/board', n: 2, at_ms: T - 190 * MIN, who: 'You', about: 'Renamed to Launch board' }, { id: 'v1', of: 'apps/board', n: 1, at_ms: T - 3000 * MIN, who: 'Claude Code', about: 'Made the page' }],
  chats: [
    { id: 'c1', title: 'Filters on the launch board', agent: 'claude', status: 'running', activity: 'Editing Launch board', page: 'board', page_title: 'Launch board', at_ms: T - 1 * MIN, started_ms: T - 2 * MIN },
    { id: 'c2', title: 'Remind the team about Friday', agent: 'claude', status: 'running', waits: true, at_ms: T - 6 * MIN, started_ms: T - 8 * MIN },
    { id: 'c3', title: 'Why sign-ups fell last week', agent: 'codex', status: 'idle', unread: true, at_ms: T - 50 * MIN },
    { id: 'c4', title: 'Import invoices from the old sheet', agent: 'claude', status: 'idle', pinned: true, at_ms: T - DAY },
    { id: 'c5', title: 'A calendar for the launch', agent: 'claude', status: 'idle', at_ms: T - DAY - 40 * MIN },
    { id: 'c6', title: 'Compare the two pricing pages', agent: 'antigravity', status: 'idle', at_ms: T - 3 * DAY },
    { id: 'c7', title: 'Reading list with notes', agent: 'claude', status: 'idle', at_ms: T - 12 * DAY },
  ],
  asks: [{ id: 'a1', chat: 'c2', kind: 'allow', status: 'pending', title: 'Send a message to #launch in Slack', service: 'Slack', detail: 'Launch review is on Friday at 10:00. Please update your cards on the board before then.', options: [{ id: 'once', name: 'Allow once' }, { id: 'always', name: 'Always allow', always: true }, { id: 'no', name: 'Do not allow' }], at_ms: T - 6 * MIN }],
  agents: [{ id: 'claude', name: 'Claude Code', status: 'ready', account: 'in' }, { id: 'codex', name: 'Codex', status: 'ready', account: 'in' }, { id: 'antigravity', name: 'Antigravity', status: 'ready', account: 'in' }],
}

// Everything the frame remembers on this device, and what its parts can do.
export function useFrame() {
  const [side, setSide] = useState('')
  const [dock, setDock] = useState(false)
  const [chat, setChat] = useState('')
  const [over, setOver] = useState('')
  const [bar, setBar] = useState(false)
  const [menu, setMenu] = useState('')
  const [browse, setBrowse] = useState(false)
  const [split, setSplit] = useState('')
  const [splitMenu, setSplitMenu] = useState(false)
  const here = useRecord('session', 'this'), broken = useRecord('pages', idOf(app.page.id))?.broken
  const allPages = useRecords('pages', { sort: 'order' }).filter(p => !p.hidden && !p.ships)
  const phone = screen.narrow, roomy = screen.width >= 1100, at = idOf(app.page.id)
  const alone = at === 'chat'
  const go = (id, params) => { setBrowse(false); setOver(''); setMenu(''); setSplitMenu(false); app.open(id, params) }
  const defaultSplit = () => allPages.find(p => p.id !== at)?.id ?? (at === 'home' ? 'chat' : 'home')
  return {
    phone, roomy, at, bar, menu, over, chat, browse, split, splitMenu,
    // How high the page is: `h`, or what is left while a line about the page or the server stands over it, or the page bar under it.
    room: h => (bar || broken || here?.trying || (here && !['online', 'connecting'].includes(here.link)) ? 'fill' : h),
    // What stands at the left and at the right of the page, for what is laid over the middle of it. A frame says so in `edges`.
    edges: [0, 0],
    // The chat has its own list beside it when there is room, so the sidebar leaves it out then.
    listed: alone && screen.width - 244 >= 1000,
    title: app.page.title || 'Untitled', slim: side === 'slim' || (!side && screen.width < 900), docked: dock && !alone && !phone,
    go, setMenu, setOver, setBrowse, setChat, setDock, setSplit, setSplitMenu,
    setBar: on => { setBar(on); setMenu(''); if (!on) app.do('pick', { on: false }) },
    fold: slim => setSide(slim ? 'slim' : 'open'),
    // A chat opens beside the page when that is where chats are, and alone otherwise.
    openChat: id => { if (dock && !alone && !phone) { setChat(id); setBrowse(false) } else go('chat', { chat: id }) },
    newChat: () => { if (dock && !alone && !phone) setChat('new'); else go('chat', { chat: 'new' }) },
    toggleChat: () => (phone || alone ? go(alone ? 'home' : 'chat', {}) : setDock(!dock)),
    toggleSplit: () => { if (phone) return; setSplitMenu(false); setSplit(split ? '' : defaultSplit()) },
    openSplit: id => { if (phone) return; setSplitMenu(false); setSplit(id || defaultSplit()) },
    closeSplit: () => { setSplit(''); setSplitMenu(false) },
    swapSplit: () => { if (!split) return; const other = split; setSplitMenu(false); setSplit(at); app.open(other) },
    popout: (id = at, alwaysOnTop = true) => app.do('popout', { page: id, alwaysOnTop }),
    select: () => { setBar(true); app.do('pick', { on: !app.picking }) },
  }
}

// What this frame does besides: `[{ id, title, icon, keys, also, run }]`, each found by searching, listed under `?` and done by its key.
// One with the `id` of a common command (`screens/search`) says what is different about it; without a title it takes it away.
export function useCommands(frame, list) {
  frame.own = list
  const keyed = list.filter(c => c.keys)
  useKey(keyed.map(c => c.keys), k => { const { run } = keyed.find(c => c.keys === k) ?? {}; run?.() })
}

// Where there is to go, and what waits, for frames that are not this one.
const OWN = ['home', 'styles', 'style-studio', 'gallery', 'share', 'devtools', 'settings', 'chat', 'questions', 'environments', 'run', 'notices', 'quick-capture']
export function usePlaces() {
  const all = useRecords('pages', { sort: 'order' }), chats = useRecords('chats', { sort: '-at_ms' }).filter(c => !c.archived)
  return {
    pages: all.filter(p => !p.hidden && !p.ships), chats, waits: chats.some(c => c.waits), busy: chats.some(c => c.status === 'running'), asks: useRecords('asks', { where: { status: 'pending' } }).length,
    pathOf: id => all.get(id)?.path ?? (id.includes('/') ? id : OWN.includes(id) ? `screens/${id}` : `pages/${id}`),
  }
}

export default function Shell() {
  const frame = useFrame()
  useKey('mod+k', () => frame.setOver(frame.over === 'search' ? '' : 'search'))
  useKey('mod+e', () => frame.setBar(!frame.bar))
  useKey('mod+j', frame.toggleChat)
  useKey('mod+\\', frame.toggleSplit)
  useKey('mod+b', () => frame.fold(!frame.slim))
  useKey('mod+,', () => frame.go('settings'))
  useKey('mod+shift+o', frame.newChat)
  useKey('mod+shift+e', frame.select)
  useKey('mod+shift+i', () => frame.setOver(frame.over === 'devtools' ? '' : 'devtools'))
  useKey('?', () => frame.setOver(frame.over === 'keys' ? '' : 'keys'))
  return (
    <Stack w="fill" h={screen.height} bg="bg">
      {frame.phone ? <PhoneFrame frame={frame} /> : <WideFrame frame={frame} />}
      <NoticeStack frame={frame} />
      {frame.over === 'search' && <SearchLayer frame={frame} onClose={() => frame.setOver('')} />}
      {frame.over === 'keys' && <ShortcutsLayer frame={frame} onClose={() => frame.setOver('')} />}
      {frame.over === 'devtools' && <DevToolsDrawer frame={frame} onClose={() => frame.setOver('')} />}
    </Stack>
  )
}

export function WideFrame({ frame }) {
  // `lead`: this part leaves room for the buttons of a window that has them in the page, as on a Mac.
  const side = frame.slim ? 56 : 236, dock = frame.docked && frame.roomy ? 400 : 0
  const wide = screen.width - side - dock - 8
  const splitOn = !!frame.split && wide >= 560
  const leftW = splitOn ? Math.floor((wide - 8) / 2) : wide
  const rightW = splitOn ? wide - 8 - leftW : 0
  frame.edges = [side, dock]
  return (
    <Row w="fill" h="fill" gap={0} align="stretch">
      {frame.slim ? <Rail frame={frame} lead /> : <Sidebar frame={frame} w={side} lead />}
      <Col grow h="fill" gap={0} pad={[0, 8, 8, 0]}>
        <TopBar frame={frame} lead={frame.slim} />
        <OfflineBar />
        <Row w="fill" grow gap={0} align="stretch">
          <Col grow h="fill" gap={0}>
            <PageTrouble page={frame.at} />
            <Row w="fill" grow gap={splitOn ? 8 : 0} align="stretch">
              <Col w={splitOn ? leftW : 'fill'} grow={!splitOn} h="fill" gap={0}>
                <PageSheet w={leftW} h={screen.height - 52} />
              </Col>
              {splitOn && <SplitPane frame={frame} w={rightW} h={screen.height - 52} />}
            </Row>
            <TryBar />
            {frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
          </Col>
          {dock > 0 && <ChatPanel frame={frame} w={dock} />}
        </Row>
      </Col>
      {frame.docked && !frame.roomy && (
        <Layer place="right" onClose={() => frame.setDock(false)} w={400} h={screen.height} bg="bg" border="line" borders="l" shadow="pop" frost={28} enter="slide">
          <Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} />
        </Layer>
      )}
    </Row>
  )
}

// The page itself, on its own sheet: a page with its own colours ends where the sheet does.
export function PageSheet({ w, h }) { return <Outlet w={w} h="fill" radius="card" border="line" borderW={useStyle().line} /> }

// Secondary live `<Outlet>` pane in split-pane mode with page switcher, swap, popout, and close controls.
export function SplitPane({ frame, w, h }) {
  const s = useStyle()
  const { pages, pathOf } = usePlaces()
  const current = pages.find(p => p.id === frame.split)
  const title = current?.title ?? ({ home: 'Home', chat: 'Chat', settings: 'Settings', styles: 'Styles', 'style-studio': 'Style Studio', gallery: 'Gallery', share: 'Share', devtools: 'DevTools', questions: 'Waiting for you', 'quick-capture': 'Quick Capture' }[frame.split] ?? frame.split)
  const icon = current?.icon ?? ({ chat: 'chat', home: 'home', gallery: 'grid', styles: 'palette', 'style-studio': 'sliders', devtools: 'terminal', share: 'users', settings: 'settings', 'quick-capture': 'bolt' }[frame.split] ?? 'file')
  const path = pathOf(frame.split)
  const choices = [
    ...pages.map(p => ({ id: p.id, title: p.title, icon: p.icon ?? 'file' })),
    { id: 'home', title: 'Home', icon: 'home' },
    { id: 'chat', title: 'Chat', icon: 'chat' },
    { id: 'quick-capture', title: 'Quick Capture', icon: 'bolt' },
  ]
  return (
    <Col w={w} h="fill" gap={0} radius="card" border="line" borderW={s.line} bg="bg" clip>
      <Row w="fill" h={36} gap={4} pad={[0, 6, 0, 8]} bg="surface" border="line" borders="b">
        <Stack w="hug">
          <Row h={26} gap={6} pad={[6, 0]} radius="control" hover={{ bg: 'raised' }} label={`Split pane page: ${title}`} onPress={() => frame.setSplitMenu(!frame.splitMenu)}>
            <Icon name={icon} size={14} color="muted" />
            <Text size="xs" weight={s.weights.title} lines={1}>{title}</Text>
            <Icon name="chevron-down" size={12} color="muted" />
          </Row>
          {frame.splitMenu && (
            <Layer place="under" onClose={() => frame.setSplitMenu(false)}>
              <Col w={240} maxH={320} gap={1} pad={5} bg="raised" border="line" borderW={s.line} radius="card" shadow="pop" frost={28} enter="fade">
                <Scroll w="fill" maxH={300} gap={1}>
                  {choices.map(c => (
                    <Row key={c.id} w="fill" h={30} gap={8} pad={[8, 0]} radius="control" bg={c.id === frame.split ? 'line' : undefined} hover={{ bg: 'line' }} label={c.title} onPress={() => frame.openSplit(c.id)}>
                      <Icon name={c.icon} size={14} color={c.id === frame.split ? 'text' : 'muted'} />
                      <Text size="xs" grow lines={1}>{c.title}</Text>
                      {c.id === frame.split && <Icon name="check" size={12} color="accent" />}
                    </Row>
                  ))}
                </Scroll>
              </Col>
            </Layer>
          )}
        </Stack>
        <Space />
        <Button kind="quiet" size="sm" icon="arrow-left" label="Swap panes" tip="Swap left and right panes" onPress={frame.swapSplit} />
        <Button kind="quiet" size="sm" icon="external" label="Pop out floating window" tip="Pop out as floating window" onPress={() => frame.popout(frame.split, true)} />
        <Button kind="quiet" size="sm" icon="close" label="Close split pane" tip="Close split pane (mod+\)" onPress={frame.closeSplit} />
      </Row>
      <Outlet page={path} w={w} h="fill" keys={false}>
        <Stack w="fill" h="fill" align="center" justify="center"><Spinner /></Stack>
      </Outlet>
    </Col>
  )
}

export function ChatPanel({ frame, w }) {
  return (
    <Col w={w} h="fill" pad={[0, 0, 0, 8]}>
      <Col w="fill" h="fill" gap={0} radius="card" border="line" borderW={useStyle().line} clip>
        <Chat docked chat={frame.chat} about={{ id: frame.at, title: frame.title }} onClose={() => frame.setDock(false)} />
      </Col>
    </Col>
  )
}

export function TopBar({ frame, lead }) {
  const buttons = useWindowButtons(lead ? 0.5 : 0)
  return (
    <Row w="fill" h={44} gap={4} pad={[4, 0]}>
      {buttons.w > 56 && <Space w={buttons.w - 56} />}
      <PageTitle frame={frame} />
      <Space />
      <Button kind="quiet" size="sm" icon="columns" color={frame.split ? 'text' : 'muted'} bg={frame.split ? 'raised' : undefined} label={frame.split ? 'Close split pane' : 'Split pane'} tip="Split pane (mod+\)" onPress={frame.toggleSplit} />
      <Button kind="quiet" size="sm" icon="external" color="muted" label="Pop out floating window" tip="Pop out as floating window" onPress={() => frame.popout(frame.at, true)} />
      <Button kind="quiet" size="sm" icon="edit" color={frame.bar ? 'text' : 'muted'} bg={frame.bar ? 'raised' : undefined} tip="Change this page (mod+e)" onPress={() => frame.setBar(!frame.bar)}>Change</Button>
      {frame.at !== 'chat' && <Button kind="quiet" size="sm" icon="chat" color={frame.docked ? 'text' : 'muted'} bg={frame.docked ? 'raised' : undefined} label={frame.docked ? 'Hide the chat' : 'Show the chat'} tip="Chat beside the page (mod+j)" onPress={frame.toggleChat} />}
    </Row>
  )
}

// The name of the page. It opens what can be done with the page.
export function PageTitle({ frame }) {
  const s = useStyle()
  return (
    <Stack w="hug">
      <Row h={frame.phone ? 44 : 28} gap={6} pad={[8, 0]} radius="control" label={`${frame.title}: page menu`} hover={{ bg: 'raised' }} onPress={() => frame.setMenu(frame.menu ? '' : 'main')}>
        <Text size={frame.phone ? 'lg' : 'sm'} weight={s.weights.title} lines={1}>{frame.title}</Text>
        <Icon name="chevron-down" size={13} color="muted" />
      </Row>
      {frame.menu && <PageMenu frame={frame} />}
    </Stack>
  )
}

// ---- the sidebar

export function Sidebar({ frame, w, lead }) {
  return (
    <Col w={w} h="fill" gap={0} pad={[8, 0]}>
      <SidebarHead frame={frame} lead={lead} />
      <SidebarNav frame={frame} />
      <Scroll w="fill" h="fill" gap={0} pad={[0, 10]}>
        <SidebarPages frame={frame} />
        {!frame.listed && <SidebarChats frame={frame} />}
      </Scroll>
      <UpdateReady frame={frame} />
      <SidebarFoot frame={frame} />
    </Col>
  )
}

export function SidebarHead({ frame, lead }) {
  const buttons = useWindowButtons(lead ? 1 : 0)
  const name = (
    <Stack grow>
      <EnvironmentName onPress={() => frame.setOver(frame.over === 'environments' ? '' : 'environments')} />
      {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
    </Stack>
  )
  const fold = <Button kind="quiet" size="sm" icon="sidebar" label="Hide the sidebar" tip="Hide the sidebar (mod+b)" onPress={() => frame.fold(true)} />
  if (!buttons.h) return <Row w="fill" h={44} gap={2}>{name}{fold}</Row>
  return (
    <Col w="fill" gap={0}>
      <Row w="fill" h={buttons.h} gap={2}><Space />{fold}</Row>
      <Row w="fill" h={36}>{name}</Row>
    </Col>
  )
}

export function SidebarNav({ frame }) {
  return (
    <Col w="fill" gap={1}>
      <SidebarRow icon="search" title="Search" end={<Kbd plain>mod K</Kbd>} onPress={() => frame.setOver('search')} />
      <SidebarRow icon="home" title="Home" on={frame.at === 'home'} onPress={() => frame.go('home')} />
    </Col>
  )
}

export function SidebarRow({ icon, title, on, end, onPress, tone, label, about }) {
  return (
    <Row w="fill" minH={30} gap={10} pad={[8, about ? 5 : 0]} radius="control" bg={on ? 'raised' : undefined} hover={on ? undefined : { bg: 'raised/60' }} label={label ?? title} onPress={onPress}>
      {icon && <Icon name={icon} size={16} color={on ? 'text' : 'muted'} />}
      <Col grow gap={1}>
        <Text size="sm" lines={1} color={on ? 'text' : tone ?? 'text/85'} weight={on ? 500 : 400}>{title}</Text>
        {about && <Text size="xs" lines={1} color="muted">{about}</Text>}
      </Col>
      {end}
    </Row>
  )
}

export function SidebarSection({ title, action, children }) {
  return (
    <Col w="fill" gap={1} pad={[12, 0, 0, 0]}>
      <Row w="fill" h={26} gap={4} pad={[0, 0, 0, 8]}>
        <Text size="xs" weight={500} color="muted" grow>{title}</Text>
        {action}
      </Row>
      {children}
    </Col>
  )
}

// In place of rows, and as high as one.
export function SidebarNote({ children }) { return <Row w="fill" minH={30} pad={[8, 0]}><Text size="sm" lines={1} color="muted">{children}</Text></Row> }

const FEW = 9
export function SidebarPages({ frame }) {
  const pages = useRecords('pages', { sort: 'order' }).filter(p => !p.hidden && !p.ships)
  const [all, setAll] = useState(false)
  const shown = all ? pages : pages.slice(0, FEW)
  return (
    <SidebarSection title="Pages" action={<Button kind="quiet" size="sm" h={24} minW={28} icon="plus" label="New page" tip="New page" onPress={() => frame.go('home')} />}>
      {shown.map(p => <SidebarRow key={p.id} icon={p.icon ?? 'file'} title={p.title} on={frame.at === p.id} end={p.broken && <Dot tone="bad" label="Cannot be drawn" />} onPress={() => frame.go(p.id)} />)}
      {pages.length > FEW && <SidebarRow title={all ? 'Show fewer' : `Show all ${pages.length}`} tone="muted" onPress={() => setAll(!all)} />}
      {pages.length === 0 && <SidebarNote>No pages yet</SidebarNote>}
    </SidebarSection>
  )
}

const WHEN = [['Pinned'], ['Today', 0], ['Yesterday', 1], ['Last 7 days', 7], ['Last 30 days', 30], ['Older', Infinity]]
export const groupChats = chats => {
  const groups = WHEN.map(([title]) => ({ title, chats: [] }))
  for (const c of chats) groups[c.pinned ? 0 : WHEN.findIndex(([, days], i) => i > 0 && daysAgo(c.at_ms ?? c.started_ms ?? now()) <= days)].chats.push(c)
  return groups.filter(g => g.chats.length)
}

export function SidebarChats({ frame }) {
  const [many, setMany] = useState(24)
  const chats = useRecords('chats', { sort: '-at_ms' }).filter(c => !c.archived)
  const groups = groupChats(chats.slice(0, many))
  const action = <Button kind="quiet" size="sm" h={24} minW={28} icon="plus" label="New chat" tip="New chat (mod+shift+o)" onPress={frame.newChat} />
  if (!groups.length) return <SidebarSection title="Chats" action={action}><SidebarNote>No chats yet</SidebarNote></SidebarSection>
  const open = frame.docked ? frame.chat : frame.at === 'chat' ? app.params.chat : undefined
  return (
    <>
      {groups.map((g, i) => (
        <SidebarSection key={g.title} title={g.title} action={i === 0 && action}>
          {g.chats.map(c => <SidebarChat key={c.id} chat={c} on={open === c.id} onPress={() => frame.openChat(c.id)} />)}
        </SidebarSection>
      ))}
      {chats.length > many && <SidebarRow title="Show more" tone="muted" onPress={() => setMany(many + 60)} />}
    </>
  )
}

export function SidebarChat({ chat, on, onPress }) {
  return <SidebarRow title={chat.title || 'New chat'} on={on} onPress={onPress} end={<ChatState chat={chat} />} />
}

// Waits for an answer, works, or has something not read yet.
export function ChatState({ chat }) {
  if (chat.waits) return <Text size="xs" weight={500} color="warn">Needs you</Text>
  if (chat.status === 'running' || chat.status === 'stopping') return <Spinner size={13} />
  return chat.unread ? <Dot label="New answer" /> : null
}

// A new version waits for a new start of the app.
export function UpdateReady({ frame }) {
  const own = useRecord('session', 'this')?.app
  return own?.ready ? <SidebarRow icon="download" title="Update ready" label={`Version ${own.latest} is ready`} end={<Text size="xs" color="muted">{own.latest}</Text>} onPress={() => frame.go('settings', { section: 'about' })} /> : null
}

export function SidebarFoot({ frame }) {
  return (
    <Row w="fill" h={48} gap={2}>
      <Col grow><SidebarRow icon="settings" title="Settings" on={frame.at === 'settings'} onPress={() => frame.go('settings')} /></Col>
      <Button kind="quiet" size="sm" icon="palette" label="Styles" tip="Change how Vampi looks" bg={frame.at === 'styles' ? 'raised' : undefined} onPress={() => frame.go('styles')} />
      <Button kind="quiet" size="sm" icon="undo" label="Undo the last change" tip="Undo the last change" onPress={() => app.do('undo')} />
    </Row>
  )
}

// The sidebar folded to its icons.
export function Rail({ frame, lead }) {
  const buttons = useWindowButtons(lead ? 0.5 : 0)
  const pages = useRecords('pages', { sort: 'order' }).filter(p => !p.hidden && !p.ships)
  const chats = useRecords('chats'), waits = chats.some(c => c.waits), busy = chats.some(c => c.status === 'running')
  return (
    <Col w={56} h="fill" align="center" gap={2}>
      {buttons.h > 0 && <Space h={buttons.h - 2} />}
      <Stack w={36} h={44} align="center" justify="center">
        <Row w={36} h={32} justify="center" radius="control" label="Environments" tip="Environments" hover={{ bg: 'raised' }} onPress={() => frame.setOver('environments')}><Logo size={18} /></Row>
        {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
      </Stack>
      <RailButton icon="sidebar" title="Show the sidebar" onPress={() => frame.fold(false)} />
      <RailButton icon="search" title="Search" onPress={() => frame.setOver('search')} />
      <RailButton icon="home" title="Home" on={frame.at === 'home'} onPress={() => frame.go('home')} />
      <RailButton icon="chat" title={waits ? 'A chat waits for your answer' : busy ? 'An agent is working' : 'Chats'} on={frame.at === 'chat'} dot={waits ? 'warn' : busy ? 'accent' : null} onPress={() => frame.go('chat', {})} />
      <Divider w={24} />
      <Scroll w="fill" h="fill" gap={2} pad={[0, 4]} align="center">
        {pages.map(p => <RailButton key={p.id} icon={p.icon ?? 'file'} title={p.title} on={frame.at === p.id} dot={p.broken && 'bad'} onPress={() => frame.go(p.id)} />)}
      </Scroll>
      <RailButton icon="palette" title="Styles" on={frame.at === 'styles'} onPress={() => frame.go('styles')} />
      <RailButton icon="settings" title="Settings" on={frame.at === 'settings'} onPress={() => frame.go('settings')} />
      <Space h={8} />
    </Col>
  )
}

export function RailButton({ icon, title, on, dot, onPress }) {
  return (
    <Stack w={36} h={32} align="center" justify="center" radius="control" bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} label={title} tip={title} onPress={onPress}>
      <Icon name={icon} size={17} color={on ? 'text' : 'muted'} />
      {dot && <Col x={25} y={5} w={6} h={6} radius={3} bg={dot} />}
    </Stack>
  )
}

// ---- a phone

export function PhoneFrame({ frame }) {
  return (
    <Col w="fill" h="fill" gap={0}>
      {frame.browse ? <PhoneBrowse frame={frame} /> : (
        <>
          <PhoneTop frame={frame} />
          <OfflineBar />
          <PageTrouble page={frame.at} />
          <Outlet w={screen.width} h="fill" />
          <TryBar />
          {frame.bar && <PageBar frame={frame} onClose={() => frame.setBar(false)} />}
        </>
      )}
      {!frame.bar && <PhoneTabs frame={frame} />}
    </Col>
  )
}

export function PhoneTop({ frame }) {
  return (
    <Row w="fill" h={49} gap={0} pad={[0, 2, 0, 8]} border="line" borders="b">
      <PageTitle frame={frame} />
      <Space />
      <Button kind="quiet" icon="search" minW={44} label="Search" onPress={() => frame.setOver('search')} />
    </Row>
  )
}

export function PhoneTabs({ frame }) {
  const chats = useRecords('chats'), waits = chats.some(c => c.waits), busy = chats.some(c => c.status === 'running')
  const at = frame.browse ? 'browse' : frame.at
  return (
    <Row w="fill" h={58} gap={0} bg="bg" border="line" borders="t">
      <PhoneTab icon="home" title="Home" on={at === 'home'} onPress={() => frame.go('home')} />
      <PhoneTab icon="layers" title="Pages" on={at === 'browse'} onPress={() => frame.setBrowse(!frame.browse)} />
      <PhoneTab icon="edit" title="Change" onPress={() => { frame.setBrowse(false); frame.setBar(true) }} />
      <PhoneTab icon="chat" title={waits ? 'Needs you' : busy ? 'Working' : 'Chat'} dot={waits ? 'warn' : busy ? 'accent' : null} on={at === 'chat'} onPress={() => frame.go('chat', {})} />
    </Row>
  )
}

export function PhoneTab({ icon, title, on, dot, onPress }) {
  return (
    <Stack grow h="fill" align="center" justify="center" label={title} onPress={onPress}>
      <Col w="hug" align="center" gap={4}>
        <Stack w={24} h={20} align="center"><Icon name={icon} size={20} color={on ? 'text' : 'muted'} />{dot && <Col x={20} y={0} w={7} h={7} radius={4} bg={dot} />}</Stack>
        <Text size="xs" weight={500} color={on ? 'text' : 'muted'}>{title}</Text>
      </Col>
    </Stack>
  )
}

// Everything there is to open, in place of the page.
export function PhoneBrowse({ frame }) {
  const pages = useRecords('pages', { sort: 'order' }).filter(p => !p.hidden && !p.ships)
  const s = useStyle()
  return (
    <Scroll w="fill" h="fill" gap={20} pad={[8, 16, 24, 16]}>
      <Stack w="fill">
        <EnvironmentName onPress={() => frame.setOver('environments')} />
        {frame.over === 'environments' && <EnvironmentMenu onClose={() => frame.setOver('')} />}
      </Stack>
      <Grid cols={2} gap={10}>
        {[['styles', 'palette', 'Styles'], ['settings', 'settings', 'Settings']].map(([id, icon, title]) => <BrowseTile key={id} icon={icon} title={title} onPress={() => frame.go(id)} />)}
        <BrowseTile icon="clipboard" title="Paste" onPress={() => app.do('paste')} />
        <BrowseTile icon="undo" title="Undo" onPress={() => app.do('undo')} />
      </Grid>
      <Col w="fill" gap={4}>
        <Row w="fill"><Text size="lg" weight={s.weights.title} grow>Pages</Text>{pages.length > 0 && <Text size="sm" color="muted">{count(pages.length, 'page')}</Text>}</Row>
        {!pages.length && <Empty icon="layers" title="No pages yet" action={<Button icon="plus" onPress={() => frame.go('home')}>Make a page</Button>}>Say what it should do, or paste one that was copied.</Empty>}
        {pages.map(p => <BrowseRow key={p.id} page={p} on={frame.at === p.id} onPress={() => frame.go(p.id)} />)}
      </Col>
    </Scroll>
  )
}

export function BrowseTile({ icon, title, onPress }) {
  return (
    <Row w="fill" h={52} gap={12} pad={[14, 0]} radius="card" bg="surface" border="line" borderW={useStyle().line} label={title} onPress={onPress}>
      <Icon name={icon} size={18} color="muted" /><Text weight={500}>{title}</Text>
    </Row>
  )
}

export function BrowseRow({ page, on, onPress }) {
  return (
    <Row w="fill" minH={56} gap={14} border="line" borders="b" label={page.title} onPress={onPress}>
      <Icon name={page.icon ?? 'file'} size={20} color="muted" />
      <Col grow gap={1}><Text weight={500} lines={1}>{page.title}</Text>{page.about && <Text size="sm" color="muted" lines={1}>{page.about}</Text>}</Col>
      {page.broken ? <Dot tone="bad" /> : on && <Icon name="check" size={16} color="accent" />}
    </Row>
  )
}

// A further picture for the lab.
export const states = {
  'nothing yet': { records: { pages: [], chats: [], asks: [] } },
  'an update is ready': { records: { session: [{ ...samples.session[0], app: { version: '0.6.2', latest: '0.7.0', ready: true, auto: true, can: true } }] } },
}
