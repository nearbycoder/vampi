// Built-In Vampi DevTools & Provenance X-Ray: inspect live records, page state & timing,
// `_from` taint provenance & allowed flows, and step-by-step Spell Replay.
import { StepMark, Details, CodeBlock, took, many } from 'screens/run'

export const page = { title: 'DevTools', icon: 'terminal', about: 'Inspect records, state, provenance X-Ray, and spell replay' }

const plain = v => v === null || v === undefined ? '' : typeof v === 'object' ? JSON.stringify(v) : String(v)
const fmtBytes = b => b >= 1048576 ? (b / 1048576).toFixed(1) + ' MB' : b >= 1024 ? (b / 1024).toFixed(1) + ' KB' : (b ?? 0) + ' B'

const csvCell = v => {
  const s = plain(v)
  return /[",\r\n]/.test(s) ? '"' + s.replaceAll('"', '""') + '"' : s
}

export function recordsToCsv(rows, fields) {
  const list = rows ?? []
  const keys = fields?.length ? fields : [...new Set(list.flatMap(r => Object.keys(r ?? {})))]
  if (!keys.length) return ''
  return [keys.map(csvCell).join(','), ...list.map(r => keys.map(k => csvCell(r?.[k])).join(','))].join('\n')
}

export function exportKindUrl(sessionUrl, kind, format) {
  const host = String(sessionUrl || 'localhost:1897').trim().replace(/\/+$/, '')
  const base = /^https?:\/\//i.test(host) ? host : 'http://' + host
  const safeKind = String(kind ?? '').replace(/[^a-zA-Z0-9/._-]/g, '')
  const safeFmt = format === 'csv' ? 'csv' : 'json'
  return `${base}/api/export/${safeKind}?format=${safeFmt}`
}

const matchesRecordFilter = (row, rawQuery) => {
  const needle = rawQuery.trim().toLowerCase()
  if (!needle) return true
  const colon = needle.indexOf(':')
  if (colon > 0 && colon < needle.length - 1 && !needle.slice(0, colon).includes(' ')) {
    const field = needle.slice(0, colon), term = needle.slice(colon + 1)
    if (field in (row ?? {})) return plain(row[field]).toLowerCase().includes(term)
  }
  return JSON.stringify(row).toLowerCase().includes(needle)
}

function TaintBadges({ labels, cleanText = 'Local only' }) {
  const list = labels ?? []
  if (!list.length) return <Badge tone="good" icon="check">{cleanText}</Badge>
  return (
    <Row w="hug" gap={5} wrap>
      {list.map(l => <Badge key={l} tone="warn" icon="shield">{l}</Badge>)}
    </Row>
  )
}

function RecordsTab({ info, sessionUrl }) {
  const s = useStyle()
  const kinds = info?.records ?? []
  const [picked, setPicked] = useState('')
  const [view, setView] = useState('table')
  const [q, setQ] = useState('')
  const [copiedFmt, setCopiedFmt] = useState('')
  const active = kinds.find(k => k.kind === picked) ?? kinds[0] ?? null
  const rows = active?.samples ?? []
  const shown = q.trim() ? rows.filter(r => matchesRecordFilter(r, q)) : rows
  const allFields = active?.fields?.length ? active.fields : [...new Set(rows.flatMap(r => Object.keys(r ?? {})))]
  const fields = allFields.slice(0, screen.narrow ? 3 : 6)
  const cols = (fields.length ? fields : ['id']).map(f => ({
    key: f, title: f, w: f === 'id' ? 96 : 1,
    show: r => <Text size="xs" mono={f === 'id'} lines={1}>{plain(r[f])}</Text>,
  }))
  const copyExport = fmt => {
    if (!active) return
    const payload = fmt === 'csv' ? recordsToCsv(shown, allFields) : JSON.stringify(shown, null, 2)
    app.copy(payload)
    app.notify(`Copied ${shown.length} ${active.kind} record${shown.length === 1 ? '' : 's'} as ${fmt.toUpperCase()}`)
    setCopiedFmt(fmt)
  }
  const downloadExport = fmt => {
    if (!active) return
    app.link(exportKindUrl(sessionUrl, active.kind, fmt))
  }
  if (!kinds.length) return <Empty icon="database" title="No record kinds for this page">This page does not read any user record kinds yet.</Empty>
  return (
    <Col w="fill" gap={10}>
      <Row w="fill" gap={6} wrap>
        {kinds.map(k => {
          const on = active?.kind === k.kind
          return (
            <Row key={k.kind} w="hug" h={28} pad={[10, 0]} gap={6} radius="pill" bg={on ? 'accent/18' : 'surface'} border={on ? 'accent/60' : 'line'} borderW={s.line} onPress={() => { setPicked(k.kind); setCopiedFmt('') }}>
              <Text size="xs" mono weight={on ? 600 : 400}>{k.kind}</Text>
              <Text size="xs" color="muted">{String(k.count ?? 0)}</Text>
              {(k.taint ?? []).length > 0 && <Dot tone="warn" label="Tainted" />}
            </Row>
          )
        })}
      </Row>
      {active && (
        <Col w="fill" gap={8}>
          <Row w="fill" gap={8} wrap>
            <Input grow icon="search" label={`Filter ${active.kind} records`} placeholder={`Filter ${active.kind} (text or field:value)…`} value={q} onChange={v => { setQ(v); setCopiedFmt('') }} />
            {q.trim().length > 0 && <Button size="sm" kind="quiet" icon="close" label="Clear filter" onPress={() => setQ('')}>Clear</Button>}
            <Choice size="sm" value={view} options={[{ value: 'table', label: 'Table', icon: 'table' }, { value: 'json', label: 'JSON', icon: 'code' }]} onChange={setView} />
          </Row>
          <Row w="fill" gap={6} wrap>
            <Text size="xs" color="muted">{`${shown.length} of ${active.count ?? rows.length} records shown`}</Text>
            <TaintBadges labels={active.taint} cleanText="No external taint" />
            <Space />
            <Button size="sm" kind="quiet" icon={copiedFmt === 'csv' ? 'check' : 'copy'} label={`Copy ${active.kind} as CSV`} onPress={() => copyExport('csv')}>{copiedFmt === 'csv' ? 'Copied CSV' : 'Copy CSV'}</Button>
            <Button size="sm" kind="quiet" icon={copiedFmt === 'json' ? 'check' : 'copy'} label={`Copy ${active.kind} as JSON`} onPress={() => copyExport('json')}>{copiedFmt === 'json' ? 'Copied JSON' : 'Copy JSON'}</Button>
            <Button size="sm" kind="quiet" icon="download" label={`Download ${active.kind} CSV`} onPress={() => downloadExport('csv')}>CSV</Button>
            <Button size="sm" kind="quiet" icon="download" label={`Download ${active.kind} JSON`} onPress={() => downloadExport('json')}>JSON</Button>
          </Row>
          {view === 'table' ? (
            <Col w="fill" bg="surface" border="line" borderW={s.line} radius="control" clip>
              <Table columns={cols} rows={shown} empty="No matching rows" />
            </Col>
          ) : (
            <CodeBlock title={`${active.kind} (${shown.length})`} text={JSON.stringify(shown, null, 2)} lang="json" lines={22} />
          )}
        </Col>
      )}
    </Col>
  )
}

function StateTimingTab({ info }) {
  const s = useStyle()
  const checks = info?.checks ?? {}
  const seat = info?.seat ?? {}
  const modules = info?.modules ?? []
  const modCols = [
    { key: 'path', title: 'Module', w: 2, show: m => <Text size="xs" mono lines={1}>{m.path}</Text> },
    { key: 'hash', title: 'Hash', w: 88, show: m => <Text size="xs" mono color="muted" lines={1}>{(m.hash || '').slice(0, 10)}</Text> },
    { key: 'lines', title: 'Lines', w: 54, wideOnly: true, align: 'end', show: m => <Text size="xs" mono color="muted">{String(m.lines ?? 0)}</Text> },
    { key: 'bytes', title: 'Size', w: 68, align: 'end', show: m => <Text size="xs" color="muted">{fmtBytes(m.bytes ?? 0)}</Text> },
    { key: 'ours', title: 'Origin', w: 72, show: m => <Badge tone={m.fault ? 'bad' : m.has_draft ? 'warn' : m.ours ? 'accent' : undefined}>{m.fault ? 'Fault' : m.has_draft ? 'Draft' : m.ours ? 'Custom' : 'Shipped'}</Badge> },
  ]
  return (
    <Col w="fill" gap={12}>
      <Grid cols={screen.narrow ? 2 : 4} gap={8}>
        <Stat label="Health" value={checks.ok === false ? 'Fault' : 'OK'} about={checks.draft_pending ? 'Draft pending' : 'Live'} icon={checks.ok === false ? 'alert' : 'check'} />
        <Stat label="Modules" value={String(checks.module_count ?? modules.length)} about={fmtBytes(checks.total_source_bytes ?? 0)} icon="layers" />
        <Stat label="Records" value={String(checks.total_records ?? 0)} about={many(checks.record_kind_count ?? 0, 'kind')} icon="database" />
        <Stat label="Versions" value={String(checks.version_count ?? 0)} about={info?.style ? `style: ${info.style}` : ''} icon="history" />
      </Grid>

      <Col w="fill" gap={6} pad={12} bg="surface" border="line" borderW={s.line} radius="control">
        <Text size="xs" weight={600} color="muted">ACTIVE PAGE & VIEWPORT</Text>
        <Grid cols={screen.narrow ? 1 : 2} gap={6}>
          <Row w="fill" gap={8}><Text size="xs" color="muted" w={92}>Page</Text><Text size="xs" mono grow lines={1}>{info?.path || app.page?.id || 'home'}</Text></Row>
          <Row w="fill" gap={8}><Text size="xs" color="muted" w={92}>Hash</Text><Text size="xs" mono grow lines={1}>{info?.hash || '—'}</Text></Row>
          <Row w="fill" gap={8}><Text size="xs" color="muted" w={92}>Viewport</Text><Text size="xs" mono grow>{`${Math.round(screen.width)}x${Math.round(screen.height)} pt${screen.narrow ? ' (narrow)' : ''}`}</Text></Row>
          <Row w="fill" gap={8}><Text size="xs" color="muted" w={92}>Seat / Back</Text><Text size="xs" mono grow>{`${Math.round(seat.width ?? screen.width)}x${Math.round(seat.height ?? screen.height)} · depth ${seat.back_depth ?? 0}`}</Text></Row>
        </Grid>
        {checks.fault && <Row w="fill" gap={6} pad={[8, 6]} bg="bad/15" radius="control"><Icon name="alert" size={14} color="bad" /><Text size="xs" color="bad" grow>{checks.fault}</Text></Row>}
      </Col>

      <CodeBlock title="Route params (app.params)" text={JSON.stringify(seat.params ?? app.params ?? {}, null, 2)} lang="json" lines={8} />
      <CodeBlock title="Persisted page state (useSaved)" text={JSON.stringify(info?.saved ?? {}, null, 2)} lang="json" lines={8} />

      <Col w="fill" gap={6}>
        <Text size="xs" weight={600} color="muted">{`MODULE DEPENDENCY CLOSURE (${modules.length})`}</Text>
        <Col w="fill" bg="surface" border="line" borderW={s.line} radius="control" clip>
          <Table columns={modCols} rows={modules.map(m => ({ ...m, id: m.path }))} empty="No modules loaded" />
        </Col>
      </Col>
    </Col>
  )
}

function ProvenanceTab({ info, flowsLive }) {
  const s = useStyle()
  const prov = info?.provenance ?? {}
  const pageLabels = prov.page_labels ?? []
  const seatRead = prov.seat_read ?? []
  const seatHeld = prov.seat_held ?? []
  const kindTaints = prov.kinds ?? []
  const modTaints = prov.modules ?? []
  const flows = (prov.flows && prov.flows.length ? prov.flows : flowsLive) ?? []
  return (
    <Col w="fill" gap={12}>
      <Col w="fill" gap={8} pad={12} bg="surface" border="line" borderW={s.line} radius="control">
        <Row w="fill" gap={8}>
          <Icon name="shield" size={15} color={pageLabels.length || seatRead.length ? 'warn' : 'good'} />
          <Text size="sm" weight={600} grow>Active Screen Taint Envelope</Text>
          <Button size="sm" kind="quiet" onPress={() => app.open('settings', { section: 'safety' })}>Safety settings</Button>
        </Row>
        <Row w="fill" gap={8} align="start">
          <Text size="xs" color="muted" w={110}>Page code</Text>
          <TaintBadges labels={pageLabels} cleanText="Untainted code" />
        </Row>
        <Row w="fill" gap={8} align="start">
          <Text size="xs" color="muted" w={110}>Read on screen</Text>
          <TaintBadges labels={seatRead} cleanText="No external data read" />
        </Row>
        {seatHeld.length > 0 && (
          <Col w="fill" gap={4} pad={[4, 0, 0, 0]}>
            <Text size="xs" color="muted">Carried by shared modules:</Text>
            {seatHeld.map(h => (
              <Row key={h.path} w="fill" gap={8}>
                <Text size="xs" mono color="muted" w={140} lines={1}>{h.path}</Text>
                <TaintBadges labels={h.labels} />
              </Row>
            ))}
          </Col>
        )}
      </Col>

      <Col w="fill" gap={6}>
        <Text size="xs" weight={600} color="muted">RECORD KIND PROVENANCE (_from)</Text>
        <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="control" clip>
          {kindTaints.length === 0 ? (
            <Row w="fill" pad={12}><Text size="xs" color="muted">No record kinds inspected for this page.</Text></Row>
          ) : kindTaints.map((k, i) => (
            <Row key={k.kind} w="fill" gap={10} pad={[12, 8]} border={i ? 'line' : undefined} borderW={s.line} borders="t">
              <Text size="xs" mono grow lines={1}>{k.kind}</Text>
              <TaintBadges labels={k.labels} cleanText="Clean" />
            </Row>
          ))}
        </Col>
      </Col>

      <Col w="fill" gap={6}>
        <Text size="xs" weight={600} color="muted">MODULE PROVENANCE</Text>
        <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="control" clip>
          {modTaints.length === 0 ? (
            <Row w="fill" pad={12}><Text size="xs" color="muted">No modules in closure.</Text></Row>
          ) : modTaints.map((m, i) => (
            <Row key={m.path} w="fill" gap={10} pad={[12, 8]} border={i ? 'line' : undefined} borderW={s.line} borders="t">
              <Text size="xs" mono grow lines={1}>{m.path}</Text>
              <TaintBadges labels={m.labels} cleanText="Clean" />
            </Row>
          ))}
        </Col>
      </Col>

      <Col w="fill" gap={6}>
        <Text size="xs" weight={600} color="muted">{`ALLOWED SERVICE FLOWS (${flows.length})`}</Text>
        <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="control" clip>
          {flows.length === 0 ? (
            <Row w="fill" pad={12}><Text size="xs" color="muted">Every cross-service data flow asks for your approval.</Text></Row>
          ) : flows.map((f, i) => (
            <Row key={f.id ?? i} w="fill" gap={8} pad={[12, 8]} border={i ? 'line' : undefined} borderW={s.line} borders="t">
              <Badge tone="accent">{f.from_title || f.from}</Badge>
              <Icon name="arrow-right" size={12} color="muted" />
              <Badge tone="accent">{f.to_title || f.to}</Badge>
              <Space />
              <Text size="xs" color="muted">{`${f.uses ?? 0} uses${f.since ? ' · since ' + f.since : ''}`}</Text>
            </Row>
          ))}
        </Col>
      </Col>
    </Col>
  )
}

function SpellReplayTab({ info, runsLive }) {
  const s = useStyle()
  const runs = (info?.runs && info.runs.length ? info.runs : runsLive) ?? []
  const [runId, setRunId] = useState('')
  const [stepIdx, setStepIdx] = useState(0)
  const [showSrc, setShowSrc] = useState(false)
  const active = runs.find(r => r.id === runId) ?? runs[0] ?? null
  const calls = active?.calls ?? []
  const safeIdx = calls.length ? Math.min(stepIdx, calls.length - 1) : 0
  const step = calls[safeIdx] ?? null
  const selectRun = id => { setRunId(id); setStepIdx(0); setShowSrc(false) }

  if (!runs.length) return <Empty icon="play" title="No spell runs yet">When an agent or automation runs a program, its step-by-step call trace appears here for replay.</Empty>
  return (
    <Col w="fill" gap={12}>
      <Col w="fill" gap={4}>
        <Text size="xs" weight={600} color="muted">{`RECENT RUNS (${runs.length})`}</Text>
        <Col w="fill" gap={0} bg="surface" border="line" borderW={s.line} radius="control" clip>
          {runs.slice(0, 8).map((r, i) => {
            const on = active?.id === r.id
            return (
              <Row key={r.id} w="fill" gap={8} pad={[10, 8]} bg={on ? 'raised' : undefined} border={i ? 'line' : undefined} borderW={s.line} borders="t" hover={{ bg: 'raised/70' }} onPress={() => selectRun(r.id)}>
                <StepMark status={r.status} icon="play" />
                <Col grow gap={1}>
                  <Text size="xs" weight={on ? 600 : 400} lines={1}>{r.title || r.id}</Text>
                  <Text size="xs" color="muted" lines={1}>{[r.automation || r.chat || '', many((r.calls ?? []).length, 'call'), r.took_ms ? took(r.took_ms) : ''].filter(Boolean).join(' · ')}</Text>
                </Col>
                <Badge tone={r.status === 'done' ? 'good' : r.status === 'failed' ? 'bad' : 'warn'}>{r.status}</Badge>
              </Row>
            )
          })}
        </Col>
      </Col>

      {active && (
        <Col w="fill" gap={10} pad={12} bg="surface" border="line" borderW={s.line} radius="control">
          <Row w="fill" gap={8} wrap>
            <Text size="sm" weight={600} grow lines={1}>{active.title || active.id}</Text>
            {active.took_ms !== undefined && <Badge>{took(active.took_ms)}</Badge>}
            {active.source && <Button size="sm" kind="quiet" icon="code" onPress={() => setShowSrc(!showSrc)}>{showSrc ? 'Hide code' : 'Source'}</Button>}
          </Row>

          {showSrc && active.source && <CodeBlock title="Program source" text={active.source} lang="js" lines={14} />}

          {calls.length > 0 ? (
            <>
              <Row w="fill" gap={6} wrap>
                <Button size="sm" kind="quiet" icon="chevron-left" off={safeIdx <= 0} onPress={() => setStepIdx(Math.max(0, safeIdx - 1))}>Prev</Button>
                <Text size="xs" mono color="muted">{`Step ${safeIdx + 1} / ${calls.length}`}</Text>
                <Button size="sm" kind="quiet" iconEnd="chevron-right" off={safeIdx >= calls.length - 1} onPress={() => setStepIdx(Math.min(calls.length - 1, safeIdx + 1))}>Next</Button>
                <Space />
                <Row w="hug" gap={4} wrap>
                  {calls.map((c, i) => (
                    <Button key={c.id ?? i} size="sm" kind={i === safeIdx ? 'primary' : 'quiet'} h={24} minW={24} onPress={() => setStepIdx(i)}>{String(i + 1)}</Button>
                  ))}
                </Row>
              </Row>

              {step && (
                <Col w="fill" gap={8} pad={10} bg="bg" border="line" borderW={s.line} radius="control">
                  <Row w="fill" gap={8} wrap>
                    <StepMark status={step.status} icon="plug" />
                    <Text size="sm" weight={600} grow lines={1}>{step.text || step.tool}</Text>
                    <Badge tone={step.writes ? 'warn' : 'good'}>{step.writes ? 'Write' : 'Read'}</Badge>
                    <Badge>{step.service || 'Vampi'}</Badge>
                    {step.took_ms > 0 && <Text size="xs" mono color="muted">{took(step.took_ms)}</Text>}
                  </Row>
                  {(step.from ?? []).length > 0 && (
                    <Row w="fill" gap={6}><Text size="xs" color="muted">Carried taint:</Text><TaintBadges labels={step.from} /></Row>
                  )}
                  <Details title="Input" text={step.input} />
                  <Details title={step.status === 'failed' ? 'Error' : 'Output'} text={step.output} />
                </Col>
              )}
            </>
          ) : (
            <Text size="xs" color="muted">This run completed without external tool calls.</Text>
          )}

          {active.result && <Details title="Final result" text={active.result} />}
          {active.trouble && <Row w="fill" gap={6} pad={[8, 6]} bg="bad/15" radius="control"><Icon name="alert" size={14} color="bad" /><Text size="xs" color="bad" grow>{active.trouble}</Text></Row>}
        </Col>
      )}
    </Col>
  )
}

export function DevToolsPanel({ pageId, onClose }) {
  const s = useStyle()
  const target = pageId || app.page?.id || 'home'
  const inspected = useRecords('inspect', { where: { id: target } })
  const runsLive = useRecords('runs')
  const flowsLive = useRecords('flows')
  const session = useRecord('session', 'this')
  const [tab, setTab] = useState('records')
  const [copiedJson, setCopiedJson] = useState(false)
  const info = inspected[0] ?? null
  const copyInspection = () => {
    const payload = info ?? { id: target, path: target, records: [], modules: [], provenance: {}, runs: runsLive, flows: flowsLive, checks: {} }
    app.copy(JSON.stringify(payload, null, 2))
    app.notify(`Copied inspection JSON for ${info?.title || target}`)
    setCopiedJson(true)
  }

  return (
    <Col w="fill" h="fill" gap={0} bg="bg">
      <Row w="fill" minH={46} pad={[12, 8]} gap={8} border="line" borderW={s.line} borders="b" bg="surface">
        <Icon name="terminal" size={16} color="accent" />
        <Col grow gap={1}>
          <Text size="sm" weight={s.weights.title} lines={1}>{`Vampi DevTools · ${info?.title || target}`}</Text>
          <Text size="xs" mono color="muted" lines={1}>{info?.path || target}</Text>
        </Col>
        <Button kind="quiet" size="sm" icon={copiedJson ? 'check' : 'copy'} label="Copy inspection JSON" tip="Copy inspection JSON" onPress={copyInspection}>{screen.narrow ? undefined : (copiedJson ? 'Copied JSON' : 'Copy JSON')}</Button>
        {!screen.narrow && <Badge tone="good" icon="lock">Read-only</Badge>}
        {onClose && <Button kind="quiet" size="sm" icon="close" label="Close DevTools" tip="Close (esc or mod+shift+i)" onPress={onClose} />}
      </Row>
      <Row w="fill" pad={[12, 8]} border="line" borderW={s.line} borders="b">
        <Choice size="sm" wide={screen.narrow} value={tab} options={[
          { value: 'records', label: 'Records', icon: 'database' },
          { value: 'state', label: 'State & Timing', icon: 'activity' },
          { value: 'provenance', label: 'Provenance X-Ray', icon: 'shield' },
          { value: 'replay', label: 'Spell Replay', icon: 'play' },
        ]} onChange={setTab} />
      </Row>
      <Scroll w="fill" grow pad={14} gap={12}>
        {tab === 'records' && <RecordsTab info={info} sessionUrl={session?.url} />}
        {tab === 'state' && <StateTimingTab info={info} />}
        {tab === 'provenance' && <ProvenanceTab info={info} flowsLive={flowsLive} />}
        {tab === 'replay' && <SpellReplayTab info={info} runsLive={runsLive} />}
      </Scroll>
    </Col>
  )
}

export function DevToolsDrawer({ frame, onClose }) {
  const s = useStyle(), phone = frame?.phone ?? screen.narrow
  useKey('escape', onClose)
  return (
    <Layer place={phone ? 'bottom' : 'right'} dim={phone} onClose={onClose}
      w={phone ? screen.width : Math.min(screen.width - 32, 640)}
      h={phone ? Math.min(screen.height - 48, 560) : screen.height}
      bg="bg" border="line" borderW={s.line} borders={phone ? 't' : 'l'} shadow="pop" enter={phone ? 'rise' : 'slide'}>
      <DevToolsPanel pageId={frame?.at} onClose={onClose} />
    </Layer>
  )
}

export default function DevToolsPage() {
  return <Col w="fill" h={screen.height}><DevToolsPanel pageId={app.params.page || 'board'} /></Col>
}

export const samples = {
  session: [{ id: 'this', env_name: 'Studio', url: 'studio.local:1897', link: 'online' }],
  inspect: [{
    id: 'board', path: 'pages/board', title: 'Launch board', hash: 'a1b2c3d4e5f60718', ours: true, style: 'night',
    seat: { page: 'board', params: { filter: 'blocked' }, width: 1200, height: 800, back_depth: 2 },
    saved: { compact: false, sort: '-changed' },
    records: [
      { kind: 'board/cards', count: 3, sample_count: 3, fields: ['id', 'title', 'stage', 'owner'], taint: ['linear'], samples: [
        { id: 'c1', title: 'Ship DevTools X-Ray', stage: 'doing', owner: 'Mira' },
        { id: 'c2', title: 'Add visual diffs', stage: 'done', owner: 'Ivo' },
        { id: 'c3', title: 'Test attachments', stage: 'todo', owner: 'Ana' },
      ] },
    ],
    modules: [
      { path: 'pages/board', hash: 'a1b2c3d4e5f60718', ours: true, bytes: 2420, lines: 64, imports: ['kit/layout'], taint: ['linear'], fault: '', has_draft: false },
      { path: 'styles/night', hash: '9988776655443322', ours: false, bytes: 4180, lines: 92, imports: [], taint: [], fault: '', has_draft: false },
    ],
    provenance: {
      page_labels: ['linear'],
      seat_read: ['linear'],
      seat_held: [],
      kinds: [{ kind: 'board/cards', labels: ['linear'] }],
      modules: [{ path: 'pages/board', labels: ['linear'] }, { path: 'styles/night', labels: [] }],
      flows: [{ id: 'linear.slack', from: 'linear', from_title: 'Linear', to: 'slack', to_title: 'Slack', mode: 'auto', since: '2 Dec', uses: 14 }],
    },
    runs: [{
      id: 'r1', title: 'Sync blocked issues from Linear', status: 'done', chat: 'c1', started_ms: 1798018800000, took_ms: 1840,
      source: "const issues = await call('linear', 'list_issues', { state: 'blocked' })\nawait call('vampi', 'put_records', { records: issues })",
      result: 'Synced 3 blocked cards.',
      calls: [
        { id: 1, text: 'List blocked issues', tool: 'list_issues', service: 'Linear', does: 'read', writes: false, status: 'done', input: '{"state":"blocked"}', output: '[{"id":"VAM-12","title":"Ship DevTools"}]', from: [], took_ms: 620 },
        { id: 2, text: 'Save cards', tool: 'put_records', service: 'Vampi', does: 'change', writes: true, status: 'done', input: '{"kind":"board/cards","count":3}', output: 'Saved 3 records.', from: ['linear'], took_ms: 140 },
      ],
    }],
    checks: { ok: true, fault: '', draft_pending: false, version_count: 3, module_count: 2, record_kind_count: 1, total_records: 3, total_source_bytes: 6600 },
  }],
  runs: [],
  flows: [],
}
