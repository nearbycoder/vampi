// Every chat: pinned ones first, then by latest use, with those put away behind a line at the end. Typing looks in what was
// said too. `List` draws only what is in view, so all lines are equally high and what a chat can do happens inside its line.
import { has } from 'screens/model-picker'
export const page = { title: 'Chats', icon: 'list', about: 'Every chat, by latest use' }

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const days = (a, b) => Math.round((new Date(a).setHours(0, 0, 0, 0) - new Date(b).setHours(0, 0, 0, 0)) / 864e5)
export const ago = (ms, at = now()) => {
  if (!ms) return ''
  const m = Math.floor((at - ms) / 60000), d = days(at, ms), t = new Date(ms)
  return m < 1 ? 'now' : m < 60 ? m + 'm' : d < 1 ? Math.floor(m / 60) + 'h' : d < 7 ? d + 'd' : t.getDate() + ' ' + MONTHS[t.getMonth()]
}
const partOf = (c, at) => { const d = days(at, c.at_ms ?? at); return d < 1 ? 'Today' : d < 2 ? 'Yesterday' : d < 7 ? 'This week' : d < 31 ? 'This month' : 'Older' }

// What a chat is doing, at the end of its line.
export function ChatState({ chat }) {
  if (chat.waits) return <Badge tone="warn">Needs you</Badge>
  if (chat.status === 'running' || chat.status === 'stopping') return <Spinner size={13} />
  return (
    <Row gap={6}>
      {chat.unread && <Badge tone="accent" label="New answer">New</Badge>}
      <Text size="xs" color="muted" lines={1}>{ago(chat.at_ms)}</Text>
    </Row>
  )
}

export function ChatRow({ chat, on, tall, onOpen, onMore, onPin, onArchive }) {
  const s = useStyle(), about = tall ? chat.match || chat.page_title : '', name = chat.title || 'New chat'
  const btn = screen.narrow ? 36 : 24
  return (
    <Row w="fill" h="fill" pad={[0, 4, 0, 12]} gap={6} radius="control" bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} label={name} onPress={onOpen}>
      <Col grow gap={1}>
        <Text lines={1} size={screen.narrow ? 'md' : 'sm'} weight={on || chat.unread ? s.weights.label : undefined}>{name}</Text>
        {about && <Text size="xs" color="muted" lines={1}>{about}</Text>}
      </Col>
      <ChatState chat={chat} />
      <Row gap={1}>
        {onPin && <Button kind="quiet" size="sm" h={btn} minW={btn} icon="bookmark" color={chat.pinned ? 'accent' : 'muted'} label={(chat.pinned ? 'Unpin ' : 'Pin ') + name} tip={chat.pinned ? 'Unpin' : 'Pin'} onPress={onPin} />}
        {onArchive && <Button kind="quiet" size="sm" h={btn} minW={btn} icon="archive" color={chat.archived ? 'accent' : 'muted'} label={(chat.archived ? 'Unarchive ' : 'Archive ') + name} tip={chat.archived ? 'Bring back' : 'Archive'} onPress={onArchive} />}
        <Button kind="quiet" size="sm" h={btn} minW={btn} icon="more" label={'More for ' + (chat.title || 'this chat')} onPress={onMore} />
      </Row>
    </Row>
  )
}

export function ChatTools({ chat, onPin, onRename, onArchive, onDelete, onClose }) {
  const tool = (icon, label, f, kind = 'quiet') => <Button kind={kind} size="sm" icon={icon} label={label} tip={label} minW={screen.narrow ? 44 : 32} onPress={f} />
  return (
    <Row w="fill" h="fill" pad={[0, 4, 0, 13]} gap={2} radius="control" bg="raised">
      <Text grow size="sm" color="muted" lines={1}>{chat.title || 'New chat'}</Text>
      {tool('bookmark', chat.pinned ? 'Unpin' : 'Pin', onPin)}
      {tool('edit', 'Rename', onRename)}
      {tool('archive', chat.archived ? 'Bring back' : 'Archive', onArchive)}
      {tool('trash', 'Delete', onDelete)}
      {tool('close', 'Close', onClose)}
    </Row>
  )
}

export function ChatRename({ chat, onSave, onClose }) {
  const [title, setTitle] = useState(chat.title ?? '')
  const save = () => { if (title.trim()) onSave(title.trim()); onClose() }
  useKey('escape', onClose)
  return (
    <Row w="fill" h="fill" pad={[2, 0]} gap={4}>
      <Input grow h={screen.narrow ? 40 : 30} value={title} onChange={setTitle} onEnter={save} focus placeholder="Title" />
      <Button size="sm" onPress={save}>Save</Button>
      <Button kind="quiet" size="sm" icon="close" label="Cancel" onPress={onClose} />
    </Row>
  )
}

export function ChatDelete({ chat, onClose }) {
  return (
    <Row w="fill" h="fill" pad={[0, 4, 0, 13]} gap={4} radius="control" bg="raised">
      <Text grow size="sm" lines={1}>{'Delete ' + (chat.title || 'this chat') + ' for good?'}</Text>
      <Button kind="quiet" size="sm" onPress={onClose}>Keep</Button>
      <Trusted do={{ chat: chat.id, task: 'delete' }} kind="danger" size="sm" />
    </Row>
  )
}

export function ChatGroup({ title, count, open, onPress }) {
  return (
    <Row w="fill" h="fill" align="end" pad={[13, 6]} gap={6} onPress={onPress} label={onPress ? (open ? 'Hide ' : 'Show ') + title.toLowerCase() : undefined}>
      <Text size="xs" color="muted" weight={500}>{title}</Text>
      {onPress && <Text size="xs" color="muted">{count}</Text>}
      {onPress && <Icon name={open ? 'chevron-down' : 'chevron-right'} size={12} color="muted" />}
    </Row>
  )
}

const CHAT_FILTERS = [
  ['all', 'All'],
  ['active', 'Active'],
  ['pinned', 'Pinned'],
  ['archived', 'Archived'],
]

const isActiveChat = c => !c.archived && (c.status === 'running' || c.status === 'stopping' || c.waits || c.unread)

// `current` is the open one. `onNew` puts a button beside the search. With `head` the search stands in a line of that height.
export function ChatList({ current, onOpen, onNew, head, focus }) {
  const s = useStyle()
  const [words, setWords] = useState('')
  const [filter, setFilter] = useState('all')
  const [open, setOpen] = useState({ id: '', what: '' })
  const [archive, setArchive] = useState(false)
  const chats = useRecords('chats', { sort: '-at_ms', find: words.trim() || undefined }), at = now()
  const matched = words.trim() ? chats.filter(c => c.match || has(c.title ?? '', words)) : chats
  const found = filter === 'active'
    ? matched.filter(isActiveChat)
    : filter === 'pinned'
      ? matched.filter(c => c.pinned && !c.archived)
      : filter === 'archived'
        ? matched.filter(c => c.archived)
        : matched
  const items = []
  if (words.trim() || filter !== 'all') items.push(...found)
  else {
    const put = found.filter(c => c.archived)
    let part = ''
    for (const c of [...found.filter(c => c.pinned && !c.archived), ...found.filter(c => !c.pinned && !c.archived)]) {
      const p = c.pinned ? 'Pinned' : partOf(c, at)
      if (p !== part) items.push({ id: 'part ' + p, part: part = p })
      items.push(c)
    }
    if (put.length) items.push({ id: 'part archived', part: 'Archived', count: put.length }, ...(archive ? put : []))
  }
  const shut = () => setOpen({ id: '', what: '' }), set = (c, f) => { chats.put(c.id, f); shut() }
  const row = c => {
    if (c.part) return <ChatGroup title={c.part} count={c.count} open={archive} onPress={c.count ? () => setArchive(!archive) : undefined} />
    if (open.id === c.id && open.what === 'rename') return <ChatRename chat={c} onSave={title => chats.put(c.id, { title })} onClose={shut} />
    if (open.id === c.id && open.what === 'delete') return <ChatDelete chat={c} onClose={shut} />
    if (open.id === c.id) return <ChatTools chat={c} onPin={() => set(c, { pinned: !c.pinned })} onArchive={() => set(c, { archived: !c.archived })} onRename={() => setOpen({ id: c.id, what: 'rename' })} onDelete={() => setOpen({ id: c.id, what: 'delete' })} onClose={shut} />
    return <ChatRow chat={c} on={c.id === current} tall={!!words.trim() || screen.narrow} onOpen={() => onOpen(c.id)} onPin={() => chats.put(c.id, { pinned: !c.pinned })} onArchive={() => chats.put(c.id, { archived: !c.archived })} onMore={() => setOpen({ id: c.id, what: 'tools' })} />
  }
  const high = screen.narrow ? 54 : words.trim() ? 46 : 34
  const emptyTitle = words ? 'No chat holds all of those words' : filter === 'active' ? 'No active chats' : filter === 'pinned' ? 'No pinned chats' : filter === 'archived' ? 'No archived chats' : 'No chats yet'
  return (
    <Col w="fill" grow gap={head ? 0 : 8} pad={head ? 0 : [screen.narrow ? 16 : 8, 8]}>
      <Row w="fill" gap={8} h={head || undefined} pad={head ? [8, 0] : 0} border={head ? 'line' : undefined} borderW={s.line} borders="b">
        <Input grow h={head ? 32 : undefined} icon="search" value={words} onChange={setWords} onEnter={() => found[0] && onOpen(found[0].id)} focus={focus} label="Search titles and messages" placeholder="Search chats"
          end={words ? <Icon name="close" size={14} color="muted" label="Clear" onPress={() => setWords('')} /> : undefined} />
        {onNew && <Button icon="plus" label="New chat" tip="New chat" h={screen.narrow ? s.control.touch : s.control.h + 2} minW={screen.narrow ? s.control.touch : s.control.h + 2} onPress={onNew} />}
      </Row>
      <Row w="fill" gap={4} pad={head ? [6, 8] : 0} border={head ? 'line' : undefined} borderW={head ? s.line : 0} borders={head ? 'b' : undefined} wrap>
        {CHAT_FILTERS.map(([id, label]) => {
          const on = filter === id
          return (
            <Row key={id} h={screen.narrow ? 34 : 26} pad={[8, 0]} radius="pill" bg={on ? 'raised' : undefined} border={on ? 'line' : undefined} borderW={on ? s.line : 0} hover={{ bg: 'raised' }} label={label} onPress={() => setFilter(id)}>
              <Text size="xs" weight={on ? s.weights.label : undefined} color={on ? 'text' : 'muted'} lines={1}>{label}</Text>
            </Row>
          )
        })}
      </Row>
      {items.length ? <Col w="fill" grow pad={head ? [8, 4] : 0}><List w="fill" grow items={items} itemH={high} item={c => <Col w="fill" h={high} pad={[0, 1]}>{row(c)}</Col>} /></Col>
        : <Empty icon={words ? 'search' : filter === 'pinned' ? 'bookmark' : filter === 'archived' ? 'archive' : 'chat'} title={emptyTitle} />}
    </Col>
  )
}

export default function ChatsPage() {
  return (
    <Row w="fill" h="fill" justify="center" align="stretch">
      <Col grow maxW={680} pad={screen.narrow ? 0 : [12, 24]} gap={8}>
        <Row w="fill" pad={screen.narrow ? [14, 16, 0, 16] : [8, 0]}><Text size="title" font="title" weight={useStyle().weights.title} grow>Chats</Text></Row>
        <ChatList onOpen={id => app.open('chat', { chat: id })} onNew={() => app.open('chat', { chat: 'new' })} />
      </Col>
    </Row>
  )
}

// ---- Example data for the lab

const T = Date.UTC(2026, 11, 23, 9, 41), H = 36e5, D = 24 * H
const OLD = ['Add a weekly total to Expenses', 'Make the sidebar narrower', 'Chart sign-ups by source', 'Reading list with ratings', 'Fix the date column in Invoices', 'A timer that keeps running', 'Sort recipes by time', 'Dark blue instead of red', 'Import contacts from a CSV', 'Trip to Porto: days and bookings', 'Show only my tasks', 'Bigger text on the kitchen tablet', 'Checklist for releases', 'Weather on the home page', 'Merge the two habit pages']
export const samples = {
  chats: [
    { id: 'c-live', title: 'Show blocked cards first', agent: 'claude', model: 'opus', effort: 'high', status: 'running', activity: 'Changing Board', started_ms: T - 42000, at_ms: T - 42000, page: 'board', page_title: 'Board', count: 28 },
    { id: 'c-ask', title: 'Collect open invoices and tell finance', agent: 'claude', model: 'sonnet', effort: '', status: 'running', activity: 'Waiting for your answer', waits: true, started_ms: T - 48000, at_ms: T - 48000, page: 'invoices', page_title: 'Invoices', count: 5 },
    { id: 'c-pick', title: 'A page for the reading group', agent: 'claude', model: 'opus', effort: '', status: 'running', waits: true, started_ms: T - 15000, at_ms: T - 95000, count: 3 },
    { id: 'c-limit', title: 'Track my open pull requests', agent: 'codex', model: 'large', effort: 'high', status: 'idle', at_ms: T - 25 * 60000, page: 'pulls', page_title: 'Pull requests', unread: true, count: 9 },
    { id: 'c-done', title: 'Weekly metrics with a chart for each number', agent: 'claude', model: 'opus', effort: '', status: 'idle', at_ms: T - 5 * H, page: 'metrics', page_title: 'Metrics', pinned: true, count: 14 },
    { id: 'c-long', title: 'Everything about the launch calendar', agent: 'claude', model: 'sonnet', effort: 'medium', status: 'idle', at_ms: T - 30 * H, page: 'launch', page_title: 'Launch', pinned: true, count: 2000 },
    { id: 'c-out', title: 'Rename the columns of Contacts', agent: 'antigravity', model: '', effort: '', status: 'idle', at_ms: T - 3 * D, page: 'contacts', page_title: 'Contacts', count: 2 },
    ...Array.from({ length: 120 }, (_, i) => ({ id: 'c' + i, title: OLD[i % OLD.length] + (i < OLD.length ? '' : ', ' + (2 + Math.floor(i / OLD.length))), agent: i % 3 ? 'claude' : 'codex', model: i % 3 ? 'sonnet' : 'standard', effort: '', status: 'idle', at_ms: T - (2 + i * 1.7) * D, archived: i % 9 === 8, page: ['expenses', 'home', 'metrics', 'reading', 'invoices'][i % 5], page_title: ['Expenses', 'Home', 'Metrics', 'Reading', 'Invoices'][i % 5], count: 6 })),
  ],
}
