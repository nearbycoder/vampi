// Integrations: what is connected, the services to add, one of them, and a server of one's own.
import { useSettingsPlace, useMachine, SettingsColumn, SettingGroup, SettingRow, SettingStatus, SettingNote, SettingActs, SettingFact, SettingLine, SettingMore, ServiceMark, ModePick, count } from 'screens/settings-parts'

export const page = { title: 'Integrations', icon: 'link', about: 'Connect other software' }

const GROUPS = ['Work', 'Mail and chat', 'Files', 'Code', 'Data', 'Hosting', 'Design and web', 'Business', 'Search']
const STATES = {
  ready: { words: 'Connected', tone: 'good' }, connecting: { words: 'Connecting', busy: true }, key: { words: 'Key needed', tone: 'warn' }, sign_in: { words: 'Sign in needed', tone: 'warn' },
  refused: { words: 'Key not accepted', tone: 'bad' }, failed: { words: 'Does not answer', tone: 'bad' }, off: { words: 'Off', tone: 'muted/50' },
}
export const connectionState = c => STATES[c.status] ?? STATES.off

export default function SettingsIntegrations({ place }) {
  const own = useSettingsPlace(), { item, go } = place ?? own
  const connections = useRecords('connections'), catalog = useRecords('catalog'), machine = useMachine()
  const back = () => go('integrations'), open = id => go('integrations', id)
  if (item === 'new') return <OwnServer connections={connections} machine={machine} onBack={back} onOpen={open} />
  const c = connections.get(item), entry = catalog.get(item)
  if (c) return <Connection connection={c} machine={machine} onBack={back} />
  if (entry) return <CatalogEntry entry={entry} machine={machine} onBack={back} />
  return (
    <SettingsColumn title="Integrations" about="Connect the software you already use. Agents then work in it for you, and ask before they change anything there.">
      <ConnectionList connections={connections} onOpen={open} />
      <Catalog entries={catalog.filter(e => !connections.get(e.id))} onOpen={open} />
    </SettingsColumn>
  )
}

export function toolSummaryOf(c, connTools = []) {
  const total = connTools.length > 0 ? Math.max(c.tools ?? 0, connTools.length) : (c.tools ?? 0)
  if (total <= 0) return 'No tools'
  const auto = connTools.length > 0
    ? connTools.filter(t => t.mode === 'auto').length
    : (c.auto_tools ?? (c.reads === 'auto' && c.writes === 'auto' ? total : 0))
  return `${total} ${total === 1 ? 'tool' : 'tools'} · ${auto} auto`
}

export function ConnectionList({ connections, onOpen }) {
  const tools = useRecords('tools')
  const order = c => ({ refused: 0, failed: 0, key: 1, sign_in: 1, connecting: 2, ready: 3, off: 4 })[c.status] ?? 4
  return (
    <SettingGroup title="Connected">
      {[...connections].sort((a, b) => order(a) - order(b)).map(c => (
        <ConnectionRow key={c.id} connection={c} tools={tools.filter(t => t.connection === c.id)} onPress={() => onOpen(c.id)} />
      ))}
    </SettingGroup>
  )
}

export function ConnectionRow({ connection: c, tools = [], onPress }) {
  const s = connectionState(c), fine = c.status === 'ready', summary = toolSummaryOf(c, tools)
  return (
    <SettingRow icon={<ServiceMark icon={c.icon} off={c.status === 'off'} />} title={c.title} label={`${c.title}, ${s.words}`} onPress={onPress}
      about={screen.narrow ? <SettingStatus tone={s.tone} busy={s.busy}>{fine ? summary : s.words}</SettingStatus> : fine ? [summary, c.used && `used ${c.used}`].filter(Boolean).join(' · ') : c.why || c.about}
      end={!screen.narrow && <SettingStatus tone={s.tone} busy={s.busy}>{fine ? { auto: 'Changes without asking', ask: 'Asks before changes', off: 'Reads only', mixed: 'Asks before some changes' }[c.writes] : s.words}</SettingStatus>} />
  )
}

// ---- the services to choose from

export function Catalog({ entries, onOpen }) {
  const [find, setFind] = useState(''), [group, setGroup] = useState('')
  const words = find.trim().toLowerCase(), has = (e, k) => String(e[k] ?? '').toLowerCase().includes(words)
  const availableGroups = GROUPS.filter(g => entries.some(e => e.group === g))
  const inGroup = group ? entries.filter(e => e.group === group) : entries
  // What a service does counts only when none is called that, so "calendar" does not bring up all that has dates.
  const named = inGroup.filter(e => has(e, 'title'))
  const hits = words ? (named.length ? named : inGroup.filter(e => has(e, 'about') || has(e, 'group'))) : inGroup
  return (
    <SettingGroup plain title="Add a service" action={<Button size="sm" icon="plus" onPress={() => onOpen('new')}>Your own server</Button>}>
      <Col w="fill" gap={12}>
        {entries.length > 0 && (
          <Input icon="search" value={find} onChange={setFind} placeholder={`Search ${entries.length} services`}
            end={find && <Button size="sm" kind="quiet" icon="close" label="Clear service search" onPress={() => setFind('')} />} />
        )}
        {entries.length > 0 && <CatalogGroups value={group} groups={availableGroups} onChange={setGroup} />}
        {hits.length > 0 && <Grid minCol={screen.narrow ? 300 : 220} gap={8}>{hits.map(e => <CatalogTile key={e.id} entry={e} onPress={() => onOpen(e.id)} />)}</Grid>}
        {!hits.length && (
          <Empty icon="search" title={words ? `Nothing${group ? ` in ${group}` : ''} matches "${find.trim()}"` : group ? `No services left in ${group}` : 'The list of services is not here'}
            action={words || group ? <Button kind="plain" onPress={() => { setFind(''); setGroup('') }}>Show all services</Button> : <Button icon="plus" onPress={() => onOpen('new')}>Add your own server</Button>}>
            If it has an MCP server or an API with a key, it can still be connected.
          </Empty>
        )}
      </Col>
    </SettingGroup>
  )
}

export function CatalogGroups({ value, groups, onChange }) {
  const s = useStyle()
  return (
    <Scroll dir="x" w="fill" gap={6}>
      {['', ...groups].map(g => (
        <Row key={g || 'all'} w="hug" h={screen.narrow ? 38 : 28} pad={[12, 0]} radius="pill"
          bg={g === value ? 'accent/15' : undefined} border={g === value ? 'accent/60' : 'line'} borderW={s.line}
          hover={{ border: g === value ? 'accent' : 'muted' }} onPress={() => onChange(g)} label={g || 'All'}>
          <Text size="sm" weight={g === value ? 600 : 500} lines={1} color={g === value ? 'text' : 'muted'}>{g || 'All'}</Text>
        </Row>
      ))}
    </Scroll>
  )
}

export function CatalogTile({ entry: e, onPress }) {
  const s = useStyle()
  return (
    <Row w="fill" gap={12} pad={12} bg={s.card.bg} border={s.card.border} borderW={s.line} radius="card" hover={{ border: 'muted' }} motion="smooth" onPress={onPress} label={`Add ${e.title}`}>
      <ServiceMark icon={e.icon} />
      <Col grow gap={1}>
        <Text weight={s.weights.label} lines={1}>{e.title}</Text>
        <Text size="sm" color="muted" lines={1}>{e.about}</Text>
      </Col>
    </Row>
  )
}

// A service before it is connected: what it takes, and the one press.
export function CatalogEntry({ entry: e, machine, onBack }) {
  const must = (e.needs ?? []).filter(n => !n.optional), local = e.via === 'program'
  return (
    <SettingsColumn back="Integrations" onBack={onBack} title={e.title} about={e.about} mark={<ServiceMark icon={e.icon} size={44} />}>
      <SettingGroup title="To connect it">
        {must.map(n => <SettingRow key={n.name} icon={n.plain ? 'edit' : 'key'} title={n.label} about={n.about} />)}
        {e.sign_in && <SettingRow icon="login" title={`Sign in on ${e.title}'s own page`} about="Vampi never sees your password." />}
        {local && <SettingRow icon="terminal" title={`It runs on ${machine.name}, as you`} about="The first start can take a few minutes, because it may download itself." />}
        {!must.length && !e.sign_in && !local && <SettingRow icon="check" title="Nothing" about="It is open to everyone." />}
        <Col w="fill" gap={14} pad={16}>
          <SettingActs>
            <Trusted do={{ connection: e.id, task: 'add' }} kind="primary" />
            <Button kind="quiet" iconEnd="external" onPress={() => app.link(e.site)}>{must.length ? 'Where to get it' : 'Read about it'}</Button>
          </SettingActs>
          <ReturnAddress needs={must} machine={machine} />
        </Col>
      </SettingGroup>
      <SettingGroup title="What agents may do then">
        <SettingRow icon="eye" title="Read without asking" about="You can change this for each tool once it is connected." />
        <SettingRow icon="edit" title="Ask you before every change" about="And before anything from it goes to another service." />
        <SettingRow icon="lock" title="Never see your keys" about={`They stay on ${machine.name}. Agents reach ${e.title} through Vampi.`} />
      </SettingGroup>
    </SettingsColumn>
  )
}

export function ReturnAddress({ needs, machine }) {
  if (!machine.back || !needs.some(n => n.name === 'client_id')) return null
  return <Col w="fill" gap={8}><Text size="sm" color="muted">These come from an app you make there. Give it this redirect address:</Text><SettingLine>{machine.back}</SettingLine></Col>
}

// ---- one connection

export function Connection({ connection: c, machine, onBack }) {
  const s = connectionState(c), tools = useRecords('tools', { where: { connection: c.id } })
  return (
    <SettingsColumn back="Integrations" onBack={onBack} title={c.title} mark={<ServiceMark icon={c.icon} size={44} off={c.status === 'off'} />}
      about={<SettingStatus size="md" tone={s.tone} busy={s.busy}>{c.status === 'ready' ? `Connected · ${toolSummaryOf(c, tools)}` : s.words}</SettingStatus>}>
      {c.status !== 'ready' && <ConnectionNeeds connection={c} machine={machine} />}
      {c.status === 'ready' && c.ideas?.length > 0 && <ConnectionIdeas ideas={c.ideas} />}
      {c.status === 'ready' && <ConnectionTools connection={c} tools={tools} />}
      <ConnectionKeys connection={c} machine={machine} />
      <ConnectionFacts connection={c} machine={machine} />
    </SettingsColumn>
  )
}

// What it wants from the person before it works.
export function ConnectionNeeds({ connection: c, machine }) {
  const lacks = (c.needs ?? []).filter(n => !n.set && !n.optional), other = (c.needs ?? []).find(n => n.optional && !n.set), local = c.via === 'program'
  const site = c.site && <Button kind="quiet" iconEnd="external" onPress={() => app.link(c.site)}>Where to get it</Button>
  if (c.status === 'connecting') return (
    <SettingNote tone="muted" icon="clock" title={local ? `Starting on ${machine.name}` : `Waiting for ${c.title} to answer`} action={<Button onPress={() => app.do({ connection: c.id, task: 'cancel' })}>Cancel</Button>}>
      {local ? 'The first time can take a few minutes, because it may download itself.' : 'This usually takes a few seconds.'}
    </SettingNote>
  )
  if (c.status === 'key') return (
    <Col w="fill" gap={12}>
      <SettingNote icon="key" title={`It needs ${lacks.map(n => n.label).join(' and ') || 'a key'}`} action={<><Trusted do={{ connection: c.id, task: 'key', name: lacks.length === 1 ? lacks[0].name : undefined }} kind="primary" />{site}</>}>{lacks[0]?.about ?? ''}</SettingNote>
      <ReturnAddress needs={lacks} machine={machine} />
    </Col>
  )
  if (c.status === 'refused') { const n = (c.needs ?? []).find(n => n.set); return (
    <SettingNote tone="bad" icon="key" title={c.why || 'It did not accept the key'} action={<><Trusted do={{ connection: c.id, task: 'key', name: n?.name }} kind="primary" />{site}</>}>It may be old, or made for something else. Get a new one and enter it here.</SettingNote>
  ) }
  if (c.status === 'sign_in') return <ConnectionSignIn connection={c} other={other} />
  if (c.status === 'failed') return (
    <SettingNote tone="bad" title={c.why || `${c.title} does not answer`} action={<Button icon="refresh" onPress={() => app.do({ connection: c.id, task: 'check' })}>Try again</Button>}>
      {local ? `Check that the program is installed on ${machine.name}. Vampi keeps trying, less often each time.` : 'Vampi keeps trying, less often each time. Pages show what they had until it is back.'}
    </SettingNote>
  )
  return <SettingNote tone="muted" icon="pause" title="Agents cannot use it while it is off" action={<Trusted do={{ connection: c.id, task: 'connect' }} kind="primary" />}>Its keys and your choices are kept.</SettingNote>
}

export function ConnectionSignIn({ connection: c, other }) {
  if (!c.link) return (
    <SettingNote icon="login" title={c.why || `Sign in to use ${c.title}`} action={<><Trusted do={{ connection: c.id, task: 'sign_in' }} kind="primary" />{other && <Trusted do={{ connection: c.id, task: 'key', name: other.name }} />}</>}>
      {`You sign in on ${c.title}'s own page. Vampi never sees your password.`}
    </SettingNote>
  )
  return (
    <SettingNote icon="login" title={`Allow Vampi on ${c.title}'s page`} action={<><Button kind="primary" iconEnd="external" onPress={() => app.link(c.link)}>Open the sign-in page</Button><Button kind="quiet" onPress={() => app.do({ connection: c.id, task: 'cancel' })}>Cancel</Button></>}>
      <Text size="sm" color="muted">This goes on by itself when you are done.</Text>
      <Row w="fill" gap={12} pad={[10, 0, 4, 0]} wrap={screen.narrow}>
        <Text size="sm" color="muted" grow minW={200}>If you end on a page that does not open, copy its address.</Text>
        <Trusted do={{ connection: c.id, task: 'back' }} />
      </Row>
    </SettingNote>
  )
}

export function ConnectionIdeas({ ideas }) {
  return (
    <SettingGroup title="What you can ask for">
      {ideas.map(i => <SettingRow key={i} icon="chat" title={i} label={`Ask: ${i}`} onPress={() => app.ask(i)} />)}
    </SettingGroup>
  )
}

// What each tool may do. Those that change things come first: they are why a person comes here.
export function ConnectionTools({ connection: c, tools }) {
  const [find, setFind] = useState('')
  const words = find.trim().toLowerCase(), hits = words ? tools.filter(t => `${t.title} ${t.name}`.toLowerCase().includes(words)) : tools
  if (!tools.length) return <SettingGroup title="Tools"><Text size="sm" color="muted" align="center">{`${c.title} answered, but offers no tools yet.`}</Text></SettingGroup>
  return (
    <>
      {tools.length > 12 && <Input icon="search" value={find} onChange={setFind} placeholder={`Find among ${tools.length} tools`} />}
      {!hits.length && <Text color="muted">{`No tool is called "${find.trim()}".`}</Text>}
      <ToolGroup title="Change things" about="Each of these does something in your account." all="writes" connection={c} tools={hits.filter(t => t.writes)} whole={!words} />
      <ToolGroup title="Only read" about="These look, and leave everything as it is." all="reads" connection={c} tools={hits.filter(t => !t.writes)} whole={!words} />
    </>
  )
}

export function ToolGroup({ title, about, all, connection: c, tools, whole }) {
  const rows = useRecords('tools'), [loose, setLoose] = useState(''), [more, setMore] = useState(false)
  if (!tools.length) return null
  const shown = more || tools.length < 9 ? tools : tools.slice(0, 6), same = tools.every(t => t.mode === tools[0].mode) ? tools[0].mode : ''
  const put = (list, mode) => { list.forEach(t => rows.put(t.id, { mode })); setLoose('') }
  return (
    <SettingGroup title={`${title}, ${tools.length}`} about={about}
      action={whole && tools.length > 1 && <ModePick label={`All that ${title.toLowerCase()}`} mode={same} loosening={loose === '*'} onChange={m => put(tools, m)} onLoosen={() => setLoose(loose === '*' ? '' : '*')} />}>
      {loose === '*' && same !== 'auto' && <Col w="fill" pad={16}><LoosenTool about={`This is for all ${tools.length}. You can still choose Ask or Off for one of them.`} what={{ connection: c.id, task: 'mode', all, mode: 'auto' }} onCancel={() => setLoose('')} /></Col>}
      {shown.map(t => <ToolRow key={t.id} tool={t} loosening={loose === t.id && t.mode !== 'auto'} onLoosen={() => setLoose(loose === t.id ? '' : t.id)} onChange={m => put([t], m)} />)}
      {shown.length < tools.length && <SettingMore onPress={() => setMore(true)}>{`Show all ${tools.length}`}</SettingMore>}
    </SettingGroup>
  )
}

export function ToolRow({ tool: t, loosening, onLoosen, onChange }) {
  return (
    <SettingRow title={t.title || t.name} about={t.about} open={loosening} more={false} end={<Row gap={14}>{!screen.narrow && t.uses > 0 && <Text size="xs" color="muted" tip={`Last used ${t.used}`}>{`${t.uses}×`}</Text>}<ModePick label={t.title || t.name} mode={t.mode} loosening={loosening} onChange={onChange} onLoosen={onLoosen} /></Row>}>
      <LoosenTool about={t.writes ? 'It changes things in your account. Every use still shows in the chat and in Safety.' : 'It only reads. Every use still shows in the chat.'} what={{ connection: t.connection, task: 'mode', tool: t.name, mode: 'auto' }} onCancel={onLoosen} />
    </SettingRow>
  )
}

export function LoosenTool({ about, what, onCancel }) {
  return (
    <Col w="fill" gap={10} enter="fade">
      <Text size="sm" color="muted">{about}</Text>
      <SettingActs><Trusted do={what} kind="primary" /><Button kind="quiet" onPress={onCancel}>Keep asking</Button></SettingActs>
    </Col>
  )
}

export function ConnectionKeys({ connection: c, machine }) {
  const [open, setOpen] = useState(''), keys = (c.needs ?? []).filter(n => n.set || c.status === 'ready')
  return (
    <SettingGroup title="Keys" about={keys.length ? `Kept on ${machine.name}. Agents never see them.` : undefined}>
      {keys.map(n => (
        <SettingRow key={n.name} icon="key" title={n.label} about={n.set ? 'Stored' : `Not set, and ${c.title} works without it`} open={open === n.name} onPress={() => setOpen(open === n.name ? '' : n.name)}>
          {n.about && <Text size="sm" color="muted">{n.about}</Text>}
          <SettingActs><Trusted do={{ connection: c.id, task: 'key', name: n.name }} />{n.set && <Trusted do={{ connection: c.id, task: 'forget', name: n.name }} kind="danger" />}</SettingActs>
        </SettingRow>
      ))}
    </SettingGroup>
  )
}

export function ConnectionFacts({ connection: c, machine }) {
  const rows = useRecords('connections'), [open, setOpen] = useState(false), local = c.via === 'program'
  return (
    <SettingGroup title="Connection">
      <Col w="fill" gap={8} pad={16}>
        <SettingFact label={local ? 'Runs' : 'Address'}><Text size="sm" mono select>{local ? c.command : c.url}</Text></SettingFact>
        <SettingFact label="Kind">{{ http: 'MCP server at a web address', api: 'Web API with a key', program: `MCP server on ${machine.name}` }[c.via]}</SettingFact>
        {c.used && <SettingFact label="Last used">{c.used}</SettingFact>}
        <Row gap={8} wrap pad={[8, 0, 0, 0]}>
          {c.status === 'ready' && <Button icon="refresh" onPress={() => app.do({ connection: c.id, task: 'check' })}>Check again</Button>}
          {c.on !== false && c.status !== 'off' && <Button onPress={() => rows.put(c.id, { on: false, status: 'off' })}>Turn off</Button>}
          {c.site && <Button kind="quiet" iconEnd="external" onPress={() => app.link(c.site)}>Website</Button>}
        </Row>
      </Col>
      <SettingRow icon="trash" title={`Remove ${c.title}`} about="What agents made with it stays." open={open} onPress={() => setOpen(!open)}>
        <Text size="sm" color="muted">{`Its keys and your choices about its tools are deleted from ${machine.name}. This cannot be undone.`}</Text>
        <SettingActs><Trusted do={{ connection: c.id, task: 'remove' }} kind="danger" /></SettingActs>
      </SettingRow>
    </SettingGroup>
  )
}

// ---- a server or an API that is not in the list

const WAYS = [
  { id: 'http', name: 'Web address', about: "An MCP server that runs somewhere else. Its page gives an address that starts with https://.", at: 'Address', hint: 'https://mcp.example.com/mcp', keys: 'Authorization', help: 'The headers its page lists. You enter the keys afterwards.' },
  { id: 'api', name: 'API', about: 'A service with a web API and a key, but no server for agents. They get two tools: one reads, one changes and asks first. Nothing outside the address is reached.', at: 'Base URL', hint: 'https://api.example.com/v1', keys: 'Authorization', help: 'The header its documentation names. You enter the key afterwards.' },
  { id: 'program', name: 'Program', about: 'An MCP server that runs here, as you, with your access to files. Its page gives a command, often one that starts with npx or uvx. Add only what you trust.', at: 'Command', hint: 'npx -y @example/mcp-server', keys: 'EXAMPLE_API_KEY', help: 'The environment variables its page lists. You enter the keys afterwards.' },
]
const wrongWith = (way, at) => way === 'program' ? (at.trim() ? '' : 'Enter the command') : /^https:\/\/[^\s/]+\.[^\s]+$/.test(at.trim()) || /^http:\/\/(localhost|127\.|192\.168\.|10\.)[^\s]*$/.test(at.trim()) ? '' : 'Enter a whole address that starts with https://'

export function OwnServer({ connections, machine, onBack, onOpen }) {
  const [form, setForm] = useState({ via: 'http', title: '', at: '', needs: '' }), [step, setStep] = useState('write')
  const way = WAYS.find(w => w.id === form.via), set = f => { setForm({ ...form, ...f }); setStep('write') }
  const at = form.at.trim(), place = way.id === 'program' ? { command: at } : { url: at }, wrong = wrongWith(way.id, form.at), noName = !form.title.trim()
  const made = at && connections.find(c => way.id === 'program' ? c.command === at : c.url === at)
  const needs = form.needs.split(/[\s,]+/).filter(Boolean)
  return (
    <SettingsColumn back="Integrations" onBack={onBack} title="Your own server" about="Any MCP server, or a service with a web API and a key.">
      <SettingGroup>
        <Col w="fill" gap={20} pad={screen.narrow ? 16 : 20}>
          <Choice wide={screen.narrow} value={way.id} options={WAYS.map(w => ({ value: w.id, label: w.name }))} onChange={via => set({ via })} />
          <Text size="sm" color="muted">{way.about}</Text>
          <Field label="Name" value={form.title} onChange={title => set({ title })} placeholder="What you call it" error={step === 'wrong' && noName ? 'Give it a name' : ''} />
          <Field label={way.at} value={form.at} onChange={v => set({ at: v })} placeholder={way.hint} error={step === 'wrong' ? wrong : ''} help={way.id === 'program' ? `The whole line. No keys in it: other people on ${machine.name} can read it.` : ''} />
          <Field label="Names of its keys, if it needs any" value={form.needs} onChange={v => set({ needs: v })} placeholder={way.keys} help={way.help} />
          {made ? <SettingNote tone="good" icon="check" title={`${made.title} is added`} action={<Button kind="primary" onPress={() => onOpen(made.id)}>Open it</Button>} />
            : step === 'review' ? <OwnReview what={{ connection: '', task: 'add', fields: { title: form.title.trim(), via: way.id, ...place, needs } }} program={way.id === 'program'} machine={machine} />
            : <SettingActs><Button kind="primary" onPress={() => setStep(noName || wrong ? 'wrong' : 'review')}>Continue</Button></SettingActs>}
        </Col>
      </SettingGroup>
      <SettingGroup title="Or paste what its page tells you to add">
        <Row w="fill" gap={12} pad={16} wrap={screen.narrow}>
          <Text size="sm" color="muted" grow minW={200}>{`A block with mcpServers in it, a command or an address. Keys in it stay on ${machine.name}.`}</Text>
          <Trusted do={{ connection: '', task: 'paste' }} />
        </Row>
      </SettingGroup>
    </SettingsColumn>
  )
}

export function OwnReview({ what, program, machine }) {
  return (
    <SettingNote tone={program ? 'warn' : 'muted'} icon={program ? 'alert' : 'shield'} title={program ? `This runs on ${machine.name}, as you` : 'Agents can use it from then on'} action={<Trusted do={what} kind="primary" />}>
      {program ? 'It can read and change your files. Go on only when you trust who wrote it.' : 'They ask before they change anything there, and see no keys.'}
    </SettingNote>
  )
}

const NEED = (name, label, about, f) => ({ name, label, about, set: false, ...f })
const APP = service => [NEED('client_id', 'Client ID', `From an app you make in ${service}'s developer pages`, { plain: true }), NEED('client_secret', 'Client secret', 'Shown beside the client ID')]
const LIST = [
  ['notion', 'Notion', 'Pages, databases and comments', 'book', 'Work', 1], ['atlassian', 'Atlassian', 'Jira, Confluence and Bitbucket', 'board', 'Work', 1], ['asana', 'Asana', 'Tasks, projects and goals', 'check', 'Work', 1, APP('Asana')], ['todoist', 'Todoist', 'To-dos and projects', 'check', 'Work', 1], ['airtable', 'Airtable', 'Bases, tables and records', 'grid', 'Work', 1],
  ['slack', 'Slack', 'Messages, channels and people', 'hash', 'Mail and chat', 1, APP('Slack')], ['google-calendar', 'Google Calendar', 'Events and free time', 'calendar', 'Mail and chat', 1, APP('Google')], ['intercom', 'Intercom', 'Conversations and customers', 'users', 'Mail and chat', 1],
  ['gitlab', 'GitLab', 'Projects, issues and merge requests', 'git-merge', 'Code', 1], ['context7', 'Context7', 'Current docs for code libraries', 'book', 'Code', 0], ['google-drive', 'Google Drive', 'Files and folders', 'folder', 'Files', 1, APP('Google')], ['vercel', 'Vercel', 'Projects, deployments and logs', 'globe', 'Hosting', 1],
  ['supabase', 'Supabase', 'Projects, tables and SQL', 'database', 'Data', 1], ['posthog', 'PostHog', 'Product analytics and flags', 'chart', 'Data', 1], ['figma', 'Figma', 'Designs open in the Figma app', 'layers', 'Design and web', 0], ['hubspot', 'HubSpot', 'Contacts, companies and deals', 'users', 'Business', 1, APP('HubSpot')], ['google-maps', 'Google Maps', 'Places, routes and weather', 'map', 'Search', 0, [NEED('X-Goog-Api-Key', 'API key', 'In Google Cloud, under Credentials')]],
]
const TOOL = (connection, name, title, about, writes, mode, uses = 0, used = '') => ({ id: `${connection}/${name}`, connection, name, title, about, writes, mode, uses, used })
export const samples = {
  machine: [{ id: 'here', name: 'Studio', back: 'http://localhost:1897/bond/back' }],
  connections: [
    { id: 'linear', title: 'Linear', about: 'Issues, projects and cycles', icon: 'layers', site: 'https://linear.app/docs/mcp', via: 'http', url: 'https://mcp.linear.app/mcp', on: true, status: 'ready', tools: 14, used: '4 minutes ago', reads: 'auto', writes: 'mixed', needs: [NEED('Authorization', 'API key', 'Instead of signing in: Linear, Settings, Security & access', { optional: true })], ideas: ['Build a board of my open Linear issues', 'What is at risk in this Linear cycle?', "Write up this week's finished Linear issues"] },
    { id: 'gmail', title: 'Gmail', about: 'Read, search and draft mail', icon: 'mail', site: 'https://developers.google.com/gmail', via: 'http', url: 'https://gmailmcp.googleapis.com/mcp', on: true, status: 'ready', tools: 9, used: 'yesterday', reads: 'auto', writes: 'ask', needs: APP('Google').map(n => ({ ...n, set: true })), ideas: ['Build a page of mail waiting for my reply'] },
    { id: 'github', title: 'GitHub', about: 'Repositories, issues and pull requests', icon: 'git-merge', site: 'https://github.com/github/github-mcp-server', via: 'http', url: 'https://api.githubcopilot.com/mcp/', on: true, status: 'refused', reads: 'auto', writes: 'ask', used: 'on Monday', why: 'GitHub did not accept the key', needs: [NEED('Authorization', 'Personal access token', 'GitHub, Settings, Developer settings', { set: true })] },
    { id: 'sentry', title: 'Sentry', about: 'Errors and performance', icon: 'alert', site: 'https://docs.sentry.io/product/sentry-mcp/', via: 'http', url: 'https://mcp.sentry.dev/mcp', on: true, status: 'sign_in', reads: 'auto', writes: 'ask', used: '3 weeks ago', why: 'The sign-in ended after 30 days', needs: [] },
    { id: 'postgres', title: 'Postgres', about: 'Query a database, read only', icon: 'database', via: 'program', command: 'uvx postgres-mcp --access-mode=restricted', on: true, status: 'failed', why: 'The database at db.internal does not answer', needs: [NEED('DATABASE_URI', 'Connection address', '', { set: true })] },
    { id: 'stripe', title: 'Stripe', about: 'Payments, customers and invoices', icon: 'credit-card', via: 'http', url: 'https://mcp.stripe.com', on: false, status: 'off', needs: [] },
  ],
  catalog: LIST.map(([id, title, about, icon, group, sign_in, needs = []]) => ({ id, title, about, icon, group, sign_in: !!sign_in, needs, via: 'http', site: 'https://example.com' })).concat({ id: 'playwright', title: 'Playwright', about: 'Drive a browser on this machine', icon: 'globe', group: 'Design and web', via: 'program', needs: [], site: 'https://github.com/microsoft/playwright-mcp' }),
  tools: [
    TOOL('linear', 'create_issue', 'Create issue', 'Makes an issue in a team, with a title, a description and an assignee', true, 'auto', 12, '4 minutes ago'), TOOL('linear', 'update_issue', 'Update issue', 'Changes the state, the assignee or the words of an issue', true, 'ask', 7, 'today'), TOOL('linear', 'create_comment', 'Comment', 'Writes a comment under an issue, in your name', true, 'ask', 3, 'yesterday'), TOOL('linear', 'delete_issue', 'Delete issue', 'Moves an issue to the trash', true, 'off'),
    ...['List issues', 'Get issue', 'List projects', 'Get project', 'List cycles', 'List teams', 'List comments', 'List users', 'Search', 'Get document'].map((t, i) => TOOL('linear', t.toLowerCase().replaceAll(' ', '_'), t, ['Finds issues by team, state, person or label', 'One issue with all of its fields', 'All projects and how far they are'][i] ?? '', false, i === 7 ? 'ask' : 'auto', [48, 31, 9][i] ?? 0, 'today')),
    TOOL('gmail', 'create_draft', 'Create draft', 'Puts a draft in your mailbox. It is not sent', true, 'ask', 2, 'yesterday'), TOOL('gmail', 'search_threads', 'Search mail', 'Finds conversations by words, people or dates', false, 'auto', 15, 'yesterday'),
  ],
}
const at = item => ({ params: { section: 'integrations', item } }), only = (id, f) => ({ connections: samples.connections.map(c => c.id === id ? { ...c, ...f } : c) })
export const states = {
  'nothing connected': { records: { connections: [] } },
  'no catalogue': { records: { connections: [], catalog: [] } },
  linear: at('linear'),
  'letting a tool work unasked': { ...at('linear'), press: ['Update issue: Without asking'] },
  'a key refused': at('github'), 'sign in again': at('sentry'), 'does not answer': at('postgres'), off: at('stripe'),
  'signing in': { ...at('sentry'), records: only('sentry', { link: 'https://sentry.io/oauth', why: '' }) },
  'a key needed': { ...at('slack'), records: { connections: [...samples.connections, { id: 'slack', title: 'Slack', icon: 'hash', via: 'http', url: 'https://mcp.slack.com/mcp', status: 'key', on: true, needs: APP('Slack'), site: 'https://docs.slack.dev' }] } },
  connecting: { ...at('postgres'), records: only('postgres', { status: 'connecting', why: '' }) },
  'keys and removing': { ...at('gmail'), press: ['Client secret', 'Remove Gmail'] },
  'before adding': at('google-calendar'), 'before adding a program': at('playwright'),
  'your own': at('new'), 'your own, something missing': { ...at('new'), press: ['Continue'] },
}
