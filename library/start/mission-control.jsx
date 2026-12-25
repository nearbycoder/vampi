// Composable Mission Control dashboard showing live interactive <Embed> panels side by side.
export const page = { title: 'Mission Control', icon: 'layout', about: 'Live composable dashboard with embedded pages' }
export const samples = {
  './panels': [
    { id: 'p1', title: 'Launch Board', page: 'apps/board', icon: 'board', h: 460, open: true },
    { id: 'p2', title: 'Metronome', page: 'apps/metronome', icon: 'music', h: 460, open: true },
  ],
  './notes': [
    { id: 'n1', text: 'Ship Wave 2G embedded panels', done: true },
    { id: 'n2', text: 'Verify live cross-panel state sync', done: false },
  ],
}

const PRESETS = [
  { label: 'Launch Board', value: 'apps/board', icon: 'board' },
  { label: 'Metronome', value: 'apps/metronome', icon: 'music' },
]

function PanelFrame({ panel, height, onToggle, onResize, onRemove, onOpen }) {
  return (
    <Col w="fill" gap={0} bg="surface" border="line" radius="card" clip>
      <Row w="fill" h={40} pad={[12, 0]} gap={8} bg="raised" border="line" borders="b">
        <Icon name={panel.icon || 'layers'} size={15} color="accent" />
        <Text size="sm" weight={600} lines={1} grow>{panel.title}</Text>
        <Badge>{panel.page}</Badge>
        <Button size="sm" kind="quiet" icon={panel.open ? 'minimize' : 'maximize'} label={panel.open ? 'Collapse' : 'Expand'} onPress={onToggle} />
        <Button size="sm" kind="quiet" icon="external" label={`Open ${panel.title}`} onPress={onOpen} />
        <Button size="sm" kind="quiet" icon="close" label={`Remove ${panel.title}`} onPress={onRemove} />
      </Row>
      {panel.open && (
        <Embed page={panel.page} params={panel.params ?? { embedded: true }} w="fill" h={height} maxH={640} radius={0}>
          <Empty icon="layers" title={`Waiting for ${panel.title}`}>Loading {panel.page}…</Empty>
        </Embed>
      )}
      {panel.open && (
        <Row w="fill" h={30} pad={[10, 0]} gap={6} border="line" borders="t" bg="surface">
          <Text size="xs" color="muted" grow>Live interactive embed</Text>
          <Button size="sm" kind="quiet" icon="minus" label="Shorter panel" onPress={() => onResize(Math.max(260, height - 80))} />
          <Text size="xs" mono color="muted">{height}px</Text>
          <Button size="sm" kind="quiet" icon="plus" label="Taller panel" onPress={() => onResize(Math.min(640, height + 80))} />
        </Row>
      )}
    </Col>
  )
}

export default function MissionControl() {
  const panels = useRecords('./panels')
  const notes = useRecords('./notes')
  const userPages = useRecords('pages', { sort: 'order' }).filter(p => !p.hidden && !p.ships)
  const [layout, setLayout] = useState('grid')
  const [adding, setAdding] = useState(false)
  const [pick, setPick] = useState('apps/board')
  const [customPath, setCustomPath] = useState('')
  const [noteText, setNoteText] = useState('')

  const options = [
    ...PRESETS,
    ...userPages.filter(p => p.path && p.path !== app.page.id).map(p => ({ label: p.title, value: p.path, icon: p.icon || 'file' })),
  ]

  const addPanel = () => {
    const target = (customPath.trim() || pick).trim()
    if (!target) return
    const found = options.find(o => o.value === target)
    panels.add({ title: found?.label ?? target.split('/').pop(), page: target, icon: found?.icon ?? 'layers', h: 420, open: true })
    setCustomPath('')
    setAdding(false)
  }

  const addNote = () => {
    if (!noteText.trim()) return
    notes.add({ text: noteText.trim(), done: false })
    setNoteText('')
  }

  const cols = screen.narrow || layout === 'stack' ? 1 : Math.min(2, Math.max(1, panels.length))

  return (
    <Page
      title="Mission Control"
      about={`${panels.length} live embedded ${panels.length === 1 ? 'panel' : 'panels'}`}
      maxW={1320}
      actions={
        <Row gap={8} wrap>
          <Choice size="sm" value={layout} onChange={setLayout} options={[{ value: 'grid', label: 'Grid', icon: 'grid' }, { value: 'stack', label: 'Stack', icon: 'rows' }]} />
          <Button kind="primary" size="sm" icon="plus" onPress={() => setAdding(!adding)}>Add panel</Button>
        </Row>
      }
    >
      {adding && (
        <Card gap={12}>
          <Text weight={600} size="sm">Embed a live page</Text>
          <Row w="fill" gap={8} wrap={screen.narrow}>
            <Select value={pick} options={options} onChange={setPick} w={screen.narrow ? 'fill' : 240} label="Choose page" />
            <Input grow placeholder="Or enter page path (e.g. pages/tasks)" value={customPath} onChange={setCustomPath} onEnter={addPanel} label="Page path" />
            <Button kind="primary" onPress={addPanel}>Embed</Button>
            <Button kind="quiet" onPress={() => setAdding(false)}>Cancel</Button>
          </Row>
        </Card>
      )}

      {panels.length === 0 ? (
        <Empty icon="layout" title="No panels yet" action={<Button kind="primary" icon="plus" onPress={() => setAdding(true)}>Add panel</Button>}>
          Embed any Vampi page here to run multiple live tools side by side.
        </Empty>
      ) : (
        <Grid cols={cols} gap={16}>
          {panels.map(p => (
            <PanelFrame
              key={p.id}
              panel={p}
              height={p.h ?? 440}
              onToggle={() => panels.put(p.id, { open: !p.open })}
              onResize={h => panels.put(p.id, { h })}
              onRemove={() => panels.remove(p.id)}
              onOpen={() => app.open(p.page)}
            />
          ))}
        </Grid>
      )}

      <Section title="Quick checklist" action={<Badge tone="good">{`${notes.filter(n => n.done).length}/${notes.length} done`}</Badge>}>
        <Card gap={10}>
          <Row w="fill" gap={8}>
            <Input grow placeholder="Add a mission note…" value={noteText} onChange={setNoteText} onEnter={addNote} label="New mission note" />
            <Button kind="plain" icon="plus" onPress={addNote} off={!noteText.trim()}>Add</Button>
          </Row>
          {notes.map(n => (
            <Row key={n.id} w="fill" gap={8}>
              <Check checked={!!n.done} onChange={v => notes.put(n.id, { done: v })}>{n.text}</Check>
              <Space />
              <Button size="sm" kind="quiet" icon="trash" label={`Delete ${n.text}`} onPress={() => notes.remove(n.id)} />
            </Row>
          ))}
        </Card>
      </Section>
    </Page>
  )
}
