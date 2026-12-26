import { ago } from 'kit/words'
import { Question } from 'screens/questions'

// Lightweight popover screen (`420x520`) opened by the menu bar / system tray or global Quick-Capture hotkey (`Cmd+Shift+V` / `Ctrl+Shift+V`).
// Lets you jot a quick note straight into a chosen page, fire a quick `app.ask(...)`, or glance at a pinned mini-app without leaving your workflow.
export const page = { title: 'Quick capture', icon: 'bolt', about: 'Jot a note, ask an agent, or glance at a pinned mini-app' }
const T = 1798018860000, MIN = 60000
export const samples = {
  session: [{ id: 'this', env: 'studio', env_name: 'Studio', url: 'studio.local:1897', link: 'online' }],
  pages: [
    { id: 'board', path: 'apps/board', title: 'Launch board', icon: 'board', about: 'Launch work by stage', order: 1, opened_ms: T - 4 * MIN },
    { id: 'reading', path: 'pages/reading', title: 'Reading list', icon: 'book', about: 'What to read, and notes on it', order: 2, opened_ms: T - 20 * MIN },
    { id: 'metronome', path: 'apps/metronome', title: 'Metronome', icon: 'music', about: 'Keep time, tap a tempo', order: 3, opened_ms: T - 60 * MIN },
  ],
  chats: [
    { id: 'c1', title: 'Filters on the launch board', agent: 'claude', status: 'running', activity: 'Editing Launch board', page: 'board', at_ms: T - MIN },
  ],
  asks: [],
}

const MODES = [
  ['note', 'note', 'Note'],
  ['ask', 'bolt', 'Ask'],
  ['glance', 'pin', 'Glance'],
]

export default function QuickCapture() {
  const s = useStyle()
  const here = useRecord('session', 'this')
  const pages = useRecords('pages', { sort: 'order' }).filter(p => !p.hidden && !p.ships)
  const allChats = useRecords('chats', { sort: '-at_ms' })
  const chats = allChats.filter(c => !c.archived)
  const asks = useRecords('asks', { where: { status: 'pending' }, sort: '-at_ms' })

  const [mode, setMode] = useState(app.params.mode || 'note')
  const [target, setTarget] = useState(app.params.page || '')
  const [pinned, setPinned] = useSaved('pinned', '')
  const [noteText, setNoteText] = useState('')
  const [askText, setAskText] = useState('')
  const [recent, setRecent] = useState([])
  const [savedBanner, setSavedBanner] = useState(null)

  const activeTarget = target && pages.some(p => p.id === target) ? target : (pages[0]?.id ?? 'home')
  const targetPage = pages.find(p => p.id === activeTarget)
  const activePin = pinned && pages.some(p => p.id === pinned) ? pinned : (pages[0]?.id ?? '')
  const pinPage = pages.find(p => p.id === activePin)
  const pinPath = pinPage?.path ?? (activePin ? `pages/${activePin}` : '')

  // Target page's local notes collection so quick captures land directly inside the chosen page's data.
  const pageNotes = useRecords(`${activeTarget}/notes`)

  const saveNote = () => {
    const text = noteText.trim()
    if (!text) return
    const firstLine = text.split('\n')[0].slice(0, 80)
    const savedTitle = targetPage?.title ?? activeTarget
    pageNotes.add({ title: firstLine, text, page: activeTarget, at_ms: now(), source: 'quick-capture' })
    setRecent([{ id: String(now()), text: firstLine, page: savedTitle, pageId: activeTarget, at_ms: now() }, ...recent.slice(0, 4)])
    setSavedBanner({ page: activeTarget, title: savedTitle, text: firstLine, at_ms: now() })
    setNoteText('')
    app.notify(`Saved note to ${savedTitle}`)
  }

  const sendAsk = () => {
    const text = askText.trim()
    if (!text) return
    const id = allChats.add({ title: text.slice(0, 80), page: activeTarget, page_title: targetPage?.title ?? activeTarget, status: 'idle' })
    app.ask(text, { chat: id, page: activeTarget, quiet: true })
    setAskText('')
    app.notify(`Asked agent: ${text.slice(0, 60)}`)
  }

  useKey('mod+1', () => setMode('note'))
  useKey('mod+2', () => setMode('ask'))
  useKey('mod+3', () => setMode('glance'))
  useKey('mod+enter', () => {
    if (mode === 'note') saveNote()
    else if (mode === 'ask') sendAsk()
  })

  const paneW = Math.max(260, screen.width - 28)

  return (
    <Col w="fill" h={screen.height} gap={0} bg="bg">
      {/* Compact popover header */}
      <Row w="fill" h={44} gap={8} pad={[0, 12]} border="line" borders="b">
        <Icon name="bolt" size={15} color="accent" />
        <Text size="sm" weight={s.weights.title} grow lines={1}>Quick Capture</Text>
        {here?.env_name && <Text size="xs" color="muted" lines={1}>{here.env_name}</Text>}
        {asks.length > 0 && (
          <Row h={22} pad={[8, 0]} radius="pill" bg="warn/20" label={`${asks.length} waiting`} onPress={() => app.open('questions')}>
            <Text size="xs" weight={500} color="warn">{asks.length} waiting</Text>
          </Row>
        )}
        <Button kind="quiet" size="sm" icon="home" label="Open main Vampi" tip="Open Home" onPress={() => app.open('home')} />
      </Row>

      {/* Mode tabs: Note / Ask / Glance */}
      <Row w="fill" gap={4} pad={[8, 12, 4, 12]}>
        {MODES.map(([id, icon, label], i) => (
          <Row key={id} grow h={30} gap={6} justify="center" radius="control"
            bg={mode === id ? 'raised' : undefined} border={mode === id ? 'line' : undefined} borderW={mode === id ? s.line : 0}
            hover={mode === id ? undefined : { bg: 'raised/60' }} label={label} onPress={() => setMode(id)}>
            <Icon name={icon} size={14} color={mode === id ? 'text' : 'muted'} />
            <Text size="xs" weight={mode === id ? 600 : 400} color={mode === id ? 'text' : 'muted'}>{label}</Text>
            {!screen.narrow && <Kbd plain>{`mod ${i + 1}`}</Kbd>}
          </Row>
        ))}
      </Row>

      {/* Body */}
      {mode === 'note' && (
        <Scroll w="fill" grow gap={10} pad={[8, 12, 12, 12]}>
          <PageChips pages={pages} active={activeTarget} onPick={setTarget} emptyLabel="Home" />
          <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="card">
            <Entry w="fill" focus lines={4} pad={[12, 12, 4, 12]} label="Quick note"
              placeholder={`Jot a quick note into ${targetPage?.title ?? 'Home'}…`}
              value={noteText} onChange={setNoteText} onEnter={saveNote} />
            <Row w="fill" gap={6} pad={[4, 8, 8, 12]}>
              <Row gap={4} grow>
                <Kbd plain>mod enter</Kbd>
                <Text size="xs" color="muted" lines={1}>saves</Text>
              </Row>
              <Button size="sm" kind="quiet" off={!noteText.trim()} onPress={() => {
                const t = noteText.trim()
                if (!t) return
                app.ask(`Add this note to ${targetPage?.title ?? activeTarget}: ${t}`, { page: activeTarget, quiet: true })
                setNoteText('')
                app.notify('Sent note to agent')
              }}>File with agent</Button>
              <Button size="sm" kind="primary" iconEnd="arrow-up" off={!noteText.trim()} onPress={saveNote}>Save</Button>
            </Row>
          </Col>
          {savedBanner && (
            <Row w="fill" gap={8} pad={[8, 10]} radius="control" bg="good/15" border="good/40" borderW={s.line} enter="fade">
              <Icon name="check" size={14} color="good" />
              <Col grow gap={1}>
                <Text size="xs" weight={600} lines={1}>{`Saved to ${savedBanner.title}`}</Text>
                <Text size="xs" color="muted" lines={1}>{savedBanner.text}</Text>
              </Col>
              <Button size="sm" kind="primary" iconEnd="chevron-right" onPress={() => app.open(savedBanner.page)}>Open page</Button>
              <Button size="sm" kind="quiet" icon="close" label="Dismiss confirmation" onPress={() => setSavedBanner(null)} />
            </Row>
          )}
          {asks.length > 0 && (
            <Col w="fill" gap={8} pad={10} bg="surface" border="warn/40" borderW={s.line} radius="card">
              <Text size="xs" weight={600} color="warn">Waiting for your answer</Text>
              <Question ask={asks[0]} plain />
            </Col>
          )}
          {recent.length > 0 && (
            <Col w="fill" gap={4}>
              <Text size="xs" weight={500} color="muted">Captured just now</Text>
              {recent.map(r => (
                <Row key={r.id} w="fill" gap={8} pad={[6, 8]} radius="control" bg="surface" border="line" borderW={s.line}>
                  <Icon name="check" size={13} color="good" />
                  <Text size="xs" grow lines={1}>{r.text}</Text>
                  <Text size="xs" color="muted" lines={1}>{r.page}</Text>
                </Row>
              ))}
            </Col>
          )}
        </Scroll>
      )}

      {mode === 'ask' && (
        <Scroll w="fill" grow gap={10} pad={[8, 12, 12, 12]}>
          <PageChips pages={pages} active={activeTarget} onPick={setTarget} emptyLabel="Any page" />
          <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="card">
            <Entry w="fill" focus lines={4} pad={[12, 12, 4, 12]} label="Quick ask"
              placeholder={`Ask an agent about ${targetPage?.title ?? 'your workspace'}…`}
              value={askText} onChange={setAskText} onEnter={sendAsk} />
            <Row w="fill" gap={6} pad={[4, 8, 8, 12]}>
              <Row gap={4} grow>
                <Kbd plain>mod enter</Kbd>
                <Text size="xs" color="muted" lines={1}>runs quietly</Text>
              </Row>
              <Button size="sm" kind="primary" iconEnd="arrow-up" off={!askText.trim()} onPress={sendAsk}>Ask</Button>
            </Row>
          </Col>
          {asks.length > 0 && (
            <Col w="fill" gap={8} pad={10} bg="surface" border="warn/40" borderW={s.line} radius="card">
              <Question ask={asks[0]} plain />
            </Col>
          )}
          {chats.length > 0 && (
            <Col w="fill" gap={4}>
              <Text size="xs" weight={500} color="muted">Recent runs</Text>
              {chats.slice(0, 4).map(c => (
                <Row key={c.id} w="fill" h={32} gap={8} pad={[8, 0]} radius="control" hover={{ bg: 'raised' }} label={c.title || 'Chat'} onPress={() => app.open('chat', { chat: c.id })}>
                  {c.status === 'running' ? <Spinner size={12} /> : <Icon name="chat" size={13} color="muted" />}
                  <Text size="xs" grow lines={1}>{c.title || 'New chat'}</Text>
                  <Text size="xs" color="muted" lines={1}>{ago(c.at_ms)}</Text>
                </Row>
              ))}
            </Col>
          )}
        </Scroll>
      )}

      {mode === 'glance' && (
        <Col w="fill" grow gap={8} pad={[8, 12, 12, 12]}>
          <Row w="fill" gap={6}>
            <Row grow><PageChips pages={pages} active={activePin} onPick={setPinned} emptyLabel="None" /></Row>
            {activePin && (
              <Button size="sm" kind="quiet" icon="external" label="Pop out mini-app" tip="Pop out as floating window"
                onPress={() => app.do('popout', { page: activePin, alwaysOnTop: true, width: 420, height: 520 })} />
            )}
          </Row>
          {pinPath ? (
            <Col w="fill" grow radius="card" border="line" borderW={s.line} clip>
              <Outlet page={pinPath} w={paneW} h="fill" keys={false}>
                <Stack w="fill" h="fill" align="center" justify="center"><Spinner /></Stack>
              </Outlet>
            </Col>
          ) : (
            <Empty icon="pin" title="No pinned mini-app">Create a page to glance at it here.</Empty>
          )}
        </Col>
      )}
    </Col>
  )
}

export function PageChips({ pages, active, onPick, emptyLabel }) {
  const s = useStyle()
  if (!pages.length) return <Text size="xs" color="muted">Target: {emptyLabel}</Text>
  return (
    <Scroll w="fill" dir="x" gap={4}>
      <Row gap={4}>
        {pages.slice(0, 8).map(p => {
          const on = p.id === active
          return (
            <Row key={p.id} h={26} gap={5} pad={[8, 0]} radius="pill"
              bg={on ? 'accent/20' : 'surface'} border={on ? 'accent/50' : 'line'} borderW={s.line}
              hover={on ? undefined : { bg: 'raised' }} label={p.title} onPress={() => onPick(p.id)}>
              <Icon name={p.icon ?? 'file'} size={12} color={on ? 'text' : 'muted'} />
              <Text size="xs" weight={on ? 500 : 400} lines={1}>{p.title}</Text>
            </Row>
          )
        })}
      </Row>
    </Scroll>
  )
}

export const states = {
  ask: { params: { mode: 'ask' } },
  glance: { params: { mode: 'glance' } },
}
