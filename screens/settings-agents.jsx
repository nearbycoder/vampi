// Agents: install, update, sign in, plan limits, and what new chats start with.
import { titleSize } from 'kit/layout'
import { useSettingsPlace, useMachine, SettingsColumn, SettingGroup, SettingRow, SettingStatus, SettingNote, SettingActs, SettingFact, SettingLine, SettingMeter, ServiceMark } from 'screens/settings-parts'

export const page = { title: 'Agents', icon: 'terminal', about: 'Install, sign in, and choose models' }

const TASKS = { install: 'Installing', update: 'Updating', sign_in: 'Signing in', sign_out: 'Signing out', models: 'Reading its models' }
const later = (a, b) => a && b && a !== b
export const isLocalAgent = a => Boolean(a?.local || a?.id === 'ollama' || a?.id === 'lmstudio' || /\b(ollama|lm\s*studio)\b/i.test(a?.name ?? ''))

// What an agent needs from the person, in one word and one colour.
export const agentState = a =>
  a.status === 'looking' ? { is: 'busy', words: 'Looking', busy: true }
    : a.task && a.task !== 'models' ? { is: 'busy', words: TASKS[a.task], busy: true }
    : a.trouble ? { is: 'trouble', words: 'Failed', tone: 'bad' }
    : a.status === 'missing' ? { is: 'missing', words: 'Not installed', tone: 'muted/50' }
    : a.account === 'out' ? { is: 'out', words: 'Signed out', tone: 'warn' }
    : a.limited ? { is: 'limited', words: 'Limit reached', tone: 'warn' }
    : later(a.latest, a.version) ? { is: 'update', words: 'Update available', tone: 'good' }
    : { is: 'ready', words: 'Ready', tone: 'good' }

export default function SettingsAgents({ place }) {
  const own = useSettingsPlace(), { item } = place ?? own
  const agents = useRecords('agents'), machine = useMachine(), here = agents.filter(a => a.status === 'ready')
  return (
    <SettingsColumn title="Agents" about={`They make the changes you ask for. Each is its maker's own program, runs on ${machine.name} and uses your account there.`}
      actions={<AgentLook looking={machine.looking} />}>
      {agents.length > 0 && !here.length && <SettingNote tone="accent" icon="terminal" title="Install one to begin">One is enough, and you can add others later.</SettingNote>}
      <AgentList agents={agents} machine={machine} first={item} />
      {here.length > 0 && <NewChats agents={here} />}
      {here.length > 0 && <FavouriteModels agents={here} />}
      <AgentMemory />
    </SettingsColumn>
  )
}

export function AgentLook({ looking }) {
  return looking ? <SettingStatus busy>Looking</SettingStatus> : <Button size="sm" icon="refresh" onPress={() => app.do({ agent: '', task: 'look' })}>Refresh agents</Button>
}

export function AgentList({ agents, machine, first = '' }) {
  const [open, setOpen] = useState(first)
  if (!agents.length) return (
    <SettingGroup>
      <Empty icon="terminal" title={machine.looking ? `Looking for agents on ${machine.name}` : 'No agents found yet'} action={!machine.looking && <Button onPress={() => app.do({ agent: '', task: 'look' })}>Look now</Button>}>
        Claude Code, Codex, Antigravity, OpenCode, Gemini CLI, Ollama and LM Studio work here.
      </Empty>
    </SettingGroup>
  )
  return (
    <SettingGroup title={`On ${machine.name}`}>
      {agents.map(a => <AgentRow key={a.id} agent={a} open={open === a.id} onOpen={() => setOpen(open === a.id ? '' : a.id)} />)}
    </SettingGroup>
  )
}

export function AgentRow({ agent: a, open, onOpen }) {
  const s = useStyle(), state = agentState(a), local = isLocalAgent(a), worst = [...(a.limits ?? [])].sort((x, y) => y.used - x.used)[0]
  const shown = open || a.link || a.code || a.wants_code
  const line = state.is === 'busy' ? a.step : state.is === 'missing' ? a.about : state.is === 'limited' ? a.limited : state.is === 'update' ? `${a.latest} is out` : state.is === 'trouble' ? a.trouble : a.plan || a.about
  return (
    <SettingRow icon={<ServiceMark icon={a.icon} off={state.is === 'missing'} />} label={`${a.name}, ${state.words}`} onPress={onOpen} open={!!shown}
      title={<Row gap={6} wrap><Text weight={s.weights.label} lines={1}>{a.name}</Text>{local && <Badge tone="good">Local</Badge>}{local && !screen.narrow && <Badge>No API key</Badge>}{a.version && <Text size="xs" color="muted" lines={1}>{a.version}</Text>}</Row>}
      about={screen.narrow ? <Col gap={4}><Row gap={6} wrap><SettingStatus tone={state.tone} busy={state.busy}>{state.words}</SettingStatus>{local && <Text size="xs" color="muted" lines={1}>No API key</Text>}</Row>{line && state.is !== 'ready' && <Text size="sm" color="muted">{line}</Text>}</Col> : line}
      end={!screen.narrow && (state.is === 'ready' && worst ? <AgentUse limit={worst} /> : <SettingStatus tone={state.tone} busy={state.busy}>{state.words}</SettingStatus>)}>
      <AgentDetail agent={a} state={state} />
    </SettingRow>
  )
}

// How much of the plan is used, small enough for a row.
export function AgentUse({ limit }) {
  return (
    <Row w="hug" gap={10} tip={`${limit.name}: ${limit.used}% used`}>
      <Text size="sm" color="muted" lines={1}>{`${limit.name} ${limit.used}%`}</Text>
      <Col w={56}><Progress value={limit.used / 100} h={4} color={limit.used > 80 ? 'warn' : 'text'} /></Col>
    </Row>
  )
}

export function AgentDetail({ agent: a, state }) {
  if (a.task === 'sign_in' && (a.link || a.code || a.wants_code)) return <AgentSigningIn agent={a} />
  if (state.is === 'busy') return <SettingActs><Button onPress={() => app.do({ agent: a.id, task: 'cancel' })}>Cancel</Button></SettingActs>
  if (a.status === 'missing') return <AgentInstall agent={a} />
  return (
    <>
      {a.account === 'out' && <AgentSignIn agent={a} />}
      {later(a.latest, a.version) && <SettingActs><Trusted do={{ agent: a.id, task: 'update' }} kind="primary" /></SettingActs>}
      {a.limits?.length > 0 && <AgentLimits agent={a} />}
      <Col w="fill" gap={8}>
        {isLocalAgent(a) && <SettingFact label="Runs">Locally on this machine · No API key required</SettingFact>}
        {a.plan && <SettingFact label="Plan">{a.plan}</SettingFact>}
        <SettingFact label="Version">{later(a.latest, a.version) ? `${a.version}, newest is ${a.latest}` : `${a.version}, up to date`}</SettingFact>
        <SettingFact label="Vampi's tools">{a.trusted ? 'Uses them without asking' : 'Asks before each of them'}</SettingFact>
      </Col>
      <SettingActs>
        <Button onPress={() => app.do({ agent: a.id, task: 'look' })}>Check again</Button>
        {a.trusted && <AgentAskAgain id={a.id} />}
        {a.account === 'in' && <Trusted do={{ agent: a.id, task: 'sign_out' }} />}
        <Button kind="quiet" iconEnd="external" onPress={() => app.link(a.site)}>Website</Button>
      </SettingActs>
      {a.account === 'in' && <Text size="sm" color="muted">{`Signing out also signs you out of ${a.name} in the terminal.`}</Text>}
    </>
  )
}

export function AgentAskAgain({ id }) {
  const agents = useRecords('agents')
  return <Button onPress={() => agents.put(id, { trusted: false })}>Ask before each tool</Button>
}

export function AgentInstall({ agent: a }) {
  return (
    <>
      <Text size="sm" color="muted">{`This is the command ${a.by} publishes. Vampi runs it as you, exactly as written.`}</Text>
      <SettingLine>{a.how}</SettingLine>
      <SettingActs>
        <Trusted do={{ agent: a.id, task: 'install' }} kind="primary" />
        <Button kind="quiet" iconEnd="external" onPress={() => app.link(a.site)}>Read about it</Button>
      </SettingActs>
    </>
  )
}

export function AgentSignIn({ agent: a }) {
  const ways = a.methods ?? []
  return (
    <Col w="fill" gap={12}>
      <Text size="sm" color="muted">{`You sign in on ${a.by}'s own page. Vampi never sees your password.`}</Text>
      {ways.length < 2 ? <SettingActs><Trusted do={{ agent: a.id, task: 'sign_in', method: ways[0]?.id }} kind="primary" /></SettingActs> : ways.map((m, i) => (
        <Row key={m.id} w="fill" gap={12} wrap={screen.narrow}>
          <Text size="sm" color="muted" grow minW={160}>{m.about}</Text>
          <Trusted do={{ agent: a.id, task: 'sign_in', method: m.id }} kind={i ? 'plain' : 'primary'} />
        </Row>
      ))}
    </Col>
  )
}

export function AgentSigningIn({ agent: a }) {
  const s = useStyle()
  return (
    <Col w="fill" gap={16}>
      {a.link && (
        <Col w="fill" gap={10}>
          <Text size="sm" color="muted">{`Finish on ${a.by}'s own page. ${a.wants_code ? 'It gives you a code to enter here.' : 'This goes on by itself when you are done.'}`}</Text>
          <SettingActs><Button kind={a.wants_code ? 'plain' : 'primary'} iconEnd="external" onPress={() => app.link(a.link)}>Open the sign-in page</Button></SettingActs>
        </Col>
      )}
      {a.code && (
        <Col w="fill" gap={6}>
          <Text size="sm" color="muted">Enter this code there</Text>
          <Row gap={12} wrap><Text size={titleSize(s, a.code, 90)} mono weight={500} track={2} select>{a.code}</Text><Button size="sm" icon="copy" onPress={() => app.copy(a.code)}>Copy</Button></Row>
        </Col>
      )}
      <SettingActs>
        {a.wants_code && <Trusted do={{ agent: a.id, task: 'code' }} kind="primary" />}
        <Button kind="quiet" onPress={() => app.do({ agent: a.id, task: 'cancel' })}>Cancel</Button>
      </SettingActs>
    </Col>
  )
}

export function AgentLimits({ agent: a }) {
  const s = useStyle()
  return (
    <Grid minCol={Math.round(s.sizes.sm * 19)} gap={[24, 14]}>
      {a.limits.map(l => <SettingMeter key={l.name} label={l.name} value={l.used / 100} about={l.resets ? `${l.used}%, resets ${l.resets}` : `${l.used}%`} />)}
    </Grid>
  )
}

// ---- what new chats start with

export function NewChats({ agents }) {
  const settings = useRecords('settings'), all = useRecords('models')
  const [open, setOpen] = useState(false)
  const chat = settings.get('chat') ?? {}, a = agents.find(x => x.id === chat.agent) ?? agents[0], use = a.id === chat.agent ? chat : a
  const put = f => settings.put('chat', { agent: a.id, model: use.model ?? '', effort: use.effort ?? '', ...f })
  const mine = all.filter(m => m.agent === a.id), model = mine.find(m => m.model === (use.model ?? '')), gone = use.model && mine.length > 0 && !model
  const levels = model?.levels ?? []
  return (
    <SettingGroup title="New chats start with" about="A chat can change to another model at any time.">
      <SettingRow title="Agent" under={agents.length < 4} end={agents.length < 2 ? a.name : <AgentPick agents={agents} value={a.id} onChange={id => { const to = agents.find(x => x.id === id); put({ agent: id, model: to.model ?? '', effort: to.effort ?? '' }) }} />} />
      <SettingRow title="Model" about={gone ? `${a.name} no longer offers ${use.model}` : model?.about} tone={gone ? 'warn' : undefined} open={open} onPress={() => setOpen(!open)}
        end={gone ? 'Choose another' : a.task === 'models' ? <SettingStatus busy>Reading</SettingStatus> : <Text weight={500} lines={1}>{model?.name ?? 'Its own choice'}</Text>}>
        <ModelList models={mine} chosen={m => m.model === (use.model ?? '')} onPick={m => { put({ model: m.model, effort: m.levels?.some(l => l.id === use.effort) ? use.effort : '' }); setOpen(false) }} agent={a} />
      </SettingRow>
      {levels.length > 0 && <SettingRow title="Reasoning" about="More takes longer and uses more of your plan" under end={<LevelPick levels={levels} value={use.effort} onChange={id => put({ effort: id })} />} />}
    </SettingGroup>
  )
}

export function AgentPick({ agents, value, onChange }) {
  const small = screen.narrow
  if (small && agents.length > 3) return <Select value={value} options={agents.map(a => ({ value: a.id, label: a.name }))} onChange={onChange} label="Agent" />
  return <Choice wide={small} value={value} options={agents.map(a => ({ value: a.id, label: small ? a.short ?? a.name : a.name, icon: small ? undefined : a.icon }))} onChange={onChange} />
}

// How hard a model thinks: as many steps as it has, filled up to the chosen one.
export function LevelPick({ levels, value, onChange }) {
  const s = useStyle(), at = Math.max(0, levels.findIndex(l => value ? l.id === value : l.usual))
  return (
    <Row w={screen.narrow ? 'fill' : 'hug'} gap={12}>
      <Text size="sm" weight={500} minW={72} align={screen.narrow ? 'start' : 'end'} lines={1}>{levels[at].name}</Text>
      <Row gap={4} grow={screen.narrow}>
        {levels.map((l, i) => (
          <Col key={l.id} w={screen.narrow ? undefined : 30} grow={screen.narrow} h={screen.narrow ? s.control.touch : 28} justify="center" onPress={() => onChange(l.id)} label={`Reasoning: ${l.name}${l.usual ? ', usual' : ''}`} tip={l.usual ? `${l.name}, usual` : l.name}>
            <Col w="fill" h={6} radius={Math.min(3, s.radius.control)} bg={i <= at ? 'text' : 'text/15'} motion="smooth" />
          </Col>
        ))}
      </Row>
    </Row>
  )
}

export function ModelList({ models, chosen, onPick, agent, names }) {
  const all = useRecords('models')
  const [find, setFind] = useState(''), [more, setMore] = useState(false)
  const words = find.trim().toLowerCase(), hits = models.filter(m => `${m.name} ${m.about} ${m.id}`.toLowerCase().includes(words)), long = models.length > 9, shown = more || words ? hits.slice(0, 60) : hits.slice(0, 7)
  if (!models.length) return (
    <Row w="fill" gap={12}>
      <Text size="sm" color="muted" grow>{agent ? `${agent.name} has not said which models it offers.` : 'No models yet.'}</Text>
      {agent && <Button size="sm" onPress={() => app.do({ agent: agent.id, task: 'models' })}>Read them</Button>}
    </Row>
  )
  return (
    <Col w="fill" gap={6}>
      {long && <Input icon="search" value={find} onChange={setFind} placeholder={`Find among ${models.length} models`} />}
      <Col w="fill">
        {shown.map(m => <ModelRow key={m.id} model={m} on={chosen(m)} by={names?.[m.agent]} onPress={() => onPick(m)} onStar={m.model ? () => all.put(m.id, { star: !m.star }) : undefined} />)}
        {!hits.length && <Text size="sm" color="muted" align="center">{`No model has "${find}" in its name.`}</Text>}
      </Col>
      {hits.length > shown.length && !words && <Button kind="quiet" size="sm" onPress={() => setMore(true)}>{`Show all ${hits.length}`}</Button>}
    </Col>
  )
}

export function ModelRow({ model: m, on, by, onPress, onStar }) {
  const s = useStyle()
  return (
    <Row w="fill" gap={4}>
      <Row grow gap={12} pad={[10, 7]} minH={screen.narrow ? s.control.touch : s.control.h} radius="control" bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} onPress={onPress} label={`Use ${m.name}`}>
        <Stack w={16} h={16} radius={8} border={on ? 'accent' : 'muted/60'} borderW={1.5} align="center" justify="center">{on && <Col w={8} h={8} radius={4} bg="accent" />}</Stack>
        <Col grow gap={1}>
          <Text weight={on ? 600 : 400} lines={1}>{m.name}</Text>
          {(by || m.about) && <Text size="sm" color="muted" lines={1}>{[by, m.about].filter(Boolean).join(' · ')}</Text>}
        </Col>
      </Row>
      {onStar && <ModelStar on={m.star} name={m.name} onPress={onStar} />}
    </Row>
  )
}

export function ModelStar({ on, name, onPress }) {
  return <Button kind="quiet" size="sm" icon="star" color={on ? 'warn' : 'muted/60'} label={on ? `Take ${name} out of the favourites` : `Make ${name} a favourite`} onPress={onPress} />
}

export function FavouriteModels({ agents }) {
  const all = useRecords('models'), names = Object.fromEntries(agents.map(a => [a.id, a.name])), [add, setAdd] = useState(false)
  const stars = all.filter(m => m.star)
  return (
    <SettingGroup title="Favourite models" about="First in the list when you choose a model in a chat."
      action={<Button size="sm" icon={add ? 'check' : 'plus'} onPress={() => setAdd(!add)}>{add ? 'Done' : 'Add'}</Button>}>
      {stars.map(m => (
        <SettingRow key={m.id} icon={agents.find(a => a.id === m.agent)?.icon ?? 'terminal'} title={m.name} about={names[m.agent]} end={<ModelStar on name={m.name} onPress={() => all.put(m.id, { star: false })} />} />
      ))}
      {!stars.length && !add && <Text size="sm" color="muted" align="center">None yet. Press Add, then the star of a model.</Text>}
      {add && <Col w="fill" pad={12}><ModelList models={all.filter(m => m.model && !m.star)} names={names} chosen={() => false} onPick={m => all.put(m.id, { star: true })} /></Col>}
    </SettingGroup>
  )
}

// ---- persistent personal taste and per-page memory

const UNIT_OPTIONS = [{ value: '', label: 'Auto' }, { value: 'metric', label: 'Metric' }, { value: 'imperial', label: 'Imperial' }]
const DENSITY_OPTIONS = [{ value: '', label: 'Auto' }, { value: 'compact', label: 'Compact' }, { value: 'comfortable', label: 'Comfortable' }, { value: 'spacious', label: 'Spacious' }]
export const QUICK_RULES = [
  { label: 'Metric units', fields: { units: 'metric' } },
  { label: 'Compact density', fields: { density: 'compact' } },
  { label: 'Always verify on phone' },
  { label: 'Prefer dark themes' },
]

export function AgentMemory() {
  const s = useStyle()
  const settings = useRecords('settings'), memories = useRecords('memory'), pages = useRecords('pages')
  const mem = settings.get('memory') ?? { units: '', density: '', visual: '', rules: [] }
  const rules = mem.rules ?? []
  const [visual, setVisual] = useState(mem.visual ?? '')
  const [newRule, setNewRule] = useState('')
  const [pagePick, setPagePick] = useState('')
  const [pageNote, setPageNote] = useState('')
  useEffect(() => { setVisual(mem.visual ?? '') }, [mem.visual])

  const putMem = fields => settings.put('memory', fields)
  const addRule = () => {
    const clean = newRule.trim()
    if (!clean || rules.includes(clean)) return
    putMem({ rules: [...rules, clean] })
    setNewRule('')
  }
  const togglePreset = preset => {
    const on = rules.includes(preset.label)
    const nextRules = on ? rules.filter(r => r !== preset.label) : [...rules, preset.label]
    putMem({ ...(on ? {} : (preset.fields ?? {})), rules: nextRules })
  }
  const dropRule = idx => putMem({ rules: rules.filter((_, i) => i !== idx) })

  const activePage = pagePick || pages[0]?.id || memories[0]?.id || ''
  const addPageNote = () => {
    const clean = pageNote.trim()
    if (!activePage || !clean) return
    const cur = memories.get(activePage)?.notes ?? []
    if (!cur.includes(clean)) memories.put(activePage, { notes: [...cur, clean] })
    setPageNote('')
  }
  const dropPageNote = (pageId, idx) => {
    const next = (memories.get(pageId)?.notes ?? []).filter((_, i) => i !== idx)
    if (next.length) memories.put(pageId, { notes: next })
    else memories.remove(pageId)
  }

  return (
    <SettingGroup title="Taste and memory" about="Shared with agents on every turn so pages match how you like them.">
      <SettingRow title="Units" about="Preferred measurements and formats" under end={<Choice value={mem.units ?? ''} options={UNIT_OPTIONS} onChange={v => putMem({ units: v })} />} />
      <SettingRow title="Layout density" about="Spacing and information density" under end={<Choice value={mem.density ?? ''} options={DENSITY_OPTIONS} onChange={v => putMem({ density: v })} />} />
      <SettingRow title="Visual preferences" about="Typography, contrast, or aesthetic guidance" open>
        <Col w="fill" gap={8}>
          <Row w="fill" gap={8}>
            <Input grow value={visual} onChange={setVisual} placeholder="e.g. Warm minimal, tabular numbers, clear hierarchy" onEnter={() => putMem({ visual: visual.trim() })} />
            <Button size="sm" onPress={() => putMem({ visual: visual.trim() })}>Save</Button>
          </Row>
        </Col>
      </SettingRow>
      <SettingRow title="Global rules" about={rules.length ? `${rules.length} ${rules.length === 1 ? 'rule' : 'rules'} remembered` : 'Standing instructions for every page'} open>
        <Col w="fill" gap={10}>
          <Row w="fill" gap={6} wrap>
            {QUICK_RULES.map(p => {
              const on = rules.includes(p.label)
              return (
                <Row key={p.label} w="hug" h={screen.narrow ? 34 : 26} gap={5} pad={[10, 0]} radius="pill"
                  bg={on ? 'accent/15' : 'raised'} border={on ? 'accent/60' : 'line'} borderW={s.line}
                  hover={{ border: on ? 'accent' : 'muted' }} label={p.label} onPress={() => togglePreset(p)}>
                  <Icon name={on ? 'check' : 'plus'} size={12} color={on ? 'accent' : 'muted'} />
                  <Text size="xs" weight={on ? 600 : 500} color={on ? 'text' : 'muted'} lines={1}>{p.label}</Text>
                </Row>
              )
            })}
          </Row>
          {rules.map((r, i) => (
            <Row key={r} w="fill" gap={8} align="center">
              <Text size="sm" grow>{r}</Text>
              <Button kind="quiet" size="sm" icon="close" label={`Remove rule ${r}`} onPress={() => dropRule(i)} />
            </Row>
          ))}
          <Row w="fill" gap={8}>
            <Input grow value={newRule} onChange={setNewRule} placeholder="Add a rule (e.g. Always use YYYY-MM-DD dates)" onEnter={addRule} />
            <Button size="sm" icon="plus" onPress={addRule}>Add</Button>
          </Row>
        </Col>
      </SettingRow>
      <SettingRow title="Per-page memory" about={memories.length ? `${memories.length} ${memories.length === 1 ? 'page' : 'pages'} with notes` : 'Notes kept for specific pages'} open={memories.length > 0 || pages.length > 0}>
        <Col w="fill" gap={10}>
          {memories.map(m => (
            <Col key={m.id} w="fill" gap={4} pad={[8, 10]} bg="raised" radius="control">
              <Text size="sm" weight={600}>{`pages/${m.id}`}</Text>
              {(m.notes ?? []).map((n, i) => (
                <Row key={`${m.id}-${i}`} w="fill" gap={8} align="center">
                  <Text size="sm" color="muted" grow>{n}</Text>
                  <Button kind="quiet" size="sm" icon="close" label={`Remove note for ${m.id}`} onPress={() => dropPageNote(m.id, i)} />
                </Row>
              ))}
            </Col>
          ))}
          {(pages.length > 0 || memories.length > 0) && (
            <Row w="fill" gap={8} wrap={screen.narrow}>
              {pages.length > 0 && <Select value={activePage} options={pages.map(p => ({ value: p.id, label: p.title || p.id }))} onChange={setPagePick} label="Page" />}
              <Input grow value={pageNote} onChange={setPageNote} placeholder="Add a note for this page" onEnter={addPageNote} />
              <Button size="sm" icon="plus" onPress={addPageNote}>Save</Button>
            </Row>
          )}
        </Col>
      </SettingRow>
    </SettingGroup>
  )
}

const LEVELS = (...ids) => ids.map(id => ({ id, name: { low: 'Low', medium: 'Medium', high: 'High', xhigh: 'Extra high', max: 'Max' }[id], usual: id === 'medium' }))
const OPEN = ['Kimi K3', 'GLM 5.2', 'DeepSeek V4', 'Qwen 4 Coder', 'MiniMax M3', 'Mistral Large 4', 'Llama 5 Maverick', 'Grok 5', 'Devstral 3', 'Command B', 'Nemotron Ultra', 'Gemma 4']
export const samples = {
  machine: [{ id: 'here', name: 'Studio', looking: false }],
  agents: [
    { id: 'claude', name: 'Claude Code', short: 'Claude', by: 'Anthropic', about: "Anthropic's coding agent", icon: 'claude', site: 'https://claude.com/claude-code', version: '2.4.1', latest: '2.4.1', status: 'ready', account: 'in', plan: 'Claude Max', model: 'opus', effort: 'high', trusted: false,
      limits: [{ name: 'Session', used: 18, resets: '13:00' }, { name: 'Weekly', used: 42, resets: 'Tuesday 09:00' }] },
    { id: 'codex', name: 'Codex', by: 'OpenAI', about: "OpenAI's coding agent", icon: 'codex', site: 'https://openai.com/codex', version: '0.91.0', latest: '0.94.0', status: 'ready', account: 'in', plan: 'ChatGPT Pro', limited: 'Your plan is used up until 14:20', limits: [{ name: '5 hours', used: 100, resets: '14:20' }, { name: 'Weekly', used: 71, resets: 'Friday 08:00' }] },
    { id: 'antigravity', name: 'Antigravity', by: 'Google', about: "Google's coding agent", icon: 'antigravity', site: 'https://antigravity.google', version: '1.12.3', latest: '1.12.3', status: 'ready', account: 'out', methods: [{ id: 'google', name: 'Google account', about: 'With your Google account, in the browser' }, { id: 'key', name: 'API key', about: 'With a Gemini API key, paid by use' }] },
    { id: 'opencode', name: 'OpenCode', by: 'OpenCode', about: 'Open source, works with many model makers', icon: 'opencode', site: 'https://opencode.ai', status: 'missing', how: 'curl -fsSL https://opencode.ai/install | bash' },
    { id: 'ollama', name: 'Ollama', by: 'Ollama', about: 'Offline local models on your machine', icon: 'terminal', site: 'https://ollama.com', version: '0.6.2', latest: '0.6.2', status: 'ready', account: 'in', plan: 'Runs locally · Offline capable', model: 'qwen2.5-coder:14b', local: true },
    { id: 'lmstudio', name: 'LM Studio', by: 'LM Studio', about: 'Local OpenAI-compatible model server', icon: 'terminal', site: 'https://lmstudio.ai', status: 'missing', how: 'Download LM Studio from https://lmstudio.ai and start the local server', local: true },
  ],
  settings: [
    { id: 'chat', agent: 'claude', model: 'opus', effort: 'high' },
    { id: 'memory', units: 'metric', density: 'comfortable', visual: 'Warm minimal, tabular numbers', rules: ['Always use YYYY-MM-DD dates'] },
  ],
  memory: [
    { id: 'board', notes: ['Default sort is priority descending'] },
  ],
  pages: [
    { id: 'board', title: 'Board' },
  ],
  models: [
    { id: 'claude/', agent: 'claude', model: '', name: 'Its own choice', about: 'Whatever Claude Code uses by itself', levels: LEVELS('low', 'medium', 'high') },
    { id: 'claude/opus', agent: 'claude', model: 'opus', name: 'Opus 5.6', about: 'The most capable for long work', star: true, levels: LEVELS('low', 'medium', 'high', 'xhigh', 'max') },
    { id: 'claude/sonnet', agent: 'claude', model: 'sonnet', name: 'Sonnet 5.6', about: 'Quick, for everyday changes', star: true, levels: LEVELS('low', 'medium', 'high') },
    { id: 'claude/haiku', agent: 'claude', model: 'haiku', name: 'Haiku 5.5', about: 'The fastest', levels: [] },
    { id: 'codex/', agent: 'codex', model: '', name: 'Its own choice', about: 'Whatever Codex uses by itself', levels: LEVELS('low', 'medium', 'high') },
    { id: 'codex/gpt-6-codex', agent: 'codex', model: 'gpt-6-codex', name: 'GPT-6 Codex', about: 'Made for code', star: true, levels: LEVELS('low', 'medium', 'high', 'xhigh') },
    { id: 'ollama/qwen2.5-coder:14b', agent: 'ollama', model: 'qwen2.5-coder:14b', name: 'Qwen 2.5 Coder 14B', about: 'Local Ollama model · 14B Q4_K_M', levels: [] },
  ],
}
const one = (id, f) => samples.agents.map(a => a.id === id ? { ...a, ...f } : a)
export const states = {
  'sent here for one': { params: { section: 'agents', agent: 'antigravity' } },
  'agent open': { press: ['Claude Code, Ready'] },
  'sign in open': { press: ['Antigravity, Signed out'] },
  'install open': { press: ['OpenCode, Not installed'] },
  'models open': { press: ['Model'] },
  'installing and a code': { records: { agents: one('opencode', { task: 'install', step: 'Downloading, 34 of 58 MB' }).map(a => a.id === 'antigravity' ? { ...a, task: 'sign_in', step: 'Waiting for you', link: 'https://accounts.google.com', wants_code: true } : a.id === 'codex' ? { ...a, limited: '', account: 'out', task: 'sign_in', step: 'Waiting for you', link: 'https://auth.openai.com/device', code: 'WQTR-8KLM' } : a) } },
  'update failed and a model gone': { records: { settings: [{ id: 'chat', agent: 'claude', model: 'opus-4', effort: '' }], agents: one('codex', { limited: '', trouble: 'The update stopped: no space left on Studio' }) } },
  'nothing installed': { records: { agents: samples.agents.map(a => ({ ...a, status: 'missing', version: '', how: a.how ?? 'npm install -g @openai/codex', limited: '' })), models: [] } },
  'none found': { records: { agents: [], models: [] } },
  'many models': { records: { settings: [{ id: 'chat', agent: 'opencode', model: '', effort: '' }], agents: one('opencode', { status: 'ready', account: 'in', version: '1.9.0', latest: '1.9.0', plan: '3 providers' }), models: [...samples.models, ...OPEN.map((n, i) => ({ id: 'opencode/' + i, agent: 'opencode', model: 'm' + i, name: n, about: ['OpenRouter', 'Zen', 'Groq'][i % 3], levels: [] }))] }, press: ['Model'] },
}
