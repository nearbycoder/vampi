// Safety: what agents and services may do, what always asks, whether changes go live, and what was allowed when.
import { ago } from 'kit/words'
import { AskAllow } from 'screens/run'
import { PreviewCard, UnifiedCodeDiff } from 'screens/diff-view'
import { useSettingsPlace, SettingsColumn, SettingGroup, SettingRow, SettingActs, SettingMore, ServiceMark, ModePick, count } from 'screens/settings-parts'

export const page = { title: 'Safety', icon: 'shield', about: 'What may happen without asking you' }

export default function SettingsSafety({ place }) {
  const own = useSettingsPlace(), { go } = place ?? own
  const asks = useRecords('asks', { where: { status: 'pending', kind: 'allow' }, sort: '-at_ms' }), connections = useRecords('connections'), flows = useRecords('flows'), rules = useRecords('rules'), drafts = useRecords('drafts'), grants = useRecords('grants', { sort: '-at_ms' })
  return (
    <SettingsColumn title="Safety" about="Agents read, build and change pages by themselves. What reaches further goes through you, and nobody but you can loosen it.">
      <OpenQuestions asks={asks} />
      <ServiceRights connections={connections.filter(c => c.status !== 'off')} onOpen={id => go('integrations', id)} onAdd={() => go('integrations')} />
      <DataFlows flows={flows} />
      <ChangeRights drafts={drafts} />
      <AlwaysAsks rules={rules} />
      <GrantLog grants={grants} />
    </SettingsColumn>
  )
}

export function OpenQuestions({ asks }) {
  if (!asks.length) return null
  return <SettingGroup title={asks.length === 1 ? 'One question waits for you' : `${asks.length} questions wait for you`}>{asks.map(a => <QuestionRow key={a.id} ask={a} />)}</SettingGroup>
}

export function QuestionRow({ ask: a }) {
  const s = useStyle(), chat = useRecord('chats', a.chat ?? '')
  return (
    <Row w="fill" gap={12} align="start" pad={16}>
      <ServiceMark icon={a.icon} />
      <Col grow gap={12}>
        <Col w="fill" gap={3}>
          <Text weight={s.weights.title}>{a.title}</Text>
          <Text size="sm" color="muted">{[a.service, chat?.title, ago(a.at_ms)].filter(Boolean).join(' · ')}</Text>
        </Col>
        <AskAllow ask={a} />
      </Col>
    </Row>
  )
}

// Each service on one line: what reading and changing in it takes.
export function ServiceRights({ connections, onOpen, onAdd }) {
  return (
    <SettingGroup title="What services may do" about="For all agents and automations. Open one to choose for each of its tools.">
      {!connections.length && <Empty icon="link" title="No service is connected" action={<Button onPress={onAdd}>Add one</Button>}>Agents work with your pages and records only.</Empty>}
      {connections.map(c => <ServiceRight key={c.id} connection={c} onOpen={() => onOpen(c.id)} />)}
    </SettingGroup>
  )
}

// `mixed` when its tools differ; no mode is chosen then.
export function ServiceRight({ connection: c, onOpen }) {
  const rows = useRecords('connections'), tools = useRecords('tools'), [loose, setLoose] = useState('')
  const put = (all, mode) => { tools.where({ connection: c.id, writes: all === 'writes' }).forEach(t => tools.put(t.id, { mode })); rows.put(c.id, { [all]: mode }); setLoose('') }
  const pick = (all, words) => <RightPick words={words} mode={c[all]} label={`${c.title}, ${words.toLowerCase()}`} loosening={loose === all && c[all] !== 'auto'} onChange={m => put(all, m)} onLoosen={() => setLoose(loose === all ? '' : all)} />
  return (
    <SettingRow icon={<ServiceMark icon={c.icon} />} more={false} under open={!!loose && c[loose] !== 'auto'}
      title={<Row w="hug" gap={4} onPress={onOpen} label={`Open ${c.title}`}><Text weight={500} lines={1} hover={{ underline: true }}>{c.title}</Text><Icon name="chevron-right" size={13} color="muted" /></Row>}
      about={c.used ? `Used ${c.used}` : 'Not used yet'} end={<Row wrap gap={screen.narrow ? 12 : 20} w={screen.narrow ? 'fill' : 'hug'} justify={screen.narrow ? 'between' : 'end'}>{pick('reads', 'Read')}{pick('writes', 'Change')}</Row>}>
      <Text size="sm" color="muted">{loose === 'writes' ? `Agents and automations then change things in ${c.title} at any time, in your name.` : `Agents then read anything in ${c.title}. Sending it elsewhere still asks.`}</Text>
      <SettingActs><Trusted do={{ connection: c.id, task: 'mode', all: loose || 'reads', mode: 'auto' }} kind="primary" /><Button kind="quiet" onPress={() => setLoose('')}>Keep asking</Button></SettingActs>
    </SettingRow>
  )
}

export function RightPick({ words, ...rest }) {
  return <Col gap={5}><Text size="xs" color="muted">{rest.mode === 'mixed' ? `${words}, varies by tool` : words}</Text><ModePick {...rest} /></Col>
}

export function DataFlows({ flows }) {
  const rows = useRecords('flows'), [loose, setLoose] = useState('')
  return (
    <SettingGroup title="Between services" about="What came from one service may go to another only when you say so. Pairs that are not here ask.">
      {!flows.length && <SettingRow icon="arrow-right" title="Every pair asks" about="You have not allowed one for good." />}
      {flows.map(f => (
        <SettingRow key={f.id} icon="arrow-right" title={`${f.from_title} to ${f.to_title}`} about={[f.since && `Since ${f.since}`, count(f.uses ?? 0, 'time')].filter(Boolean).join(', ')} more={false} open={loose === f.id && f.mode !== 'auto'}
          end={<ModePick label={`${f.from_title} to ${f.to_title}`} mode={f.mode} loosening={loose === f.id} onChange={m => { rows.put(f.id, { mode: m }); setLoose('') }} onLoosen={() => setLoose(loose === f.id ? '' : f.id)} />}>
          <SettingActs><Trusted do={{ flow: { from: f.from, to: f.to }, mode: 'auto' }} kind="primary" /><Button kind="quiet" onPress={() => setLoose('')}>Keep asking</Button></SettingActs>
        </SettingRow>
      ))}
    </SettingGroup>
  )
}

const KINDS = [
  { id: 'pages', title: 'Pages', about: 'Those you and your agents make', icon: 'layout' },
  { id: 'screens', title: "Vampi's own screens", about: 'The frame, chat, search and settings', icon: 'sidebar' },
  { id: 'styles', title: 'Styles', about: 'Colours, type and the look of every part', icon: 'palette' },
]
export function ChangeRights({ drafts }) {
  const settings = useRecords('settings'), now = settings.get('safety') ?? {}, [loose, setLoose] = useState('')
  return (
    <SettingGroup title="Changes agents make" about="Every change is checked before it shows, and can be undone. As a draft it also waits until you have seen it.">
      {KINDS.map(k => {
        const mode = now[k.id] ?? 'live'
        return (
          <SettingRow key={k.id} icon={k.icon} title={k.title} about={k.about} more={false} under open={loose === k.id && mode === 'draft'}
            end={<Choice size="sm" wide={screen.narrow} value={mode} options={[{ value: 'live', label: 'Go live at once' }, { value: 'draft', label: 'Wait as drafts' }]} onChange={m => { if (m === 'draft') { settings.put('safety', { [k.id]: 'draft' }); setLoose('') } else if (mode !== 'live') setLoose(k.id) }} />}>
            <SettingActs><Trusted do={{ live: k.id }} kind="primary" /><Button kind="quiet" onPress={() => setLoose('')}>Keep drafts</Button></SettingActs>
          </SettingRow>
        )
      })}
      {drafts.map(d => <DraftRow key={d.id} draft={d} />)}
    </SettingGroup>
  )
}

export function DraftDiffPanel({ draft: d }) {
  const [vp, setVp] = useState('desktop')
  const view = vp === 'phone' ? [390, 620] : [1050, 600]
  const maxW = Math.min(screen.width - 64, 680)
  const sideW = screen.narrow ? maxW : Math.max(240, Math.floor((maxW - 12) / 2))
  return (
    <Col w="fill" gap={12}>
      <Row w="fill" gap={8} wrap>
        <Text size="xs" weight={600} color="muted" grow>Live vs @draft preview</Text>
        <Choice size="sm" value={vp} options={[
          { value: 'desktop', label: 'Desktop', icon: 'monitor' },
          { value: 'phone', label: 'Phone', icon: 'phone' },
        ]} onChange={setVp} />
      </Row>
      {screen.narrow ? (
        <Col w="fill" gap={12}>
          <PreviewCard path={d.id} label="Live" w={sideW} view={view} />
          <PreviewCard path={`${d.id}@draft`} label="Draft" tone="accent" w={sideW} view={view} />
        </Col>
      ) : (
        <Grid cols={2} gap={12}>
          <PreviewCard path={d.id} label="Live" w={sideW} view={view} />
          <PreviewCard path={`${d.id}@draft`} label="Draft" tone="accent" w={sideW} view={view} />
        </Grid>
      )}
      <UnifiedCodeDiff diff={d.diff} title={`${d.id} → ${d.id}@draft`} maxH={260} />
    </Col>
  )
}

export function DraftRow({ draft: d }) {
  const s = useStyle(), rows = useRecords('drafts'), [open, setOpen] = useState(false)
  const added = d.added ?? d.diff?.added ?? 0, removed = d.removed ?? d.diff?.removed ?? 0
  return (
    <SettingRow icon="clock" more={false} under open={open}
      title={
        <Row gap={6} wrap>
          <Text weight={s.weights.label} lines={1}>{`Draft of ${d.title}`}</Text>
          {added > 0 && <Badge tone="good">{`+${added}`}</Badge>}
          {removed > 0 && <Badge tone="bad">{`-${removed}`}</Badge>}
        </Row>
      }
      about={`${d.about}. ${d.who}, ${d.when}`}
      end={
        <Button size="sm" kind={open ? 'plain' : 'outline'} icon="columns" onPress={() => setOpen(!open)}>
          {open ? 'Hide diff' : 'Review diff'}
        </Button>
      }>
      {open && <DraftDiffPanel draft={d} />}
      <SettingActs>
        <Trusted do={{ publish: d.id }} kind="primary" />
        <Button icon="eye" onPress={() => app.open(d.id.split('/')[1], { draft: true })}>Look at it</Button>
        <Button kind="quiet" onPress={() => rows.remove(d.id)}>Discard</Button>
      </SettingActs>
    </SettingRow>
  )
}

export function AlwaysAsks({ rules }) {
  const own = rules.filter(r => !r.fixed), fixed = rules.filter(r => r.fixed)
  return (
    <SettingGroup title="What always asks" about="Whatever else is allowed.">
      {own.map(r => <RuleRow key={r.id} rule={r} />)}
      {fixed.length > 0 && (
        <Col w="fill" gap={12} pad={16}>
          <Row gap={8}><Icon name="lock" size={14} color="muted" /><Text size="sm" color="muted">These cannot be turned off</Text></Row>
          <Grid minCol={screen.narrow ? 280 : 260} gap={[24, 8]}>{fixed.map(r => <Text key={r.id} size="sm">{r.title}</Text>)}</Grid>
        </Col>
      )}
    </SettingGroup>
  )
}

export function RuleRow({ rule: r }) {
  const rows = useRecords('rules'), [loose, setLoose] = useState(false)
  return (
    <SettingRow icon={r.icon} title={r.title} about={r.about} more={false} open={loose && r.on}
      end={<Switch label={r.title} checked={r.on} onChange={on => { if (on) { rows.put(r.id, { on: true }); setLoose(false) } else setLoose(!loose) }} />}>
      <SettingActs><Trusted do={{ rule: r.id, on: false }} /><Button kind="quiet" onPress={() => setLoose(false)}>Keep it on</Button></SettingActs>
    </SettingRow>
  )
}

export function GrantLog({ grants }) {
  const [sort, setSort] = useState('always'), [find, setFind] = useState(''), [more, setMore] = useState(false)
  const words = find.trim().toLowerCase()
  const matches = g => !words || [g.words, g.service, g.from, g.device, g.when].filter(Boolean).join(' ').toLowerCase().includes(words)
  const hits = grants.filter(g => (sort === 'all' || (g.for === 'always' && g.on)) && matches(g)), shown = more ? hits.slice(0, 200) : hits.slice(0, 6)
  return (
    <SettingGroup title="What you allowed" action={grants.length > 0 && <Choice size="sm" value={sort} options={[{ value: 'always', label: 'In force' }, { value: 'all', label: 'All' }]} onChange={v => { setSort(v); setMore(false) }} />}>
      {grants.length > 0 && (
        <Col w="fill" pad={[12, 16]}>
          <Input icon="search" value={find} onChange={v => { setFind(v); setMore(false) }} placeholder="Filter permissions by service, action, or device"
            end={find && <Button size="sm" kind="quiet" icon="close" label="Clear grant filter" onPress={() => setFind('')} />} />
        </Col>
      )}
      {!hits.length && (
        <Empty icon={words ? 'search' : 'history'}
          title={words ? `No permissions match "${find.trim()}"` : grants.length ? 'Nothing is allowed for good' : 'You have allowed nothing yet'}
          action={words ? (
            <Row gap={8}>
              <Button size="sm" kind="plain" onPress={() => setFind('')}>Clear search</Button>
              {sort === 'always' && <Button size="sm" kind="quiet" onPress={() => setSort('all')}>Search all history</Button>}
            </Row>
          ) : undefined}>
          {words ? 'Try another service, action, or device name.' : 'Each answer you give is kept here with its time and device.'}
        </Empty>
      )}
      {shown.map(g => <GrantRow key={g.id} grant={g} />)}
      {shown.length < hits.length && <SettingMore onPress={() => setMore(true)}>{`Show ${hits.length - shown.length} more`}</SettingMore>}
    </SettingGroup>
  )
}

export function GrantRow({ grant: g }) {
  const rows = useRecords('grants'), good = g.for === 'always'
  return (
    <SettingRow icon={g.icon} title={g.words} about={[g.when, g.from, `on ${g.device}`].filter(Boolean).join(', ')}
      end={good && g.on ? <Button size="sm" onPress={() => rows.put(g.id, { on: false })} label={`Take back: ${g.words}`}>Take back</Button> : good ? 'Taken back' : 'Once'} />
  )
}

const NOW = Date.UTC(2026, 11, 23, 9, 41)
const G = (id, words, service, icon, from, when, ago, f) => ({ id, words, service, icon, from, device: 'MacBook', when, at_ms: NOW - ago * 36e5, for: 'always', on: true, ...f })
const FIXED = (...l) => l.map((title, i) => ({ id: 'f' + i, title, fixed: true, on: true }))
export const samples = {
  asks: [{ id: 'q1', title: 'Post a message to #launch in Slack', detail: '"The build is green. We ship at 15:00."', service: 'Slack', icon: 'hash', chat: 'c2', kind: 'allow', status: 'pending', at_ms: 1798018860000 - 12e4, options: [{ id: 'once', name: 'Allow once' }, { id: 'no', name: 'Do not allow' }, { id: 'always', name: 'Always allow', always: true }] }],
  chats: [{ id: 'c2', title: 'Launch checklist' }],
  connections: [
    { id: 'linear', title: 'Linear', icon: 'layers', status: 'ready', reads: 'auto', writes: 'mixed', used: '4 minutes ago' }, { id: 'gmail', title: 'Gmail', icon: 'mail', status: 'ready', reads: 'ask', writes: 'ask', used: 'yesterday' },
    { id: 'slack', title: 'Slack', icon: 'hash', status: 'ready', tools: 12, reads: 'auto', writes: 'ask', used: '2 minutes ago' }, { id: 'postgres', title: 'Postgres', icon: 'database', status: 'failed', reads: 'auto', writes: 'off' },
  ],
  tools: [{ id: 'linear/create_issue', connection: 'linear', name: 'create_issue', writes: true, mode: 'auto' }],
  flows: [{ id: 'f1', from: 'linear', from_title: 'Linear', to: 'slack', to_title: 'Slack', mode: 'auto', since: '2 December', uses: 14 }, { id: 'f2', from: 'gmail', from_title: 'Gmail', to: 'linear', to_title: 'Linear', mode: 'ask', since: '', uses: 3 }],
  settings: [{ id: 'safety', pages: 'live', screens: 'draft', styles: 'live' }],
  drafts: [{
    id: 'screens/home', title: 'Home', who: 'Claude Code', when: '20 minutes ago', about: 'Shows the calendar above the pages',
    added: 2, removed: 1,
    diff: {
      added: 2, removed: 1, unchanged: 4,
      text: '@@ -12,4 +12,5 @@\n export default function Home() {\n-  return <PageGrid pages={pages} />\n+  return <Col gap={16}>\n+    <CalendarStrip />\n+    <PageGrid pages={pages} />',
      hunks: [{
        old_start: 12, old_count: 4, new_start: 12, new_count: 5, header: '@@ -12,4 +12,5 @@',
        lines: [
          { kind: ' ', old_line: 12, new_line: 12, text: 'export default function Home() {' },
          { kind: '-', old_line: 13, new_line: 0, text: '  return <PageGrid pages={pages} />' },
          { kind: '+', old_line: 0, new_line: 13, text: '  return <Col gap={16}>' },
          { kind: '+', old_line: 0, new_line: 14, text: '    <CalendarStrip />' },
          { kind: ' ', old_line: 14, new_line: 15, text: '    <PageGrid pages={pages} />' },
        ],
      }],
    },
  }],
  rules: [{ id: 'people', title: 'Messages to other people', about: 'Mail, chat and comments, also from automations', icon: 'send', on: true }, { id: 'public', title: 'Making something public', about: 'Sharing a file, publishing a site', icon: 'globe', on: true }, ...FIXED('Spending or moving money', 'Deleting in a connected service', 'Installing, updating or removing an agent', 'Signing in, keys and codes', 'Pairing or removing a device', 'Putting an older version or a copy back')],
  grants: [
    G('g1', 'Create issue in Linear', 'Linear', 'check', 'Settings', 'Today at 09:12', 0.5), G('g2', 'Send data from Linear to Slack', 'Slack', 'arrow-right', 'Standup notes', '2 December', 500), G('g3', 'Run Morning brief on weekdays at 08:00', '', 'clock', 'Automations', '1 December', 530, { device: 'Pixel 9' }),
    G('g4', 'Create a draft in Gmail', 'Gmail', 'mail', 'Draft replies', 'Yesterday at 18:30', 15, { for: 'once' }), G('g5', 'Delete a label in Gmail', 'Gmail', 'mail', 'Tidy my inbox', '19 December', 90, { on: false }), G('g6', 'Update issue VAM-212', 'Linear', 'check', 'Fix the login page', 'Yesterday at 11:04', 22, { for: 'once' }),
  ],
}
export const states = {
  'nothing connected or allowed': { records: { asks: [], connections: [], flows: [], drafts: [], grants: [], settings: [] } },
  'loosening three things': { press: ['Slack, change: Without asking', 'Gmail to Linear: Without asking', 'Messages to other people'] },
  'live again, and the draft': { press: ['Go live at once', 'Review diff', 'All'], records: { settings: [{ id: 'safety', pages: 'draft', screens: 'draft', styles: 'live' }] } },
}
