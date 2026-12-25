// Structured rich-text block editor with slash commands, inline formatting toolbar, undo/redo history, live stats, and Markdown round-trip.

export const BLOCK_TYPES = [
  { type: 'paragraph', label: 'Paragraph', about: 'Plain body text', icon: 'note', keys: ['p', 'text', 'paragraph'] },
  { type: 'h1', label: 'Heading 1', about: 'Large page title', icon: 'hash', keys: ['h1', 'heading1', 'title'] },
  { type: 'h2', label: 'Heading 2', about: 'Section heading', icon: 'hash', keys: ['h2', 'heading2', 'section'] },
  { type: 'h3', label: 'Heading 3', about: 'Subsection heading', icon: 'hash', keys: ['h3', 'heading3', 'sub'] },
  { type: 'bullet', label: 'Bullet list', about: 'Unordered list item', icon: 'list', keys: ['bullet', 'ul', 'list'] },
  { type: 'numbered', label: 'Numbered list', about: 'Ordered list item', icon: 'list', keys: ['numbered', 'ol', 'ordered'] },
  { type: 'todo', label: 'To-do', about: 'Interactive checkbox item', icon: 'check', keys: ['todo', 'task', 'check', 'checkbox'] },
  { type: 'code', label: 'Code block', about: 'Monospace fenced code', icon: 'code', keys: ['code', 'pre', 'snippet'] },
  { type: 'quote', label: 'Quote', about: 'Highlighted quotation', icon: 'quote', keys: ['quote', 'blockquote', 'callout'] },
  { type: 'divider', label: 'Divider', about: 'Horizontal separator', icon: 'minus', keys: ['divider', 'hr', 'line', 'rule'] },
]

const CODE_LANGS = ['plain', 'js', 'ts', 'jsx', 'blood', 'json', 'sh', 'md', 'sql', 'py']

function makeBlock(type = 'paragraph', text = '', more = {}, seq = 1) {
  const b = { id: more.id ?? `b${seq}`, type, text: String(text ?? '') }
  if (type === 'todo') b.checked = !!more.checked
  if (type === 'code') b.lang = String(more.lang ?? '')
  return b
}

// Pure helper: convert Markdown text into structured editor blocks.
export function markdownToBlocks(md) {
  const src = String(md ?? '').replace(/\r\n?/g, '\n')
  if (!src.trim()) return [makeBlock('paragraph', '', {}, 1)]
  const lines = src.split('\n')
  const out = []
  let i = 0
  let seq = 1
  const push = (type, text, more) => { out.push(makeBlock(type, text, more, seq++)) }

  while (i < lines.length) {
    const line = lines[i]
    if (!line.trim()) { i++; continue }

    // Fenced code block ```lang
    const fence = /^```([^\s`]*)\s*$/.exec(line)
    if (fence) {
      const lang = fence[1] || ''
      const body = []
      i++
      while (i < lines.length && !/^```\s*$/.test(lines[i])) {
        body.push(lines[i])
        i++
      }
      if (i < lines.length) i++
      push('code', body.join('\n'), { lang })
      continue
    }

    // Divider
    if (/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(line)) {
      push('divider', '')
      i++
      continue
    }

    // Headings
    const h = /^(#{1,3})\s+(.*)$/.exec(line)
    if (h) {
      push(`h${h[1].length}`, h[2])
      i++
      continue
    }

    // Todo checkbox (- [ ] / - [x])
    const todo = /^\s*[-*+]\s+\[([ xX])\]\s?(.*)$/.exec(line)
    if (todo) {
      push('todo', todo[2], { checked: todo[1].toLowerCase() === 'x' })
      i++
      continue
    }

    // Bullet list
    const bullet = /^\s*[-*+]\s+(.*)$/.exec(line)
    if (bullet) {
      push('bullet', bullet[1])
      i++
      continue
    }

    // Numbered list
    const num = /^\s*\d+\.\s+(.*)$/.exec(line)
    if (num) {
      push('numbered', num[1])
      i++
      continue
    }

    // Quote (merge consecutive > lines)
    if (/^\s*>\s?/.test(line)) {
      const q = []
      while (i < lines.length && /^\s*>\s?/.test(lines[i])) {
        q.push(lines[i].replace(/^\s*>\s?/, ''))
        i++
      }
      push('quote', q.join('\n'))
      continue
    }

    // Paragraph (consecutive plain lines until blank or another block marker)
    const p = [line]
    i++
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^```/.test(lines[i]) &&
      !/^\s*(?:---+|\*\*\*+|___+)\s*$/.test(lines[i]) &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^\s*[-*+]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i]) &&
      !/^\s*>\s?/.test(lines[i])
    ) {
      p.push(lines[i])
      i++
    }
    push('paragraph', p.join('\n'))
  }

  return out.length ? out : [makeBlock('paragraph', '', {}, 1)]
}

const isListBlock = t => t === 'bullet' || t === 'numbered' || t === 'todo'

// Pure helper: serialize structured blocks back into clean Markdown.
export function blocksToMarkdown(blocks) {
  if (!Array.isArray(blocks) || blocks.length === 0) return ''
  const parts = []
  let num = 0
  let prevType = null

  for (const b of blocks) {
    if (!b || !b.type) continue
    const text = String(b.text ?? '')
    let chunk = ''
    if (b.type === 'numbered') {
      num = prevType === 'numbered' ? num + 1 : 1
      chunk = `${num}. ${text}`
    } else {
      num = 0
      if (b.type === 'h1') chunk = `# ${text}`
      else if (b.type === 'h2') chunk = `## ${text}`
      else if (b.type === 'h3') chunk = `### ${text}`
      else if (b.type === 'bullet') chunk = `- ${text}`
      else if (b.type === 'todo') chunk = `- [${b.checked ? 'x' : ' '}] ${text}`
      else if (b.type === 'quote') chunk = text.split('\n').map(l => `> ${l}`).join('\n')
      else if (b.type === 'code') chunk = '```' + (b.lang && b.lang !== 'plain' ? b.lang : '') + '\n' + text + '\n```'
      else if (b.type === 'divider') chunk = '---'
      else chunk = text
    }

    if (parts.length > 0) {
      const tight = isListBlock(b.type) && prevType === b.type
      parts.push(tight ? '\n' : '\n\n')
    }
    parts.push(chunk)
    prevType = b.type
  }

  return parts.join('')
}

// Pure helper: filter slash command menu entries for `/query`.
export function filterSlashCommands(query = '') {
  const q = String(query ?? '').replace(/^\//, '').trim().toLowerCase()
  if (!q) return BLOCK_TYPES
  return BLOCK_TYPES.filter(item =>
    item.label.toLowerCase().includes(q) ||
    item.type.includes(q) ||
    item.about.toLowerCase().includes(q) ||
    item.keys.some(k => k.includes(q))
  )
}

// Pure helper: apply inline Markdown formatting (bold, italic, code, link) to a block's text.
export function applyInlineFormat(text, kind, url = 'https://') {
  const s = String(text ?? '')
  if (kind === 'bold') {
    if (!s.trim()) return '**bold**'
    if (s.startsWith('**') && s.endsWith('**') && s.length > 4) return s.slice(2, -2)
    return `**${s}**`
  }
  if (kind === 'italic') {
    if (!s.trim()) return '*italic*'
    if (s.startsWith('*') && s.endsWith('*') && !s.startsWith('**') && s.length > 2) return s.slice(1, -1)
    return `*${s}*`
  }
  if (kind === 'code') {
    if (!s.trim()) return '`code`'
    if (s.startsWith('`') && s.endsWith('`') && s.length > 2) return s.slice(1, -1)
    return `\`${s}\``
  }
  if (kind === 'link') {
    const href = String(url || 'https://').trim() || 'https://'
    if (!s.trim()) return `[link](${href})`
    return `[${s}](${href})`
  }
  return s
}

// Pure helper: insert a soft newline inside a block's text.
export function insertSoftBreak(text) {
  return `${String(text ?? '')}\n`
}

// Pure helper: live word count, character count, and reading time across editor blocks.
export function editorStats(blocks) {
  const list = Array.isArray(blocks) ? blocks : []
  let words = 0
  let chars = 0
  for (const b of list) {
    if (!b || b.type === 'divider') continue
    const t = String(b.text ?? '')
    chars += t.length
    const trimmed = t.trim()
    if (trimmed) words += trimmed.split(/\s+/).length
  }
  const minutes = words === 0 ? 0 : Math.max(1, Math.ceil(words / 200))
  const readTime = words === 0 ? '0 min read' : `${minutes} min read`
  return { words, chars, blocks: list.length, minutes, readTime }
}

const MAX_HISTORY = 50
const cloneBlocks = list => (Array.isArray(list) ? list.map(b => ({ ...b })) : [])

function detectShortcut(text) {
  if (text.startsWith('### ')) return { type: 'h3', text: text.slice(4) }
  if (text.startsWith('## ')) return { type: 'h2', text: text.slice(3) }
  if (text.startsWith('# ')) return { type: 'h1', text: text.slice(2) }
  if (text.startsWith('- [x] ') || text.startsWith('- [X] ')) return { type: 'todo', text: text.slice(6), checked: true }
  if (text.startsWith('- [ ] ') || text.startsWith('[] ')) return { type: 'todo', text: text.startsWith('[] ') ? text.slice(3) : text.slice(6), checked: false }
  if (text.startsWith('- ') || text.startsWith('* ')) return { type: 'bullet', text: text.slice(2) }
  if (/^1\.\s/.test(text)) return { type: 'numbered', text: text.slice(3) }
  if (text.startsWith('> ')) return { type: 'quote', text: text.slice(2) }
  if (text === '```') return { type: 'code', text: '', lang: 'js' }
  if (text === '---') return { type: 'divider', text: '' }
  return null
}

function SlashPalette({ query, onPick, onClose }) {
  const s = useStyle()
  const items = filterSlashCommands(query)
  const [at, setAt] = useState(0)
  const idx = items.length ? Math.min(at, items.length - 1) : -1

  useKey('up', () => { if (items.length) setAt((idx - 1 + items.length) % items.length) })
  useKey('down', () => { if (items.length) setAt((idx + 1) % items.length) })
  useKey('enter', () => { if (idx >= 0) onPick(items[idx].type) })
  useKey('escape', onClose)

  return (
    <Col w="fill" maxW={320} pad={6} gap={2} bg="raised" border="line" borderW={s.line} radius="control" shadow="pop" enter="pop">
      <Row w="fill" pad={[6, 4]} gap={6}>
        <Text size="xs" weight={600} color="muted" grow>{query ? `Blocks matching "${query}"` : 'Insert block'}</Text>
        <Button size="sm" kind="quiet" icon="close" label="Close commands" onPress={onClose} />
      </Row>
      {items.map((item, i) => (
        <Row
          key={item.type}
          w="fill"
          pad={[8, 6]}
          gap={10}
          radius={Math.max(0, s.radius.control - 3)}
          bg={i === idx ? 'accent/15' : undefined}
          hover={{ bg: 'text/10' }}
          label={`Turn into ${item.label}`}
          onPress={() => onPick(item.type)}
        >
          <Icon name={item.icon} size={15} color={i === idx ? 'accent' : 'muted'} />
          <Col grow gap={1}>
            <Text size="sm" weight={500}>{item.label}</Text>
            <Text size="xs" color="muted">{item.about}</Text>
          </Col>
          <Text size="xs" mono color="muted">{'/' + item.type}</Text>
        </Row>
      ))}
      {items.length === 0 && <Text size="sm" color="muted" pad={[8, 6]}>No block types match "{query}".</Text>}
    </Col>
  )
}

export function Editor({
  value,
  blocks: controlledBlocks,
  onChange,
  onChangeBlocks,
  placeholder = "Type '/' for commands…",
  readOnly = false,
  showToolbar = true,
  showFooter = true,
  initialPreview = false,
  ...rest
}) {
  const s = useStyle()
  const seqRef = useRef(100)
  const nextId = () => `b${++seqRef.current}`

  const [internal, setInternal] = useState(() =>
    Array.isArray(controlledBlocks)
      ? controlledBlocks
      : value !== undefined
        ? markdownToBlocks(value)
        : [makeBlock('paragraph', '', {}, 1)]
  )

  const blocks = Array.isArray(controlledBlocks) ? controlledBlocks : internal
  const [activeId, setActiveId] = useState(() => blocks[0]?.id ?? 'b1')
  const [slash, setSlash] = useState(null) // { blockId, query }
  const [preview, setPreview] = useState(initialPreview)
  const [linking, setLinking] = useState(false)
  const [linkUrl, setLinkUrl] = useState('https://')
  const [history, setHistory] = useState({ past: [], future: [] })

  const applyBlocks = next => {
    const safe = next.length ? next : [makeBlock('paragraph', '', { id: nextId() })]
    if (!Array.isArray(controlledBlocks)) setInternal(safe)
    onChangeBlocks?.(safe)
    if (onChange) onChange(blocksToMarkdown(safe))
    return safe
  }

  const commit = next => {
    const prevSnap = cloneBlocks(blocks)
    setHistory(h => ({
      past: [...h.past.slice(-(MAX_HISTORY - 1)), prevSnap],
      future: [],
    }))
    applyBlocks(next)
  }

  const undo = () => {
    if (history.past.length === 0) return
    const prev = history.past[history.past.length - 1]
    const curSnap = cloneBlocks(blocks)
    setHistory({
      past: history.past.slice(0, -1),
      future: [curSnap, ...history.future.slice(0, MAX_HISTORY - 1)],
    })
    const restored = applyBlocks(cloneBlocks(prev))
    if (restored.length && !restored.some(b => b.id === activeId)) setActiveId(restored[0].id)
    setSlash(null)
  }

  const redo = () => {
    if (history.future.length === 0) return
    const next = history.future[0]
    const curSnap = cloneBlocks(blocks)
    setHistory({
      past: [...history.past.slice(-(MAX_HISTORY - 1)), curSnap],
      future: history.future.slice(1),
    })
    const restored = applyBlocks(cloneBlocks(next))
    if (restored.length && !restored.some(b => b.id === activeId)) setActiveId(restored[0].id)
    setSlash(null)
  }

  useKey('mod+z', () => { if (!readOnly) undo() })
  useKey(['mod+shift+z', 'mod+y'], () => { if (!readOnly) redo() })
  useKey('shift+enter', () => {
    if (readOnly || preview) return
    const target = blocks.find(b => b.id === activeId) ?? blocks[0]
    if (!target || target.type === 'divider') return
    updateBlock(target.id, { text: insertSoftBreak(target.text) })
  })

  const updateBlock = (id, patch) => {
    commit(blocks.map(b => (b.id === id ? { ...b, ...patch } : b)))
  }

  const changeBlockType = (id, type, clearSlash = true) => {
    commit(blocks.map(b => {
      if (b.id !== id) return b
      const next = {
        id: b.id,
        type,
        text: type === 'divider' ? '' : clearSlash && b.text.startsWith('/') ? '' : b.text,
      }
      if (type === 'todo') next.checked = !!b.checked
      if (type === 'code') next.lang = b.lang || 'js'
      return next
    }))
    setSlash(null)
    setActiveId(id)
  }

  const insertAfter = (id, type = 'paragraph') => {
    const idx = blocks.findIndex(b => b.id === id)
    const fresh = makeBlock(type, '', { id: nextId(), checked: false, lang: type === 'code' ? 'js' : '' })
    const next = blocks.slice()
    next.splice(idx < 0 ? next.length : idx + 1, 0, fresh)
    commit(next)
    setActiveId(fresh.id)
    return fresh
  }

  const removeBlock = id => {
    const idx = blocks.findIndex(b => b.id === id)
    if (idx < 0) return
    const next = blocks.filter(b => b.id !== id)
    commit(next)
    if (next.length) setActiveId(next[Math.max(0, idx - 1)].id)
  }

  const moveBlock = (id, delta) => {
    const idx = blocks.findIndex(b => b.id === id)
    const to = idx + delta
    if (idx < 0 || to < 0 || to >= blocks.length) return
    const next = blocks.slice()
    const [item] = next.splice(idx, 1)
    next.splice(to, 0, item)
    commit(next)
  }

  const formatActive = (kind, url) => {
    const target = blocks.find(b => b.id === activeId) ?? blocks[0]
    if (!target || target.type === 'divider') return
    updateBlock(target.id, { text: applyInlineFormat(target.text, kind, url) })
  }

  const handleTextChange = (block, nextText) => {
    setActiveId(block.id)
    if (block.type !== 'code') {
      const cut = detectShortcut(nextText)
      if (cut) {
        updateBlock(block.id, cut)
        setSlash(null)
        return
      }
      if (nextText.startsWith('/')) {
        setSlash({ blockId: block.id, query: nextText.slice(1) })
      } else if (slash?.blockId === block.id) {
        setSlash(null)
      }
    }
    updateBlock(block.id, { text: nextText })
  }

  const handleEnter = block => {
    if (slash?.blockId === block.id) {
      const hits = filterSlashCommands(slash.query)
      if (hits.length) { changeBlockType(block.id, hits[0].type, true); return }
    }
    if (isListBlock(block.type) && !block.text.trim()) {
      changeBlockType(block.id, 'paragraph', false)
      return
    }
    insertAfter(block.id, isListBlock(block.type) ? block.type : 'paragraph')
  }

  const activeBlock = blocks.find(b => b.id === activeId) ?? blocks[0]
  const activeMeta = BLOCK_TYPES.find(t => t.type === activeBlock?.type) ?? BLOCK_TYPES[0]
  const stats = editorStats(blocks)
  const softLines = text => (String(text ?? '').includes('\n') ? Math.min(8, Math.max(2, String(text).split('\n').length)) : undefined)

  // Pre-compute list indices for numbered blocks
  let orderNum = 0
  const numberedAt = blocks.map(b => {
    if (b.type === 'numbered') return ++orderNum
    orderNum = 0
    return 0
  })

  return (
    <Col w="fill" gap={10} pad={14} bg="surface" border="line" borderW={s.line} radius="card" {...rest}>
      {showToolbar && !readOnly && (
        <Col w="fill" gap={8}>
          <Row w="fill" gap={6} wrap border="line" borders="b" pad={[0, 0, 10, 0]}>
            <Button size="sm" kind="quiet" icon="undo" label="Undo" tip="Undo (mod+z)" off={history.past.length === 0} onPress={undo} />
            <Button size="sm" kind="quiet" icon="redo" label="Redo" tip="Redo (mod+shift+z)" off={history.future.length === 0} onPress={redo} />
            <Divider vertical h={20} />
            <Button size="sm" kind="plain" label="Bold" tip="Bold (**text**)" onPress={() => formatActive('bold')}>B</Button>
            <Button size="sm" kind="plain" label="Italic" tip="Italic (*text*)" onPress={() => formatActive('italic')}>I</Button>
            <Button size="sm" kind="plain" icon="code" label="Inline code" tip="Inline code (`text`)" onPress={() => formatActive('code')} />
            <Button size="sm" kind={linking ? 'primary' : 'plain'} icon="link" label="Insert link" tip="Wrap as link" onPress={() => setLinking(!linking)} />
            <Divider vertical h={20} />
            <Select
              value={activeMeta.type}
              options={BLOCK_TYPES.map(t => ({ value: t.type, label: t.label, icon: t.icon }))}
              onChange={t => activeBlock && changeBlockType(activeBlock.id, t, false)}
              label="Block type"
              w={148}
            />
            <Button size="sm" kind="quiet" icon="plus" onPress={() => {
              const b = insertAfter(activeBlock?.id ?? blocks[blocks.length - 1]?.id, 'paragraph')
              setSlash({ blockId: b.id, query: '' })
            }}>Block</Button>
            <Space />
            <Button size="sm" kind={preview ? 'primary' : 'quiet'} icon={preview ? 'edit' : 'eye'} onPress={() => setPreview(!preview)}>
              {preview ? 'Edit' : 'Preview'}
            </Button>
          </Row>
          {linking && (
            <Row w="fill" gap={8} pad={[8, 6]} bg="raised" radius="control" border="line">
              <Icon name="link" size={14} color="muted" />
              <Input grow value={linkUrl} onChange={setLinkUrl} placeholder="https://example.com" label="Link URL" onEnter={() => { formatActive('link', linkUrl); setLinking(false) }} />
              <Button size="sm" kind="primary" onPress={() => { formatActive('link', linkUrl); setLinking(false) }}>Apply</Button>
              <Button size="sm" kind="quiet" onPress={() => setLinking(false)}>Cancel</Button>
            </Row>
          )}
        </Col>
      )}

      {preview ? (
        <Col w="fill" pad={[4, 6]} gap={8}>
          <Markdown text={blocksToMarkdown(blocks)} w="fill" />
        </Col>
      ) : (
        <Col w="fill" gap={6}>
          {blocks.map((block, idx) => {
            const isActive = block.id === activeId
            const slashOpen = !readOnly && slash?.blockId === block.id
            return (
              <Col key={block.id} w="fill" gap={4}>
                <Row
                  w="fill"
                  gap={8}
                  pad={[6, 4]}
                  radius="control"
                  bg={isActive && !readOnly ? 'raised/60' : undefined}
                  align={block.type === 'code' || block.type === 'quote' ? 'start' : 'center'}
                  onPress={!readOnly ? () => setActiveId(block.id) : undefined}
                >
                  {block.type === 'divider' ? (
                    <Row grow h={24} align="center" label="Divider block" onPress={() => setActiveId(block.id)}>
                      <Divider />
                    </Row>
                  ) : block.type === 'todo' ? (
                    <Row grow gap={8} align="center">
                      <Check
                        checked={!!block.checked}
                        off={readOnly}
                        label={`Toggle "${block.text || 'to-do'}"`}
                        onChange={checked => updateBlock(block.id, { checked })}
                      />
                      <Entry
                        grow
                        value={block.text}
                        lines={softLines(block.text)}
                        off={readOnly}
                        color={block.checked ? 'muted' : 'text'}
                        placeholder="To-do item…"
                        label={`To-do ${idx + 1}`}
                        onChange={v => handleTextChange(block, v)}
                        onEnter={() => handleEnter(block)}
                      />
                    </Row>
                  ) : block.type === 'bullet' ? (
                    <Row grow gap={8} align="center">
                      <Text color="accent" weight={700} w={16} align="center">•</Text>
                      <Entry
                        grow
                        value={block.text}
                        lines={softLines(block.text)}
                        off={readOnly}
                        placeholder="List item…"
                        label={`Bullet ${idx + 1}`}
                        onChange={v => handleTextChange(block, v)}
                        onEnter={() => handleEnter(block)}
                      />
                    </Row>
                  ) : block.type === 'numbered' ? (
                    <Row grow gap={8} align="center">
                      <Text size="sm" color="muted" mono w={22} align="end">{`${numberedAt[idx]}.`}</Text>
                      <Entry
                        grow
                        value={block.text}
                        lines={softLines(block.text)}
                        off={readOnly}
                        placeholder="Numbered item…"
                        label={`Numbered item ${numberedAt[idx]}`}
                        onChange={v => handleTextChange(block, v)}
                        onEnter={() => handleEnter(block)}
                      />
                    </Row>
                  ) : block.type === 'quote' ? (
                    <Row grow gap={10} pad={[8, 4]} align="stretch">
                      <Col w={3} radius={2} bg="accent" />
                      <Entry
                        grow
                        italic
                        lines={2}
                        color="muted"
                        value={block.text}
                        off={readOnly}
                        placeholder="Quote…"
                        label={`Quote ${idx + 1}`}
                        onChange={v => handleTextChange(block, v)}
                      />
                    </Row>
                  ) : block.type === 'code' ? (
                    <Col grow gap={6} pad={10} bg="bg" border="line" borderW={s.line} radius="control">
                      <Row w="fill" gap={8}>
                        <Icon name="code" size={14} color="muted" />
                        <Text size="xs" color="muted" grow>Code block</Text>
                        {!readOnly && (
                          <Select
                            value={block.lang || 'plain'}
                            options={CODE_LANGS}
                            onChange={lang => updateBlock(block.id, { lang: lang === 'plain' ? '' : lang })}
                            label="Code language"
                            w={96}
                          />
                        )}
                      </Row>
                      <Entry
                        w="fill"
                        mono
                        size="sm"
                        lines={4}
                        value={block.text}
                        off={readOnly}
                        placeholder="// Write code…"
                        label={`Code block ${idx + 1}`}
                        onChange={v => handleTextChange(block, v)}
                      />
                    </Col>
                  ) : (
                    <Entry
                      grow
                      value={block.text}
                      lines={softLines(block.text)}
                      off={readOnly}
                      font={block.type === 'h1' || block.type === 'h2' ? 'title' : undefined}
                      size={block.type === 'h1' ? 'xl' : block.type === 'h2' ? 'lg' : block.type === 'h3' ? 'md' : 'md'}
                      weight={block.type === 'h1' ? 700 : block.type === 'h2' || block.type === 'h3' ? 600 : 400}
                      placeholder={block.type === 'h1' ? 'Heading 1' : block.type === 'h2' ? 'Heading 2' : block.type === 'h3' ? 'Heading 3' : placeholder}
                      label={`${block.type} ${idx + 1}`}
                      onChange={v => handleTextChange(block, v)}
                      onEnter={() => handleEnter(block)}
                    />
                  )}

                  {!readOnly && isActive && (
                    <Row w="hug" gap={2}>
                      <Button size="sm" kind="quiet" icon="arrow-up" label="Move block up" off={idx === 0} onPress={() => moveBlock(block.id, -1)} />
                      <Button size="sm" kind="quiet" icon="arrow-down" label="Move block down" off={idx === blocks.length - 1} onPress={() => moveBlock(block.id, 1)} />
                      <Button size="sm" kind="quiet" icon="trash" label="Delete block" off={blocks.length === 1 && !block.text} onPress={() => removeBlock(block.id)} />
                    </Row>
                  )}
                </Row>

                {slashOpen && (
                  <SlashPalette
                    query={slash.query}
                    onPick={type => changeBlockType(block.id, type, true)}
                    onClose={() => setSlash(null)}
                  />
                )}
              </Col>
            )
          })}
        </Col>
      )}
      {showFooter && (
        <Row w="fill" gap={8} pad={[8, 0, 0, 0]} border="line" borders="t" wrap>
          <Text size="xs" color="muted">{`${stats.words} ${stats.words === 1 ? 'word' : 'words'}`}</Text>
          <Text size="xs" color="muted">·</Text>
          <Text size="xs" color="muted">{`${stats.chars} ${stats.chars === 1 ? 'char' : 'chars'}`}</Text>
          <Text size="xs" color="muted">·</Text>
          <Text size="xs" color="muted">{stats.readTime}</Text>
          <Space />
          <Text size="xs" color="muted">{`${stats.blocks} ${stats.blocks === 1 ? 'block' : 'blocks'}`}</Text>
        </Row>
      )}
    </Col>
  )
}
