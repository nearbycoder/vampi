// Who answers and how hard it thinks: agents down the side, their models in the middle, levels of reasoning beside them.
// The composer opens it over its chip. Typing looks through every agent; the arrows, Enter and mod+1 to 9 choose.
export const page = { title: 'Choose a model', icon: 'sliders', about: 'The agent, model and reasoning a chat uses' }

export const has = (text, words) => { const t = text.toLowerCase(); return words.toLowerCase().split(' ').filter(Boolean).every(w => t.includes(w)) }
export const modelOf = (models, use) => models.find(m => m.agent === use.agent && m.model === (use.model ?? ''))
export const levelOf = (model, use) => (model?.levels ?? []).find(l => l.id === use.effort) ?? (model?.levels ?? []).find(l => l.usual)
// A level is kept when the other model has it too.
const switched = (model, use) => ({ agent: model.agent, model: model.model, effort: (model.levels ?? []).some(l => l.id === use.effort) ? use.effort : '' })
const inner = s => Math.max(0, s.radius.control - 2)

export function AgentMark({ agent, size = 16, color = 'text', opacity }) { return <Icon name={['claude', 'codex', 'antigravity', 'opencode'].includes(agent) ? agent : 'sparkles'} size={size} color={color} opacity={opacity} /> }

export function RailButton({ label, on, dim, onPress, children }) {
  return (
    <Stack w={40} h={40} radius="control" align="center" justify="center" bg={on ? 'raised' : undefined} opacity={dim ? 0.4 : 1} label={label} tip={label} hover={{ bg: 'raised' }} onPress={onPress}>
      {children}
    </Stack>
  )
}

export function AgentRail({ agents, tab, onTab, onSetup }) {
  const s = useStyle()
  return (
    <Scroll w={53} h="fill" pad={[6, 6]} gap={2} align="center" border="line" borderW={s.line} borders="r">
      <RailButton label="Favourites" on={tab === 'star'} onPress={() => onTab('star')}><Icon name="star" size={18} color={tab === 'star' ? 'text' : 'muted'} /></RailButton>
      {agents.map(a => (
        <RailButton key={a.id} label={a.status === 'missing' ? a.name + ' is not installed' : a.name} on={tab === a.id} dim={a.status === 'missing'} onPress={() => a.status === 'missing' ? onSetup(a.id) : onTab(a.id)}>
          <AgentMark agent={a.id} size={20} color={tab === a.id ? 'text' : 'muted'} />
        </RailButton>
      ))}
      <RailButton label="Set up agents" onPress={() => onSetup()}><Icon name="plus" size={18} color="muted" /></RailButton>
    </Scroll>
  )
}

export function ModelRow({ model, on, lit, at, mixed, onPress, onStar }) {
  const s = useStyle()
  return (
    <Row w="fill" minH={screen.narrow ? 48 : 36} pad={[0, 4, 0, 10]} gap={10} radius={inner(s)} bg={lit ? 'raised' : undefined} hover={{ bg: 'raised' }} label={model.title + ', ' + model.agent_name} tip={model.about} onPress={onPress}>
      {mixed && <AgentMark agent={model.agent} size={15} color="muted" />}
      <Row grow gap={8}>
        <Text lines={1} weight={on ? s.weights.label : undefined}>{mixed ? model.title : model.name}</Text>
        {on && <Icon name="check" size={14} />}
      </Row>
      {at < 9 && !screen.narrow && <Text size="xs" mono color="muted" opacity={0.7}>{at + 1}</Text>}
      <Stack w={screen.narrow ? 40 : 28} h={screen.narrow ? 40 : 28} radius={inner(s)} align="center" justify="center" hover={{ bg: 'line' }} onPress={onStar}
        label={(model.star ? 'Remove ' : 'Add ') + model.title + (model.star ? ' from favourites' : ' to favourites')}>
        <Icon name="star" size={14} color={model.star ? 'warn' : 'muted'} opacity={model.star ? 1 : 0.5} />
      </Stack>
    </Row>
  )
}

export function LevelRow({ level, on, onPress }) {
  const s = useStyle()
  return (
    <Row w="fill" minH={36} pad={[10, 0]} gap={8} radius={inner(s)} hover={{ bg: 'raised' }} label={'Reasoning: ' + level.name} onPress={onPress}>
      <Text grow lines={1} weight={on ? s.weights.label : undefined}>{level.name}</Text>
      {level.usual && <Text size="xs" color="muted">Default</Text>}
      {on && <Icon name="check" size={14} />}
    </Row>
  )
}

// The levels as a column beside the models, or `flat` below them where there is no room.
export function Levels({ model, use, flat, onPick }) {
  const s = useStyle(), levels = model?.levels ?? [], now = levelOf(model, use)
  if (flat) return levels.length > 0 && (
    <Col w="fill" gap={8} pad={[12, 10]} border="line" borderW={s.line} borders="t">
      <Text size="xs" color="muted" lines={1}>{'Reasoning, ' + model.title}</Text>
      <Row w="fill" gap={6} wrap>
        {levels.map(l => <Button key={l.id} size="sm" kind={l.id === now?.id ? 'plain' : 'quiet'} label={'Reasoning: ' + l.name} onPress={() => onPick(l.id)}>{l.name}</Button>)}
      </Row>
    </Col>
  )
  return (
    <Col w={190} h="fill" gap={0} border="line" borderW={s.line} borders="l">
      <Row w="fill" h={45} pad={[16, 0]} border="line" borderW={s.line} borders="b"><Text color="muted" lines={1}>Reasoning</Text></Row>
      <Scroll grow w="fill" pad={6} gap={1}>
        {levels.map(l => <LevelRow key={l.id} level={l} on={l.id === now?.id} onPress={() => onPick(l.id)} />)}
        {!levels.length && <Said>{model ? 'This model has no levels to choose from.' : 'Choose a model first.'}</Said>}
      </Scroll>
    </Col>
  )
}

export function LimitRow({ limit }) {
  const full = limit.used >= 100, near = limit.used >= 80
  return (
    <Row w="fill" gap={10}>
      <Text size="xs" color="muted" lines={1}>{limit.name}</Text>
      <Col grow><Progress value={limit.used / 100} h={4} color={full ? 'bad' : near ? 'warn' : 'muted'} /></Col>
      <Text size="xs" color={full ? 'bad' : near ? 'warn' : 'muted'} lines={1}>{limit.used + '% used' + (limit.resets ? ', resets ' + limit.resets : '')}</Text>
    </Row>
  )
}

function Said({ children, action }) {
  return <Col w="fill" gap={12} pad={[10, 12]}><Text size="sm" color="muted">{children}</Text>{action}</Col>
}

// `use` is { agent, model, effort }, and `onUse` gets another one. `flat` puts the levels below the models.
export function ModelPicker({ use, onUse, onClose, running, flat = screen.narrow, h = 380 }) {
  const s = useStyle(), models = useRecords('models'), agents = useRecords('agents')
  const [words, setWords] = useState('')
  const [chosen, setTab] = useState('')
  const [mark, setMark] = useState(-1)
  const tab = words ? '' : chosen || (models.some(m => m.star) ? 'star' : use.agent), agent = agents.get(tab)
  const shown = models.filter(m => words ? has(m.title + ' ' + m.agent_name, words) : tab === 'star' ? m.star : m.agent === tab).slice(0, 80)
  const now = modelOf(models, use), limits = agents.get(use.agent)?.limits ?? [], out = agent?.account === 'out'
  const at = mark < 0 ? (words ? 0 : shown.findIndex(m => m.id === now?.id)) : Math.min(mark, shown.length - 1)
  const setup = id => { onClose?.(); app.open('settings', { section: 'agents', agent: id }) }
  // It stays open for a model with levels, so that one can be chosen; pressing the model in use closes it.
  const pick = m => { if (!m) return; if (m.id !== now?.id) onUse(switched(m, use)); if (m.id === now?.id || !(m.levels ?? []).length) onClose?.() }
  const step = by => shown.length && setMark((Math.max(at, by > 0 ? -1 : 0) + by + shown.length) % shown.length)
  useEffect(() => () => { setWords(''); setMark(-1) }, [])
  useKey('up', () => step(-1))
  useKey('down', () => step(1))
  useKey(['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(d => 'mod+' + d), k => pick(shown[Number(k.slice(4)) - 1]))
  return (
    <Col w="fill" gap={0}>
      <Row w="fill" h={h} gap={0} align="stretch">
        <AgentRail agents={agents} tab={tab} onTab={t => { setTab(t); setWords(''); setMark(-1) }} onSetup={setup} />
        <Col grow h="fill" gap={0}>
          <Row w="fill" h={45} pad={[16, 0]} gap={10} border="line" borderW={s.line} borders="b">
            <Icon name="search" size={15} color="muted" />
            <Entry grow value={words} onChange={v => { setWords(v); setMark(-1) }} onEnter={() => pick(shown[at])} focus={!screen.narrow} label="Search models" placeholder="Search models" />
          </Row>
          <Scroll grow w="fill" pad={6} gap={1}>
            {out ? <Said action={<Button onPress={() => setup(agent.id)}>Sign in</Button>}>{agent.name + ' is not signed in.'}</Said>
              : shown.map((m, i) => <ModelRow key={m.id} model={m} at={i} mixed={!agent} on={m.id === now?.id} lit={i === at} onPress={() => pick(m)} onStar={() => models.put(m.id, { star: !m.star })} />)}
            {!out && !shown.length && (words ? <Said>No model has that in its name.</Said> : tab === 'star' ? <Said>Star the models you use most to keep them here.</Said>
              : agent?.task === 'models' ? <Row gap={10} pad={10}><Spinner size={14} /><Text size="sm" color="muted">Loading models</Text></Row>
                : <Said action={<Button onPress={() => app.do('load_models', { agent: tab })}>Load models</Button>}>{(agent?.name ?? 'This agent') + ' has not said which models it has.'}</Said>)}
          </Scroll>
        </Col>
        {!flat && <Levels model={now} use={use} onPick={effort => { onUse({ ...use, effort }); onClose?.() }} />}
      </Row>
      {flat && <Levels flat model={now} use={use} onPick={effort => onUse({ ...use, effort })} />}
      {(running || limits.length > 0) && (
        <Col w="fill" gap={6} pad={[16, 10]} border="line" borderW={s.line} borders="t">
          {running && <Text size="xs" color="muted">A change holds from the next prompt.</Text>}
          {limits.map(l => <LimitRow key={l.name} limit={l} />)}
        </Col>
      )}
    </Col>
  )
}

// The chip in the composer that says what is in use.
export function ModelChip({ use, open, onPress, short }) {
  const models = useRecords('models'), agents = useRecords('agents'), s = useStyle()
  const now = modelOf(models, use), level = levelOf(now, use), agent = agents.get(use.agent), gone = !!use.model && !now && models.some(m => m.agent === use.agent)
  const name = gone ? 'Model no longer offered' : now ? now.name : use.model || agent?.name || 'Choose a model'
  return (
    <Row w="hug" minW={short ? Math.max(96, s.sizes.sm * 8) : undefined} h={screen.narrow ? 40 : 28} pad={[8, 0]} gap={7} radius={inner(s)} bg={open ? 'raised' : undefined} hover={{ bg: 'raised' }} onPress={onPress} tip="Model and reasoning"
      label={'Model: ' + name + (level ? '. Reasoning: ' + level.name : '')}>
      {use.agent && <AgentMark agent={use.agent} size={14} color="muted" />}
      <Text size="sm" lines={1} color={gone ? 'warn' : 'text'}>{name}</Text>
      {level && !short && <Text size="sm" lines={1} color="muted">{level.name}</Text>}
      <Icon name="chevron-down" size={12} color="muted" />
    </Row>
  )
}

export default function PickerPage() {
  const s = useStyle(), start = useRecord('settings', 'chat'), settings = useRecords('settings')
  const use = start ?? { agent: 'claude', model: '', effort: '' }
  return (
    <Page title="What new chats use" about="A chat can use another agent or model at any time." maxW={640}>
      <Col w="fill" bg="surface" border="line" borderW={s.line} radius="card" clip><ModelPicker use={use} onUse={u => settings.put('chat', u)} /></Col>
    </Page>
  )
}

// ---- Example data for the lab

const L = (names, usual) => names.map(n => ({ id: n.toLowerCase().replace(' ', '_'), name: n, usual: n === usual }))
const M = (agent, agent_name, model, name, title, about, levels, star) => ({ id: agent + '/' + model, agent, agent_name, model, name, title, about, levels, star: !!star })
export const samples = {
  settings: [{ id: 'chat', agent: 'claude', model: 'opus', effort: 'high' }],
  agents: [
    { id: 'claude', name: 'Claude', status: 'ready', account: 'in', plan: 'Claude Max', limits: [] },
    { id: 'codex', name: 'Codex', status: 'ready', account: 'in', plan: 'ChatGPT Plus', limits: [{ name: '5 hours', used: 34, resets: '14:20' }, { name: 'Weekly', used: 86, resets: 'Tuesday 09:00' }] },
    { id: 'antigravity', name: 'Antigravity', status: 'ready', account: 'out' },
    { id: 'opencode', name: 'OpenCode', status: 'missing', account: 'unknown' },
  ],
  models: [
    M('claude', 'Claude', 'opus', 'Opus 5.6', 'Claude Opus 5.6', 'For hard and long work', L(['Low', 'Medium', 'High', 'Extra high', 'Max'], 'High'), true),
    M('claude', 'Claude', 'fable', 'Fable 5.2', 'Claude Fable 5.2', 'For the hardest problems', L(['Low', 'Medium', 'High', 'Extra high', 'Max'], 'High')),
    M('claude', 'Claude', 'sonnet', 'Sonnet 5.6', 'Claude Sonnet 5.6', 'For everyday changes', L(['Low', 'Medium', 'High', 'Max'], 'Medium'), true),
    M('claude', 'Claude', 'haiku', 'Haiku 5.5', 'Claude Haiku 5.5', 'Quick answers', []),
    M('codex', 'Codex', 'large', 'Codex Large', 'Codex Large', 'The most capable one', L(['Low', 'Medium', 'High', 'Extra high'], 'Medium'), true),
    M('codex', 'Codex', 'standard', 'Codex Standard', 'Codex Standard', 'For everyday changes', L(['Low', 'Medium', 'High'], 'Medium')),
    M('codex', 'Codex', 'mini', 'Codex Mini', 'Codex Mini', 'Quick and light', L(['Low', 'Medium'], 'Medium')),
  ],
}
