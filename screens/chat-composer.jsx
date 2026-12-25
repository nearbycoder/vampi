// Where a person writes: what the agent asks, the prompts that wait, the words, what they are about, and who gets them.
import { Ask, many, samples as programs } from 'screens/run'
import { ModelPicker, ModelChip, samples as pickers } from 'screens/model-picker'
import { CHAT_WIDE, Elapsed, samples as talks } from 'screens/chat-messages'
import { samples as lists } from 'screens/chat-list'
export const page = { title: 'Composer', icon: 'edit', about: 'Where a prompt is written and sent' }

// How many lines the words need, near enough: the field grows with them up to `most`.
export const linesOf = (text, wide, most = 10) => Math.min(most, text.split('\n').reduce((n, l) => n + 1 + Math.floor(l.length * 7.1 / Math.max(120, wide)), 0))

export function SelectedChip({ children, onDrop }) {
  const s = useStyle()
  return (
    <Row w="hug" h={screen.narrow ? 34 : 26} maxW={280} pad={[0, 6, 0, 8]} gap={6} radius={Math.max(0, s.radius.control - 2)} bg="raised" border="line" borderW={s.line} label={'Let go of ' + children} tip="Let go" hover={{ border: 'muted' }} onPress={onDrop}>
      <Icon name="target" size={12} color="muted" />
      <Text size="sm" lines={1}>{children}</Text>
      <Icon name="close" size={12} color="muted" />
    </Row>
  )
}

export function Selected({ picked, picking }) {
  return (
    <Col w="fill" gap={6} pad={[8, 2]}>
      {picking && (
        <Row w="fill" gap={8}>
          <Text size="sm" color="muted" grow>{picked.length ? 'Select more, or say what should change.' : 'Press what you want to change on the page.'}</Text>
          <Button kind="quiet" size="sm" onPress={() => app.do('pick', { on: false })}>Done</Button>
        </Row>
      )}
      {picked.length > 0 && <Row w="fill" gap={6} wrap>{picked.map(p => <SelectedChip key={p.id} onDrop={() => app.do('unpick', { id: p.id })}>{p.words}</SelectedChip>)}</Row>}
    </Col>
  )
}

export function QueuedRow({ message, first, onNow, onEdit, onDrop }) {
  const small = { kind: 'quiet', size: 'sm', h: screen.narrow ? 38 : 26, minW: screen.narrow ? 38 : 26 }
  return (
    <Row w="fill" minH={screen.narrow ? 44 : 34} pad={[0, screen.narrow ? 8 : 10, 0, 16]} gap={2}>
      <Text size="sm" lines={1} grow>{message.text}</Text>
      {first && <Button {...small} icon="arrow-up" label="Stop and send this now" tip="Stop and send this now" onPress={onNow} />}
      <Button {...small} icon="edit" label="Edit this prompt" tip="Edit" onPress={onEdit} />
      <Button {...small} icon="close" label="Take this prompt back" tip="Take back" onPress={onDrop} />
    </Row>
  )
}

export function Queue({ list, onNow, onEdit, onDrop }) {
  const s = useStyle(), [all, setAll] = useState(false), shown = all ? list : list.slice(0, 3)
  return (
    <Col w="fill" gap={0} pad={[0, 4]} bg="surface" border="line" borderW={s.line} radius="card">
      <Row w="fill" h={26} pad={[16, 0]}><Text size="xs" color="muted">{list.length === 1 ? 'Sent when this is done' : list.length + ' prompts, sent one after the other'}</Text></Row>
      {shown.map((m, i) => <QueuedRow key={m.id} message={m} first={i === 0} onNow={() => onNow(m)} onEdit={() => onEdit(m)} onDrop={() => onDrop(m)} />)}
      {list.length > 3 && <Row w="fill" h={30} pad={[16, 0]} onPress={() => setAll(!all)}><Text size="xs" color="muted">{all ? 'Show fewer' : many(list.length - 3, 'more prompt')}</Text></Row>}
    </Col>
  )
}

// Said before a limit is reached; when it is, the conversation says so.
export function LimitNotice({ agent }) {
  const near = (agent?.limits ?? []).filter(l => l.used >= 80).sort((a, b) => b.used - a.used)[0]
  if (!near) return null
  return (
    <Row w="fill" gap={8} pad={[17, 0]}>
      <Icon name="activity" size={13} color={near.used >= 100 ? 'bad' : 'warn'} />
      <Text size="xs" color="muted" grow lines={2}>{agent.name + ': ' + near.used + '% of the ' + near.name.toLowerCase() + ' limit is used' + (near.resets ? '. It resets ' + near.resets + '.' : '.')}</Text>
    </Row>
  )
}

export function SendButton({ busy, stopping, ready, onSend, onStop }) {
  const h = screen.narrow ? 40 : 30
  if (busy && !ready) return <Button kind="plain" h={h} minW={h} icon="stop" off={stopping} label="Stop" tip="Stop" onPress={onStop} />
  return <Button kind={ready ? 'primary' : 'plain'} h={h} minW={h} icon="arrow-up" off={!ready} label={busy ? 'Add to the queue' : 'Send'} tip={busy ? 'Add to the queue' : 'Send'} onPress={onSend} />
}

export const SLASH_COMMANDS = [
  { cmd: '/council', icon: 'users', title: 'Agent council', about: 'Run 2 agents in parallel and compare answers', template: 'Run a 2-agent council in parallel and compare the best approach for: ' },
  { cmd: '/variants', icon: 'columns', title: 'A/B/C layout variants', about: 'Ask for A/B/C design variations of this page', template: 'Create 3 distinct A/B/C layout variations for this page focusing on: ' },
  { cmd: '/screenshot', icon: 'camera', title: 'Visual self-check', about: 'Visually self-check this page at desktop and phone sizes', template: 'Visually self-check this page on desktop and phone sizes and fix any layout, contrast, or clipping issues.' },
  { cmd: '/remember', icon: 'bookmark', title: 'Remember preference', about: 'Save a personal preference for future chats', template: 'Remember this personal preference for future work: ' },
  { cmd: '/export', icon: 'download', title: 'Export page data', about: 'Export current page data as CSV or JSON', template: 'Export the current page data as CSV and JSON with a concise summary.' },
]

export function SlashPopover({ items, active, onPick, onClose }) {
  const s = useStyle()
  return (
    <Col w="fill" gap={2} pad={6} bg="surface" border="line" borderW={s.line} radius="card" shadow="pop" enter="fade">
      <Row w="fill" pad={[6, 2]} gap={6}>
        <Text size="xs" weight={600} color="muted" grow>Slash commands</Text>
        {!screen.narrow && <Kbd plain>enter</Kbd>}
        <Button kind="quiet" size="sm" h={24} minW={24} icon="close" label="Dismiss slash commands" tip="Dismiss (esc)" onPress={onClose} />
      </Row>
      {items.map((c, i) => {
        const on = i === active
        return (
          <Row key={c.cmd} w="fill" minH={screen.narrow ? 42 : 34} pad={[8, 4]} gap={10} radius="control" bg={on ? 'raised' : undefined} hover={{ bg: 'raised' }} label={`${c.cmd}: ${c.about}`} onPress={() => onPick(c)}>
            <Icon name={c.icon} size={14} color={on ? 'accent' : 'muted'} />
            <Text size="sm" mono weight={600} color={on ? 'text' : 'accent'}>{c.cmd}</Text>
            <Text size="xs" color="muted" grow lines={1}>{c.about}</Text>
          </Row>
        )
      })}
    </Col>
  )
}

const attachmentType = item => {
  const mime = String(item?.mime ?? '').toLowerCase()
  const name = String(item?.name ?? '')
  const ext = name.includes('.') ? name.slice(name.lastIndexOf('.') + 1).toUpperCase() : ''
  if (mime.startsWith('image/')) return (mime.slice(6).replace('jpeg', 'jpg').replace('svg+xml', 'svg') || ext || 'IMG').toUpperCase()
  if (mime === 'application/pdf') return 'PDF'
  if (mime === 'application/json') return 'JSON'
  if (mime === 'text/csv') return 'CSV'
  if (mime === 'text/markdown') return 'MD'
  if (mime === 'text/plain') return ext || 'TXT'
  return ext || 'FILE'
}

const attachmentIcon = type => {
  if (['CSV', 'TSV', 'XLS', 'XLSX'].includes(type)) return 'table'
  if (['JSON', 'JS', 'JSX', 'TS', 'TSX', 'HTML', 'CSS'].includes(type)) return 'code'
  return 'paperclip'
}

// `chat` is its record, or nothing for a new one. `use` is who answers, `off` that nobody can yet. `choosing` says whether the choice of a model is open.
export function AttachmentChip({ item, onDrop }) {
  const s = useStyle(), isImg = (item.mime ?? '').startsWith('image/')
  const type = attachmentType(item)
  const size = item.bytes >= 1048576 ? (item.bytes / 1048576).toFixed(1) + ' MB' : item.bytes >= 1024 ? Math.round(item.bytes / 1024) + ' KB' : (item.bytes ?? 0) + ' B'
  const meta = [type, item.width > 0 && item.height > 0 ? `${item.width}x${item.height}` : '', size].filter(Boolean).join(' · ')
  return (
    <Row w="hug" h={screen.narrow ? 42 : 34} maxW={276} pad={[0, 6, 0, isImg ? 4 : 8]} gap={6} radius={Math.max(0, s.radius.control - 2)} bg="raised" border="line" borderW={s.line} label={'Remove attachment ' + item.name} tip="Remove attachment" hover={{ border: 'muted' }} onPress={onDrop}>
      {isImg ? <Image src={item.url || '/api/blobs/' + item.hash} w={24} h={24} radius={4} fit="cover" /> : <Icon name={attachmentIcon(type)} size={13} color="muted" />}
      <Col w="hug" maxW={184} gap={0}>
        <Text size="xs" lines={1}>{item.name}</Text>
        <Text size="xs" color="muted" lines={1}>{meta}</Text>
      </Col>
      <Icon name="close" size={12} color="muted" />
    </Row>
  )
}

export function Composer({ chat, use, onUse, onSend, docked, about, choosing, onChoose, off, focus }) {
  const s = useStyle(), queue = useRecords('messages', { where: { chat: chat?.id ?? '', status: 'queued' }, sort: 'n' }), asks = useRecords('asks', { where: { chat: chat?.id ?? '', status: 'pending' } })
  const replies = useRecords('messages', { where: { chat: chat?.id ?? '', role: 'assistant' }, sort: '-n', limit: 1 })
  const attachments = useRecords('attachments')
  const agent = useRecord('agents', use.agent), chats = useRecords('chats', { where: { id: chat?.id ?? '' } })
  const audio = useAudio()
  const [text, setText] = useState('')
  const [slashDismissed, setSlashDismissed] = useState(false)
  const [slashIdx, setSlashIdx] = useState(0)
  const [aboutOff, setAboutOff] = useState('')
  const [listening, setListening] = useState(false)
  const [readAloud, setReadAloud] = useSaved('read_aloud', false)
  const spoken = useRef('')
  const busy = !!chat && chat.status !== 'idle', picked = app.picked ?? [], picking = !!app.picking, tight = docked || screen.narrow
  const on = about && about.id !== aboutOff ? about : null, ready = !off && (text.trim() !== '' || attachments.length > 0)
  const latest = replies[0]
  const latestDone = !!(latest && latest.text && latest.status !== 'streaming' && latest.status !== 'running' && latest.status !== 'waiting')
  useEffect(() => {
    if (!latestDone) return
    if (!readAloud || !spoken.current) { spoken.current = latest.id; return }
    if (spoken.current !== latest.id) { spoken.current = latest.id; audio.speak(latest.text, { language: 'en' }) }
  }, [readAloud, latest?.id, latest?.status])
  const startVoice = mode => { if (listening) return; setListening(true); audio.playSound('tick'); audio.listen({ target: 'composer', mode }) }
  const stopVoice = () => { if (!listening) return; setListening(false); audio.stopListening(); audio.playSound('click') }
  const toggleVoice = () => { if (listening) stopVoice(); else startVoice('toggle') }
  const toggleReadAloud = () => {
    const next = !readAloud
    setReadAloud(next)
    if (next) audio.playSound('tick')
    else audio.stop()
  }
  const slashQuery = !off && !slashDismissed && /^\/[a-z]*$/i.test(text) ? text.toLowerCase() : ''
  const slashMatches = useMemo(() => {
    if (!slashQuery) return []
    const needle = slashQuery.slice(1)
    return SLASH_COMMANDS.filter(c => c.cmd.startsWith(slashQuery) || c.title.toLowerCase().includes(needle) || c.about.toLowerCase().includes(needle))
  }, [slashQuery])
  const slashOpen = slashMatches.length > 0
  const safeSlashIdx = slashOpen ? Math.min(slashIdx, slashMatches.length - 1) : 0
  const applySlash = c => {
    if (!c) return
    setText(c.template)
    setSlashIdx(0)
    setSlashDismissed(false)
  }
  const onChangeText = v => {
    setText(v)
    setSlashIdx(0)
    if (!v.startsWith('/')) setSlashDismissed(false)
  }
  // A key that bounces sends once: the second press comes before the field is drawn empty.
  const sent = useRef({ words: '', at: 0 })
  const send = words => {
    const clean = words.trim()
    if (off || (!clean && !attachments.length) || (clean && sent.current.words === words && now() - sent.current.at < 400)) return
    sent.current = { words, at: now() }
    if (listening) stopVoice()
    onSend(clean, on)
    setText('')
    setSlashDismissed(false)
    onChoose(false)
  }
  useKey('up', () => { if (slashOpen) setSlashIdx(safeSlashIdx <= 0 ? slashMatches.length - 1 : safeSlashIdx - 1) })
  useKey('down', () => { if (slashOpen) setSlashIdx(safeSlashIdx >= slashMatches.length - 1 ? 0 : safeSlashIdx + 1) })
  useKey('escape', () => { if (slashOpen) setSlashDismissed(true); else if (listening) stopVoice(); else if (choosing) onChoose(false); else if (picking) app.do('pick', { on: false }) })
  useKey('mod+.', () => { if (busy) chats.put(chat.id, { status: 'stopping' }) })
  useKey('mod+shift+m', () => startVoice('hold'), () => stopVoice())
  const picker = <ModelPicker use={use} onUse={onUse} running={busy} flat={tight} onClose={() => onChoose(false)} h={screen.narrow ? Math.min(420, screen.height * 0.55) : tight ? 300 : 380} />
  return (
    <Row w="fill" justify="center" pad={[0, 16, tight ? 12 : 16, 16]}>
      <Col grow maxW={CHAT_WIDE} gap={8}>
        {asks.length > 0 && <Ask key={asks[0].id} ask={asks[0]} of={asks.length} />}
        {!asks.length && <LimitNotice agent={agent} />}
        {queue.length > 0 && <Queue list={queue} onDrop={m => queue.remove(m.id)} onEdit={m => { setText(text.trim() ? text + '\n' + m.text : m.text); queue.remove(m.id) }} onNow={m => { queue.remove(m.id); app.ask(m.text, { chat: chat.id, now: true }) }} />}
        {slashOpen && <SlashPopover items={slashMatches} active={safeSlashIdx} onPick={applySlash} onClose={() => setSlashDismissed(true)} />}
        <Col w="fill" gap={4} pad={7} bg="surface" border="line" borderW={s.line} radius="card">
          {(listening || readAloud) && (
            <Row w="fill" gap={6} pad={[6, 2]} wrap>
              {listening && (
                <Row w="hug" h={24} pad={[8, 0]} gap={6} radius="pill" bg="raised" border="bad/50" borderW={s.line} label="Stop voice dictation" hover={{ border: 'bad' }} onPress={stopVoice}>
                  <Dot tone="bad" size={7} />
                  <Icon name="mic" size={11} color="bad" />
                  <Text size="xs" weight={500} color="text" lines={1}>{tight ? 'Listening…' : 'Listening · Voice-to-Vampi'}</Text>
                  <Icon name="close" size={11} color="muted" />
                </Row>
              )}
              {readAloud && (
                <Row w="hug" h={24} pad={[8, 0]} gap={6} radius="pill" bg="raised" border="accent/50" borderW={s.line} label="Disable NeuTTS Mini 1 read-aloud" hover={{ border: 'accent' }} onPress={toggleReadAloud}>
                  <Icon name="volume" size={11} color="accent" />
                  <Text size="xs" weight={500} color="text" lines={1}>{tight ? 'NeuTTS read aloud' : 'NeuTTS Mini 1 · Read aloud'}</Text>
                  <Icon name="close" size={11} color="muted" />
                </Row>
              )}
            </Row>
          )}
          {(picked.length > 0 || picking) && <Selected picked={picked} picking={picking} />}
          {attachments.length > 0 && (
            <Row w="fill" gap={6} pad={[6, 4]} wrap>
              {attachments.map(a => <AttachmentChip key={a.id} item={a} onDrop={() => attachments.remove(a.id)} />)}
            </Row>
          )}
          <Row w="fill" pad={[7, 5]}>
            <Entry grow lines={linesOf(text, docked ? 330 : Math.min(screen.width - 32, CHAT_WIDE) - 36)} value={text} onChange={onChangeText} onEnter={v => (slashOpen ? applySlash(slashMatches[safeSlashIdx]) : send(v))} focus={focus && !screen.narrow} label="Message"
              placeholder={off ? 'Set up an agent first' : busy ? 'Add to the queue' : picked.length ? 'What should change here?' : chat ? 'Ask for another change, or type /' : 'Ask for a change, or type /'} />
          </Row>
          <Row w="fill" gap={4}>
            {!off && <Stack w="hug">
              <ModelChip use={use} open={choosing} short={tight} onPress={() => onChoose(!choosing)} />
              {choosing && (screen.narrow
                ? <Layer dim place="bottom" onClose={() => onChoose(false)}><Col w={screen.width} bg="surface" radius={[s.radius.card, s.radius.card, 0, 0]} border="line" borderW={s.line} borders="t" clip enter="rise">{picker}</Col></Layer>
                : <Layer place="under" onClose={() => onChoose(false)}><Col w={docked ? 372 : 600} bg="surface" radius="card" border="line" borderW={s.line} shadow="pop" clip enter="fade">{picker}</Col></Layer>)}
            </Stack>}
            {on && !picked.length && (
              <Row h={screen.narrow ? 40 : 28} pad={[6, 0]} gap={6} label={'About ' + on.title + '. Press to leave it out'} tip="Press to leave this page out" onPress={() => setAboutOff(on.id)}>
                <Icon name="file" size={13} color="muted" />{!(tight && s.sizes.sm > 15) && <Text size="sm" color="muted" lines={1}>{on.title}</Text>}
              </Row>
            )}
            <Space />
            {busy && chat.started_ms && !chat.waits && <Row pad={[4, 0]}><Elapsed since={chat.started_ms} size="sm" /></Row>}
            {!off && <Button kind="quiet" size="sm" h={screen.narrow ? 40 : 28} minW={screen.narrow ? 40 : 28} icon="paperclip" color={attachments.length ? 'accent' : 'muted'} bg={attachments.length ? 'raised' : undefined} label="Attach image or file" tip="Attach image or file (or drag & drop / paste)"
              onPress={() => app.do('attach_file', { accept: 'image/*,.txt,.md,.csv,.json,.js,.jsx,.ts,.tsx,.pdf', multiple: true })} />}
            {about && <Button kind="quiet" size="sm" h={screen.narrow ? 40 : 28} minW={screen.narrow ? 40 : 28} icon="target" color={picking ? 'text' : 'muted'} bg={picking ? 'raised' : undefined} label={picking ? 'Stop selecting' : 'Select things on the page'} tip={picking ? 'Stop selecting' : 'Select things on the page'}
              onPress={() => app.do('pick', { on: !picking })} />}
            <Button kind="quiet" size="sm" h={screen.narrow ? 40 : 28} minW={screen.narrow ? 40 : 28} icon={readAloud ? 'volume' : 'mute'} color={readAloud ? 'accent' : 'muted'} bg={readAloud ? 'raised' : undefined} label={readAloud ? 'Stop reading replies aloud (NeuTTS Mini 1)' : 'Read replies aloud (NeuTTS Mini 1)'} tip={readAloud ? 'Read replies aloud: on (NeuTTS Mini 1)' : 'Read replies aloud (NeuTTS Mini 1)'}
              onPress={toggleReadAloud} />
            <Row w="hug" onDrag={e => { if (e.phase === 'start') startVoice('hold'); else if (e.phase === 'end') stopVoice() }}>
              <Button kind="quiet" size="sm" h={screen.narrow ? 40 : 28} minW={screen.narrow ? 40 : 28} icon="mic" color={listening ? 'bad' : 'muted'} bg={listening ? 'bad/15' : undefined} label={listening ? 'Stop voice dictation' : 'Hold or press to dictate (Voice-to-Vampi)'} tip={listening ? 'Listening… press to stop' : 'Voice-to-Vampi (press or hold Cmd/Ctrl+Shift+M)'}
                onPress={toggleVoice} />
            </Row>
            {busy && ready && <Button kind="quiet" size="sm" h={screen.narrow ? 40 : 28} minW={screen.narrow ? 40 : 28} icon="stop" label="Stop" tip="Stop" off={chat.status === 'stopping'} onPress={() => chats.put(chat.id, { status: 'stopping' })} />}
            <SendButton busy={busy} stopping={chat?.status === 'stopping'} ready={ready} onSend={() => send(text)} onStop={() => chats.put(chat.id, { status: 'stopping' })} />
          </Row>
        </Col>
      </Col>
    </Row>
  )
}

export default function ComposerPage() {
  const chats = useRecords('chats'), chat = chats.get(app.params.chat ?? 'c-live')
  const [choosing, setChoosing] = useState(false)
  if (!chat) return <Empty icon="chat" title="This chat is gone" />
  return (
    <Col w="fill" h="fill" justify="end">
      <Composer chat={chat} use={{ agent: chat.agent, model: chat.model, effort: chat.effort }} onUse={u => chats.put(chat.id, u)} onSend={(text, on) => app.ask(text, { chat: chat.id, page: on?.id })}
        about={{ id: 'board', title: 'Board' }} choosing={choosing} onChoose={setChoosing} />
    </Col>
  )
}

export const samples = {
  chats: lists.chats, agents: pickers.agents, models: pickers.models, settings: pickers.settings,
  get messages() { return talks.messages },
  asks: [
    ...programs.asks,
    { id: 'q2', chat: 'c-pick', status: 'pending', kind: 'choose', title: 'How does the group choose its next book?', about: 'It decides what the page opens with.', other: true, options: [
      { id: 'vote', name: 'By vote', about: 'Everyone gives points to a short list' }, { id: 'turns', name: 'In turns', about: 'One person chooses, and the page says whose turn it is' }, { id: 'list', name: 'They only keep a list' }] },
    { id: 'q3', chat: 'c-pick', status: 'pending', kind: 'choose', title: 'What should each book show?', many: true, options: [{ id: 'cover', name: 'Cover' }, { id: 'pages', name: 'Number of pages' }, { id: 'notes', name: 'Notes of the evening' }] },
  ],
}
