// A program that an agent or an automation ran: what it called, what came back, what a person was asked, and whether it
// still runs or waits. The chat shows the same parts under a tool call, so the lines, details and questions live here.
import { beside } from 'kit/words'

export const page = { title: 'Program', icon: 'code', about: 'What a program called, got back and asked' }

export const took = ms => ms === undefined || ms === null ? '' : ms < 950 ? '0.' + Math.max(1, Math.round(ms / 100)) + 's' : ms < 59500 ? Math.round(ms / 1000) + 's'
  : ms < 3570000 ? Math.floor(ms / 60000) + 'm' + (ms % 60000 < 1000 ? '' : ' ' + Math.floor(ms % 60000 / 1000) + 's') : Math.floor(ms / 3600000) + 'h ' + Math.floor(ms % 3600000 / 60000) + 'm'
export const many = (n, one, more) => n + ' ' + (n === 1 ? one : more ?? one + 's')
const plain = v => typeof v === 'string' ? v : typeof v === 'object' ? JSON.stringify(v) : String(v)
const parsed = text => { try { return JSON.parse(text) } catch (e) { return undefined } }

// ---- Lines and details, shared with the chat

// How far a step is. `icon` is what shows when there is nothing to say about it.
export function StepMark({ status, icon = 'check' }) {
  if (status === 'running' || status === 'streaming') return <Spinner size={14} color="text" />
  if (status === 'waiting') return <Icon name="clock" size={14} color="warn" />
  if (status === 'failed') return <Icon name="alert" size={14} color="bad" />
  if (status === 'refused') return <Icon name="ban" size={14} color="muted" />
  if (status === 'stopped') return <Icon name="stop" size={14} color="muted" />
  return <Icon name={icon} size={14} color="muted" />
}

// One line for one step. With `onPress` it unfolds, and `children` are what shows then.
export function StepLine({ status, icon, title, detail, mark, end, open, label = title, onPress, children }) {
  const s = useStyle(), loud = status === 'failed' ? 'bad' : status === 'running' || status === 'waiting' ? 'text' : 'muted'
  return (
    <Col w="fill" gap={0}>
      <Row w="fill" minH={screen.narrow ? 40 : 28} pad={[8, 3]} gap={10} radius="control" label={label} onPress={onPress} hover={onPress ? { bg: 'raised' } : undefined}>
        <StepMark status={status} icon={icon} />
        <Text size="sm" lines={1} grow={!detail} color={loud}>{title}</Text>
        {detail && <Text size="sm" lines={1} grow color="muted" opacity={0.88}>{beside(s, title, detail, 100 + (typeof end === 'string' ? end.length * s.sizes.xs * 0.6 : 40))}</Text>}
        {mark}
        {end && <Text size="xs" color="muted">{end}</Text>}
        {onPress && <Icon name={open ? 'chevron-down' : 'chevron-right'} size={12} color="muted" />}
      </Row>
      {open && <Col w="fill" gap={10} pad={[4, 8, 12, 32]}>{children}</Col>}
    </Col>
  )
}

// Text exactly as it is, with a way to copy it.
export function CodeBlock({ title, text = '', lang, lines = 14, stick }) {
  const s = useStyle()
  const [copied, setCopied] = useState(false)
  return (
    <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="control" clip>
      <Row w="fill" minH={screen.narrow ? 40 : 30} pad={[0, 4, 0, 12]} gap={8} border="line" borderW={s.line} borders="b">
        <Text size="xs" color="muted" grow lines={1}>{title ?? lang ?? 'Text'}</Text>
        <CopyButton copied={copied} onCopy={() => { app.copy(text); setCopied(true) }} />
      </Row>
      <Code w="fill" text={text} lang={lang} lines={lines} stick={stick} />
    </Col>
  )
}

export function CopyButton({ copied, onCopy, label = 'Copy' }) {
  return <Button kind="quiet" size="sm" h={screen.narrow ? 36 : 24} minW={screen.narrow ? 32 : 24} icon={copied ? 'check' : 'copy'} label={copied ? 'Copied' : label} tip={copied ? 'Copied' : label} onPress={onCopy} />
}

// What went into a call or came out of it. A few short values read better as a list than as JSON.
export function Details({ title, text, stick }) {
  const s = useStyle()
  if (text === undefined || text === null || text === '' || text === '{}') return null
  const value = parsed(text), flat = value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value) : null
  if (flat && flat.length < 8 && flat.every(([, v]) => plain(v).length < 400 && (typeof v !== 'object' || v === null || plain(v).length < 90))) return (
    <Col w="fill" gap={6}>
      <Text size="xs" color="muted">{title}</Text>
      <Col w="fill" gap={0} border="line" borderW={s.line} radius="control" clip>
        {flat.map(([k, v], i) => (
          <Row key={k} w="fill" align="start" gap={12} pad={[12, 7]} border={i ? 'line' : undefined} borderW={s.line} borders="t">
            <Text size="sm" color="muted" w={screen.narrow ? 84 : 112} lines={1}>{k.replaceAll('_', ' ')}</Text>
            <Text size="sm" grow select>{plain(v)}</Text>
          </Row>
        ))}
      </Col>
    </Col>
  )
  return <CodeBlock title={title} text={value === undefined ? text : JSON.stringify(value, null, 2)} lang={value === undefined ? undefined : 'json'} stick={stick} />
}

// ---- Questions

// A question an agent or a program waits on. Permission is given through `Trusted`, which only a person can press.
export function Ask({ ask, of = 1 }) {
  const s = useStyle(), allow = ask.kind !== 'choose'
  return (
    <Col w="fill" gap={12} pad={s.card.pad - 2} bg={s.card.bg} border="warn/50" borderW={s.line} radius="card" label="A question for you">
      <Row w="fill" gap={10} align="start">
        <Row h={20}><Icon name={allow ? 'shield' : 'help'} size={16} color="warn" /></Row>
        <Col grow gap={3}>
          <Text weight={s.weights.label}>{ask.title}</Text>
          {ask.about && <Text size="sm" color="muted">{ask.about}</Text>}
        </Col>
        {of > 1 && <Text size="xs" color="muted">{'1 of ' + of}</Text>}
      </Row>
      {allow ? <AskAllow ask={ask} /> : <AskChoose key={ask.id} ask={ask} />}
    </Col>
  )
}

// What will be sent. Words wrap, so that none of them is out of sight when a person decides.
export function AskDetail({ title, text }) {
  const s = useStyle()
  if (typeof parsed(text) === 'object') return <Details title={title} text={text} />
  return <Col w="fill" gap={6}><Text size="xs" color="muted">{title}</Text><Col w="fill" pad={[12, 10]} border="line" borderW={s.line} radius="control"><Text size="sm" w="fill" select>{text}</Text></Col></Col>
}

export function AskAllow({ ask }) {
  const once = ask.options.filter(o => !o.always), always = ask.options.filter(o => o.always)
  return (
    <>
      {(ask.from ?? []).length > 0 && ask.to && <DataFlow from={ask.from} to={ask.to} />}
      {ask.detail && <Scroll w="fill" maxH={220}><AskDetail title={ask.to ? 'What ' + ask.to + ' will get' : 'Exactly this'} text={ask.detail} /></Scroll>}
      <Row w="fill" gap={screen.narrow ? 6 : 8} wrap>
        {once.map((o, i) => <Trusted key={o.id} do={{ ask: ask.id, answer: o.id }} label={o.name} kind={i ? 'plain' : 'primary'} />)}
        {always.map(o => <Trusted key={o.id} do={{ ask: ask.id, answer: o.id }} label={o.name} />)}
      </Row>
    </>
  )
}

export function AskChoose({ ask }) {
  const s = useStyle(), asks = useRecords('asks', { where: { id: ask.id } })
  const [picks, setPicks] = useState([])
  const [words, setWords] = useState('')
  const answer = (ids, text) => asks.put(ask.id, { status: 'answered', answer: { picks: ids, words: text } })
  const press = id => ask.many ? setPicks(picks.includes(id) ? picks.filter(p => p !== id) : [...picks, id]) : answer([id], '')
  const ready = picks.length > 0 || words.trim() !== ''
  return (
    <>
      <Col w="fill" gap={6}>
        {(ask.options ?? []).map(o => {
          const on = picks.includes(o.id)
          return (
            <Row key={o.id} w="fill" minH={screen.narrow ? 44 : 36} pad={[12, 8]} gap={10} radius="control" bg={on ? 'raised' : undefined} border={on ? 'muted' : 'line'} borderW={s.line}
              label={o.name} hover={{ bg: 'raised' }} onPress={() => press(o.id)}>
              <Col grow gap={1}>
                <Text size="sm" weight={s.weights.label}>{o.name}</Text>
                {o.about && <Text size="sm" color="muted">{o.about}</Text>}
              </Col>
              {ask.many ? on && <Icon name="check" size={14} /> : <Icon name="chevron-right" size={14} color="muted" />}
            </Row>
          )
        })}
      </Col>
      {(ask.other || ask.many) && (
        <Row w="fill" gap={8}>
          {ask.other ? <Input grow value={words} onChange={setWords} onEnter={() => ready && answer(picks, words.trim())} placeholder="Something else" /> : <Space />}
          <Button kind={ready ? 'primary' : 'plain'} off={!ready} onPress={() => answer(picks, words.trim())}>Answer</Button>
        </Row>
      )}
    </>
  )
}

export function DataFlow({ from, to }) {
  return (
    <Row w="fill" gap={8} wrap>
      <Text size="sm" color="muted">Data from</Text>
      {from.map(f => <Badge key={f}>{f}</Badge>)}
      {to && <Icon name="arrow-right" size={14} color="muted" />}
      {to && <Badge>{to}</Badge>}
    </Row>
  )
}

// ---- The program

const STATUS = { running: 'Running', waiting: 'Waiting for your answer', done: 'Finished', failed: 'Failed', stopped: 'Stopped' }
const CALL = { read: 'eye', search: 'search', change: 'edit', make: 'plus', run: 'code', call: 'plug', check: 'check' }

export function RunHead({ run }) {
  const s = useStyle(), calls = run.calls ?? [], wrote = calls.filter(c => c.writes && c.status === 'done').length
  const about = [STATUS[run.status], many(calls.length, 'call'), wrote ? many(wrote, 'change') + ' outside Vampi' : '', took(run.took_ms)].filter(Boolean).join(' · ')
  return (
    <Row w="fill" gap={10} pad={[8, 0]} align="start">
      <Row h={24}><StepMark status={run.status} icon="check" /></Row>
      <Col grow gap={2}>
        <Text size="lg" weight={s.weights.title}>{run.title}</Text>
        <Text size="sm" color={run.status === 'waiting' ? 'warn' : run.status === 'failed' ? 'bad' : 'muted'}>{about}</Text>
      </Col>
    </Row>
  )
}

export function RunCall({ call, ask, open, onPress }) {
  const note = { waiting: 'Waiting for you', refused: 'Refused', stopped: 'Stopped' }[call.status] ?? took(call.took_ms)
  return (
    <Col w="fill" gap={0}>
      <StepLine status={call.status} icon={CALL[call.does] ?? 'check'} title={call.text} detail={call.detail} end={[call.service, note].filter(Boolean).join(' · ')} open={open} onPress={onPress}>
        {(call.from ?? []).length > 0 && <DataFlow from={call.from} />}
        <Details title="Sent" text={call.input} />
        <Details title={call.status === 'failed' ? 'What went wrong' : 'Came back'} text={call.output} />
        {!call.output && <Text size="sm" color="muted">{call.status === 'running' || call.status === 'waiting' ? 'Nothing has come back yet.' : 'Nothing came back.'}</Text>}
        <Text size="xs" color="muted" mono>{call.tool + (call.line ? ', line ' + call.line : '')}</Text>
      </StepLine>
      {ask && <Col w="fill" pad={[8, 6]}><Ask ask={ask} /></Col>}
    </Col>
  )
}

// The calls in order. A long run shows its last few and one line for the rest.
export function RunCalls({ run, asks = [], keep = 12 }) {
  const calls = run.calls ?? []
  const [open, setOpen] = useState('')
  const [all, setAll] = useState(false)
  const from = all || calls.length <= keep + 1 ? 0 : calls.length - keep
  if (!calls.length) return <Text size="sm" color="muted">{run.status === 'running' ? 'No calls yet.' : 'It called nothing.'}</Text>
  return (
    <Col w="fill" gap={0}>
      {from > 0 && <StepLine icon="more" title={'Show ' + many(from, 'earlier call')} onPress={() => setAll(true)} />}
      {calls.slice(from).map(c => <RunCall key={c.id} call={c} ask={asks.find(a => a.id === c.ask)} open={open === c.id} onPress={() => setOpen(open === c.id ? '' : c.id)} />)}
    </Col>
  )
}

export function RunTrouble({ run }) {
  const s = useStyle()
  return (
    <Col w="fill" gap={4} pad={[14, 12]} bg="bad/10" border="bad/35" borderW={s.line} radius="control">
      <Text size="sm" weight={s.weights.label} color="bad">{run.line ? 'It stopped at line ' + run.line : 'It stopped'}</Text>
      <Text size="sm" select>{run.trouble}</Text>
    </Col>
  )
}

export function RunSource({ run }) {
  const [open, setOpen] = useState(false)
  if (!run.source) return null
  return (
    <StepLine icon="code" title="Program" detail={many(run.source.trim().split('\n').length, 'line')} open={open} onPress={() => setOpen(!open)}>
      <CodeBlock title="JavaScript" lang="js" text={run.source.trim()} lines={24} />
    </StepLine>
  )
}

// All of it. In a chat it is `inside` a tool call: no title, and its questions stand above the composer.
export function Run({ run, asks = [], inside }) {
  return (
    <Col w="fill" gap={inside ? 6 : 16}>
      {!inside && <RunHead run={run} />}
      <Col w="fill" gap={0}>
        <RunSource run={run} />
        <RunCalls run={run} asks={inside ? [] : asks} keep={inside ? 6 : 12} />
      </Col>
      {run.status === 'failed' && <RunTrouble run={run} />}
      {run.result && <Details title="Result" text={run.result} />}
    </Col>
  )
}

export function RunRow({ run, on, onPress }) {
  const calls = many((run.calls ?? []).length, 'call')
  return <ListRow icon={<StepMark status={run.status} />} title={run.title} about={[STATUS[run.status], calls, took(run.took_ms)].filter(Boolean).join(' · ')} on={on} onPress={onPress} />
}

export default function RunPage() {
  const runs = useRecords('runs', { sort: '-started_ms', limit: 100 }), asks = useRecords('asks', { where: { status: 'pending' } })
  const [picked, setPicked] = useState('')
  const id = picked || app.params.run || (screen.narrow ? '' : runs[0]?.id), run = runs.get(id)
  if (!runs.length) return <Page title="Programs"><Empty icon="code" title="No programs yet">When an agent or an automation runs a program, every call it makes shows here.</Empty></Page>
  if (screen.narrow) return run ? (
    <Page>
      <Row w="fill"><Button kind="quiet" icon="arrow-left" onPress={() => { setPicked(''); if (app.params.run) app.back() }}>Programs</Button></Row>
      <Run key={run.id} run={run} asks={asks} />
    </Page>
  ) : <Page title="Programs"><Col w="fill" gap={2}>{runs.map(r => <RunRow key={r.id} run={r} onPress={() => setPicked(r.id)} />)}</Col></Page>
  return (
    <Row w="fill" h="fill" gap={0} align="stretch">
      <Scroll w={300} pad={[12, 20]} gap={2} border="line" borders="r">
        <Row pad={[0, 12, 10, 12]}><Text size="lg" weight={useStyle().weights.title}>Programs</Text></Row>
        {runs.map(r => <RunRow key={r.id} run={r} on={r.id === id} onPress={() => setPicked(r.id)} />)}
      </Scroll>
      <Scroll grow pad={[32, 28]}>
        <Row w="fill" justify="center"><Col grow maxW={760}>{run ? <Run key={run.id} run={run} asks={asks} /> : <Empty icon="code" title="This program is gone" />}</Col></Row>
      </Scroll>
    </Row>
  )
}

// ---- Example data for the lab

const T = Date.UTC(2026, 11, 23, 9, 41)
const DIGEST = `const since = vampi.today(-7)
const mail = await gmail.search({ query: 'label:invoices after:' + since })
const open = []
for (const m of mail.messages) {
  const body = await gmail.read({ id: m.id })
  const sum = body.text.match(/Total due:\\s*([\\d.,]+)/)?.[1]
  if (sum) open.push({ from: m.from, sum, due: body.due })
}
await records.put('invoices', open)
await slack.post({ channel: '#finance', text: summary(open) })
return { found: open.length }`

export const samples = {
  runs: [
    { id: 'r1', chat: 'c-ask', title: 'Collect open invoices and tell the finance channel', status: 'waiting', started_ms: T - 48000, took_ms: 46000, source: DIGEST, calls: [
      { id: 'k1', text: 'Searched mail', detail: 'label:invoices after:2026-12-16', tool: 'gmail.search', service: 'Gmail', does: 'search', status: 'done', input: '{"query":"label:invoices after:2026-12-16"}', output: '{"messages":[{"id":"18f2","from":"billing@northwind.example","subject":"Invoice 2041"},{"id":"18f7","from":"accounts@lumen.example","subject":"December hosting"},{"id":"1902","from":"hello@papertrail.example","subject":"Your receipt"}]}', took_ms: 820, line: 2 },
      { id: 'k2', text: 'Read a message', detail: 'Invoice 2041, Northwind', tool: 'gmail.read', service: 'Gmail', does: 'read', status: 'done', input: '{"id":"18f2"}', output: 'Invoice 2041\n\nDesign retainer, December\nTotal due: 2,400.00\nDue: 2027-01-05', took_ms: 310, line: 5 },
      { id: 'k3', text: 'Read a message', detail: 'December hosting, Lumen', tool: 'gmail.read', service: 'Gmail', does: 'read', status: 'done', input: '{"id":"18f7"}', output: 'Hosting for December\nTotal due: 189.40\nDue: 2026-12-30', took_ms: 290, line: 5 },
      { id: 'k4', text: 'Saved 2 records', detail: 'invoices', tool: 'records.put', does: 'change', status: 'done', input: '{"kind":"invoices","count":2}', output: '{"saved":2}', took_ms: 12, line: 9, from: ['Gmail'] },
      { id: 'k5', text: 'Post a message', detail: '#finance', tool: 'slack.post', service: 'Slack', does: 'call', writes: true, status: 'waiting', input: '{"channel":"#finance","text":"2 invoices are open: Northwind 2,400.00 (5 January) and Lumen 189.40 (30 December)."}', line: 10, from: ['Gmail'], ask: 'q1' },
    ] },
    { id: 'r2', chat: 'c-live', title: 'Read the checks of every open pull request', status: 'running', started_ms: T - 9000, source: "const pulls = await github.pulls({ state: 'open' })\nfor (const p of pulls) await github.checks({ pull: p.number })", calls: [
      { id: 'k1', text: 'Listed pull requests', detail: 'state: open', tool: 'github.pulls', service: 'GitHub', does: 'read', status: 'done', input: '{"state":"open"}', output: '[{"number":412,"title":"Keep drafts when the network drops"},{"number":409,"title":"Faster search"}]', took_ms: 640, line: 1 },
      { id: 'k2', text: 'Read checks', detail: '#412', tool: 'github.checks', service: 'GitHub', does: 'read', status: 'done', input: '{"pull":412}', output: '{"passed":14,"failed":0}', took_ms: 410, line: 2 },
      { id: 'k3', text: 'Reading checks', detail: '#409', tool: 'github.checks', service: 'GitHub', does: 'read', status: 'running', input: '{"pull":409}', line: 2 },
    ] },
    { id: 'r3', title: 'Morning brief', status: 'failed', started_ms: T - 9000000, took_ms: 4100, source: "const day = await calendar.events({ day: vampi.today() })\nconst rain = await weather.hourly({ place: day[0].place })\nreturn { day, rain }", line: 2, trouble: 'The first event of the day has no place, so there is nothing to ask the weather for.', calls: [
      { id: 'k1', text: 'Read the calendar', detail: 'today', tool: 'calendar.events', service: 'Google Calendar', does: 'read', status: 'done', input: '{"day":"2026-12-23"}', output: '[{"title":"Stand-up","at":"09:30"}]', took_ms: 700, line: 1 },
      { id: 'k2', text: 'Asked for the weather', detail: '', tool: 'weather.hourly', service: 'Weather', does: 'call', status: 'failed', input: '{}', output: 'place is missing', took_ms: 90, line: 2 },
    ] },
    { id: 'r4', title: 'Bring 60 contacts up to date', status: 'done', started_ms: T - 90000000, took_ms: 73000, source: "for (const c of await records.list('contacts')) await records.put('contacts', await enrich(c))", result: '{"updated":58,"skipped":2}', calls:
      Array.from({ length: 60 }, (_, i) => ({ id: 'k' + i, text: 'Looked up a company', detail: ['Northwind', 'Lumen', 'Papertrail', 'Oakridge', 'Fennel & Co'][i % 5] + ', ' + ['Lisbon', 'Oslo', 'Ghent', 'Leeds'][i % 4], tool: 'web.search', does: 'search', status: i === 17 || i === 44 ? 'refused' : 'done', input: '{"q":"company"}', output: '{"employees":' + (12 + i * 7) + '}', took_ms: 700 + i * 13, line: 1 })) },
  ],
  asks: [
    { id: 'q1', chat: 'c-ask', run: 'r1', call: 'k5', status: 'pending', kind: 'allow', title: 'Post a message to #finance in Slack?', about: 'The program is paused and goes on when you answer.', service: 'Slack', from: ['Gmail'], to: 'Slack',
      detail: '{"channel":"#finance","text":"2 invoices are open: Northwind 2,400.00 (5 January) and Lumen 189.40 (30 December)."}',
      options: [{ id: 'once', name: 'Post it' }, { id: 'no', name: 'Do not post' }, { id: 'always', name: 'Always allow in this program', always: true }] },
  ],
}
