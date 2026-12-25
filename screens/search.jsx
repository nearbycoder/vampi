import { ago, beside, idOf } from 'kit/words'
import { SITE } from 'screens/paste'

// Quick search over everything. What is on this device is found while typing; the machine adds what was said in chats,
// records and settings. The last lines always ask an agent, so any words lead somewhere.
export const page = { title: 'Search', icon: 'search', about: 'Find anything, or say what to change' }
const T = 1798018860000, MIN = 60000
export const samples = {
  pages: [
    { id: 'board', title: 'Launch board', icon: 'board', about: 'Launch work by stage', order: 1, opened_ms: T - 4 * MIN },
    { id: 'pulls', title: 'Pull requests', icon: 'git-pull-request', about: 'Open ones, those that wait on me first', order: 2, opened_ms: T - 26 * MIN },
    { id: 'invoices', title: 'Invoices', icon: 'receipt', about: 'Sent, due and paid', order: 4, opened_ms: T - 900 * MIN },
  ],
  chats: [{ id: 'c1', title: 'Filters on the launch board', status: 'running', at_ms: T - MIN }, { id: 'c3', title: 'Why sign-ups fell last week', status: 'idle', at_ms: T - 50 * MIN }],
  found: [
    { id: 'f1', kind: 'Record', icon: 'check', title: 'Draft the launch announcement', detail: 'Launch board', page: 'board' },
    { id: 'f2', kind: 'Chat', icon: 'chat', title: 'A calendar for the launch', detail: 'the launch is on 14 January', page: 'chat', params: { chat: 'c5' } },
    { id: 'f3', kind: 'Setting', icon: 'plug', title: 'Integrations', detail: '', page: 'settings', params: { section: 'integrations' } },
  ],
}

const SHIPS = ['home', 'styles', 'style-studio', 'gallery', 'share', 'devtools', 'settings', 'chat', 'search', 'questions', 'environments', 'run', 'notices', 'quick-capture']
// What can be done from anywhere. `also` are other words to find it by, `keys` how it is done without searching.
const common = frame => [
  { id: 'change', title: 'Change this page', icon: 'edit', keys: 'mod E', group: 'Page', also: 'edit ask prompt', run: () => frame.setBar(true) },
  { id: 'select', title: 'Select things on this page', icon: 'target', keys: 'mod shift E', group: 'Page', also: 'pick point', run: frame.select },
  !SHIPS.includes(frame.at) && { id: 'variants', title: 'A/B variations', icon: 'columns', group: 'Page', also: 'compare layouts variants design options', run: () => frame.setMenu('variants') },
  !SHIPS.includes(frame.at) && { id: 'share', title: 'Share this page', icon: 'users', group: 'Page', also: 'collaborate live multiplayer invite link', run: () => frame.go('share', { page: frame.at }) },
  { id: 'new-chat', title: 'New chat', icon: 'plus', keys: 'mod shift O', group: 'Navigation', also: 'conversation agent', run: frame.newChat },
  { id: 'undo', title: 'Undo the last change', icon: 'undo', group: 'Page', also: 'revert back', run: () => app.do('undo') },
  { id: 'versions', title: 'Versions of this page', icon: 'history', group: 'Page', also: 'history restore put back', run: () => frame.setMenu('versions') },
  { id: 'home', title: 'Home', icon: 'home', group: 'Navigation', also: 'start', run: () => frame.go('home') },
  { id: 'gallery', title: 'App & Style Gallery', icon: 'grid', group: 'Navigation', also: 'library store templates browse install remix', run: () => frame.go('gallery') },
  { id: 'styles', title: 'Styles', icon: 'palette', group: 'Navigation', also: 'theme look colours colors font dark light', run: () => frame.go('styles') },
  { id: 'style-studio', title: 'Style Studio', icon: 'sliders', group: 'Navigation', also: 'theme editor palette extract colors', run: () => frame.go('style-studio') },
  { id: 'paste', title: 'Paste a page or a style', icon: 'clipboard', group: 'Page', also: 'add copied import', run: () => app.do('paste') },
  !SHIPS.includes(frame.at) && { id: 'copy', title: 'Copy this page', icon: 'copy', group: 'Page', also: 'share pass on export', run: () => app.do('copy_out', { page: frame.at }) },
  { id: 'devtools', title: 'Inspect page (DevTools)', icon: 'terminal', keys: 'mod shift I', group: 'Workspace', also: 'xray records provenance taint replay', run: () => frame.setOver(frame.over === 'devtools' ? '' : 'devtools') },
  { id: 'voice', title: 'Voice dictation', icon: 'mic', keys: 'mod shift M', group: 'Workspace', also: 'mic speak talk', run: () => app.do('voice_start', { target: 'composer', mode: 'toggle' }) },
  { id: 'audio-settings', title: 'Audio & Voice settings', icon: 'volume', group: 'Navigation', also: 'sound tts neutts speech voice mic', run: () => frame.go('settings', { section: 'audio' }) },
  { id: 'website', title: 'Find pages and styles on the website', icon: 'external', group: 'Navigation', also: 'library apps templates browse gallery catalog more', run: () => app.link(SITE) },
  { id: 'settings', title: 'Settings', icon: 'settings', keys: 'mod ,', group: 'Navigation', also: 'preferences agents integrations automations devices', run: () => frame.go('settings') },
  !frame.phone && { id: 'chat', title: frame.docked ? 'Hide the chat' : 'Show the chat beside the page', icon: 'chat', keys: 'mod J', group: 'Workspace', also: 'toggle panel', run: frame.toggleChat },
  !frame.phone && frame.toggleSplit && { id: 'split', title: frame.split ? 'Close split pane' : 'Split pane beside this page', icon: 'columns', keys: 'mod \\', group: 'Workspace', also: 'dual outlet side by side two pages', run: frame.toggleSplit },
  !frame.phone && { id: 'popout', title: 'Pop out as floating window', icon: 'external', group: 'Workspace', also: 'mini app always on top float multi window', run: () => app.do('popout', { page: frame.at, alwaysOnTop: true }) },
  { id: 'quick-capture', title: 'Quick capture', icon: 'bolt', group: 'Navigation', also: 'jot note popover tray', run: () => frame.go('quick-capture') },
  !frame.phone && { id: 'side', title: frame.slim ? 'Show the sidebar' : 'Hide the sidebar', icon: 'sidebar', keys: 'mod B', group: 'Workspace', also: 'toggle navigation', run: () => frame.fold(!frame.slim) },
  !frame.phone && { id: 'keys', title: 'Keyboard shortcuts', icon: 'keyboard', keys: '?', group: 'General', also: 'help', run: () => frame.setOver('keys') },
].filter(Boolean)
// `mod+shift+e` as `Kbd` writes it.
const written = keys => keys?.split('+').map(k => (k.length === 1 ? k.toUpperCase() : k)).join(' ')
// Those, and what the frame has of its own (`useCommands` of `screens/shell`).
export const commandsOf = frame => { const own = (!frame.phone && frame.own) || []; 
  const all = common(frame), rest = own.filter(o => o.title && !all.some(c => c.id === o.id))
  return [...all.map(c => { const o = own.find(o => o.id === c.id); return !o ? c : o.title && { ...c, ...o, keys: written(o.keys) ?? c.keys } }).filter(Boolean), ...rest.map(c => ({ ...c, keys: written(c.keys) }))]
}

// 0 when it does not match; more for a beginning than for a middle.
export const score = (words, title, also = '') => {
  const t = title.toLowerCase(), all = `${t} ${also.toLowerCase()}`
  if (!words.every(w => all.includes(w))) return 0
  return words.reduce((n, w) => n + (t.startsWith(w) ? 8 : t.includes(' ' + w) ? 5 : t.includes(w) ? 3 : 1), 0)
}

export function useSearch(frame, q) {
  const pages = useRecords('pages'), chats = useRecords('chats', { sort: '-at_ms' })
  const found = useRecords('found', { find: q, limit: 20 })
  const words = q.toLowerCase().split(/\s+/).filter(Boolean)
  const best = (list, title, also) => list.map(x => [score(words, x[title] ?? '', also(x) ?? ''), x]).filter(([n]) => n > 0).sort((a, b) => b[0] - a[0]).map(([, x]) => x)
  const pageRow = p => ({ id: 'page/' + p.id, group: 'Pages', title: p.title, icon: p.icon ?? 'file', detail: p.about, run: () => frame.go(p.id) })
  const chatRow = c => ({ id: 'chat/' + c.id, group: 'Chats', title: c.title || 'New chat', icon: 'chat', detail: ago(c.at_ms), run: () => frame.openChat(c.id) })
  const own = pages.filter(p => !p.ships && !p.hidden)
  if (!words.length) return [
    ...[...own].sort((a, b) => (b.opened_ms ?? 0) - (a.opened_ms ?? 0)).filter(p => p.id !== frame.at).slice(0, 5).map(pageRow), ...chats.filter(c => !c.archived).slice(0, 3).map(chatRow),
    ...commandsOf(frame).slice(0, 5).map(c => ({ ...c, group: 'Do' })),
  ]
  const here = [...best(pages.filter(p => !p.ships), 'title', p => p.about).slice(0, 6).map(pageRow), ...best(commandsOf(frame), 'title', c => c.also).slice(0, 5).map(c => ({ ...c, group: 'Do' })), ...best(chats, 'title', () => '').slice(0, 4).map(chatRow)]
  const seen = new Set(here.map(r => r.title))
  const more = found.filter(f => !seen.has(f.title)).slice(0, 12).map(f => ({ id: 'found/' + f.id, group: 'Found', title: f.title, icon: f.icon ?? 'file', detail: f.detail, kind: f.kind, run: () => frame.go(f.page, f.params) }))
  const ask = [
    !SHIPS.includes(frame.at) && { id: 'ask/page', group: 'Ask', title: `Change ${frame.title}`, words: q, icon: 'edit', run: () => { app.ask(q, { page: frame.at, quiet: true }); frame.setBar(true) } },
    { id: 'ask/new', group: 'Ask', title: 'Ask in a new chat', words: q, icon: 'arrow-right', run: () => { app.ask(q); frame.go('chat', {}) } },
  ].filter(Boolean)
  return [...here, ...more, ...ask]
}

export function SearchLayer({ frame, onClose }) {
  const s = useStyle(), phone = screen.narrow
  return (
    <Layer place="top" dim onClose={onClose}>
      <Col w={phone ? screen.width : Math.min(660, screen.width - 40)} h={phone ? screen.height : undefined} gap={0} pad={phone ? 0 : [88, 0, 0, 0]}>
        <Col w="fill" h={phone ? 'fill' : undefined} gap={0} bg="surface" border="line" borderW={phone ? 0 : s.line} radius={phone ? 0 : 'card'} shadow="pop" frost={28} clip enter="fade">
          <SearchPanel frame={frame} onClose={onClose} maxH={phone ? undefined : Math.min(460, screen.height - 220)} />
        </Col>
      </Col>
    </Layer>
  )
}

export function SearchPanel({ frame, onClose, maxH }) {
  const s = useStyle()
  const [q, setQ] = useState('')
  const [at, setAt] = useState(0)
  const rows = useSearch(frame, q), on = Math.min(at, rows.length - 1)
  const run = r => { if (!r) return; onClose?.(); r.run() }
  useKey('down', () => setAt(on >= rows.length - 1 ? 0 : on + 1))
  useKey('up', () => setAt(on <= 0 ? rows.length - 1 : on - 1))
  let group = ''
  return (
    <>
      <Row w="fill" h={57} gap={10} pad={[0, 10, 0, 18]} border="line" borders="b">
        <Icon name="search" size={16} color="muted" />
        <Entry grow focus size="lg" label="Search" placeholder={screen.narrow ? 'Find or ask anything' : 'Find anything, or say what to change'} value={q} onChange={v => { setQ(v); setAt(0) }} onEnter={() => run(rows[on])} />
        {onClose && (screen.narrow ? <Button kind="quiet" onPress={onClose}>Close</Button> : <Kbd>esc</Kbd>)}
      </Row>
      <Scroll w="fill" h={maxH ? undefined : 'fill'} maxH={maxH} gap={0} pad={8}>
        {rows.map((r, i) => {
          const first = r.group !== group; group = r.group
          return (
            <Fragment key={r.id}>
              {first && <SearchGroup title={r.group} />}
              <SearchRow row={beside(s, r.title, r.words ?? r.detail, 74) ? r : { ...r, words: undefined, detail: undefined }} on={i === on} onPress={() => run(r)} />
            </Fragment>
          )
        })}
      </Scroll>
    </>
  )
}

export function SearchGroup({ title }) { return <Row h={28} pad={[6, 0, 0, 10]}><Text size="xs" weight={500} color="muted">{title}</Text></Row> }

export function SearchRow({ row, on, onPress }) {
  return (
    <Row w="fill" h={screen.narrow ? 48 : 38} gap={12} pad={[10, 0]} radius="control" bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} label={row.title} onPress={onPress}>
      <Icon name={row.icon} size={16} color={on ? 'text' : 'muted'} />
      <Text lines={1}>{row.title}</Text>
      <Row grow>{(row.words || row.detail) && <Text size="sm" color="muted" lines={1}>{row.words ? `“${row.words}”` : row.detail}</Text>}</Row>
      {row.kind && !screen.narrow && <Text size="xs" color="muted">{row.kind}</Text>}
      {row.keys && !screen.narrow && <Kbd>{row.keys}</Kbd>}
    </Row>
  )
}

const SHORTCUT_GROUPS = ['Navigation', 'Page', 'Workspace', 'General']
export function ShortcutsLayer({ onClose, frame = { phone: false, go: () => {}, toggleSplit: () => {} } }) {
  const full = { toggleSplit: () => {}, ...frame }
  const labelOf = c => (c.id === 'chat' ? 'Show or hide the chat' : c.id === 'split' ? 'Split pane beside this page' : / the sidebar$/.test(c.title) ? 'Show or hide the sidebar' : c.title)
  const items = [
    { group: 'Navigation', title: 'Search & command palette', keys: 'mod K' },
    ...commandsOf(full).filter(c => c.keys && c.id !== 'keys').map(c => ({ group: c.group ?? 'General', title: labelOf(c), keys: c.keys })),
    { group: 'General', title: 'Keyboard shortcuts', keys: '?' },
    { group: 'General', title: 'Close what is on top', keys: 'esc' },
    { group: 'General', title: 'Safe mode, if the screen breaks', keys: 'esc esc esc' },
  ]
  const sections = SHORTCUT_GROUPS.map(name => ({ name, rows: items.filter(r => r.group === name) })).filter(g => g.rows.length > 0)
  return (
    <Dialog title="Keyboard shortcuts" onClose={onClose}>
      <Scroll w="fill" maxH={Math.min(460, screen.height - 180)} gap={12}>
        {sections.map(sec => (
          <Col key={sec.name} w="fill" gap={0}>
            <Row w="fill" h={24}><Text size="xs" weight={600} color="muted" upper track={0.5}>{sec.name}</Text></Row>
            {sec.rows.map((r, i) => (
              <Row key={r.title + r.keys} w="fill" h={34} border="line" borders={i === sec.rows.length - 1 ? undefined : 'b'}>
                <Text size="sm" grow lines={1}>{r.title}</Text>
                <Kbd>{r.keys}</Kbd>
              </Row>
            ))}
          </Col>
        ))}
      </Scroll>
    </Dialog>
  )
}

// The same as a page, for those who want it open.
export default function Search() {
  const none = () => {}
  const frame = { at: idOf(app.page.id), title: 'this page', phone: screen.narrow, go: app.open, openChat: id => app.open('chat', { chat: id }), newChat: () => app.open('chat', { chat: 'new' }), setBar: none, setMenu: none, setOver: none, select: none, toggleChat: none, toggleSplit: none, fold: none }
  return (
    <Col w="fill" h={screen.height} align="center" pad={screen.narrow ? 0 : [24, 40]}>
      <Col w="fill" maxW={680} h="fill" gap={0}><SearchPanel frame={frame} /></Col>
    </Col>
  )
}
