import { footRadius } from 'kit/layout'
import { ago } from 'kit/words'
import { Question } from 'screens/questions'
import { VariantPicker } from 'screens/diff-view'

// What a person does with the page they are on. The bar at its foot changes it by asking, without leaving: it stands below
// the page and never over it, so it does not cover what someone wants to select. The menu under its name does the rest.
export const page = { title: 'Page bar', icon: 'edit', about: 'Change a page by asking' }
const T = 1798018860000, MIN = 60000
export const samples = {
  pages: [{ id: 'board', path: 'apps/board', title: 'Launch board', icon: 'board', order: 1 }],
  chats: [{ id: 'c1', title: 'Filters on the launch board', agent: 'claude', status: 'running', activity: 'Editing Launch board', page: 'board', page_title: 'Launch board', started_ms: T - 41000, at_ms: T - 41000 }],
  messages: [{ id: 'c1.1', chat: 'c1', n: 1, role: 'user', status: 'sent', text: 'Add a filter by owner' }, { id: 'c1.2', chat: 'c1', n: 2, role: 'tool', status: 'running', text: 'Editing', detail: 'A row of owners above the columns' }],
  versions: [
    { id: 'v3', of: 'apps/board', n: 3, at_ms: T - 3 * MIN, who: 'Claude Code', about: 'Cards show who owns them', now: true },
    { id: 'v2', of: 'apps/board', n: 2, at_ms: T - 190 * MIN, who: 'You', about: 'Renamed to Launch board' },
    { id: 'v1', of: 'apps/board', n: 1, at_ms: T - 3000 * MIN, who: 'Claude Code', about: 'Made the page' },
  ],
  agents: [{ id: 'claude', name: 'Claude Code', status: 'ready', account: 'in' }],
}

export const canWork = agents => agents.length === 0 || agents.some(a => a.status === 'looking' || (a.status === 'ready' && a.account !== 'out'))

export function PageBar({ frame, onClose, chat: first = '' }) {
  const s = useStyle(), chats = useRecords('chats'), agents = useRecords('agents')
  const variantSets = useRecords('variants', { where: { page: frame.at } }).filter(v => v.status === 'ready' || v.status === 'generating')
  const [words, setWords] = useState('')
  const [mine, setMine] = useState(first)
  // The chat asked here, or one that works on this page right now.
  const chat = chats.get(mine) ?? chats.find(c => c.page === frame.at && c.status === 'running')
  // It stays when it is done, so that its answer and Undo are seen.
  useEffect(() => { if (chat && chat.id !== mine) setMine(chat.id) }, [chat?.id])
  const picking = !!app.picking, picked = app.picked ?? []
  useKey('escape', () => (picking ? app.do('pick', { on: false }) : onClose()))
  const send = () => {
    const text = words.trim()
    if (!text) return
    const id = chat?.id ?? chats.add({ title: text.slice(0, 80), page: frame.at, page_title: frame.title, status: 'idle' })
    app.ask(text, { chat: id, page: frame.at, quiet: true })
    setMine(id); setWords('')
  }
  const askVariants = () => {
    const prompt = words.trim() || `Propose 2 distinct visual design variations for ${frame.title}`
    app.do('request_variants', { page: frame.at, prompt, count: 2, chat: chat?.id ?? '' })
    setWords('')
  }
  return (
    <Col w="fill" align="center" pad={frame.phone ? 8 : [8, 0, 0, 0]} enter="rise">
      <Col w="fill" maxW={760} gap={0} bg="surface" border="line" borderW={s.line} radius="card" clip>
        {variantSets.length > 0 && <Col w="fill" pad={8} border="line" borders="b"><VariantPicker set={variantSets[0]} /></Col>}
        {chat && <PageAnswer chat={chat} frame={frame} onDone={() => setMine('')} />}
        {(picking || picked.length > 0) && <Picked picked={picked} picking={picking} />}
        {canWork(agents) ? (
          <Row w="fill" gap={4} pad={6} align="end">
            <Button kind="quiet" h={36} icon="target" bg={picking ? 'accent/20' : undefined} color={picking ? 'text' : 'muted'} label={picking ? 'Done selecting' : 'Select things on the page'} tip="Select things on the page (mod+shift+e)" onPress={() => app.do('pick', { on: !picking })} />
            {!frame.phone && frame.toggleSplit && <Button kind="quiet" h={36} icon="columns" bg={frame.split ? 'raised' : undefined} color={frame.split ? 'text' : 'muted'} label={frame.split ? 'Close split pane' : 'Split pane'} tip="Split pane (mod+\)" onPress={frame.toggleSplit} />}
            <Entry grow focus={!picking} lines={words.length > 80 || words.includes('\n') ? 3 : 1} pad={[6, 8]} label="Change this page" value={words} onChange={setWords} onEnter={send}
              placeholder={chat?.status === 'running' ? 'Say what comes next' : picked.length ? 'What should change about it?' : frame.phone ? 'What should change?' : `What should change on ${frame.title}?`} />
            <Button kind="quiet" h={36} icon="columns" label="Request A/B design variations" tip="Request A/B design variations" onPress={askVariants} />
            <Button kind="quiet" h={36} icon="close" label="Close" tip="Close (esc)" onPress={onClose} />
            <Button kind="primary" h={36} icon="arrow-up" label="Send" off={!words.trim()} onPress={send} />
          </Row>
        ) : (
          <Row w="fill" gap={12} pad={[8, 8, 8, 14]}><Text size="sm" grow>No agent can work yet.</Text><Button size="sm" kind="primary" onPress={() => frame.go('settings', { section: 'agents' })}>Set up an agent</Button><Button size="sm" kind="quiet" icon="close" label="Close" onPress={onClose} /></Row>
        )}
      </Col>
    </Col>
  )
}

// How far the last thing asked is, and what came of it.
export function PageAnswer({ chat, frame, onDone }) {
  const messages = useRecords('messages', { where: { chat: chat.id }, sort: 'n' }), chats = useRecords('chats'), changes = useRecords('changes', { where: { chat: chat.id } })
  const ask = useRecords('asks', { where: { chat: chat.id, status: 'pending' } })[0]
  const busy = chat.status !== 'idle', last = messages.findLast(m => m.role === 'agent' || m.role === 'note'), step = messages.findLast(m => m.role === 'tool' && m.status === 'running')
  const turn = messages.findLast(m => m.role === 'user')?.id, made = changes.filter(c => c.turn === turn && c.did), gone = made.length > 0 && made.every(c => c.undone)
  const line = { w: 'fill', border: 'line', borders: 'b' }
  const room = Math.min(screen.width, 560) - 120 - useStyle().sizes.sm * 0.62 * ((chat.activity || 'Working').length + 9) // what the detail of a step has beside the rest of its line
  if (ask) return <Col {...line} pad={16}><Question ask={ask} plain /></Col>
  if (busy) return (
    <Row {...line} h={44} gap={10} pad={[0, 8, 0, 14]}>
      <Spinner size={14} />
      <Text size="sm" weight={500} lines={1}>{chat.activity || 'Working'}</Text>
      <Row grow>{step?.detail && room > 70 && <Text size="sm" color="muted" lines={1}>{step.detail}</Text>}</Row>
      <Elapsed from={chat.started_ms} />
      <Button size="sm" kind="quiet" onPress={() => chats.put(chat.id, { status: 'stopping' })}>Stop</Button>
    </Row>
  )
  if (!last) return null
  const failed = last.status === 'failed'
  return (
    <Col {...line} gap={8} pad={[12, 8, 8, 14]}>
      <Row w="fill" gap={8} align="start">
        <Scroll grow maxH={150}><Markdown text={gone ? 'Undone. The page is as it was before.' : last.text} size="sm" color={failed ? 'bad' : 'text'} /></Scroll>
        <Button size="sm" kind="quiet" icon="close" label="Dismiss the answer" onPress={onDone} />
      </Row>
      <Row gap={4}>
        {made.length > 0 && <Button size="sm" icon={gone ? 'redo' : 'undo'} onPress={() => { for (const c of made) changes.put(c.id, { undone: !gone }) }}>{gone ? 'Bring it back' : 'Undo'}</Button>}
        {failed && <Button size="sm" onPress={() => app.ask(messages.get(turn)?.text ?? '', { chat: chat.id, page: frame.at, instead: turn, quiet: true })}>Try again</Button>}
        <Button size="sm" kind="quiet" onPress={() => frame.openChat(chat.id)}>Open the chat</Button>
      </Row>
    </Col>
  )
}

export function Elapsed({ from }) {
  const seconds = Math.max(0, Math.floor((useNow(1000) - (from ?? now())) / 1000))
  const said = seconds < 60 ? `${seconds} s` : `${Math.floor(seconds / 60)} min ${seconds % 60} s`
  return <Text size="sm" color="muted" lines={1} align="end" minW={Math.ceil(useStyle().sizes.sm * said.length * 0.48)}>{said}</Text>
}

export function Picked({ picked, picking }) {
  if (!picked.length) return <Row w="fill" h={40} pad={[14, 0]} border="line" borders="b"><Text size="sm" color="muted">{screen.narrow ? 'Tap' : 'Click'} what you want to change.</Text></Row>
  return (
    <Row w="fill" gap={6} pad={[10, 8]} border="line" borders="b" wrap>
      {picked.map(p => (
        <Row key={p.id} w="hug" maxW={260} h={26} gap={6} pad={[10, 0]} radius="pill" bg="accent/15" border="accent/50" label={`Let go of ${p.words}`} onPress={() => app.do('unpick', { id: p.id })}>
          <Text size="sm" lines={1}>{p.words}</Text><Icon name="close" size={12} color="muted" />
        </Row>
      ))}
      {picking && <Button size="sm" kind="quiet" h={26} onPress={() => app.do('pick_around')}>Take what is around it</Button>}
      <Button size="sm" kind="quiet" h={26} onPress={() => app.do('unpick')}>Clear</Button>
    </Row>
  )
}

// ---- the menu under the page's name

export function PageMenu({ frame }) {
  const s = useStyle(), pages = useRecords('pages', { sort: 'order' }), me = pages.get(frame.at) ?? { id: frame.at, title: frame.title, ships: true }
  const close = () => frame.setMenu(''), phone = frame.phone, View = { rename: RenamePage, icon: PageIcons, versions: PageVersions, variants: PageVariants, delete: DeletePage }[frame.menu] ?? PageMenuMain
  return (
    <Layer place={phone ? 'bottom' : 'under'} dim={phone} onClose={close}>
      <Col w={phone ? screen.width : frame.menu === 'versions' || frame.menu === 'variants' ? 382 : 280} gap={1} pad={phone ? [14, 12, 28, 12] : 5} bg="raised" color="text" border="line" borderW={s.line} radius={phone ? footRadius(s) : 'card'} shadow="pop" frost={28} enter={phone ? 'rise' : 'fade'}>
        <View frame={frame} page={me} pages={pages} onClose={close} />
      </Col>
    </Layer>
  )
}

export function MenuRow({ icon, title, end, danger, onPress }) {
  return (
    <Row w="fill" h={screen.narrow ? 46 : 32} gap={10} pad={[10, 0]} radius="control" hover={{ bg: 'line' }} label={title} onPress={onPress}>
      <Icon name={icon} size={16} color={danger ? 'bad' : 'muted'} /><Text size={screen.narrow ? 'md' : 'sm'} grow color={danger ? 'bad' : 'text'}>{title}</Text>{end}
    </Row>
  )
}

export function PageMenuMain({ frame, page, pages, onClose }) {
  const do_ = f => () => { onClose(); f() }
  if (frame.at.startsWith('apps/')) return (
    <>
      <MenuRow icon="download" title="Keep as a page" onPress={do_(() => app.do('keep', { app: frame.at }))} />
      <MenuRow icon="copy" title="Copy page" onPress={do_(() => app.do('copy_out', { page: frame.at }))} />
    </>
  )
  const shown = pages.filter(p => !p.hidden && !p.ships), i = shown.findIndex(p => p.id === page.id)
  // Between the two it moves past.
  const move = by => { const a = shown[i + by], b = shown[i + 2 * by]; pages.put(page.id, { order: b ? (a.order + b.order) / 2 : a.order + by }) }
  return (
    <>
      <MenuRow icon="edit" title="Change this page" end={!frame.phone && <Kbd plain>mod E</Kbd>} onPress={do_(() => frame.setBar(true))} />
      <MenuRow icon="columns" title="A/B variations" onPress={() => frame.setMenu('variants')} />
      {!frame.phone && frame.toggleSplit && <MenuRow icon="columns" title={frame.split ? 'Close split pane' : 'Open split pane'} end={<Kbd plain>mod \</Kbd>} onPress={do_(frame.toggleSplit)} />}
      {!frame.phone && <MenuRow icon="external" title="Pop out as floating window" onPress={do_(() => app.do('popout', { page: page.id, alwaysOnTop: true }))} />}
      <MenuRow icon="history" title="Versions" onPress={() => frame.setMenu('versions')} />
      <MenuRow icon="terminal" title="Inspect page" end={!frame.phone && <Kbd plain>mod shift I</Kbd>} onPress={do_(() => frame.setOver?.(frame.over === 'devtools' ? '' : 'devtools'))} />
      {!page.ships && <MenuRow icon="copy" title="Copy page" onPress={do_(() => app.do('copy_out', { page: page.id }))} />}
      {!page.ships && <MenuRow icon="users" title="Share" onPress={do_(() => frame.go('share', { page: page.id }))} />}
      <MenuRow icon="layers" title="Duplicate" onPress={do_(() => pages.add({ copy: page.id, title: `${page.title} copy`, icon: page.icon, order: (page.order ?? 0) + 0.5 }))} />
      {!page.ships && (
        <>
          <Divider />
          <MenuRow icon="tag" title="Rename" onPress={() => frame.setMenu('rename')} />
          <MenuRow icon={page.icon ?? 'file'} title="Icon" onPress={() => frame.setMenu('icon')} />
          {i > 0 && <MenuRow icon="arrow-up" title="Move up" onPress={() => move(-1)} />}
          {i >= 0 && i < shown.length - 1 && <MenuRow icon="arrow-down" title="Move down" onPress={() => move(1)} />}
          <MenuRow icon={page.hidden ? 'eye' : 'eye-off'} title={page.hidden ? 'Show in the list' : 'Hide from the list'} onPress={do_(() => pages.put(page.id, { hidden: !page.hidden }))} />
          <Divider />
          <MenuRow icon="trash" title="Delete" danger onPress={() => frame.setMenu('delete')} />
        </>
      )}
    </>
  )
}

export function RenamePage({ page, pages, onClose }) {
  const [title, setTitle] = useState(page.title)
  const save = () => { if (title.trim()) pages.put(page.id, { title: title.trim() }); onClose() }
  return (
    <Col w="fill" gap={12} pad={10}>
      <Field label="Name"><Input focus label="Name" value={title} onChange={setTitle} onEnter={save} /></Field>
      <Row w="fill" gap={8} justify="end"><Button size="sm" kind="quiet" onPress={onClose}>Cancel</Button><Button size="sm" kind="primary" off={!title.trim()} onPress={save}>Rename</Button></Row>
    </Col>
  )
}

const ICONS = ('board check list grid table calendar clock timer chart pie activity trending-up target file note book bookmark newspaper folder inbox archive mail chat phone users user heart star tag flag bell bolt rocket globe map pin plane car home building bank wallet receipt cart gift package truck coffee utensils '
  + 'apple dumbbell run heart-pulse moon sun cloud leaf music mic camera image film gamepad palette brush code git-pull-request database server terminal lock key lightbulb graduation').split(' ')
export function PageIcons({ page, pages, onClose }) {
  const [q, setQ] = useState('')
  const size = screen.narrow ? 46 : 36
  return (
    <Col w="fill" gap={8} pad={6}>
      <Input icon="search" label="Find an icon" placeholder="Find an icon" value={q} onChange={setQ} />
      <Scroll w="fill" maxH={260}><Row w="fill" gap={2} wrap>
        {ICONS.filter(i => i.includes(q.trim().toLowerCase())).map(i => <Button key={i} kind="quiet" w={size} h={size} icon={i} label={i} bg={i === page.icon ? 'line' : undefined} color={i === page.icon ? 'text' : 'muted'} onPress={() => { pages.put(page.id, { icon: i }); onClose() }} />)}
      </Row></Scroll>
    </Col>
  )
}

export function PageVersions({ page, frame }) {
  const versions = useRecords('versions', { where: { of: page.path }, sort: '-n' }), s = useStyle()
  const [open, setOpen] = useState(null)
  return (
    <Col w="fill" gap={0}>
      <Row w="fill" h={36} gap={4}><Button size="sm" kind="quiet" icon="chevron-left" label="Back" onPress={() => frame.setMenu('main')} /><Text size="sm" weight={s.weights.title} grow>Versions</Text></Row>
      <Scroll w="fill" maxH={Math.min(520, screen.height - 160)} gap={0}>{versions.map(v => <VersionRow key={v.id} version={v} page={page} open={open === v.id} onPress={() => setOpen(open === v.id ? null : v.id)} />)}</Scroll>
      {!versions.length && <Row w="fill" h={44} pad={[10, 0]}><Text size="sm" color="muted">Nothing has changed yet.</Text></Row>}
    </Col>
  )
}

// Pressed, it shows the page as it was then, and the button that puts it back.
export function VersionRow({ version, page, open, onPress }) {
  const w = screen.narrow ? screen.width - 48 : 350
  return (
    <Col w="fill" gap={10} pad={[10, open ? 10 : 8]} border="line" borders="t" bg={open ? 'surface' : undefined}>
      <Row w="fill" gap={12} label={`Version ${version.n}: ${version.about || 'changed'}`} onPress={version.now ? undefined : onPress}>
        <Text size="xs" color="muted" minW={18}>{version.n}</Text>
        <Col grow gap={1}><Text size="sm" lines={open ? 4 : 1}>{version.about || 'Changed'}</Text><Text size="xs" color="muted" lines={1}>{version.who}, {version.when ?? ago(version.at_ms)}</Text></Col>
        {version.now ? <Text size="xs" color="muted">In use</Text> : <Icon name={open ? 'chevron-up' : 'chevron-down'} size={14} color="muted" />}
      </Row>
      {open && (
        <>
          <Preview page={`${version.of}@${version.n}`} w={w} view={screen.narrow ? [390, 260] : [1050, 600]} radius="control" border="line" label={`${page.title}, version ${version.n}`}>
            <Stack w={w} h={Math.round(w * (screen.narrow ? 260 / 390 : 600 / 1050))} align="center" justify="center"><Spinner /></Stack>
          </Preview>
          <Text size="xs" color="muted">What the page keeps, such as cards and notes, stays as it is now.</Text>
          <Row><Trusted do={{ restore: version.of, version: version.n }} size="sm" kind="primary" label="Put it back" /></Row>
        </>
      )}
    </Col>
  )
}

export function PageVariants({ page, frame, onClose }) {
  const s = useStyle()
  const sets = useRecords('variants', { where: { page: page.id } }).filter(v => v.status !== 'dismissed')
  const [goal, setGoal] = useState('')
  const [count, setCount] = useState('2')
  const go = () => {
    const prompt = goal.trim() || `Explore ${count} distinct visual layout variations for ${page.title}`
    app.do('request_variants', { page: page.id, prompt, count: Number(count) })
    onClose()
    frame.setBar(true)
  }
  return (
    <Col w="fill" gap={10} pad={8}>
      <Row w="fill" h={32} gap={4}>
        <Button size="sm" kind="quiet" icon="chevron-left" label="Back" onPress={() => frame.setMenu('main')} />
        <Text size="sm" weight={s.weights.title} grow>A/B design variations</Text>
      </Row>
      <Field label="What to explore">
        <Input focus label="What to explore" placeholder="e.g. Compact table vs visual card grid" value={goal} onChange={setGoal} onEnter={go} />
      </Field>
      <Row w="fill" gap={8}>
        <Choice size="sm" value={count} options={[{ value: '2', label: 'A / B (2)' }, { value: '3', label: 'A / B / C (3)' }]} onChange={setCount} />
        <Space />
        <Button size="sm" kind="primary" icon="columns" onPress={go}>Create</Button>
      </Row>
      {sets.length > 0 && (
        <Col w="fill" gap={4} pad={[4, 0, 0, 0]} border="line" borders="t">
          <Text size="xs" color="muted">{`${sets.length} active set${sets.length === 1 ? '' : 's'} — open Change bar to compare`}</Text>
          <Button size="sm" kind="quiet" icon="eye" onPress={() => { onClose(); frame.setBar(true) }}>Compare active variations</Button>
        </Col>
      )}
    </Col>
  )
}

export function DeletePage({ page, onClose }) {
  return (
    <Col w="fill" gap={12} pad={12}>
      <Col w="fill" gap={4}><Text weight={600}>Delete {page.title}?</Text><Text size="sm" color="muted">What it keeps, such as cards and notes, stays. Undo brings the page back.</Text></Col>
      <Row w="fill" gap={8} justify="end"><Button size="sm" kind="quiet" onPress={onClose}>Keep it</Button><Trusted do={{ delete_page: page.id }} size="sm" kind="danger" label="Delete" /></Row>
    </Col>
  )
}

// For looking at the bar and the menu by themselves.
export default function PageBarPage() {
  const [menu, setMenu] = useState(app.params.chat ? '' : 'main')
  const [open, setOpen] = useState(true)
  const frame = { at: 'board', title: 'Launch board', phone: screen.narrow, menu, setMenu, bar: open, setBar: setOpen, go: app.open, openChat: id => app.open('chat', { chat: id }) }
  return (
    <Col w="fill" minH={screen.height} pad={24} gap={24}>
      <Stack w="hug"><Button iconEnd="chevron-down" onPress={() => setMenu(menu ? '' : 'main')}>Launch board</Button>{menu && <PageMenu frame={frame} />}</Stack>
      <Space />
      {open ? <PageBar frame={frame} chat={app.params.chat} onClose={() => setOpen(false)} /> : <Button onPress={() => setOpen(true)}>Change this page</Button>}
    </Col>
  )
}

// Further pictures for the lab.
export const states = {
  versions: { press: ['Versions', 'Version 2: Renamed to Launch board'] }, rename: { press: ['Rename'] }, icon: { press: ['Icon'] }, 'delete': { press: ['Delete'] },
  answered: { params: { chat: 'c1' }, records: {
    chats: [{ id: 'c1', title: 'Filters', agent: 'claude', status: 'idle', page: 'board', page_title: 'Launch board', at_ms: T }], changes: [{ id: 'g1', chat: 'c1', turn: 'c1.1', page: 'board', title: 'Launch board', did: 'changed' }],
    messages: [{ id: 'c1.1', chat: 'c1', n: 1, role: 'user', text: 'Add a filter by owner' }, { id: 'c1.3', chat: 'c1', n: 3, role: 'agent', status: 'done', text: 'There is a row of owners above the columns now. Press a name to see only their cards.' }] } },
}
