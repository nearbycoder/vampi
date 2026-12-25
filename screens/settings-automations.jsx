// Automations: what runs by itself and when, what it may do, and what it did.
import { took } from 'screens/run'
import { useSettingsPlace, SettingsColumn, SettingGroup, SettingRow, SettingStatus, SettingNote, SettingActs, SettingFact, SettingAsk, SettingMore, ServiceMark, count } from 'screens/settings-parts'

export const page = { title: 'Automations', icon: 'clock', about: 'What runs by itself, and when' }

const HOUR = 36e5
const STATES = {
  on: { words: 'On', tone: 'good' }, running: { words: 'Running now', busy: true }, paused: { words: 'Paused', tone: 'muted/50' }, waiting: { words: 'Waits for you', tone: 'warn' }, refused: { words: 'Not allowed', tone: 'muted/50' }, failing: { words: 'Failing', tone: 'bad' },
}
const RUNS = { done: { words: 'Done', tone: 'good' }, failed: { words: 'Failed', tone: 'bad' }, running: { words: 'Running', busy: true }, waiting: { words: 'Waits for you', tone: 'warn' }, stopped: { words: 'Stopped', tone: 'muted' } }
export const automationState = a => STATES[a.status] ?? STATES.on

export const isTriggerAutomation = a => {
  const w = String(a?.when ?? '').trim().toLowerCase()
  return w.startsWith('on ') || w.startsWith('trigger') || String(a?.id ?? '').startsWith('triggers/')
}
export const isFeedAutomation = a => {
  const w = String(a?.when ?? '').trim().toLowerCase()
  return w === 'hook' || String(a?.id ?? '').startsWith('feeds/') || a?.icon === 'rss'
}
export const automationCategory = a => (isTriggerAutomation(a) ? 'triggers' : isFeedAutomation(a) ? 'feeds' : 'schedules')
export const triggerConditionSummary = a => {
  if (a?.words) return a.words
  const w = String(a?.when ?? '').trim()
  return w.replace(/^trigger:?\s*/i, '') || 'Runs when matching records change'
}

const FILTERS = [
  { value: 'all', label: 'All' },
  { value: 'schedules', label: 'Schedules' },
  { value: 'feeds', label: 'Feeds' },
  { value: 'triggers', label: 'Triggers' },
]

export default function SettingsAutomations({ place }) {
  const own = useSettingsPlace(), { item, go } = place ?? own
  const all = useRecords('automations', { sort: 'title' }), runs = useRecords('runs', { sort: '-started_ms' }), one = all.get(item)
  const [filter, setFilter] = useState('all')
  if (one) return <Automation automation={one} runs={runs.filter(r => r.automation === one.id)} onBack={() => go('automations')} />
  const asks = all.filter(a => a.status === 'waiting'), rest = all.filter(a => a.status !== 'waiting')
  const shown = filter === 'all' ? rest : rest.filter(a => automationCategory(a) === filter)
  return (
    <SettingsColumn title="Automations" about="Work that runs by itself: at a set time, from a feed, or when records change. Each starts only when you allow it, and does only what you allowed.">
      {asks.map(a => <AutomationAsk key={a.id} automation={a} onOpen={() => go('automations', a.id)} />)}
      {rest.length > 0 && <DayLine automations={rest} runs={runs} onOpen={id => go('automations', id)} />}
      {rest.length > 0 && (
        <Col w="fill" gap={12}>
          <Row w="fill" gap={8} wrap>
            <Choice size="sm" wide={screen.narrow} value={filter} options={FILTERS} onChange={setFilter} />
          </Row>
          {shown.length > 0
            ? <SettingGroup>{shown.map(a => <AutomationRow key={a.id} automation={a} last={runs.find(r => r.automation === a.id)} onPress={() => go('automations', a.id)} />)}</SettingGroup>
            : <SettingGroup><Empty icon={filter === 'triggers' ? 'bolt' : filter === 'feeds' ? 'radio' : 'clock'} title={`No ${filter} yet`}>Ask an agent below to create one.</Empty></SettingGroup>}
        </Col>
      )}
      <NewAutomation first={!all.length} />
    </SettingsColumn>
  )
}

// The day around now: what ran to the left, what is to come to the right, one line for each automation.
export function DayLine({ automations, runs, onOpen }) {
  const s = useStyle(), t = useNow(60000), back = screen.narrow ? 6 : 9, ahead = screen.narrow ? 6 : 15
  const from = t - back * HOUR, to = t + ahead * HOUR, high = screen.narrow ? 42 : 30, top = 26, name = screen.narrow ? 0 : 150
  const rows = automations.filter(a => a.status !== 'refused' && ((a.next_ms ?? []).some(x => x < to) || runs.some(r => r.automation === a.id && r.at_ms > from)))
  if (!rows.length) return null
  const step = 3, first = Math.ceil(from / HOUR), marks = Array.from({ length: back + ahead }, (_, i) => (first + i) * HOUR).filter(m => new Date(m).getHours() % step === 0)
  const hour = m => String(new Date(m).getHours()).padStart(2, '0') + ':00'
  return (
    <SettingGroup title="Today">
      <Draw w="fill" h={top + rows.length * high + 12} label={`What ran in the last ${back} hours and runs in the next ${ahead}`} onPress={e => { const a = rows[Math.floor((e.y - top) / high)]; if (a) onOpen(a.id) }}>
        {({ w }) => {
          const x = ms => 16 + name + (ms - from) / (to - from) * (w - 32 - name), at = x(t)
          return (
            <>
              {marks.map(m => Math.abs(x(m) - at) > 6 && <Line key={m} x1={x(m)} x2={x(m)} y1={top} y2={top + rows.length * high} stroke="line" strokeW={1} />)}
              {marks.map(m => Math.abs(x(m) - at) > 34 && x(m) < w - 20 && <Label key={'h' + m} x={x(m)} y={18} anchor="center" size={10} color="muted">{hour(m)}</Label>)}
              <Line x1={at} x2={at} y1={top - 2} y2={top + rows.length * high} stroke="accent" strokeW={1.5} />
              <Label x={at} y={18} anchor="center" size={10} weight={600} color="text">Now</Label>
              {rows.map((a, i) => {
                const y = top + i * high + high / 2 + (screen.narrow ? 8 : 0), next = (a.next_ms ?? []).filter(n => n > t && n < to), often = next.length > 14, off = a.status === 'paused'
                return (
                  <Fragment key={a.id}>
                    <Label x={16} y={screen.narrow ? y - 14 : y} base="middle" size={screen.narrow ? s.sizes.xs : s.sizes.sm} color={off ? 'muted' : 'text'}>{a.title.length > 20 ? a.title.slice(0, 19) + '…' : a.title}</Label>
                    {often && !off ? <Line x1={at + 8} x2={w - 16} y1={y} y2={y} stroke="muted" strokeW={1.5} dash={[1, 5]} /> : !off && next.map(n => <Circle key={n} cx={x(n)} cy={y} r={4.5} stroke="muted" strokeW={1.5} fill={s.card.bg ?? 'bg'} />)}
                    {runs.filter(r => r.automation === a.id && r.started_ms > from && r.started_ms <= t).slice(0, 60).sort((p, q) => (p.status === 'failed') - (q.status === 'failed')).map(r => <Rect key={r.id} x={x(r.at_ms) - 1.5} y={y - 6} w={3} h={12} r={1.5} fill={(RUNS[r.status] ?? RUNS.done).tone ?? 'text'} />)}
                  </Fragment>
                )
              })}
            </>
          )
        }}
      </Draw>
    </SettingGroup>
  )
}

export function AutomationRow({ automation: a, last, onPress }) {
  const s = automationState(a), fine = a.status === 'on', trigger = isTriggerAutomation(a)
  const words = a.status === 'failing' ? a.why : trigger ? triggerConditionSummary(a) : a.words
  const mark = <ServiceMark icon={trigger ? 'bolt' : a.icon} off={a.status === 'paused' || a.status === 'refused'} />
  const title = trigger ? <Row gap={6} wrap><Text weight={500}>{a.title}</Text><Badge tone="accent">Trigger</Badge></Row> : a.title
  return (
    <SettingRow icon={mark} title={title} label={`${a.title}, ${s.words}`} onPress={onPress}
      about={screen.narrow ? <Col gap={4}><Text size="sm" color="muted">{words}</Text>{!fine && <SettingStatus tone={s.tone} busy={s.busy}>{s.words}</SettingStatus>}</Col> : words}
      end={!screen.narrow && <SettingStatus tone={s.tone} busy={s.busy}>{fine ? (a.next ? `Next ${a.next}` : a.last ? `Last ${a.last}` : trigger ? 'Watching' : 'On') : s.words}</SettingStatus>} />
  )
}

// One that waits to be allowed: everything it would do, and the answer.
export function AutomationAsk({ automation: a, onOpen }) {
  const s = useStyle()
  return (
    <Col w="fill" bg={s.card.bg} border="warn/45" borderW={s.line} radius="card" shadow={s.card.shadow} clip>
      <Row w="fill" gap={12} pad={16}>
        <ServiceMark icon={a.icon} />
        <Col grow gap={2}>
          <Text weight={s.weights.title}>{a.title}</Text>
          <Text size="sm" color="muted">{`${a.words}. ${a.who} made this and it waits for you.`}</Text>
        </Col>
      </Row>
      <Divider />
      <Col w="fill" gap={16} pad={16}>
        <Text>{a.about}</Text>
        {a.was && <SettingFact label="Changed">{a.was}</SettingFact>}
        <AutomationMay may={a.may} />
        <SettingActs>
          <Trusted do={{ automation: a.id, task: 'allow', terms: a.terms }} kind="primary" />
          <Trusted do={{ automation: a.id, task: 'refuse', terms: a.terms }} />
          {onOpen && <Button onPress={onOpen}>See the program</Button>}
        </SettingActs>
        <Text size="sm" color="muted">This allows exactly what is listed. If the time, the program or a service changes, you are asked again.</Text>
      </Col>
    </Col>
  )
}

export function AutomationMay({ may = [] }) {
  if (!may.length) return <Text size="sm" color="muted">It uses no service. It only reads and writes records in Vampi.</Text>
  return (
    <Col w="fill" gap={10}>
      {may.map((m, i) => (
        <Row key={i} w="fill" gap={10} align="start">
          <Icon name={m.icon ?? 'link'} size={16} color="muted" />
          <Text size="sm" grow>{m.does}<Text color="muted">{`  ${m.service}`}</Text></Text>
          <Text size="sm" color={m.writes && m.mode === 'auto' ? 'warn' : 'muted'}>{m.mode === 'ask' ? 'asks each time' : m.writes ? 'without asking' : 'reads'}</Text>
        </Row>
      ))}
    </Col>
  )
}

// ---- one automation

// What the other service needs to send here. The secret itself is only ever drawn by the client.
export function DeliveryRow({ automation: a }) {
  const words = { none: 'It takes nothing until it has a signing secret.', new: 'Copy the new secret to the service. It is shown once.', set: 'Every delivery is checked with the signing secret.' }
  return (
    <SettingGroup title="What sends to it">
      <Col w="fill" gap={14} pad={16}>
        <SettingFact label="Address"><Text size="sm" mono select>{a.address ?? ''}</Text></SettingFact>
        <Text size="sm" color="muted">{words[a.secret] ?? words.none}</Text>
        <SettingActs>
          {a.secret === 'new' && <Trusted do={{ automation: a.id, task: 'show_secret' }} kind="primary" />}
          <Trusted do={{ automation: a.id, task: 'secret' }} kind={a.secret === 'new' || a.secret === 'set' ? undefined : 'primary'} />
        </SettingActs>
      </Col>
    </SettingGroup>
  )
}

export function TriggerRow({ automation: a }) {
  return (
    <SettingGroup title="Trigger condition">
      <SettingRow icon="bolt" title={triggerConditionSummary(a)} about={[a.when && a.when !== 'trigger' && a.when, a.last && `Last fired ${a.last}`].filter(Boolean).join(' · ') || 'Fires automatically when matching records change'} end={<Badge tone="accent">Reactive</Badge>} />
    </SettingGroup>
  )
}

export function Automation({ automation: a, runs, onBack }) {
  const s = automationState(a), rows = useRecords('automations'), waits = a.status === 'waiting' || a.status === 'refused', trigger = isTriggerAutomation(a)
  return (
    <SettingsColumn back="Automations" onBack={onBack} title={a.title} mark={<ServiceMark icon={trigger ? 'bolt' : a.icon} size={44} off={a.status === 'paused'} />}
      about={<SettingStatus size="md" tone={s.tone} busy={s.busy}>{[s.words, a.status === 'on' && a.next && `next ${a.next}`].filter(Boolean).join(', ')}</SettingStatus>}>
      {waits ? <AutomationAsk automation={a} /> : (
        <Col w="fill" gap={20}>
          {a.status === 'failing' && <SettingNote tone="bad" title={a.why}>It tries again at its next time. Pages show what they had.</SettingNote>}
          <Text>{a.about}</Text>
          <SettingActs>
            {a.status !== 'running' && a.when !== 'hook' && !trigger && <Trusted do={{ automation: a.id, task: 'run' }} />}
            {a.status === 'paused' ? <Trusted do={{ automation: a.id, task: 'resume' }} kind="primary" /> : <Button icon="pause" onPress={() => rows.put(a.id, { paused: true, status: 'paused' })}>Pause</Button>}
            {a.page && <Button kind="quiet" iconEnd="arrow-right" onPress={() => app.open(a.page)}>{`Open ${a.page_title}`}</Button>}
          </SettingActs>
        </Col>
      )}
      {trigger && !waits && <TriggerRow automation={a} />}
      {!trigger && a.when !== 'hook' && !waits && <ScheduleRow automation={a} />}
      {a.when === 'hook' && !waits && <DeliveryRow automation={a} />}
      {!waits && <SettingGroup title="What it may do"><Col w="fill" pad={16}><AutomationMay may={a.may} /></Col></SettingGroup>}
      {!waits && <RunList runs={runs} />}
      <AutomationProgram automation={a} />
    </SettingsColumn>
  )
}

const DAYS = [['1', 'Mon', 'Monday'], ['2', 'Tue', 'Tuesday'], ['3', 'Wed', 'Wednesday'], ['4', 'Thu', 'Thursday'], ['5', 'Fri', 'Friday'], ['6', 'Sat', 'Saturday'], ['0', 'Sun', 'Sunday']]
const daysOf = d => d === '*' ? DAYS.map(x => x[0]) : d.split(',').flatMap(p => { const [a, b] = p.split('-').map(Number); return b === undefined ? [String(a % 7)] : Array.from({ length: Math.max(0, b - a + 1) }, (_, i) => String((a + i) % 7)) })
const cronDays = l => l.length === 7 ? '*' : ['1', '2', '3', '4', '5'].every(d => l.includes(d)) && l.length === 5 ? '1-5' : DAYS.map(d => d[0]).filter(d => l.includes(d)).join(',')
// A schedule as this page edits it, or null for one that only an agent can write.
const readWhen = when => {
  const e = when?.match(/^every (\d+)([mh])$/)
  if (e) return { sort: 'every', n: Number(e[1]) * (e[2] === 'h' ? 60 : 1), h: 8, m: 0, days: daysOf('*') }
  const c = when?.match(/^(\d+) (\d+) \* \* ([\d,*-]+)$/)
  return c ? { sort: 'at', n: 15, h: Number(c[2]), m: Number(c[1]), days: daysOf(c[3]) } : null
}
const writeWhen = d => d.sort === 'every' ? (d.n % 60 ? `every ${d.n}m` : `every ${d.n / 60}h`) : `${d.m} ${d.h} * * ${cronDays(d.days)}`

export function ScheduleRow({ automation: a }) {
  const [open, setOpen] = useState(false)
  return (
    <SettingGroup title="When">
      <SettingRow icon="clock" title={a.words} about={[a.last && `Last ran ${a.last}`, a.next && a.status !== 'paused' && `next ${a.next}`].filter(Boolean).join(', ') || 'Has not run yet'} open={open} onPress={() => setOpen(!open)} label="Change when it runs">
        <ScheduleEditor key={a.when} automation={a} />
      </SettingRow>
    </SettingGroup>
  )
}

export function ScheduleEditor({ automation: a }) {
  const was = readWhen(a.when), [d, setD] = useState(was ?? { sort: 'at', n: 15, h: 8, m: 0, days: daysOf('1-5') })
  const set = f => setD({ ...d, ...f }), next = writeWhen(d), same = was && next === writeWhen(was)
  return (
    <Col w="fill" gap={16}>
      {!was && <Text size="sm" color="muted">It has a schedule of its own kind. Choosing one here replaces it.</Text>}
      <Choice wide={screen.narrow} value={d.sort} options={[{ value: 'at', label: 'At a time' }, { value: 'every', label: 'Again and again' }]} onChange={sort => set({ sort })} />
      {d.sort === 'at' ? <><DayPick days={d.days} onChange={days => set({ days })} /><TimePick h={d.h} m={d.m} onChange={set} /></> : (
        <Row w="fill" gap={6} wrap>{[[1, '1 minute'], [5, '5 minutes'], [15, '15 minutes'], [30, '30 minutes'], [60, '1 hour'], [180, '3 hours'], [720, '12 hours']].map(([n, l]) => <Button key={n} size="sm" kind={d.n === n ? 'plain' : 'quiet'} onPress={() => set({ n })}>{l}</Button>)}</Row>
      )}
      {same ? <Text size="sm" color="muted">This is how it runs now.</Text> : <SettingActs><Trusted do={{ automation: a.id, task: 'when', when: next }} kind="primary" />{was && <Button kind="quiet" onPress={() => setD(was)}>Keep as it is</Button>}</SettingActs>}
    </Col>
  )
}

export function DayPick({ days, onChange }) {
  const s = useStyle()
  return (
    <Row w={screen.narrow ? 'fill' : 'hug'} gap={4}>
      {DAYS.map(([d, short, long]) => {
        const on = days.includes(d)
        return (
          <Row key={d} w={screen.narrow ? undefined : 48} grow={screen.narrow} h={screen.narrow ? 40 : s.control.h - 2} justify="center" radius="control" bg={on ? 'text' : undefined} border={on ? 'text' : 'line'} borderW={s.line} motion="smooth"
            hover={on ? undefined : { border: 'muted' }} label={`${long}${on ? ', on' : ''}`} onPress={() => { const l = on ? days.filter(x => x !== d) : [...days, d]; if (l.length) onChange(l) }}>
            <Text size="sm" weight={500} color={on ? 'bg' : 'muted'}>{screen.narrow ? short.slice(0, 2) : short}</Text>
          </Row>
        )
      })}
    </Row>
  )
}

export function TimePick({ h, m, onChange }) {
  const s = useStyle(), two = n => String(n).padStart(2, '0'), move = by => { const t = (h * 60 + m + by + 1440) % 1440; onChange({ h: Math.floor(t / 60), m: t % 60 }) }
  return (
    <Row w="fill" gap={16}>
      <Row w="hug" gap={4}>
        <Button size="sm" icon="minus" label="Fifteen minutes earlier" onPress={() => move(-15)} />
        <Text size="xl" weight={600} minW={74} align="center">{`${two(h)}:${two(m)}`}</Text>
        <Button size="sm" icon="plus" label="Fifteen minutes later" onPress={() => move(15)} />
      </Row>
      <Col grow maxW={320}><Slider label="Time of day" value={h * 60 + m} min={0} max={1425} step={15} color="muted" onChange={t => onChange({ h: Math.floor(t / 60), m: t % 60 })} /></Col>
    </Row>
  )
}

export function RunList({ runs }) {
  const [open, setOpen] = useState(''), [more, setMore] = useState(false), shown = more ? runs : runs.slice(0, 5)
  return (
    <SettingGroup title="Last runs">
      {!runs.length && <Empty icon="history" title="It has not run yet">Each run shows here with everything it called.</Empty>}
      {shown.map(r => <RunRow key={r.id} run={r} open={open === r.id} onPress={() => setOpen(open === r.id ? '' : r.id)} />)}
      {shown.length < runs.length && <SettingMore onPress={() => setMore(true)}>{`Show ${runs.length - shown.length} more`}</SettingMore>}
    </SettingGroup>
  )
}

export function RunRow({ run: r, open, onPress }) {
  const s = RUNS[r.status] ?? RUNS.done, calls = r.calls ?? []
  return (
    <SettingRow icon={<Col w={18} align="center">{s.busy ? <Spinner size={14} /> : <Col w={7} h={7} radius={4} bg={s.tone} />}</Col>} title={r.when} label={`${r.when}, ${s.words}`} open={open} onPress={onPress}
      about={r.status === 'failed' ? r.trouble : r.said} tone={r.status === 'failed' ? 'bad' : undefined} end={screen.narrow ? undefined : [r.status !== 'done' && s.words, count(calls.length, 'call'), took(r.took_ms)].filter(Boolean).join(', ')}>
      {screen.narrow && <Text size="sm" color="muted">{[s.words, count(calls.length, 'call'), took(r.took_ms)].filter(Boolean).join(', ')}</Text>}
      <CallList calls={calls} />
      <SettingActs><Button kind="quiet" size="sm" iconEnd="arrow-right" onPress={() => app.open('run', { run: r.id })}>All it sent and got back</Button></SettingActs>
    </SettingRow>
  )
}

// What a run called, in order. What changed something outside stands out.
export function CallList({ calls }) {
  const longest = Math.max(1, ...calls.map(c => c.took_ms ?? 0))
  if (!calls.length) return <Text size="sm" color="muted">It called nothing outside Vampi.</Text>
  return (
    <Col w="fill" gap={0}>
      {calls.map((c, i) => (
        <Row key={i} w="fill" gap={10} align="start" pad={[0, 7]}>
          <Icon name={c.icon ?? 'link'} size={15} color={c.status === 'failed' ? 'bad' : 'muted'} />
          <Col grow gap={1}>
            <Text size="sm">{c.text}{c.writes && <Text color="warn" weight={500}>{'  changed something'}</Text>}</Text>
            {c.detail && <Text size="sm" color={c.status === 'failed' ? 'bad' : 'muted'}>{c.detail}</Text>}
          </Col>
          {!screen.narrow && c.took_ms !== undefined && <Col w={64} pad={[8, 0, 0, 0]} align="end"><Col w={Math.max(2, Math.round(64 * c.took_ms / longest))} h={3} radius={2} bg={c.status === 'failed' ? 'bad' : 'text/25'} /></Col>}
          <Text size="xs" color="muted" minW={44} align="end">{took(c.took_ms)}</Text>
        </Row>
      ))}
    </Col>
  )
}

export function AutomationProgram({ automation: a }) {
  const rows = useRecords('automations'), [open, setOpen] = useState(''), flip = k => setOpen(open === k ? '' : k)
  return (
    <SettingGroup>
      {a.code && <SettingRow icon="code" title="The program" about={`Written by ${a.who}. Ask an agent to change it.`} open={open === 'code'} onPress={() => flip('code')}><Code text={a.code} lang="js" bg="bg" radius="control" lines={24} /><SettingAsk placeholder={screen.narrow ? 'What to change' : 'What should it do differently?'} ask={w => `Change the automation "${a.title}": ${w}`} /></SettingRow>}
      <SettingRow icon="trash" title="Delete it" about="It does not run again. What it wrote stays, and you can undo this." open={open === 'gone'} onPress={() => flip('gone')}>
        <SettingActs><Button kind="danger" onPress={() => rows.remove(a.id)}>{`Delete ${a.title}`}</Button><Button kind="quiet" onPress={() => setOpen('')}>Keep it</Button></SettingActs>
      </SettingRow>
    </SettingGroup>
  )
}

const IDEAS = [
  { icon: 'git-pull-request', title: 'Keep my open pull requests on a page', ask: 'Make a page of my open pull requests that keeps itself up to date from GitHub, with review state and checks, the ones waiting for me first.' },
  { icon: 'sun', title: 'Sum up my tasks every weekday at 08:00', ask: 'Every weekday at 08:00, read my tasks and write a short summary of what is due and what is stuck. Keep the latest one on a page called Briefing.' },
  { icon: 'news', title: 'Follow the news of a site', ask: 'Follow the news feed of a web site on a page of its own. Ask me for its address first.' },
]
export function NewAutomation({ first }) {
  return (
    <SettingGroup plain title={first ? 'Nothing runs by itself yet' : 'New automation'} about="Say what to do and when. An agent sets it up, and you see all it would do before it starts.">
      <Col w="fill" gap={12}>
        <SettingAsk placeholder={screen.narrow ? 'Fridays at 16:00 …' : 'Every Friday at 16:00, …'} ask={w => `Set up an automation: ${w}`} button="Set up" />
        {first && <SettingGroup>{IDEAS.map(i => <SettingRow key={i.title} icon={i.icon === 'news' ? 'newspaper' : i.icon} title={i.title} onPress={() => app.ask(i.ask)} />)}</SettingGroup>}
      </Col>
    </SettingGroup>
  )
}

const NOW = Date.UTC(2026, 11, 23, 9, 41), at = (h, m = 0, day = 23) => Date.UTC(2026, 11, day, h, m), PER = (every, n) => Array.from({ length: n }, (_, i) => NOW + (i + 1) * every * 6e4)
const CALL = (service, icon, text, detail, took_ms, f) => ({ id: text, service, icon, text, detail, took_ms, status: 'done', ...f })
const BRIEF = (id, h, day, when, f) => ({ id, automation: 'brief', started_ms: at(h, 0, day), when, took_ms: 21000, status: 'done', said: '4 tasks due, 1 stuck on a review', calls: [CALL('Vampi', 'check', 'Read tasks', '38 records', 12), CALL('Linear', 'layers', 'List issues', 'assigned to me, open', 840), CALL('Google Calendar', 'calendar', 'List events', 'Wednesday', 610), CALL('Vampi', 'file', 'Write the summary', 'briefings/today', 9)], ...f })
export const samples = {
  automations: [
    { id: 'brief', title: 'Morning brief', about: 'Reads your tasks, Linear issues and calendar, and writes a short summary on Briefing.', icon: 'sun', who: 'Claude Code', status: 'on', when: '0 8 * * 1-5', words: 'Weekdays at 08:00', next: 'tomorrow at 08:00', last: 'today at 08:00', next_ms: [at(8, 0, 24)], page: 'briefing', page_title: 'Briefing',
      may: [{ service: 'Linear', icon: 'layers', does: 'List your issues', mode: 'auto' }, { service: 'Google Calendar', icon: 'calendar', does: 'List your events', mode: 'auto' }],
      code: "const issues = linear.list_issues({ assignee: 'me', state: 'open' })\nconst events = calendar.list_events({ day: today() })\nconst due = records('tasks').filter(t => t.due <= today() && !t.done)\n\nconst words = agent.write('A short summary: what is due, what is stuck.', { issues, events, due })\nrecords('briefings').put('today', { words, day: today() })" },
    { id: 'pulls', title: 'Pull requests', about: 'Keeps Pull requests up to date from GitHub.', icon: 'git-pull-request', who: 'Claude Code', status: 'failing', why: 'GitHub did not accept the key', when: 'every 5m', words: 'Every 5 minutes', next: 'in 3 minutes', last: '2 minutes ago', next_ms: PER(5, 48), page: 'pulls', page_title: 'Pull requests', may: [{ service: 'GitHub', icon: 'git-merge', does: 'List pull requests', mode: 'auto' }, { service: 'GitHub', icon: 'git-merge', does: 'Read reviews and checks', mode: 'auto' }], code: "const pulls = github.list_pull_requests({ involves: 'me', state: 'open' })\nrecords('pulls').replace(pulls)" },
    { id: 'inbox', title: 'Draft replies', about: 'Finds mail that waits for an answer and drafts one for each. Nothing is sent.', icon: 'mail', who: 'Codex', status: 'on', when: 'every 3h', words: 'Every 3 hours', next: 'today at 12:00', last: 'today at 09:00', next_ms: [at(12), at(15), at(18), at(21)], may: [{ service: 'Gmail', icon: 'mail', does: 'Search mail', mode: 'auto' }, { service: 'Gmail', icon: 'mail', does: 'Create drafts', writes: true, mode: 'auto' }], code: "for (const t of gmail.search_threads({ q: 'is:unread to:me' }))\n  gmail.create_draft({ thread: t.id, body: agent.write('A short reply', t) })" },
    { id: 'deploys', title: 'Deploy log', about: 'Writes each deployment to Deploys when Vercel reports one.', icon: 'rocket', who: 'you', status: 'on', when: 'hook', words: 'When something is sent', address: 'https://studio.example.org/hook/deploys', secret: 'set', last: 'yesterday at 17:52', next_ms: [], may: [], page: 'deploys', page_title: 'Deploys' },
    { id: 'triggers/urgent', title: 'Flag urgent tasks', about: 'Notifies you and logs an entry whenever a task priority becomes urgent.', icon: 'bolt', who: 'Claude Code', status: 'on', when: 'on tasks put (priority = "urgent")', words: 'When a record in tasks is changed (where priority = "urgent")', last: 'today at 09:12', next_ms: [], may: [], page: 'tasks', page_title: 'Tasks' },
    { id: 'water', title: 'Plants', about: 'Adds a task for each plant that needs water.', icon: 'leaf', who: 'Claude Code', status: 'paused', when: '0 9 * * 6', words: 'Saturdays at 09:00', last: 'on 12 December', next_ms: [], may: [] },
    { id: 'digest', title: 'Weekly digest', about: "Every Friday it reads the week's finished Linear issues, writes a summary and posts it to #team in Slack.", icon: 'send', who: 'Claude Code', status: 'waiting', when: '0 16 * * 5', words: 'Fridays at 16:00', terms: 3, was: 'It posts to #team, not to #product', next_ms: [], may: [{ service: 'Linear', icon: 'layers', does: 'List finished issues', mode: 'auto' }, { service: 'Slack', icon: 'hash', does: 'Post one message to #team', writes: true, mode: 'auto' }, { service: 'between services', icon: 'arrow-right', does: 'Send what it read in Linear to Slack', writes: true, mode: 'auto' }], code: "const done = linear.list_issues({ state: 'done', since: today(-7) })\nslack.post_message({ channel: '#team', text: agent.write('A summary of this week', done) })" },
  ],
  runs: [
    BRIEF('b1', 8, 23, 'Today at 08:00'), BRIEF('b2', 8, 22, 'Yesterday at 08:00', { said: '6 tasks due' }),
    BRIEF('b3', 8, 21, 'Monday at 08:00', { status: 'failed', trouble: 'Claude Code: the weekly limit was reached', took_ms: 34000, calls: [CALL('Vampi', 'check', 'Read tasks', '35 records', 11), CALL('Linear', 'layers', 'List issues', 'Linear took longer than 30 seconds', 30000, { status: 'failed' })] }),
    ...Array.from({ length: 5 }, (_, i) => ({ id: 'p' + i, automation: 'pulls', started_ms: NOW - (2 + i * 5) * 6e4, when: `${2 + i * 5} minutes ago`, took_ms: 400, status: i < 2 ? 'failed' : 'done', trouble: i < 2 ? 'GitHub did not accept the key' : '', said: '7 pull requests, nothing new', calls: [CALL('GitHub', 'git-merge', 'List pull requests', i < 2 ? '401, bad credentials' : '7 found', 390, i < 2 ? { status: 'failed' } : {})] })),
    ...[3, 6, 9].map(h => ({ id: 'i' + h, automation: 'inbox', started_ms: at(h), when: `Today at 0${h}:00`, took_ms: 14000, status: 'done', said: h === 9 ? '2 drafts written' : 'Nothing to answer', calls: [CALL('Gmail', 'mail', 'Search mail', '3 found', 720), ...(h === 9 ? [CALL('Gmail', 'mail', 'Create draft', 'To Ana Ruiz: Contract for January', 940, { writes: true }), CALL('Gmail', 'mail', 'Create draft', 'To Ben Osei: Re: Invoice 2209', 910, { writes: true })] : [])] })),
  ],
}
const go = item => ({ params: { section: 'automations', item } })
export const states = {
  'none yet': { records: { automations: [], runs: [] } },
  'a run open': { ...go('brief'), press: ['Monday at 08:00, Failed'] },
  'its schedule': { ...go('brief'), press: ['Change when it runs', 'Friday, on', 'Fifteen minutes later'] },
  failing: { ...go('pulls'), press: ['The program'] },
  'what it changed': { ...go('inbox'), press: ['Today at 09:00, Done'] },
  waiting: go('digest'), paused: { ...go('water'), press: ['Delete it'] }, 'by a hook': go('deploys'),
  'running now': { ...go('brief'), records: { automations: samples.automations.map(a => a.id === 'brief' ? { ...a, status: 'running', next: '' } : a), runs: [BRIEF('b0', 9, 23, 'Now', { status: 'running', said: 'Reading Linear', took_ms: 3000, calls: [CALL('Vampi', 'check', 'Read tasks', '38 records', 12)] }), ...samples.runs] } },
}
