// Reusable visual Before/After + A/B design variation comparison and unified line-by-line code diff viewer.
import { CopyButton, many } from 'screens/run'

export const page = { title: 'Diff & Variations', icon: 'columns', about: 'Compare live vs draft previews, A/B design variations, and unified code diffs' }

const lineBg = k => k === '+' ? 'good/15' : k === '-' ? 'bad/15' : undefined
const lineInk = k => k === '+' ? 'good' : k === '-' ? 'bad' : 'text'

export function diffTextOf(diff) {
  if (diff?.text) return diff.text
  const hunks = diff?.hunks ?? []
  if (!hunks.length) return ''
  return hunks.map(h => {
    const head = h.header || `@@ -${h.old_start ?? 1},${h.old_count ?? 0} +${h.new_start ?? 1},${h.new_count ?? 0} @@`
    const body = (h.lines ?? []).map(l => `${l.kind ?? ' '}${l.text ?? ''}`).join('\n')
    return `${head}\n${body}`
  }).join('\n')
}

// Collapses long runs of unchanged context lines inside a hunk, keeping `radius` lines around each change.
export function compactHunkLines(lines, radius = 1) {
  const list = lines ?? []
  if (!list.length) return []
  const keep = list.map(() => false)
  for (let i = 0; i < list.length; i++) {
    if (list[i].kind === '+' || list[i].kind === '-') {
      for (let j = Math.max(0, i - radius); j <= Math.min(list.length - 1, i + radius); j++) keep[j] = true
    }
  }
  const out = []
  let skipped = 0
  for (let i = 0; i < list.length; i++) {
    if (keep[i]) {
      if (skipped > 0) { out.push({ collapsed: true, count: skipped }); skipped = 0 }
      out.push(list[i])
    } else {
      skipped++
    }
  }
  if (skipped > 0) out.push({ collapsed: true, count: skipped })
  return out
}

// Unified line-by-line code diff with hunk headers, compact/full context toggle, line numbers, and +/- stats.
export function UnifiedCodeDiff({ diff, title = 'Code diff', maxH = 340 }) {
  const s = useStyle()
  const [copied, setCopied] = useState(false)
  const [fullContext, setFullContext] = useState(false)
  const hunks = diff?.hunks ?? []
  const added = diff?.added ?? 0, removed = diff?.removed ?? 0
  const rawText = diffTextOf(diff)
  return (
    <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="control" clip>
      <Row w="fill" minH={36} pad={[0, 6, 0, 12]} gap={6} border="line" borderW={s.line} borders="b" bg="raised/60" wrap>
        <Icon name="code" size={13} color="muted" />
        <Text size="xs" weight={500} grow lines={1}>{title}</Text>
        <Badge tone="good">{`+${added} ${added === 1 ? 'line' : 'lines'}`}</Badge>
        <Badge tone="bad">{`-${removed} ${removed === 1 ? 'line' : 'lines'}`}</Badge>
        {hunks.length > 0 && (
          <Button size="sm" kind="quiet" h={24} icon={fullContext ? 'minimize' : 'maximize'} label={fullContext ? 'Compact hunks' : 'Show full context'} onPress={() => setFullContext(!fullContext)}>
            {fullContext ? 'Compact hunks' : 'Show full context'}
          </Button>
        )}
        {rawText.length > 0 && <CopyButton copied={copied} label="Copy diff" onCopy={() => { app.copy(rawText); setCopied(true) }} />}
      </Row>
      {hunks.length === 0 ? (
        <Row w="fill" pad={14}><Text size="sm" color="muted">No source differences.</Text></Row>
      ) : (
        <Scroll w="fill" maxH={maxH} gap={0}>
          {hunks.map((h, hi) => {
            const rows = fullContext ? (h.lines ?? []) : compactHunkLines(h.lines ?? [], 1)
            return (
              <Col key={hi} w="fill" gap={0}>
                <Row w="fill" pad={[10, 4]} bg="raised" border={hi > 0 ? 'line' : undefined} borderW={s.line} borders="tb">
                  <Text size="xs" mono color="muted" lines={1}>{h.header || `@@ -${h.old_start},${h.old_count} +${h.new_start},${h.new_count} @@`}</Text>
                </Row>
                {rows.map((l, li) => l.collapsed ? (
                  <Row key={li} w="fill" pad={[10, 3]} bg="raised/40" border="line" borderW={s.line} borders="tb" label="Expand unchanged lines" onPress={() => setFullContext(true)}>
                    <Text size="xs" mono color="muted">{`··· ${many(l.count, 'unchanged line')} hidden (show full context)`}</Text>
                  </Row>
                ) : (
                  <Row key={li} w="fill" gap={6} pad={[8, 2]} bg={lineBg(l.kind)} align="start">
                    <Text size="xs" mono color="muted" w={30} align="end" opacity={0.75}>{l.old_line > 0 ? String(l.old_line) : ''}</Text>
                    <Text size="xs" mono color="muted" w={30} align="end" opacity={0.75}>{l.new_line > 0 ? String(l.new_line) : ''}</Text>
                    <Text size="xs" mono weight={600} color={lineInk(l.kind)} w={12}>{l.kind}</Text>
                    <Text size="xs" mono color={lineInk(l.kind)} grow select>{l.text ?? ''}</Text>
                  </Row>
                ))}
              </Col>
            )
          })}
        </Scroll>
      )}
    </Col>
  )
}

export function PreviewCard({ path, label, tone, w, view, badge }) {
  const s = useStyle()
  const h = Math.round(w * view[1] / view[0])
  return (
    <Col w="fill" gap={6}>
      <Row w="fill" gap={6}>
        <Badge tone={tone}>{label}</Badge>
        {badge}
        <Space />
        <Text size="xs" mono color="muted" lines={1}>{path}</Text>
      </Row>
      <Preview page={path} w={w} view={view} radius="control" border="line" label={`${label}: ${path}`}>
        <Stack w={w} h={h} align="center" justify="center" bg="bg" radius="control" border="line"><Spinner /></Stack>
      </Preview>
    </Col>
  )
}

// Visual Before/After comparison with side-by-side <Preview>, viewport toggle, and unified code diff tab.
export function VisualCompare({ beforePath, afterPath, beforeLabel = 'Live', afterLabel = 'Draft', diff, initialMode = 'side', actions }) {
  const s = useStyle()
  const [mode, setMode] = useState(initialMode)
  const [vp, setVp] = useState('desktop')
  const view = vp === 'phone' ? [390, 620] : [1050, 600]
  const added = diff?.added ?? 0, removed = diff?.removed ?? 0
  const maxW = Math.min(screen.width - 64, 720)
  const sideW = screen.narrow ? maxW : Math.max(240, Math.floor((maxW - 14) / 2))
  const soloW = vp === 'phone' ? Math.min(340, maxW) : maxW
  return (
    <Col w="fill" gap={10}>
      <Row w="fill" gap={8} wrap>
        <Choice size="sm" value={mode} options={[
          { value: 'side', label: 'Side by side' },
          { value: 'before', label: beforeLabel },
          { value: 'after', label: afterLabel },
          { value: 'code', label: 'Code diff' },
        ]} onChange={setMode} />
        {mode !== 'code' && (
          <Choice size="sm" value={vp} options={[
            { value: 'desktop', label: 'Desktop', icon: 'monitor' },
            { value: 'phone', label: 'Phone', icon: 'phone' },
          ]} onChange={setVp} />
        )}
        <Space />
        {(added > 0 || removed > 0) && (
          <Row w="hug" gap={4}>
            <Badge tone="good">{`+${added}`}</Badge>
            <Badge tone="bad">{`-${removed}`}</Badge>
          </Row>
        )}
      </Row>
      {mode === 'side' && (
        screen.narrow ? (
          <Col w="fill" gap={12}>
            <PreviewCard path={beforePath} label={beforeLabel} w={sideW} view={view} />
            <PreviewCard path={afterPath} label={afterLabel} tone="accent" w={sideW} view={view} />
          </Col>
        ) : (
          <Grid cols={2} gap={12}>
            <PreviewCard path={beforePath} label={beforeLabel} w={sideW} view={view} />
            <PreviewCard path={afterPath} label={afterLabel} tone="accent" w={sideW} view={view} />
          </Grid>
        )
      )}
      {mode === 'before' && <Row w="fill" justify="center"><PreviewCard path={beforePath} label={beforeLabel} w={soloW} view={view} /></Row>}
      {mode === 'after' && <Row w="fill" justify="center"><PreviewCard path={afterPath} label={afterLabel} tone="accent" w={soloW} view={view} /></Row>}
      {mode === 'code' && <UnifiedCodeDiff diff={diff} title={`${beforeLabel} -> ${afterLabel}`} />}
      {actions && <Row w="fill" gap={8} wrap>{actions}</Row>}
    </Col>
  )
}

// A/B/C Design Variations comparison card with live previews, code diff inspect, keyboard quick-select, and one-click Apply / Dismiss.
export function VariantPicker({ set }) {
  const s = useStyle()
  const active = (set.variants ?? []).filter(v => v.status !== 'dismissed')
  const [inspectSlot, setInspectSlot] = useState('')
  const [copiedSlot, setCopiedSlot] = useState('')
  const [vp, setVp] = useState('desktop')
  const view = vp === 'phone' ? [390, 620] : [1050, 600]
  const inspected = active.find(v => v.slot === inspectSlot) ?? null
  const done = set.status === 'applied' || set.status === 'dismissed'
  const cardW = screen.narrow ? Math.min(screen.width - 56, 360) : active.length >= 3 ? 216 : 324

  useKey(['1', '2', '3'], k => {
    const picked = active[Number(k) - 1]
    if (picked) setInspectSlot(picked.slot)
  })
  useKey(['a', 'b', 'c'], k => {
    const picked = active.find(v => String(v.slot ?? '').toLowerCase() === k)
    if (picked) setInspectSlot(picked.slot)
  })
  useKey('escape', () => { if (inspectSlot) setInspectSlot('') })

  const copyVariantDiff = v => {
    const text = diffTextOf(v.diff)
    if (!text) return
    app.copy(text)
    app.notify(`Copied diff for ${v.label || 'Variant ' + String(v.slot).toUpperCase()}`)
    setCopiedSlot(v.slot)
  }

  return (
    <Col w="fill" gap={12} pad={14} bg="surface" border="line" borderW={s.line} radius="card">
      <Row w="fill" gap={8} align="start" wrap>
        <Icon name="columns" size={16} color="accent" />
        <Col grow gap={2}>
          <Row w="fill" gap={8} wrap>
            <Text size="sm" weight={s.weights.label}>{`Design variations for ${set.title || set.page}`}</Text>
            <Badge tone={set.status === 'applied' ? 'good' : set.status === 'dismissed' ? undefined : 'accent'}>
              {set.status === 'applied' ? `Applied ${String(set.winner || '').toUpperCase()}` : set.status === 'generating' ? 'Generating' : set.status === 'dismissed' ? 'Dismissed' : `${active.length} options`}
            </Badge>
            {!screen.narrow && active.length > 0 && (
              <Text size="xs" color="muted">{inspected ? 'Press esc for all variations' : 'Keys 1–3 or A–C to inspect'}</Text>
            )}
          </Row>
          {set.prompt && <Text size="xs" color="muted" lines={2}>{set.prompt}</Text>}
        </Col>
        <Row w="hug" gap={4}>
          {!inspected && active.length > 0 && (
            <Choice size="sm" value={vp} options={[
              { value: 'desktop', label: 'Desktop' },
              { value: 'phone', label: 'Phone' },
            ]} onChange={setVp} />
          )}
          {!done && <Button size="sm" kind="quiet" icon="close" label="Dismiss variations" tip="Dismiss variations" onPress={() => app.do('dismiss_variant', { set: set.id })} />}
        </Row>
      </Row>

      {active.length === 0 ? (
        <Row w="fill" gap={8} pad={[4, 6]}>
          {set.status === 'generating' && <Spinner size={14} />}
          <Text size="sm" color="muted">{set.status === 'generating' ? 'Preparing A/B variations…' : 'No active variations in this set.'}</Text>
        </Row>
      ) : inspected ? (
        <Col w="fill" gap={10}>
          <Row w="fill" gap={8} wrap>
            <Button size="sm" kind="quiet" icon="chevron-left" onPress={() => setInspectSlot('')}>All variations</Button>
            <Badge tone="accent">{inspected.slot.toUpperCase()}</Badge>
            <Text size="sm" weight={500} grow>{`${inspected.label || 'Variant ' + inspected.slot.toUpperCase()}${inspected.summary ? ' — ' + inspected.summary : ''}`}</Text>
            <Badge tone="good">{`+${inspected.added ?? inspected.diff?.added ?? 0}`}</Badge>
            <Badge tone="bad">{`-${inspected.removed ?? inspected.diff?.removed ?? 0}`}</Badge>
            {diffTextOf(inspected.diff).length > 0 && (
              <Button size="sm" kind="plain" icon={copiedSlot === inspected.slot ? 'check' : 'copy'} onPress={() => copyVariantDiff(inspected)}>
                {copiedSlot === inspected.slot ? 'Copied diff' : 'Copy diff'}
              </Button>
            )}
            {!done && <Button size="sm" kind="primary" icon="check" onPress={() => app.do('apply_variant', { set: set.id, slot: inspected.slot })}>{`Apply ${inspected.slot.toUpperCase()}`}</Button>}
          </Row>
          <VisualCompare beforePath={set.path} afterPath={inspected.preview_path} beforeLabel="Live" afterLabel={inspected.label || `Variant ${inspected.slot.toUpperCase()}`} diff={inspected.diff} />
        </Col>
      ) : (
        <Grid cols={screen.narrow ? 1 : Math.min(active.length, 3)} gap={10}>
          {active.map((v, idx) => {
            const won = set.winner === v.slot
            const ph = Math.round(cardW * view[1] / view[0])
            const hasDiff = diffTextOf(v.diff).length > 0
            return (
              <Col key={v.slot} w="fill" gap={8} pad={10} bg="bg" border={won ? 'good' : 'line'} borderW={s.line} radius="control">
                <Row w="fill" gap={6}>
                  <Badge tone={won ? 'good' : 'accent'}>{v.slot.toUpperCase()}</Badge>
                  <Text size="sm" weight={500} grow lines={1}>{v.label || `Variant ${v.slot.toUpperCase()}`}</Text>
                  <Badge tone="good">{`+${v.added ?? v.diff?.added ?? 0}`}</Badge>
                  <Badge tone="bad">{`-${v.removed ?? v.diff?.removed ?? 0}`}</Badge>
                </Row>
                {v.summary && <Text size="xs" color="muted" lines={2}>{v.summary}</Text>}
                <Preview page={v.preview_path} w={cardW} view={view} radius="control" border="line" label={v.label || `Variant ${v.slot.toUpperCase()}`}>
                  <Stack w={cardW} h={ph} align="center" justify="center" bg="surface"><Spinner /></Stack>
                </Preview>
                <Row w="fill" gap={6} wrap>
                  {!done && <Button size="sm" kind="primary" icon="check" onPress={() => app.do('apply_variant', { set: set.id, slot: v.slot })}>{`Apply ${v.slot.toUpperCase()}`}</Button>}
                  <Button size="sm" kind="quiet" icon="columns" label={`Inspect variant ${v.slot.toUpperCase()} diff`} onPress={() => setInspectSlot(v.slot)}>Diff</Button>
                  {hasDiff && (
                    <Button size="sm" kind="quiet" icon={copiedSlot === v.slot ? 'check' : 'copy'} label={`Copy diff for ${v.slot.toUpperCase()}`} onPress={() => copyVariantDiff(v)}>
                      {copiedSlot === v.slot ? 'Copied' : 'Copy diff'}
                    </Button>
                  )}
                  {!screen.narrow && <Kbd plain>{String(idx + 1)}</Kbd>}
                  {!done && active.length > 1 && <Button size="sm" kind="quiet" icon="close" label={`Dismiss variant ${v.slot}`} onPress={() => app.do('dismiss_variant', { set: set.id, slot: v.slot })} />}
                </Row>
              </Col>
            )
          })}
        </Grid>
      )}
    </Col>
  )
}

export default function DiffViewPage() {
  const sets = useRecords('variants')
  const drafts = useRecords('drafts')
  return (
    <Page title="Diff & Variations" about="Compare live pages against drafts and A/B design variations">
      {sets.length > 0 && (
        <Section title={many(sets.length, 'variation set')}>
          <Col w="fill" gap={12}>{sets.map(s => <VariantPicker key={s.id} set={s} />)}</Col>
        </Section>
      )}
      {drafts.length > 0 && (
        <Section title={many(drafts.length, 'pending draft')}>
          <Col w="fill" gap={12}>
            {drafts.map(d => (
              <Card key={d.id} gap={12}>
                <Row w="fill" gap={8}><Text weight={600} grow>{d.title}</Text><Text size="xs" color="muted">{`${d.who}, ${d.when}`}</Text></Row>
                <VisualCompare beforePath={d.id} afterPath={d.id + '@draft'} beforeLabel="Live" afterLabel="Draft" diff={d.diff} />
              </Card>
            ))}
          </Col>
        </Section>
      )}
      {sets.length === 0 && drafts.length === 0 && <Empty icon="columns" title="Nothing to compare yet">Ask for A/B variations from any page menu, or enable draft review in Safety settings.</Empty>}
    </Page>
  )
}

export const samples = {
  variants: [
    {
      id: 'var-1', page: 'board', path: 'apps/board', title: 'Launch board', prompt: 'Try compact cards vs spacious grid', status: 'ready', winner: '',
      variants: [
        {
          slot: 'a', label: 'Compact list', summary: 'Tight single-line cards with inline status pills', preview_path: 'apps/board', status: 'ready', added: 4, removed: 2,
          diff: {
            added: 4, removed: 2, unchanged: 12,
            text: '@@ -3,4 +3,6 @@\n export default function Board() {\n-  return <Col gap={16}>\n+  return <Col gap={6}>',
            hunks: [{ old_start: 1, old_count: 6, new_start: 1, new_count: 7, header: '@@ -1,6 +1,7 @@', lines: [
              { kind: ' ', old_line: 1, new_line: 1, text: "import { ago } from 'kit/words'" },
              { kind: ' ', old_line: 2, new_line: 2, text: 'export const page = { title: "Launch board" }' },
              { kind: ' ', old_line: 3, new_line: 3, text: 'export default function Board() {' },
              { kind: '-', old_line: 4, new_line: 0, text: '  return <Col gap={16}>' },
              { kind: '+', old_line: 0, new_line: 4, text: '  return <Col gap={6} pad={8}>' },
              { kind: '+', old_line: 0, new_line: 5, text: '    <Badge tone="accent">Compact</Badge>' },
              { kind: ' ', old_line: 5, new_line: 6, text: '    <Text>Cards</Text>' },
              { kind: ' ', old_line: 6, new_line: 7, text: '  </Col>' },
              { kind: ' ', old_line: 7, new_line: 8, text: '}' },
            ] }],
          },
        },
        {
          slot: 'b', label: 'Visual gallery', summary: 'Two-column grid with prominent metrics header', preview_path: 'apps/board', status: 'ready', added: 7, removed: 1,
          diff: {
            added: 7, removed: 1, unchanged: 13,
            text: '@@ -3,3 +3,4 @@\n export default function Board() {\n-  return <Col gap={16}>\n+  return <Grid cols={2} gap={14}>',
            hunks: [{ old_start: 3, old_count: 2, new_start: 3, new_count: 2, header: '@@ -3,2 +3,2 @@', lines: [
              { kind: '-', old_line: 4, new_line: 0, text: '  return <Col gap={16}>' },
              { kind: '+', old_line: 0, new_line: 4, text: '  return <Grid cols={2} gap={14}>' },
            ] }],
          },
        },
      ],
    },
  ],
  drafts: [],
}
