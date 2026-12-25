// The conversation. It is drawn in turns: a prompt, the steps taken, the answer, and what changed. Of a long chat only the
// newest messages are asked for, and more on request, so a chat of 2,000 costs no more than a short one.
import { StepLine, StepMark, Details, CodeBlock, CopyButton, Run, took, many, samples as programs } from 'screens/run'
import { VariantPicker } from 'screens/diff-view'
import { samples as pickers } from 'screens/model-picker'
import { samples as lists } from 'screens/chat-list'
export const page = { title: 'Conversation', icon: 'chat', about: 'What was said, done and changed in a chat' }

// All of a chat stands in one column: what was said, the cards, and where the next prompt is written. Steps reach 8 further on both
// sides, where their ground is when the pointer is over them, so everything else keeps 8 from the edge.
export const CHAT_WIDE = 760

const busyNow = m => m && (m.status === 'running' || m.status === 'streaming' || m.status === 'waiting')
const isStep = m => m.role === 'tool' || m.role === 'thought'

// Turns, each with its blocks: a run of steps is one block, anything else one of its own.
export const turnsOf = said => {
  const turns = []
  for (const m of said) {
    if (m.role === 'user') { turns.push({ id: m.id, prompt: m, blocks: [], last: m }); continue }
    if (!turns.length) turns.push({ id: 'earlier', blocks: [], last: m })
    const t = turns[turns.length - 1], b = t.blocks[t.blocks.length - 1]
    t.last = m
    if (isStep(m) && b?.steps) b.steps.push(m)
    else t.blocks.push(isStep(m) ? { id: m.id, steps: [m] } : { id: m.id, message: m })
  }
  return turns
}

// ---- What a person said

const formatBytes = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : b >= 1024 ? Math.round(b / 1024) + ' KB' : (b ?? 0) + ' B'

export function PromptAttachments({ list }) {
  const s = useStyle()
  const [preview, setPreview] = useState(null)
  const [expanded, setExpanded] = useState('')
  const images = list.filter(a => (a.mime ?? '').startsWith('image/'))
  const files = list.filter(a => !(a.mime ?? '').startsWith('image/'))
  return (
    <Col w="hug" align="end" gap={6} pad={[8, 0]}>
      {images.length > 0 && (
        <Row w="hug" gap={8} wrap justify="end">
          {images.map((a, i) => (
            <Col key={a.hash ?? i} w="hug" gap={4} pad={4} bg="surface" border="line" borderW={s.line} radius="control" label={'Preview ' + a.name} hover={{ border: 'muted' }} onPress={() => setPreview(a)}>
              <Image src={'/api/blobs/' + a.hash} w={132} h={88} radius={Math.max(0, s.radius.control - 2)} fit="cover" label={a.name} />
              <Row w={132} gap={4}>
                <Text size="xs" lines={1} grow>{a.name}</Text>
                <Text size="xs" color="muted" lines={1}>{a.width > 0 && a.height > 0 ? `${a.width}x${a.height}` : formatBytes(a.bytes)}</Text>
              </Row>
            </Col>
          ))}
        </Row>
      )}
      {files.length > 0 && (
        <Row w="hug" gap={6} wrap justify="end">
          {files.map((a, i) => {
            const key = a.hash ?? String(i), open = expanded === key && !!a.excerpt
            return (
              <Col key={key} w="hug" maxW={360} gap={4} pad={[8, 6]} bg="surface" border="line" borderW={s.line} radius="control" onPress={a.excerpt ? () => setExpanded(open ? '' : key) : undefined}>
                <Row w="hug" gap={6}>
                  <Icon name="paperclip" size={13} color="muted" />
                  <Text size="xs" weight={500} lines={1}>{a.name}</Text>
                  <Badge>{formatBytes(a.bytes)}</Badge>
                  {a.excerpt && <Icon name={open ? 'chevron-up' : 'chevron-down'} size={12} color="muted" />}
                </Row>
                {open && <Code w="fill" text={a.excerpt} lines={8} />}
              </Col>
            )
          })}
        </Row>
      )}
      {preview && (
        <Layer dim place="center" onClose={() => setPreview(null)}>
          <Col w={Math.min(screen.width - 32, 720)} gap={10} pad={14} bg="surface" border="line" borderW={s.line} radius="card" shadow="pop">
            <Row w="fill" gap={8}>
              <Text weight={s.weights.label} grow lines={1}>{preview.name}</Text>
              <Text size="xs" color="muted">{[preview.mime, preview.width > 0 && preview.height > 0 ? `${preview.width}x${preview.height}` : '', formatBytes(preview.bytes)].filter(Boolean).join(' · ')}</Text>
              <Button kind="quiet" size="sm" icon="close" label="Close preview" onPress={() => setPreview(null)} />
            </Row>
            <Image src={'/api/blobs/' + preview.hash} w={Math.min(screen.width - 60, 692)} h={Math.min(screen.height - 140, 440)} fit="contain" radius="control" />
          </Col>
        </Layer>
      )}
    </Col>
  )
}

export function Prompt({ message, last, docked, onEdit }) {
  const s = useStyle(), text = message.text ?? '', long = text.length > 1200 || text.split('\n').length > 16
  const [all, setAll] = useState(false)
  const [copied, setCopied] = useState(false)
  const about = message.about ?? [], attachments = message.attachments ?? []
  return (
    <Col w="fill" align="end" gap={6}>
      {(about.length > 0 || message.page) && (
        <Row gap={12} pad={[8, 0]} wrap justify="end">
          {about.length ? about.map((a, i) => <PromptAbout key={i} icon="target">{a.words}</PromptAbout>) : <PromptAbout icon="file" onPress={() => app.open(message.page.id)}>{message.page.title}</PromptAbout>}
        </Row>
      )}
      {attachments.length > 0 && <PromptAttachments list={attachments} />}
      {text.length > 0 && (
        <Col w="hug" maxW={docked || screen.narrow ? '90%' : 576} pad={[8, 0]}>
          <Col w="hug" pad={[16, 9]} gap={6} bg="raised" radius="card">
            <Text select lines={long && !all ? 12 : undefined}>{text}</Text>
            {long && <Text size="sm" color="muted" onPress={() => setAll(!all)}>{all ? 'Show less' : 'Show all of it'}</Text>}
          </Col>
        </Col>
      )}
      {last && (
        <Row w="hug" gap={2} pad={[screen.narrow ? 0 : 4, 0]}>
          <CopyButton copied={copied} label="Copy your message" onCopy={() => { app.copy(text); setCopied(true) }} />
          <Button kind="quiet" size="sm" h={screen.narrow ? 36 : 24} minW={screen.narrow ? 32 : 24} icon="edit" label="Edit and send again" tip="Edit and send again" onPress={onEdit} />
        </Row>
      )}
    </Col>
  )
}

export function PromptAbout({ icon, onPress, children }) {
  return <Row w="hug" gap={5} onPress={onPress} maxW={300}><Icon name={icon} size={12} color="muted" /><Text size="xs" color="muted" lines={1}>{children}</Text></Row>
}

export function PromptEdit({ message, onSend, onClose }) {
  const s = useStyle()
  const [text, setText] = useState(message.text)
  const send = () => { if (text.trim()) { onSend(text.trim()); onClose() } }
  useKey('escape', onClose)
  return (
    <Col w="fill" pad={[8, 0]}><Col w="fill" gap={10} pad={[16, 12]} bg="surface" border="line" borderW={s.line} radius="card">
      <Entry w="fill" lines={Math.min(12, Math.max(2, text.split('\n').length + Math.floor(text.length / 80)))} value={text} onChange={setText} onEnter={send} focus label="Your message" placeholder="Your message" />
      <Row w="fill" gap={8}>
        <Text size="sm" color="muted" grow>What followed it leaves the chat. Changes stay.</Text>
        <Button kind="quiet" size="sm" onPress={onClose}>Cancel</Button>
        <Button kind="primary" size="sm" off={!text.trim()} onPress={send}>Send</Button>
      </Row>
    </Col></Col>
  )
}

// ---- What the agent said

// Code between ``` gets a frame of its own, which can be copied; one that is still being written counts too.
const partsOf = text => text.split(/^```/m).map((part, i) => {
  if (i % 2 === 0) return { text: part.trim() }
  const end = part.indexOf('\n')
  return { code: end < 0 ? '' : part.slice(end + 1).trimEnd(), lang: (end < 0 ? part : part.slice(0, end)).trim() }
}).filter(p => p.text || p.code !== undefined)

export function Answer({ message }) {
  const parts = useMemo(() => partsOf(message.text ?? ''), [message.text])
  return (
    <Col w="fill" gap={12} pad={[8, 0]}>
      {parts.map((p, i) => p.code === undefined ? <Markdown key={i} w="fill" text={p.text} /> : <CodeBlock key={i} text={p.code} lang={p.lang || 'text'} lines={28} stick={message.status === 'streaming' ? 'end' : undefined} />)}
      {message.status === 'stopped' && <Text size="sm" color="muted">You stopped it here.</Text>}
    </Col>
  )
}

// ---- Steps: thoughts and tools

const ICON = { read: 'eye', search: 'search', change: 'edit', make: 'plus', run: 'code', call: 'plug', check: 'check' }

export function Elapsed({ since, size = 'xs' }) {
  const s = Math.max(0, Math.floor((useNow(1000) - since) / 1000)), said = Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0')
  return <Text size={size} color="muted" lines={1} minW={Math.max(size === 'sm' ? 32 : 26, Math.ceil(useStyle().sizes[size] * said.length * 0.62))} align="end">{said}</Text>
}

export function Thought({ message }) {
  const [open, setOpen] = useState(false)
  const live = message.status === 'streaming', text = message.text ?? '', first = text.replace(/[*#`]/g, '').split('\n').find(l => l.trim()) ?? ''
  return (
    <Col w="fill" gap={0}>
      <StepLine status={message.status} icon="brain" title={live ? 'Thinking' : 'Thought'} detail={open || live ? '' : first} end={live ? undefined : took(message.took_ms)} open={open} onPress={() => setOpen(!open)}>
        <Markdown w="fill" size="sm" color="muted" text={text} />
      </StepLine>
      {live && !open && text && <Scroll w="fill" maxH={62} stick="end" pad={[0, 8, 6, 32]}><Text size="sm" color="muted" opacity={0.88}>{text}</Text></Scroll>}
    </Col>
  )
}

export function ToolCall({ message: m, run }) {
  const [open, setOpen] = useState(false)
  const live = m.status === 'running', nothing = !run && !m.output && (!m.input || m.input === '{}')
  const end = m.status === 'waiting' ? 'Waiting for you' : m.status === 'stopped' ? 'Stopped' : took(m.took_ms)
  return (
    <StepLine status={m.status} icon={ICON[m.does] ?? 'check'} title={m.text} detail={m.detail} end={live ? <Elapsed since={m.at_ms} /> : [m.service, end].filter(Boolean).join(' · ')} open={open} onPress={() => setOpen(!open)}>
      {run ? <Run run={run} inside /> : <>
        <Details title="Sent" text={m.input} />
        <Details title={m.status === 'failed' ? 'What went wrong' : 'Came back'} text={m.output} stick={live ? 'end' : undefined} />
      </>}
      {nothing && <Text size="sm" color="muted">{live ? 'Nothing to show yet.' : 'It says nothing more.'}</Text>}
    </StepLine>
  )
}

const upper = t => t.charAt(0).toUpperCase() + t.slice(1)
// Steps in words: 'Changed Board and read 4 things'.
export const stepsInWords = steps => {
  const tools = steps.filter(m => m.role === 'tool'), of = (...k) => tools.filter(m => k.includes(m.does ?? 'other')), out = []
  const named = (l, verb, more) => { if (l.length) { const what = [...new Set(l.map(m => m.detail).filter(Boolean))]; out.push(verb + ' ' + (what.length === 1 && what[0].length < 28 && !what[0].includes(',') ? what[0] : many(Math.max(what.length, 1), more))) } }
  named(of('make'), 'made', 'thing'); named(of('change'), 'changed', 'thing')
  if (of('run').length) out.push('ran ' + (of('run').length === 1 ? 'a program' : of('run').length + ' programs'))
  const services = [...new Set(of('call').map(m => m.service).filter(Boolean))]
  if (of('call').length) out.push('used ' + (services.length && services.length < 3 ? services.join(' and ') : many(of('call').length, 'service')))
  if (of('search').length) out.push('searched' + (of('search').length > 1 ? ' ' + of('search').length + ' times' : ''))
  const touched = [...of('make', 'change')].map(m => m.detail)
  named(of('read').filter(m => !touched.includes(m.detail)), 'read', 'thing')
  if (of('check').length) out.push('checked it')
  if (!out.length) return tools.length ? many(tools.length, 'step') : 'Thought'
  const l = out.slice(0, 3)
  return upper(l.length < 2 ? l[0] : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1])
}

// A run of steps. While the agent works the newest few show; afterwards one line says what was done.
export function Steps({ steps, live, runs }) {
  const s = useStyle(), keep = screen.narrow ? 3 : 4
  const [open, setOpen] = useState(false)
  const step = m => m.role === 'thought' ? <Thought key={m.id} message={m} /> : <ToolCall key={m.id} message={m} run={m.run ? runs.get(m.run) : undefined} />
  if (steps.length === 1) return step(steps[0])
  const failed = steps.filter(m => m.status === 'failed').length, bad = failed ? <Text size="xs" color="bad">{failed + ' failed'}</Text> : null
  const all = [many(steps.length, 'step'), took(steps.reduce((n, m) => n + (m.took_ms ?? 0), 0))].filter(Boolean).join(' · ')
  if (live) {
    const rest = steps.length > keep + 1 ? steps.length - keep : 0
    return (
      <Col w="fill" gap={0}>
        {rest > 0 && <StepLine icon={open ? 'minus' : 'more'} title={open ? 'Show fewer steps' : many(rest, 'earlier step')} end={open ? undefined : bad} onPress={() => setOpen(!open)} />}
        {steps.slice(open ? 0 : rest).map(step)}
      </Col>
    )
  }
  return (
    <Col w="fill" gap={0}>
      <StepLine icon="list" title={stepsInWords(steps)} label={(open ? 'Hide ' : 'Show ') + many(steps.length, 'step')} mark={bad} end={all} open={open} onPress={() => setOpen(!open)} />
      {open && <Col w="fill" gap={0} pad={[2, 0, 4, 14]}><Col w="fill" gap={0} pad={[0, 0, 0, 6]} border="line" borderW={s.line} borders="l">{steps.map(step)}</Col></Col>}
    </Col>
  )
}

// ---- What changed

export function ChangeRow({ change: c, onUndo }) {
  const s = useStyle(), about = c.trouble || c.text
  return (
    <Row w="fill" minH={screen.narrow ? 52 : 44} gap={12} pad={[0, 6, 0, 16]} label={'Open ' + c.title} hover={c.page ? { bg: 'raised' } : undefined} onPress={c.page && c.did !== 'removed' ? () => app.open(c.page) : undefined}>
      <Icon name={c.icon ?? 'file'} size={16} color="muted" opacity={c.undone ? 0.5 : 1} />
      <Col grow gap={1} pad={[0, 7]}>
        <Row w="fill" gap={8}>
          <Text size="sm" weight={s.weights.label} lines={1} color={c.undone ? 'muted' : 'text'} strike={c.undone}>{c.title}</Text>
          {(c.undone || c.did !== 'changed') && <Text size="xs" color="muted">{c.undone ? 'Undone' : c.did === 'made' ? 'New' : 'Removed'}</Text>}
        </Row>
        {about && <Text size="xs" color={c.trouble ? 'bad' : 'muted'} lines={c.trouble ? 3 : 1}>{about}</Text>}
      </Col>
      <Button kind="quiet" size="sm" icon={c.undone ? 'redo' : 'undo'} label={(c.undone ? 'Redo ' : 'Undo ') + c.title} onPress={onUndo}>{c.undone ? 'Redo' : 'Undo'}</Button>
    </Row>
  )
}

export function Changes({ list, onUndo }) {
  const s = useStyle(), left = list.filter(c => !c.undone)
  return (
    <Col w="fill" pad={[8, 0]}>
      <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="card" clip>
        {list.length > 1 && (
          <Row w="fill" minH={36} pad={[0, 6, 0, 16]} gap={8} border="line" borderW={s.line} borders="b">
            <Text size="xs" color="muted" grow>{left.length ? many(left.length, 'change') : 'All undone'}</Text>
            <Button kind="quiet" size="sm" onPress={() => onUndo(left.length ? left : list, left.length > 0)}>{left.length ? 'Undo all' : 'Redo all'}</Button>
          </Row>
        )}
        {list.map(c => <ChangeRow key={c.id} change={c} onUndo={() => onUndo([c], !c.undone)} />)}
      </Col>
    </Col>
  )
}

// ---- What Vampi says, and trouble

// A question that was answered. All of it can be read, so it takes the lines it needs.
export function Asked({ message: m }) {
  return (
    <Row w="fill" gap={10} pad={[8, 4]} align="start">
      <Row h={20}><StepMark icon={m.ok === false ? 'ban' : m.ok ? 'shield' : 'help'} /></Row>
      <Text size="sm" grow color="muted">{m.text}{m.detail && <Text color="text">{'  ' + m.detail}</Text>}</Text>
    </Row>
  )
}

export function Trouble({ note, agent, last, onRetry, onModel }) {
  const s = useStyle(), name = agent?.name ?? 'The agent', why = note.reason
  const title = { signed_out: name + ' is not signed in', limit: name + ' has reached its limit', missing: name + ' is not installed', network: name + ' could not be reached', busy: name + ' has too much to do right now',
    session: 'This conversation could not be picked up again', model: 'This model is not offered any more' }[why] ?? name + ' stopped before it was done'
  const setup = () => app.open('settings', { section: 'agents', agent: agent?.id })
  return (
    <Col w="fill" pad={[8, 0]}>
      <Col w="fill" gap={12} pad={[16, 14]} bg="surface" border="bad/35" borderW={s.line} radius="card">
        <Row w="fill" gap={10} align="start">
          <Row h={20}><Icon name="alert" size={16} color="bad" /></Row>
          <Col grow gap={3}>
            <Text weight={s.weights.label}>{title}</Text>
            <Text size="sm" color="muted" select>{note.text + (why === 'limit' && note.resets ? ' It starts again ' + note.resets + '.' : '')}</Text>
          </Col>
        </Row>
        {last && (
          <Row w="fill" gap={8} wrap pad={[0, 0, 0, 26]}>
            {why === 'signed_out' && <Button size="sm" onPress={setup}>{'Sign in to ' + name}</Button>}
            {why === 'missing' && <Button size="sm" onPress={setup}>{'Install ' + name}</Button>}
            {(why === 'limit' || why === 'missing' || why === 'model' || why === 'busy') && <Button size="sm" onPress={onModel}>{why === 'model' ? 'Choose another model' : 'Use another agent'}</Button>}
            <Button size="sm" kind={['signed_out', 'limit', 'missing', 'model'].includes(why) ? 'quiet' : 'plain'} icon="refresh" onPress={onRetry}>Try again</Button>
          </Row>
        )}
      </Col>
    </Col>
  )
}

export function Working({ chat }) {
  return (
    <Row w="fill" minH={28} pad={[8, 3]} gap={10}>
      <StepMark status={chat.waits ? 'waiting' : 'running'} />
      <Text size="sm" lines={1}>{chat.waits ? 'Waiting for your answer' : chat.status === 'stopping' ? 'Stopping' : chat.activity || 'Working'}</Text>
      {!chat.waits && chat.started_ms && <Elapsed since={chat.started_ms} />}
    </Row>
  )
}

export function TurnFoot({ turn, last, onRetry }) {
  const [copied, setCopied] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const said = turn.blocks.map(b => b.message).filter(m => m?.role === 'agent' && !busyNow(m)), end = said[said.length - 1]
  if (!end) return null
  const fullText = said.map(m => m.text ?? '').filter(Boolean).join('\n\n')
  const time = turn.prompt && turn.last.at_ms ? turn.last.at_ms - turn.prompt.at_ms : 0, small = { size: 'sm', h: screen.narrow ? 36 : 24, minW: screen.narrow ? 32 : 24 }
  const toggleSpeak = () => {
    if (!fullText) return
    if (speaking) {
      app.do('audio_stop', {})
      setSpeaking(false)
    } else {
      app.speak(fullText, { language: 'en' })
      setSpeaking(true)
    }
  }
  return (
    <Row w="fill" gap={4} pad={[screen.narrow ? 0 : 4, 0]} wrap>
      <Button kind="quiet" {...small} icon={copied ? 'check' : 'copy'} label={copied ? 'Copied answer' : 'Copy answer'} tip={copied ? 'Copied' : 'Copy answer'}
        onPress={() => { app.copy(fullText); setCopied(true) }}>{screen.narrow ? undefined : (copied ? 'Copied' : 'Copy answer')}</Button>
      <Button kind="quiet" {...small} icon={speaking ? 'stop' : 'volume'} color={speaking ? 'accent' : 'muted'} label={speaking ? 'Stop reading aloud' : 'Read aloud'} tip={speaking ? 'Stop reading aloud' : 'Read aloud (NeuTTS Mini 1)'}
        onPress={toggleSpeak}>{screen.narrow ? undefined : (speaking ? 'Stop' : 'Read aloud')}</Button>
      {last && turn.prompt && <Button kind="quiet" {...small} icon="refresh" label="Ask again" tip="Ask again" onPress={onRetry} />}
      <Text size="xs" color="muted" opacity={0.88}>{'  ' + [end.model, time > 0 ? took(time) : ''].filter(Boolean).join(' · ')}</Text>
    </Row>
  )
}

// ---- Putting it together

// One thing said that is neither a prompt nor a step.
export function Message({ message: m, ...rest }) {
  if (m.role === 'agent') return <Answer message={m} />
  if (m.role === 'asked') return <Asked message={m} />
  if (m.status === 'failed') return <Trouble note={m} {...rest} />
  return <Text size="sm" color="muted" align="center" w="fill">{m.text}</Text>
}

export function Turn({ turn, last, chat, docked, runs, changes, agent, onAsk, onUndo, onModel }) {
  const [edit, setEdit] = useState(false)
  const busy = last && chat.status !== 'idle', p = turn.prompt, again = () => p && onAsk(p.text, p.id)
  const ends = turn.blocks[turn.blocks.length - 1]
  return (
    <Col w="fill" gap={12}>
      {p && (edit && last && !busy ? <PromptEdit message={p} onSend={text => onAsk(text, p.id)} onClose={() => setEdit(false)} /> : <Prompt message={p} docked={docked} last={last && !busy} onEdit={() => setEdit(true)} />)}
      {turn.blocks.map(b => b.steps ? <Steps key={b.id} steps={b.steps} live={busy && b === ends} runs={runs} />
        : <Message key={b.id} message={b.message} agent={agent} last={last && !busy && b === ends} onRetry={again} onModel={onModel} />)}
      {busy && !busyNow(turn.last) && <Working chat={chat} />}
      {changes.length > 0 && <Changes list={changes} onUndo={onUndo} />}
      {!busy && <TurnFoot turn={turn} last={last} onRetry={again} />}
    </Col>
  )
}

const WEEK = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], YEAR = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const dayOf = ms => { const d = new Date(ms); return WEEK[d.getDay()] + ' ' + d.getDate() + ' ' + YEAR[d.getMonth()] }
export function DayLine({ children }) {
  return <Row w="fill" gap={12} pad={[8, 4]}><Divider w={undefined} grow /><Text size="xs" color="muted">{children}</Text><Divider w={undefined} grow /></Row>
}

// `chat` is its record. `onModel` opens the choice of a model.
export function Conversation({ chat, docked, onModel }) {
  const [more, setMore] = useState(0)
  // The first message shown moves in steps of 20, so that what is on screen stays when a new one comes.
  const count = chat.count ?? 0, limit = 40 + count % 20 + more
  const said = useRecords('messages', { where: { chat: chat.id }, sort: 'n', limit: -limit }), agent = useRecord('agents', chat.agent)
  const turns = turnsOf(said.filter(m => m.status !== 'queued'))
  const changes = useRecords('changes', { where: { chat: chat.id, turn: turns.map(t => t.id) } }), runs = useRecords('runs', { where: { id: said.filter(m => m.run).map(m => m.run) } })
  const variants = useRecords('variants', { where: { chat: chat.id } }).filter(v => v.status !== 'dismissed')
  const ask = (text, instead) => app.ask(text, { chat: chat.id, instead })
  const undo = (list, undone) => { for (const c of list) changes.put(c.id, { undone }) }
  let day = ''
  return (
    <Scroll w="fill" grow stick="end" pad={[8, 20]}>
      <Row w="fill" justify="center" align="start">
        <Col grow maxW={CHAT_WIDE + 16} gap={28}>
          {count > said.length && said.length >= limit && <Row w="fill" justify="center"><Button kind="quiet" size="sm" icon="arrow-up" onPress={() => setMore(more + 100)}>Show earlier messages</Button></Row>}
          {turns.map((t, i) => {
            const d = t.prompt?.at_ms ? dayOf(t.prompt.at_ms) : day, fresh = d !== day && day !== ''; day = d
            return (
              <Col key={t.id} w="fill" gap={28}>
                {fresh && <DayLine>{d}</DayLine>}
                <Turn turn={t} last={i === turns.length - 1} chat={chat} docked={docked} runs={runs} changes={changes.filter(c => c.turn === t.id)} agent={agent} onAsk={ask} onUndo={undo} onModel={onModel} />
              </Col>
            )
          })}
          {variants.map(v => <VariantPicker key={v.id} set={v} />)}
        </Col>
      </Row>
    </Scroll>
  )
}

export default function ConversationPage() {
  const chat = useRecord('chats', app.params.chat ?? 'c-live')
  return <Col w="fill" h="fill">{chat ? <Conversation key={chat.id} chat={chat} onModel={() => app.open('model-picker')} /> : <Empty icon="chat" title="This chat is gone" />}</Col>
}

// ---- Example data for the lab

const T = Date.UTC(2026, 11, 23, 9, 41), S = 1000
const talk = (chat, end, lines) => lines.map((l, i) => ({ id: chat + '.' + (i + 1), chat, n: i + 1, at_ms: end - (lines.length - i) * 6 * S, status: 'done', ...l }))
const you = (text, more) => ({ role: 'user', status: 'sent', text, ...more }), said = (text, more) => ({ role: 'agent', text, model: 'Opus 5.6', ...more })
const tool = (does, text, detail, more) => ({ role: 'tool', does, text, detail, took_ms: 400, ...more }), thought = (text, took_ms) => ({ role: 'thought', text, took_ms })

const LIVE = [
  you('The board gets long. Can I search it?', { page: { id: 'board', title: 'Board' } }),
  thought('The page keeps its cards in one list and filters by column. A search box above the columns that narrows the list is the smallest change, and the counts should follow it.', 3200),
  tool('read', 'Read page', 'Board', { input: '{"path":"pages/board"}', output: "export const page = { title: 'Board', icon: 'board', about: 'Work in progress' }\n\nexport default function Board() {\n  const cards = useRecords('cards', { sort: '-changed' })\n  …", took_ms: 90 }),
  tool('read', 'Read records', 'cards, 42 of them', { input: '{"kind":"cards","limit":5}', output: '[{"id":"n12","title":"Keep drafts when the network drops","stage":"doing","owner":"Mira"}]' }),
  tool('change', 'Changed page', 'Board', { input: "{\"path\":\"pages/board\",\"replace\":\"const cards = useRecords('cards')\",\"with\":\"const [words, setWords] = useState('')\"}", output: 'Saved. It runs at both sizes.', took_ms: 1200 }),
  tool('check', 'Looked at the page', 'wide and on a phone', { took_ms: 900 }),
  said('The board has a search box now. It looks in titles, owners and labels as you type, and the count above each column follows what is shown. Press **Escape** to clear it.'),
  you('Show blocked cards first, and make it obvious which ones they are. Ana keeps missing them.', { about: [{ words: 'Column “In progress”', rec: 'stages/doing' }, { words: 'Card “Keep drafts when the network drops”', rec: 'cards/n12' }] }),
  thought('Blocked is a field already: `blocked: true` with `reason`. So it is a matter of order and looks.\n\nSort inside each column by blocked first and then by the date it changed. A red edge alone is too little for someone who skims, so the reason should be on the card as well.', 6100),
  tool('read', 'Read page', 'Board', { output: 'export default function Board() { … }', took_ms: 80 }),
  tool('search', 'Searched records', 'cards where blocked', { output: '[{"id":"n12"},{"id":"n19"},{"id":"n31"}]', took_ms: 60 }),
  tool('read', 'Read the style', 'Night', { took_ms: 40 }),
  tool('change', 'Changed page', 'Board', { status: 'failed', input: '{"path":"pages/board"}', output: 'line 48: there is no colour "danger". Colours: bg surface raised line text muted accent onAccent good warn bad', took_ms: 300 }),
  tool('change', 'Changed page', 'Board', { output: 'Saved. It runs at both sizes.', took_ms: 1100 }),
  said('Blocked cards stand first in every column now, with the reason on the card. I am adding the same to the summary on Home, so the number shows before anyone opens the board.'),
  tool('read', 'Read page', 'Home', { took_ms: 70 }),
  tool('run', 'Ran a program', 'Read the checks of every open pull request', { status: 'done', run: 'r2', took_ms: 2100 }),
  tool('read', 'Read records', 'cards, 42 of them', { took_ms: 90 }),
  tool('change', 'Changed page', 'Home', { output: 'Saved.', took_ms: 700 }),
  tool('check', 'Looked at the page', 'Home, wide', { took_ms: 600 }),
  tool('change', 'Changing page', 'Home', { status: 'running', took_ms: undefined, at_ms: T - 4 * S, input: '{"path":"screens/home"}' }),
]
const REPORT = `The page is there and has three charts. Each one keeps its own history, so you can enter a week late and it lands in the right place.

## What it does

- **One form** for sign-ups, active users and revenue, once a week
- **Three charts** over the last 26 weeks, with the change since the week before
- A week you skip stays a gap. It is not drawn as zero

The part that decides which week a number belongs to is short, in case you want to change the day it starts on:

\`\`\`js
const weekOf = day => {
  const d = new Date(day)
  d.setDate(d.getDate() - (d.getDay() + 6) % 7)
  return d.toISOString().slice(0, 10)
}
\`\`\`

Weeks start on \`Monday\`. Say so if yours start on Sunday.`
const ASKS = ['Move the milestones of January one week later.', 'Who has nothing to do in the first week?', 'Make the owner a person instead of a word.', 'Print it on one sheet.', 'Can late ones be amber and not red?', 'Add a note to each milestone.', 'Group by team.', 'Undo the grouping, it was better before.']
const SAID = ['Done. 6 milestones moved, and the two that depend on them went along.', 'Ivo and Sanne have nothing planned from 4 to 8 January. The other five have at least one milestone.', 'Owners are people from your Contacts now. The 3 names I could not match are listed at the top of the page.', 'It fits on one sheet in landscape. Print it from the menu of the page.']
const long = () => { const out = []
  for (let i = 0; i < 500; i++) out.push(you(ASKS[i % ASKS.length]), tool('read', 'Read page', 'Launch', { took_ms: 60 + i % 50 }), tool('change', 'Changed page', 'Launch', { took_ms: 500 + i % 700 }), said(SAID[i % SAID.length], { model: 'Sonnet 5.6' }))
  return talk('c-long', T - 30 * 3600 * S, out).map((m, i) => ({ ...m, at_ms: T - (30 * 3600 + (2000 - i) * 300) * S })) }
let made = null
export const samples = {
  chats: lists.chats, runs: programs.runs, agents: pickers.agents,
  get messages() { return made ??= [
    ...talk('c-live', T, LIVE),
    { id: 'c-live.q1', chat: 'c-live', n: 1001, role: 'user', status: 'queued', text: 'Then mail Ana when a card has been blocked for more than two days.', at_ms: T },
    { id: 'c-live.q2', chat: 'c-live', n: 1002, role: 'user', status: 'queued', text: 'And put the blocked count in the title of the page', at_ms: T },
    ...talk('c-ask', T, [you('Find the invoices that are still open in my mail and tell the finance channel.', { page: { id: 'invoices', title: 'Invoices' } }), thought('Mail has a label for invoices. A program can read them all, save what is open and post one line.', 2100),
      tool('run', 'Runs a program', 'Collect open invoices and tell the finance channel', { status: 'waiting', run: 'r1', took_ms: undefined })]),
    ...talk('c-pick', T, [you('Make a page for our reading group.'), thought('It is not clear whether they vote on the next book or only keep a list.', 1400), { role: 'asked', text: 'Is it for you or for the whole group?', detail: 'The whole group' }]),
    ...talk('c-limit', T - 25 * 60 * S, [you('Build a live dashboard of my open pull requests, with the ones waiting on me first.'), tool('call', 'Listed pull requests', '9 open', { service: 'GitHub', took_ms: 700 }), tool('make', 'Made page', 'Pull requests', { took_ms: 2400 }),
      said('The page is there: title, repository, review state and checks. Those that wait on you come first.', { model: 'Codex Large' }), you('Add how long each one has been open, and a filter by repository.'), tool('read', 'Read page', 'Pull requests', { took_ms: 80 }),
      { role: 'note', status: 'failed', reason: 'limit', text: 'The 5 hour limit of your plan is used up. What it did so far is kept.', resets: 'at 14:20' }]),
    ...talk('c-done', T - 5 * 3600 * S, [you('Create a weekly metrics page. I enter sign-ups, active users and revenue once a week, and it charts each of them over time.'), thought('Three numbers a week. One kind of record, keyed by the Monday of the week.', 4200), tool('read', 'Read the guide', 'charts', { took_ms: 30 }),
      tool('make', 'Made page', 'Metrics', { took_ms: 3100 }), tool('check', 'Looked at the page', 'wide and on a phone', { took_ms: 1000 }), said(REPORT)]),
    ...talk('c-out', T - 72 * 3600 * S, [you('Rename the columns of Contacts: “Org” is “Company” and “Tel” is “Phone”.'), { role: 'note', status: 'failed', reason: 'signed_out', text: 'Sign in once and every chat can use it. Your prompt is kept.' }]),
    ...long(),
  ] },
  changes: [
    { id: 'h1', chat: 'c-live', turn: 'c-live.1', page: 'board', title: 'Board', icon: 'board', did: 'changed', text: 'A search box above the columns' },
    { id: 'h2', chat: 'c-live', turn: 'c-live.8', page: 'board', title: 'Board', icon: 'board', did: 'changed', text: 'Blocked cards first, with the reason on the card' },
    { id: 'h3', chat: 'c-live', turn: 'c-live.8', page: 'home', title: 'Home', icon: 'home', did: 'changed', text: 'How many cards are blocked' },
    { id: 'h4', chat: 'c-done', turn: 'c-done.1', page: 'metrics', title: 'Metrics', icon: 'chart', did: 'made', text: 'A form, three charts and 26 weeks of history' },
    { id: 'h5', chat: 'c-limit', turn: 'c-limit.1', page: 'pulls', title: 'Pull requests', icon: 'git-pull-request', did: 'made', text: 'Those that wait on you first', undone: true },
    ...Array.from({ length: 500 }, (_, i) => ({ id: 'l' + i, chat: 'c-long', turn: 'c-long.' + (i * 4 + 1), page: 'launch', title: 'Launch', icon: 'calendar', did: 'changed', text: ASKS[i % ASKS.length] })),
  ],
}
