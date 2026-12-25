// Data: what changed and taking it back, earlier versions, import/export, and copies of everything.
import { useMachine, SettingsColumn, SettingGroup, SettingRow, SettingActs, SettingLine, SettingMore, SettingAsk, sizeWords, count } from 'screens/settings-parts'

export const page = { title: 'Data', icon: 'database', about: 'Activity, versions, import/export, copies' }

const SORTS = { page: 'layout', screen: 'sidebar', style: 'palette' }

export default function SettingsData() {
  const machine = useMachine(), changes = useRecords('changes', { sort: '-at_ms' }), modules = useRecords('modules'), copies = useRecords('copies', { sort: '-at_ms' })
  return (
    <SettingsColumn title="Data" about={`All of it is on ${machine.name}, in one file that only you can read.`}>
      <SpaceUsed machine={machine} />
      <Activity changes={changes} />
      <History modules={modules} />
      <ImportExport modules={modules} machine={machine} />
      <Copies copies={copies} machine={machine} />
      <OffsiteBackups />
      <Limits />
    </SettingsColumn>
  )
}

export function SpaceUsed({ machine: m }) {
  const s = useStyle(), space = m.space ?? [], sum = space.reduce((a, p) => a + p.bytes, 0), ink = i => s.chart[(i + 1) % s.chart.length]
  if (!sum) return null
  return (
    <SettingGroup>
      <Col w="fill" gap={14} pad={16}>
        <Row w="fill" gap={12} align="end">
          <Text size="xl" weight={600} grow minW={Math.ceil(s.sizes.xl * 3.8)}>{sizeWords(sum)}</Text>
          <Text size="sm" color="muted" align="end">{[count(m.records ?? 0, 'record'), count(m.chats ?? 0, 'chat'), count(m.pages ?? 0, 'page')].join(', ').toLowerCase()}</Text>
        </Row>
        <Draw w="fill" h={8} label={space.map(p => `${p.name} ${sizeWords(p.bytes)}`).join(', ')}>
          {({ w }) => { let x = 0; return space.map((p, i) => { const wide = Math.max(3, p.bytes / sum * (w - (space.length - 1) * 2)), at = x; x += wide + 2; return <Rect key={p.name} x={at} y={0} w={wide} h={8} r={2} fill={ink(i)} /> }) }}
        </Draw>
        <Row w="fill" gap={16} wrap>{space.map((p, i) => <Row key={p.name} w="hug" gap={7}><Col w={7} h={7} radius={2} bg={ink(i)} /><Text size="sm">{p.name}</Text><Text size="sm" color="muted">{sizeWords(p.bytes)}</Text></Row>)}</Row>
      </Col>
    </SettingGroup>
  )
}

export function Activity({ changes }) {
  const [sort, setSort] = useState('all'), [find, setFind] = useState(''), [most, setMost] = useState(8), words = find.trim().toLowerCase()
  const hits = changes.filter(c => (sort === 'all' || c.sort === sort) && (!words || `${c.title} ${c.text ?? ''} ${c.of} ${c.who}`.toLowerCase().includes(words))), shown = hits.slice(0, most)
  const days = [...new Set(shown.map(c => c.day))]
  return (
    <SettingGroup plain title="Activity" about="What you and your agents changed. Taking one back leaves the later ones as they are.">
      {!changes.length ? <SettingGroup><Empty icon="history" title="Nothing has changed yet">You can take back each change listed here.</Empty></SettingGroup> : (
        <Col w="fill" gap={12}>
          {screen.narrow && <Input icon="search" value={find} onChange={setFind} placeholder="Find a change" />}
          <Row w="fill" gap={8}>
            {!screen.narrow && <Input grow icon="search" value={find} onChange={setFind} placeholder="Find a change" />}
            <Choice value={sort} options={[{ value: 'all', label: 'All' }, { value: 'you', label: 'You' }, { value: 'agent', label: 'Agents' }, { value: 'automation', label: 'Automations' }]} onChange={v => { setSort(v); setMost(8) }} />
          </Row>
          {!hits.length && <Text size="sm" color="muted">No change fits that.</Text>}
          {days.map(day => <ActivityDay key={day} day={day} changes={shown.filter(c => c.day === day)} />)}
          {shown.length < hits.length && <Button kind="quiet" wide onPress={() => setMost(most + 30)}>{`Show ${Math.min(30, hits.length - shown.length)} more`}</Button>}
        </Col>
      )}
    </SettingGroup>
  )
}

export function ActivityDay({ day, changes }) {
  return <Col w="fill" gap={8} pad={[4, 0, 0, 0]}><Text size="sm" color="muted">{day}</Text><SettingGroup>{changes.map(c => <ChangeRow key={c.id} change={c} />)}</SettingGroup></Col>
}

const DID = { made: ['plus', 'Added'], changed: ['edit', 'Changed'], removed: ['trash', 'Deleted'] }
export function ChangeRow({ change: c }) {
  const rows = useRecords('changes'), what = c.text || c.title, [icon, did] = DID[c.did] ?? DID.changed, line = `${did} by ${c.who === 'You' ? 'you' : c.who} in ${c.text ? c.title : c.of}, ${c.when}`
  return (
    <SettingRow icon={icon} title={<Text weight={500} color={c.undone ? 'muted' : 'text'} strike={c.undone}>{what}</Text>} about={c.trouble || line} tone={c.trouble ? 'bad' : undefined}
      end={c.undone ? <Button size="sm" icon="redo" label={`Bring back: ${what}`} onPress={() => rows.put(c.id, { undone: false })}>Bring back</Button> : c.clear ? <Button size="sm" icon="undo" label={`Undo: ${what}`} onPress={() => rows.put(c.id, { undone: true })}>Undo</Button> : screen.narrow ? undefined : 'Changed again since'} />
  )
}

// Everything that has earlier versions. What differs from how it came with Vampi is first.
export function History({ modules }) {
  const [open, setOpen] = useState(''), [find, setFind] = useState(''), [all, setAll] = useState(false), words = find.trim().toLowerCase()
  const order = [...modules].sort((a, b) => (b.differs || b.gone ? 1 : 0) - (a.differs || a.gone ? 1 : 0)), hits = order.filter(m => !words || m.title.toLowerCase().includes(words)), shown = all || words ? hits : hits.slice(0, 5)
  if (!modules.length) return null
  return (
    <SettingGroup title="Versions" about="Pages, screens and styles keep their last thirty. Your records are not part of them.">
      {modules.length > 8 && <Row w="fill" pad={12}><Input icon="search" value={find} onChange={setFind} placeholder={`Find among ${modules.length}`} /></Row>}
      {shown.map(m => <ModuleRow key={m.id} module={m} open={open === m.id} onPress={() => setOpen(open === m.id ? '' : m.id)} />)}
      {shown.length < hits.length && <SettingMore onPress={() => setAll(true)}>{`Show all ${hits.length}`}</SettingMore>}
    </SettingGroup>
  )
}

export function ModuleRow({ module: m, open, onPress }) {
  return (
    <SettingRow icon={SORTS[m.sort] ?? 'file'} title={m.title} label={`Versions of ${m.title}`} open={open} onPress={onPress} about={m.gone ? 'Deleted' : m.ships ? (m.differs ? 'Came with Vampi, changed since' : 'As it came with Vampi') : m.sort === 'page' ? 'Your page' : 'Made here'}
      end={`${count(m.count, 'version')}${screen.narrow ? '' : `, ${m.when}`}`}>
      <VersionList of={m} />
    </SettingRow>
  )
}

export function VersionList({ of: m }) {
  const versions = useRecords('versions', { where: { of: m.id }, sort: '-n' }), [pick, setPick] = useState(0), [most, setMost] = useState(6)
  return (
    <Col w="fill" gap={12}>
      {!versions.length && <Text size="sm" color="muted">Its earlier versions are not here.</Text>}
      <Col w="fill">{versions.slice(0, most).map(v => <VersionRow key={v.id} version={v} of={m} open={pick === v.n} onPress={() => setPick(pick === v.n ? 0 : v.n)} />)}</Col>
      <Row w="fill" gap={8} wrap>
        {m.ships && (m.differs || m.gone) && <Trusted do={{ restore: m.id, version: 0 }} />}
        {versions.length > most && <Button kind="quiet" onPress={() => setMost(30)}>{`${versions.length - most} earlier`}</Button>}
      </Row>
    </Col>
  )
}

export function VersionRow({ version: v, of: m, open, onPress }) {
  const s = useStyle()
  return (
    <Col w="fill" border="line" borders="l" borderW={2} pad={[0, 0, 0, 12]}>
      <Row w="fill" gap={12} minH={s.control.h + 10} pad={[8, 6]} radius="control" onPress={v.now ? undefined : onPress} hover={v.now ? undefined : { bg: 'raised' }} label={`Version ${v.n}`}>
        <Text size="sm" mono color="muted" minW={22}>{v.n}</Text>
        <Col grow gap={1}><Text size="sm" weight={500} lines={open ? undefined : 1}>{v.about}</Text><Text size="sm" color="muted" lines={1}>{`${v.who}, ${v.when}`}</Text></Col>
        {!screen.narrow && <Text size="xs" mono><Text color="good">{v.more ? `+${v.more}` : ''}</Text><Text color="bad">{v.less ? `  -${v.less}` : ''}</Text></Text>}
        {v.now && <Badge>In use</Badge>}
      </Row>
      {open && !v.now && <Row w="fill" gap={8} pad={[4, 8, 12, screen.narrow ? 8 : 42]} wrap enter="fade"><Trusted do={{ restore: m.id, version: v.n }} kind="primary" />{m.sort === 'page' && <Button kind="quiet" icon="eye" onPress={() => app.open(m.id.split('/')[1], { version: v.n })}>Look at it</Button>}</Row>}
    </Col>
  )
}

const IMPORT_FORMATS = [
  { value: 'csv', label: 'CSV' },
  { value: 'json', label: 'JSON' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'ics', label: 'ICS' },
]

const FORMAT_HINTS = {
  csv: 'id,title,status\nt1,Ship release,open',
  json: '[{"id":"t1","title":"Ship release","status":"open"}]',
  markdown: '- [ ] Ship release\n- [x] Verify tests',
  ics: 'BEGIN:VCALENDAR\nBEGIN:VEVENT\nSUMMARY:Launch\nEND:VEVENT\nEND:VCALENDAR',
}

export const exportUrlFor = (kind, format = 'json') => {
  const safeKind = String(kind ?? '').trim().replace(/^\/+|\/+$/g, '').replace(/[^a-zA-Z0-9_./-]/g, '')
  const safeFmt = String(format || 'json').replace(/[^a-zA-Z0-9_-]/g, '')
  return safeKind ? `/api/export/${safeKind}?format=${safeFmt}` : ''
}

export function ImportExport({ modules, machine }) {
  const s = useStyle()
  const pageKinds = modules.filter(m => m.sort === 'page' && !m.gone).map(m => ({ id: m.id.replace(/^pages\//, ''), title: m.title }))
  const [kind, setKind] = useState(pageKinds[0]?.id || 'tasks')
  const [format, setFormat] = useState('csv')
  const [raw, setRaw] = useState('')
  const [feedback, setFeedback] = useState(null)

  const cleanKind = kind.trim().replace(/^\/+|\/+$/g, '')
  const expPath = cleanKind ? exportUrlFor(cleanKind, format) : ''

  const runImport = () => {
    if (!cleanKind || !raw.trim()) return
    app.do('import', { kind: cleanKind, format, data: raw })
    setFeedback({ tone: 'good', text: `Imported ${format.toUpperCase()} data into "${cleanKind}".` })
    app.notify(`Imported into ${cleanKind}`)
  }

  return (
    <SettingGroup title="Import & Export" about="Bring records in from CSV, JSON, Markdown, or ICS, or download any user kind in one click.">
      <Col w="fill" gap={14} pad={16}>
        <Row w="fill" gap={10} wrap={screen.narrow} align="end">
          <Field label="Target kind or page" grow>
            <Input
              value={kind}
              onChange={v => { setKind(v); if (feedback) setFeedback(null) }}
              placeholder="tasks or board/cards"
              label="Target kind"
            />
          </Field>
          <Field label="Format" w={screen.narrow ? 'fill' : 'hug'}>
            <Choice size="sm" wide={screen.narrow} value={format} options={IMPORT_FORMATS} onChange={v => { setFormat(v); if (feedback) setFeedback(null) }} />
          </Field>
        </Row>
        {pageKinds.length > 0 && (
          <Row w="fill" gap={6} wrap>
            <Text size="xs" color="muted">Pages:</Text>
            {pageKinds.slice(0, 6).map(p => (
              <Button key={p.id} size="sm" kind={cleanKind === p.id ? 'plain' : 'quiet'} onPress={() => { setKind(p.id); if (feedback) setFeedback(null) }}>{p.title}</Button>
            ))}
          </Row>
        )}
        <Field label="Paste data to import">
          <Input
            lines={4}
            mono
            value={raw}
            onChange={v => { setRaw(v); if (feedback) setFeedback(null) }}
            placeholder={FORMAT_HINTS[format] ?? FORMAT_HINTS.csv}
            label="Paste import data"
          />
        </Field>
        <Row w="fill" gap={8} wrap>
          <Button kind="primary" size="sm" icon="upload" off={!cleanKind || !raw.trim()} onPress={runImport}>Import data</Button>
          {raw.trim().length > 0 && <Button kind="quiet" size="sm" onPress={() => { setRaw(''); setFeedback(null) }}>Clear</Button>}
        </Row>
        {feedback && (
          <Row w="fill" gap={8} pad={[10, 8]} radius="control" bg="good/10" border="good/35" borderW={s.line} enter="fade">
            <Icon name="check" size={15} color="good" />
            <Text size="sm" grow>{feedback.text}</Text>
          </Row>
        )}
      </Col>
      <Col w="fill" gap={12} pad={16}>
        <Row w="fill" gap={8} align="center">
          <Icon name="download" size={16} color="muted" />
          <Col grow gap={1}>
            <Text size="sm" weight={500}>1-click export</Text>
            <Text size="xs" color="muted">{cleanKind ? `Download "${cleanKind}" directly from the authenticated export endpoint.` : 'Enter a user kind above to export.'}</Text>
          </Col>
        </Row>
        {expPath && <SettingLine>{expPath}</SettingLine>}
        <Row w="fill" gap={6} wrap>
          {IMPORT_FORMATS.map(f => (
            <Button
              key={f.value}
              size="sm"
              kind={f.value === format ? 'plain' : 'quiet'}
              icon="download"
              off={!cleanKind}
              label={`Export ${cleanKind || 'kind'} as ${f.label}`}
              onPress={() => {
                const href = machine?.address ? `${String(machine.address).replace(/\/+$/, '')}${exportUrlFor(cleanKind, f.value)}` : exportUrlFor(cleanKind, f.value)
                app.link(href)
              }}
            >{`Export ${f.label}`}</Button>
          ))}
        </Row>
      </Col>
    </SettingGroup>
  )
}

const OFFSITE_TARGETS = [
  { icon: 'cloud', title: 'S3 / R2 / Backblaze B2', about: 'AWS SigV4 signed uploads to any S3-compatible bucket.' },
  { icon: 'folder', title: 'Cloud Folder', about: 'Encrypted .vampibk files in a synced folder (iCloud, Dropbox, Syncthing).' },
  { icon: 'git-merge', title: 'Git Remote', about: 'Encrypted backup snapshots pushed to a private Git repository.' },
]

export function OffsiteBackups() {
  return (
    <SettingGroup title="Off-site encrypted backups" about="Sealed on this machine before upload. Encryption keys and target credentials live only in private server metadata and are never exposed to pages.">
      <SettingRow
        icon="shield"
        title="Client-side authenticated encryption"
        about="VAMPIBK1 chunked ChaCha20-Poly1305 AEAD with HKDF-SHA256 / Argon2id key derivation."
        end={<Badge tone="good">VAMPIBK1 · ChaCha20-Poly1305</Badge>}
        under
      />
      {OFFSITE_TARGETS.map(t => (
        <SettingRow key={t.title} icon={t.icon} title={t.title} about={t.about} />
      ))}
      <Col w="fill" gap={12} pad={16}>
        <Text size="sm" color="muted">Secret keys are never displayed in records. To restore an encrypted off-site copy on a new machine, pass it to the server at startup:</Text>
        <SettingLine>vampi --from /path/to/backup.vampibk</SettingLine>
        <SettingAsk placeholder="Configure an S3, R2, B2, Cloud Folder, or Git Remote target…" ask={w => `Set up encrypted off-site backups: ${w}`} button="Set up" />
      </Col>
    </SettingGroup>
  )
}

export function Copies({ copies, machine }) {
  const settings = useRecords('settings'), now = settings.get('copies') ?? { every: 'day', keep: 7 }, [open, setOpen] = useState(''), failed = copies[0]?.why, back = copies[0]?.back
  return (
    <SettingGroup title="Copies" about="A copy is everything in one file: pages, records, chats and stored keys. Keep it as private as the original." action={!screen.narrow && <Trusted do={{ copy: true }} size="sm" />}>
      {failed && <Row w="fill" gap={10} pad={16} align="start"><Icon name="alert" size={17} color="bad" /><Col grow gap={2}><Text weight={500}>{back ? 'Nothing was put back' : 'The last copy failed'}</Text><Text size="sm" color="muted">{failed}</Text></Col></Row>}
      <SettingRow icon="repeat" title="By itself" under about={now.every === 'never' ? 'Only when you make one' : `At night. The newest ${now.keep} stay, and all you made`} end={<Choice size="sm" wide={screen.narrow} value={now.every} options={[{ value: 'day', label: 'Every day' }, { value: 'week', label: 'Every week' }, { value: 'never', label: 'Never' }]} onChange={every => settings.put('copies', { every })} />} />
      {screen.narrow && <Row w="fill" pad={16}><Trusted do={{ copy: true }} w="fill" /></Row>}
      {copies.filter(c => !c.why).slice(0, 40).map(c => (
        <SettingRow key={c.id} icon="archive" title={c.when} label={`Copy of ${c.when}`} about={c.auto ? 'Made by itself' : c.update ? 'Made before an update' : c.before ? 'Made before a copy was put back' : 'Made by you'} end={sizeWords(c.bytes)} open={open === c.id} onPress={() => setOpen(open === c.id ? '' : c.id)}>
          <SettingLine>{c.path}</SettingLine>
          <Text size="sm" color="muted">{`Putting it back replaces everything on ${machine.name}. What there is now is copied first, so you can return to it.`}</Text>
          <SettingActs><Trusted do={{ restore: `copies/${c.id}` }} kind="danger" /></SettingActs>
        </SettingRow>
      ))}
      {!copies.length && <Empty icon="archive" title="No copies yet" />}
    </SettingGroup>
  )
}

const mb = n => n >= 1024 ? `${n / 1024} GB` : `${n} MB`
const LIMITS = [
  { name: 'all_mb', title: 'Everything together', about: 'Records, chats and versions of pages', words: mb, picks: [1024, 4096, 16384, 65536] },
  { name: 'page_mb', title: 'One page', about: 'All records that belong to it', words: mb, picks: [64, 256, 1024, 4096] },
  { name: 'kind_mb', title: 'One kind of records', about: 'For example all tasks', words: mb, picks: [16, 64, 100] },
  { name: 'history_mb', title: 'Changes to undo', about: 'The oldest go first. Versions of pages stay', words: mb, picks: [256, 1024, 4096, 16384] },
  { name: 'asks_hour', title: 'Prompts', about: 'From each device', words: n => `${n} an hour`, picks: [50, 200, 1000, 5000] },
  { name: 'runs_hour', title: 'Automations', about: 'How often each may run', words: n => `${n} an hour`, picks: [20, 60, 600, 3600] },
  { name: 'calls_minute', title: 'What agents do', about: 'Tool calls of each agent', words: n => `${n} a minute`, picks: [120, 600, 3000, 10000] },
]

export function Limits() {
  const settings = useRecords('settings'), now = settings.get('limits'), [open, setOpen] = useState('')
  if (!now) return null
  return (
    <SettingGroup title="Limits" about="They keep one page or agent from filling this machine or keeping it busy.">
      {LIMITS.map(l => (
        <SettingRow key={l.name} title={l.title} about={l.about} end={l.words(now[l.name])} open={open === l.name} onPress={() => setOpen(open === l.name ? '' : l.name)}>
          <SettingActs>
            {l.picks.filter(n => n !== now[l.name]).map(n => n < now[l.name]
              ? <Button key={n} size="sm" onPress={() => settings.put('limits', { [l.name]: n })}>{`Lower to ${l.words(n)}`}</Button>
              : <Trusted key={n} do={{ limit: l.name, to: n }} size="sm" />)}
          </SettingActs>
        </SettingRow>
      ))}
    </SettingGroup>
  )
}

const NOW = Date.UTC(2026, 11, 23, 9, 41)
let n = 120
const CH = (what, of, who, sort, did, when, day, ago, f) => ({ id: String(n--), ...(sort === 'agent' ? { title: of, text: what, of: 'Pages' } : { title: what, of }), who, sort, did, when, day, at_ms: NOW - ago * 6e4, clear: true, ...f })
const V = (of, k, who, when, about, more, less, f) => ({ id: `${of}@${k}`, of, n: k, who, when, about, more, less, ...f })
const M = (id, title, sort, k, when, f) => ({ id, title, sort, count: k, when, ...f })
export const samples = {
  machine: [{ id: 'here', name: 'Studio', records: 4812, chats: 63, pages: 21, space: [{ name: 'Records', bytes: 18.4e6 }, { name: 'Chats', bytes: 11.2e6 }, { name: 'Pictures', bytes: 42e6 }, { name: 'Versions', bytes: 3.1e6 }] }],
  settings: [{ id: 'copies', every: 'day', keep: 7 }, { id: 'limits', kind_mb: 64, page_mb: 256, all_mb: 4096, history_mb: 1024, asks_hour: 200, runs_hour: 60, calls_minute: 600 }],
  changes: [
    CH('Shows the calendar above the pages', 'Home', 'Claude Code', 'agent', 'changed', '09:21', 'Today', 20), CH('Renew the passport', 'Tasks', 'You', 'you', 'made', '09:02', 'Today', 39), CH('Today', 'Briefing', 'Morning brief', 'automation', 'changed', '08:00', 'Today', 101, { clear: false }), CH('Old invoices', 'Money', 'You', 'you', 'removed', '07:48', 'Today', 113, { undone: true }),
    CH('Filters by person and by label', 'Board', 'Codex', 'agent', 'changed', '18:12', 'Yesterday', 930), CH('Sourdough, second try', 'Recipes', 'You', 'you', 'made', '17:40', 'Yesterday', 960), CH('Paper', 'Look', 'You', 'you', 'changed', '12:15', 'Yesterday', 1290), CH('A page for the trip to Porto', 'Pages', 'Claude Code', 'agent', 'made', '10:03', 'Yesterday', 1420), CH('Budget for January', 'Money', 'You', 'you', 'changed', '09:30', 'Yesterday', 1450),
  ],
  modules: [
    M('screens/home', 'Home', 'screen', 4, '20 minutes ago', { ships: true, differs: true }), M('pages/board', 'Board', 'page', 12, 'yesterday'), M('pages/money', 'Money', 'page', 9, '19 December'), M('styles/night', 'Night', 'style', 2, '2 December', { ships: true, differs: true }), M('pages/briefing', 'Briefing', 'page', 3, '1 December'), M('screens/chat', 'Chat', 'screen', 1, '4 November', { ships: true }), M('pages/porto', 'Porto', 'page', 1, 'yesterday'),
  ],
  versions: [
    V('screens/home', 4, 'Claude Code', '20 minutes ago', 'Show my calendar above the pages', 18, 3, { now: true }), V('screens/home', 3, 'Claude Code', '18 December', 'Two columns of pages, and the most used first', 12, 9), V('screens/home', 2, 'You', '2 December', 'Title taken away', 0, 1), V('screens/home', 1, 'Vampi 0.6', '4 November', 'As it came', 61, 0),
    ...Array.from({ length: 12 }, (_, i) => V('pages/board', 12 - i, i % 3 ? 'Claude Code' : 'Codex', `${22 - i} December`, ['Filters by person and by label', 'Cards show how long they have waited', 'A column for review', 'Counts on every column'][i % 4], 8 + i * 3, i, i ? {} : { now: true })),
  ],
  copies: [['c3', 'today at 03:00', 6.7, 74.7e6, true], ['c2', 'yesterday at 03:00', 30.7, 74.1e6, true], ['c1', '19 December at 16:22', 113, 71e6, false]].map(([id, when, h, bytes, auto]) => ({ id, when: when[0].toUpperCase() + when.slice(1), at_ms: NOW - h * 36e5, bytes, auto, path: `/home/ana/vampi/copies/vampi-${id}.db` })),
}
export const states = {
  'versions open': { press: ['Versions of Home', 'Version 3'] }, 'a long history and a copy': { press: ['Versions of Board', 'Version 9', 'Copy of Yesterday at 03:00'] },
  'a limit': { press: ['One page'] }, 'only automations': { press: ['Automations'] }, 'nothing yet': { records: { changes: [], modules: [], versions: [], copies: [], machine: [{ id: 'here', name: 'Studio' }] } },
  'an undo was refused': { records: { changes: samples.changes.map((c, i) => i ? c : { ...c, trouble: 'Home was changed again since. Go back to an earlier version instead.' }) } },
  'nothing was put back': { records: { copies: [{ id: 'c4', at_ms: NOW, when: 'Today at 09:40', back: true, why: 'The copy vampi-1766300580.db cannot be used: it is damaged' }, { id: 'c5', at_ms: NOW - 1, when: 'Today at 09:39', bytes: 74.7e6, before: true, path: '/home/ana/vampi/copies/vampi-c5-before.db' }, ...samples.copies] } },
  'a copy failed': { records: { copies: [{ id: 'c4', at_ms: NOW, when: 'Today at 09:40', why: 'No space left on Studio. The copy needs 75 MB.' }, ...samples.copies] } },
}
