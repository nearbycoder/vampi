import { DragProvider, DropZone, Draggable, Editor, Canvas } from 'kit/controls'
import { plural, truncate } from 'kit/words'

export const page = {
  title: 'Mind Board',
  icon: 'brain',
  about: 'Kanban board, spatial mind-map, and slash-command block notes in one workspace',
}

export const samples = {
  './items': [
    {
      id: 'm1',
      title: 'Q3 Product Vision',
      stage: 'In Progress',
      order: 0,
      tag: 'Product',
      color: 'accent',
      x: 40,
      y: 120,
      links: ['m2', 'm3'],
      notes: '# Q3 Product Vision\n\nUnify planning, spatial thinking, and structured notes in a single local workspace.\n\n- [x] Define unified item model\n- [ ] Ship responsive mobile layouts',
    },
    {
      id: 'm2',
      title: 'Spatial Canvas UX',
      stage: 'In Progress',
      order: 1,
      tag: 'Design',
      color: '#6f9df5',
      x: 300,
      y: 40,
      links: ['m4'],
      notes: '## Spatial Canvas UX\n\n> Keep pan, zoom, and port wiring effortless with snap-to-grid precision.\n\n- Smooth cubic bezier edges\n- Minimap overview for large boards',
    },
    {
      id: 'm3',
      title: 'Block Note Templates',
      stage: 'Backlog',
      order: 0,
      tag: 'Eng',
      color: 'good',
      x: 300,
      y: 200,
      links: ['m5'],
      notes: '### Slash Commands\n\nType `/` on any line to insert headings, to-do lists, quotes, or code blocks.\n\n```js\nconst workspace = { board: true, map: true, notes: true }\n```',
    },
    {
      id: 'm4',
      title: 'Phone Layout Polish',
      stage: 'Backlog',
      order: 1,
      tag: 'Design',
      color: 'warn',
      x: 560,
      y: 40,
      links: [],
      notes: '## Mobile Checklist\n\n- [ ] Single-column Kanban on narrow screens\n- [ ] Touch-friendly dropdowns and note switcher',
    },
    {
      id: 'm5',
      title: 'Launch Verification',
      stage: 'Done',
      order: 0,
      tag: 'Product',
      color: '#b48ce0',
      x: 560,
      y: 200,
      links: [],
      notes: '# Launch Verification\n\n- [x] Kanban drag-and-drop\n- [x] Spatial mind-map connections\n- [x] Block note Markdown round-trip',
    },
  ],
}

const STAGES = ['Backlog', 'In Progress', 'Done']
const TAGS = ['Product', 'Design', 'Eng', 'Research']
const STAGE_TONE = { Backlog: 'warn', 'In Progress': 'accent', Done: 'good' }
const VIEWS = [
  { value: 'board', label: 'Kanban', icon: 'board' },
  { value: 'map', label: 'Mind-Map', icon: 'layers' },
  { value: 'notes', label: 'Notes', icon: 'note' },
]

export default function MindBoard() {
  const items = useRecords('./items')
  const [view, setView] = useSaved('view', 'board')
  const [selectedId, setSelectedId] = useSaved('selected', 'm1')
  const [query, setQuery] = useState('')
  const [tagFilter, setTagFilter] = useState('All')
  const [draftTitle, setDraftTitle] = useState('')
  const [draftStage, setDraftStage] = useState('Backlog')
  const [draftTag, setDraftTag] = useState('Product')

  useKey('mod+1', () => setView('board'))
  useKey('mod+2', () => setView('map'))
  useKey('mod+3', () => setView('notes'))

  const narrow = screen.narrow
  const activeItem = items.find(it => it.id === selectedId) ?? items[0] ?? null

  const normalizedQuery = query.trim().toLowerCase()
  const filtered = items.filter(it => {
    if (tagFilter !== 'All' && it.tag !== tagFilter) return false
    if (!normalizedQuery) return true
    return `${it.title ?? ''} ${it.tag ?? ''} ${it.notes ?? ''}`.toLowerCase().includes(normalizedQuery)
  })

  const stageItems = stage => filtered
    .filter(it => (it.stage || 'Backlog') === stage)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  const allStageItems = stage => items
    .filter(it => (it.stage || 'Backlog') === stage)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

  const totalLinks = items.reduce((sum, it) => sum + (Array.isArray(it.links) ? it.links.length : 0), 0)
  const doneCount = items.filter(it => it.stage === 'Done').length

  const addItem = (opts = {}) => {
    const { title, stage = draftStage, tag = draftTag, x, y } = opts
    const cleanTitle = String(title ?? draftTitle).trim()
    if (!cleanTitle) return
    const colList = allStageItems(stage)
    const idx = items.length
    const nextId = items.add({
      title: cleanTitle,
      stage,
      order: colList.length,
      tag,
      color: STAGE_TONE[stage] ?? 'accent',
      x: x ?? (60 + (idx % 3) * 240),
      y: y ?? (60 + Math.floor(idx / 3) * 140),
      links: [],
      notes: `# ${cleanTitle}\n\n- [ ] Outline next steps`,
    })
    setSelectedId(nextId)
    setDraftTitle('')
  }

  const removeItem = id => {
    for (const it of items) {
      if (Array.isArray(it.links) && it.links.includes(id)) {
        items.put(it.id, { links: it.links.filter(target => target !== id) })
      }
    }
    items.remove(id)
    if (selectedId === id) {
      const next = items.find(it => it.id !== id)
      setSelectedId(next?.id ?? '')
    }
  }

  const moveItemToStage = (id, toStage, toIndex) => {
    const item = items.find(it => it.id === id)
    if (!item) return
    const fromStage = item.stage || 'Backlog'
    if (fromStage === toStage) {
      const col = allStageItems(fromStage)
      const fromIdx = col.findIndex(x => x.id === id)
      if (fromIdx < 0) return
      const next = col.slice()
      const [moved] = next.splice(fromIdx, 1)
      const insertAt = Math.max(0, Math.min(next.length, toIndex ?? next.length))
      next.splice(insertAt, 0, moved)
      next.forEach((entry, i) => items.put(entry.id, { order: i }))
      return
    }
    const src = allStageItems(fromStage).filter(x => x.id !== id)
    const dst = allStageItems(toStage).filter(x => x.id !== id)
    const insertAt = Math.max(0, Math.min(dst.length, toIndex ?? dst.length))
    dst.splice(insertAt, 0, item)
    src.forEach((entry, i) => items.put(entry.id, { order: i }))
    dst.forEach((entry, i) => items.put(entry.id, { stage: toStage, order: i }))
  }

  const openNotesFor = id => {
    setSelectedId(id)
    setView('notes')
  }

  const canvasNodes = items.map(it => ({
    id: it.id,
    title: it.title || 'Untitled',
    about: `${it.tag || 'General'} · ${it.stage || 'Backlog'}`,
    x: Number.isFinite(Number(it.x)) ? Number(it.x) : 80,
    y: Number.isFinite(Number(it.y)) ? Number(it.y) : 80,
    color: it.color || STAGE_TONE[it.stage] || 'accent',
  }))

  const canvasEdges = []
  for (const it of items) {
    if (!Array.isArray(it.links)) continue
    for (const target of it.links) {
      if (items.some(other => other.id === target)) {
        canvasEdges.push({ id: `${it.id}->${target}`, from: it.id, to: target })
      }
    }
  }

  const handleCanvasNodesChange = nextNodes => {
    for (const n of nextNodes) {
      const cur = items.find(it => it.id === n.id)
      if (cur && (cur.x !== n.x || cur.y !== n.y)) {
        items.put(cur.id, { x: n.x, y: n.y })
      }
    }
  }

  const handleCanvasConnect = ({ from, to }) => {
    if (!from || !to || from === to) return
    const src = items.find(it => it.id === from)
    if (!src) return
    const existing = Array.isArray(src.links) ? src.links : []
    if (!existing.includes(to)) items.put(src.id, { links: [...existing, to] })
  }

  const handleCanvasEdgeRemove = edge => {
    const src = items.find(it => it.id === edge?.from)
    if (!src || !Array.isArray(src.links)) return
    items.put(src.id, { links: src.links.filter(t => t !== edge.to) })
  }

  return (
    <Page
      title="Mind Board"
      about={`${plural(items.length, 'item')} · ${doneCount} done · ${plural(totalLinks, 'link')}`}
      maxW={1240}
      actions={
        <Choice
          size="sm"
          value={view}
          options={VIEWS}
          onChange={setView}
        />
      }
    >
      {view === 'board' && (
        <Col w="fill" gap={16}>
          <Card gap={10} pad={14}>
            <Row w="fill" gap={8} wrap>
              <Input
                grow
                icon="search"
                clearable
                label="Filter board"
                placeholder="Filter cards or notes…"
                value={query}
                onChange={setQuery}
              />
              <Select
                label="Tag filter"
                value={tagFilter}
                w={narrow ? 'fill' : 150}
                options={['All', ...TAGS]}
                onChange={setTagFilter}
              />
            </Row>
            <Row w="fill" gap={8} wrap>
              <Input
                grow
                clearable
                label="New item title"
                placeholder="Add a new idea, task, or note…"
                value={draftTitle}
                onChange={setDraftTitle}
                onEnter={() => addItem()}
              />
              <Select
                label="Stage"
                value={draftStage}
                w={narrow ? 'fill' : 140}
                options={STAGES}
                onChange={setDraftStage}
              />
              <Select
                label="Tag"
                value={draftTag}
                w={narrow ? 'fill' : 120}
                options={TAGS}
                onChange={setDraftTag}
              />
              <Button kind="primary" icon="plus" off={!draftTitle.trim()} onPress={() => addItem()}>
                Add item
              </Button>
            </Row>
          </Card>

          <DragProvider
            group="mind-board"
            onDrop={({ id, toZone, toIndex }) => moveItemToStage(id, toZone, toIndex)}
          >
            <Grid cols={narrow ? 1 : 3} gap={16}>
              {STAGES.map((stage, stageIdx) => {
                const list = stageItems(stage)
                return (
                  <Col key={stage} gap={8}>
                    <Row w="fill" gap={8} pad={[4, 0]}>
                      <Dot tone={STAGE_TONE[stage]} size={8} />
                      <Text size="sm" weight={600} grow>{stage}</Text>
                      <Badge>{String(list.length)}</Badge>
                    </Row>
                    <DropZone
                      id={stage}
                      group="mind-board"
                      order={stageIdx}
                      count={list.length}
                      label={stage}
                      emptyLabel={`Drop into ${stage}`}
                    >
                      {list.map((it, idx) => (
                        <Draggable
                          key={it.id}
                          id={it.id}
                          group="mind-board"
                          zone={stage}
                          index={idx}
                          item={it}
                          label={it.title}
                          itemH={84}
                          colW={320}
                          onPress={() => setSelectedId(it.id)}
                        >
                          <Card gap={6} pad={12} border={selectedId === it.id ? 'accent' : 'line'}>
                            <Row w="fill" gap={6} align="start">
                              <Text weight={600} size="sm" grow lines={2}>{it.title}</Text>
                              <Button
                                size="sm"
                                kind="quiet"
                                icon="note"
                                label={`Open notes for ${it.title}`}
                                onPress={() => openNotesFor(it.id)}
                              />
                              <Button
                                size="sm"
                                kind="quiet"
                                icon="trash"
                                label={`Delete ${it.title}`}
                                onPress={() => removeItem(it.id)}
                              />
                            </Row>
                            <Row w="fill" gap={6} wrap>
                              <Badge tone={STAGE_TONE[stage]}>{it.tag || 'General'}</Badge>
                              {Array.isArray(it.links) && it.links.length > 0 && (
                                <Badge icon="link">{plural(it.links.length, 'link')}</Badge>
                              )}
                            </Row>
                            {it.notes && (
                              <Text size="xs" color="muted" lines={1}>
                                {truncate(it.notes.replace(/[#>*`\n]+/g, ' ').trim(), 64)}
                              </Text>
                            )}
                          </Card>
                        </Draggable>
                      ))}
                    </DropZone>
                  </Col>
                )
              })}
            </Grid>
          </DragProvider>
        </Col>
      )}

      {view === 'map' && (
        <Col w="fill" gap={14}>
          <Canvas
            nodes={canvasNodes}
            edges={canvasEdges}
            selectedId={activeItem?.id ?? null}
            onSelect={id => { if (id) setSelectedId(id) }}
            onNodesChange={handleCanvasNodesChange}
            onAddNode={({ x, y }) => addItem({ title: `Idea ${items.length + 1}`, stage: 'Backlog', x, y })}
            onConnect={handleCanvasConnect}
            onEdgeRemove={handleCanvasEdgeRemove}
            onDeleteNode={removeItem}
            grid={20}
            h={narrow ? 380 : 480}
            showMinimap={!narrow}
          />
          {activeItem && (
            <Card gap={10} pad={14}>
              <Row w="fill" gap={10} wrap align="center">
                <Col grow gap={2} minW={160}>
                  <Text size="xs" color="muted" upper track={1}>Selected node</Text>
                  <Text weight={600}>{activeItem.title}</Text>
                </Col>
                <Select
                  label="Node stage"
                  value={activeItem.stage || 'Backlog'}
                  w={narrow ? 'fill' : 150}
                  options={STAGES}
                  onChange={stage => moveItemToStage(activeItem.id, stage)}
                />
                <Badge icon="link">{plural(Array.isArray(activeItem.links) ? activeItem.links.length : 0, 'link')}</Badge>
                <Button size="sm" kind="primary" icon="note" onPress={() => setView('notes')}>Edit notes</Button>
              </Row>
            </Card>
          )}
        </Col>
      )}

      {view === 'notes' && (
        <Col w="fill" gap={14}>
          {items.length === 0 ? (
            <Empty
              icon="note"
              title="No workspace items yet"
              action={<Button kind="primary" icon="plus" onPress={() => addItem({ title: 'First Note', stage: 'Backlog' })}>Create note</Button>}
            >
              Add an item to write structured slash-command notes.
            </Empty>
          ) : (
            <Row w="fill" gap={16} align="start" wrap={narrow}>
              {narrow ? (
                <Row w="fill" gap={8}>
                  <Select
                    label="Select note"
                    value={activeItem?.id}
                    w="fill"
                    options={items.map(it => ({ value: it.id, label: it.title, about: it.stage, icon: 'note' }))}
                    onChange={setSelectedId}
                  />
                  <Button size="sm" kind="plain" icon="plus" label="New note" onPress={() => addItem({ title: `Note ${items.length + 1}`, stage: 'Backlog' })} />
                </Row>
              ) : (
                <Card w={250} gap={6} pad={10}>
                  <Row w="fill" gap={6} pad={[4, 4]}>
                    <Text size="xs" color="muted" upper track={1} grow>Pages</Text>
                    <Button size="sm" kind="quiet" icon="plus" label="New note" onPress={() => addItem({ title: `Note ${items.length + 1}`, stage: 'Backlog' })} />
                  </Row>
                  {items.map(it => (
                    <ListRow
                      key={it.id}
                      icon="note"
                      title={it.title || 'Untitled'}
                      about={`${it.tag || 'General'} · ${it.stage || 'Backlog'}`}
                      on={it.id === activeItem?.id}
                      onPress={() => setSelectedId(it.id)}
                    />
                  ))}
                </Card>
              )}

              {activeItem && (
                <Col grow w={narrow ? 'fill' : undefined} gap={12}>
                  <Card gap={10} pad={14}>
                    <Row w="fill" gap={8} wrap align="center">
                      <Input
                        grow
                        clearable
                        label="Item title"
                        placeholder="Note title…"
                        value={activeItem.title ?? ''}
                        onChange={v => items.put(activeItem.id, { title: v })}
                      />
                      <Select
                        label="Note stage"
                        value={activeItem.stage || 'Backlog'}
                        w={narrow ? 'fill' : 145}
                        options={STAGES}
                        onChange={stage => moveItemToStage(activeItem.id, stage)}
                      />
                      <Badge tone={STAGE_TONE[activeItem.stage]}>{activeItem.tag || 'General'}</Badge>
                    </Row>
                    <Editor
                      key={activeItem.id}
                      value={activeItem.notes ?? ''}
                      onChange={md => items.put(activeItem.id, { notes: md })}
                    />
                  </Card>
                </Col>
              )}
            </Row>
          )}
        </Col>
      )}
    </Page>
  )
}
