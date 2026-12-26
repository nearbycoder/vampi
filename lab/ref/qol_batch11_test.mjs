#!/usr/bin/env node
// Node+WASM verification tests for QoL Batch 11 (Rounds 51-55):
//   Round 51: Sortable Table (kit/show.jsx) & Keyboard-Navigable Select (kit/controls.jsx)
//   Round 52: Clearable Input (kit/controls.jsx) & Accessible Dialog/Sheet Polish (kit/layout.jsx)
//   Round 53: Hardened Chart (bar/line/area), Pie percentage labels & Stat Sparklines (kit/show.jsx)
//   Round 54: Crisp Formatting Helpers (kit/words.jsx): fmtBytes, fmtDuration, fmtNumber, plural, truncate
//   Round 55: Showcase Starter Mini-Apps: library/start/audio-studio.jsx & library/start/mind-board.jsx
import assert from 'node:assert/strict'
import { files } from './files.mjs'
import { load, Lab } from '../../packages/stage_lab/lab.mjs'

await load()

const NOW = Date.UTC(2026, 11, 25, 18, 40)

const kitsOf = F => Object.fromEntries(
  [...F]
    .filter(([p]) => p.startsWith('kit/'))
    .map(([p, s]) => [p, [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])])
)

function openWasm(F, page, { screen = { width: 1200, height: 800 }, style = 'night', previews = 4, records = null, params = null } = {}) {
  const lab = new Lab(1)
  const loaded = new Set()
  const put = p => {
    if (loaded.has(p) || !F.has(p)) return false
    loaded.add(p)
    lab.do(0, p, F.get(p))
    return true
  }
  for (const p of F.keys()) {
    if (p.startsWith('kit/') || p === 'styles/night' || p === `styles/${style}`) put(p)
  }
  put(page)
  const cfg = { kits: kitsOf(F), page, style, size: screen, now: NOW, previews }
  if (records) cfg.records = records
  if (params) cfg.params = params
  lab.do(1, JSON.stringify(cfg))

  const call = (name, ...args) => {
    const raw = lab.do(5, name, JSON.stringify(args))
    return raw ? JSON.parse(raw) : undefined
  }
  const draw = () => {
    for (let turn = 0; turn < 40; turn++) {
      let err
      try { lab.do(3) } catch (e) { err = e }
      const want = call('wanted') ?? []
      let added = false
      for (const p of want) if (put(p)) added = true
      if (added) { call('arrived'); continue }
      if (err) throw err
      return JSON.parse(lab.do(7))
    }
    throw Error('Too many module fetch rounds')
  }
  return {
    draw,
    call,
    fireAt: (k, on, ...args) => call('fireAt', k, on, ...args),
    key: k => { call('key', k); call('released', k) },
    pass: ms => call('pass', ms),
    acts: () => call('take') ?? [],
    rows: kind => call('rows', kind) ?? [],
  }
}

function collectNodes(tree, out = []) {
  for (const n of tree?.kids ?? []) {
    out.push(n)
    if (n.kids) collectNodes(n, out)
  }
  return out
}

function allText(tree) {
  return collectNodes(tree)
    .map(n => n.text ?? (n.runs ? n.runs.map(r => r.text).join('') : ''))
    .filter(Boolean)
    .join('\n')
}

function findNode(tree, pred) {
  return collectNodes(tree).find(pred)
}

function assertNoBadNumbers(value, path = 'root') {
  if (typeof value === 'number') {
    assert.ok(Number.isFinite(value), `Non-finite number at ${path}: ${value}`)
  } else if (typeof value === 'string') {
    assert.ok(!/\bNaN\b|\bInfinity\b/.test(value), `Bad numeric token at ${path}: ${JSON.stringify(value)}`)
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => assertNoBadNumbers(v, `${path}[${i}]`))
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) assertNoBadNumbers(v, `${path}.${k}`)
  }
}

function runCheck(F, path) {
  const lab = new Lab(1)
  for (const [p, s] of F) {
    if (p.startsWith('kit/') || p.startsWith('styles/') || p.startsWith('screens/') || p.startsWith('apps/')) {
      if (p !== path) lab.do(20, p, s)
    }
  }
  return lab.do(22, path, F.get(path))
}

let passed = 0
function test(name, fn) {
  try {
    fn()
    passed++
    console.log(`ok    ${name}`)
  } catch (err) {
    console.error(`FAIL  ${name}`)
    console.error(err)
    process.exitCode = 1
  }
}

// ============================================================================
// 0. Static + Runtime stage.check (0 warnings/errors)
// ============================================================================

test('stage.check passes with 0 warnings/errors on kit/{controls,layout,show,words} and both new starter apps', () => {
  const F = files()
  for (const path of [
    'kit/controls',
    'kit/layout',
    'kit/show',
    'kit/words',
    'apps/audio-studio',
    'apps/mind-board',
  ]) {
    const report = runCheck(F, path)
    assert.ok(report.startsWith('The page works.'), `stage.check failed for ${path}:\n${report}`)
    assert.ok(!report.includes('Warning') && !report.includes('Error'), `Unexpected warning/error in ${path}:\n${report}`)
  }
})

// ============================================================================
// Round 51: Sortable Table & Keyboard-Navigable Select
// ============================================================================

test('Round 51a: Sortable Table sorts strings & numbers asc/desc with chevron indicators and handles empty fallback', () => {
  const F = files()
  F.set('pages/table-test', `
    export default function TableTest() {
      const [showEmpty, setShowEmpty] = useState(false)
      const rows = showEmpty ? [] : [
        { id: 'r1', name: 'Zeta', score: 100, note: 'High' },
        { id: 'r2', name: 'alpha', score: 2, note: 'Low' },
        { id: 'r3', name: 'Beta', score: 15, note: 'Mid' },
        { id: 'r4', name: 'EmptyScore', score: null, note: 'None' },
      ]
      return (
        <Col gap={12}>
          <Button label="toggle-empty" onPress={() => setShowEmpty(e => !e)}>Toggle</Button>
          <Table
            sortable
            empty="No benchmarks recorded"
            columns={[
              { key: 'name', title: 'Name' },
              { key: 'score', title: 'Score', align: 'end' },
              { key: 'note', title: 'Note', sort: false },
            ]}
            rows={rows}
          />
          <Table
            columns={[
              { key: 'name', title: 'Item', sort: true },
              { key: 'score', title: 'Points' },
            ]}
            rows={rows}
          />
        </Col>
      )
    }
  `)
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'pages/table-test', { screen: size })
    let tree = eng.draw()

    // Non-sortable column ("Note") should not have a Sort header button
    assert.equal(findNode(tree, n => String(n.label ?? '').startsWith('Sort by Note')), undefined)
    // Per-column sort: true ("Item") should be clickable, while "Points" is not
    assert.ok(findNode(tree, n => n.label === 'Sort by Item'))
    assert.equal(findNode(tree, n => String(n.label ?? '').startsWith('Sort by Points')), undefined)

    // Click "Score" header -> ascending numeric sort: 2, 15, 100 (NOT string sort 100, 15, 2!)
    const scoreHdr = findNode(tree, n => n.label === 'Sort by Score')
    assert.ok(scoreHdr, 'Expected sortable Score header')
    eng.fireAt(scoreHdr.k, 'press', { x: 4, y: 4, w: 60, h: 24 })
    tree = eng.draw()
    const scoreAscHdr = findNode(tree, n => n.label === 'Sort by Score (ascending)')
    assert.ok(scoreAscHdr, 'Expected ascending sort label after 1st click')
    assert.ok(collectNodes(scoreAscHdr).some(n => n.t === 'icon' && n.name === 'chevron-up'), 'Expected chevron-up for asc')

    const txtAsc = allText(tree)
    const firstAscSlice = txtAsc.slice(0, txtAsc.indexOf('Item'))
    assert.ok(firstAscSlice.indexOf('alpha') < firstAscSlice.indexOf('Beta') && firstAscSlice.indexOf('Beta') < firstAscSlice.indexOf('Zeta') && firstAscSlice.indexOf('Zeta') < firstAscSlice.indexOf('EmptyScore'), firstAscSlice)

    // Click "Score" header again -> descending numeric sort: 100, 15, 2, null last
    eng.fireAt(scoreAscHdr.k, 'press', { x: 4, y: 4, w: 60, h: 24 })
    tree = eng.draw()
    const scoreDescHdr = findNode(tree, n => n.label === 'Sort by Score (descending)')
    assert.ok(scoreDescHdr, 'Expected descending sort label after 2nd click')
    assert.ok(collectNodes(scoreDescHdr).some(n => n.t === 'icon' && n.name === 'chevron-down'), 'Expected chevron-down for desc')

    const txtDesc = allText(tree)
    const firstTableSlice = txtDesc.slice(0, txtDesc.indexOf('Item'))
    assert.ok(firstTableSlice.indexOf('Zeta') < firstTableSlice.indexOf('Beta') && firstTableSlice.indexOf('Beta') < firstTableSlice.indexOf('alpha') && firstTableSlice.indexOf('alpha') < firstTableSlice.indexOf('EmptyScore'), firstTableSlice)

    // Click "Name" header -> ascending case-insensitive string sort: alpha, Beta, Zeta
    const nameHdr = findNode(tree, n => n.label === 'Sort by Name')
    eng.fireAt(nameHdr.k, 'press', { x: 4, y: 4, w: 60, h: 24 })
    tree = eng.draw()
    const txtName = allText(tree)
    const sliceName = txtName.slice(0, txtName.indexOf('Item'))
    assert.ok(sliceName.indexOf('alpha') < sliceName.indexOf('Beta') && sliceName.indexOf('Beta') < sliceName.indexOf('Zeta'), sliceName)

    // Empty state fallback
    const toggle = findNode(tree, n => n.label === 'toggle-empty')
    eng.fireAt(toggle.k, 'press', { x: 4, y: 4, w: 60, h: 28 })
    tree = eng.draw()
    assert.ok(allText(tree).includes('No benchmarks recorded'), 'Expected custom empty fallback message')
  }
})

test('Round 51b: Select supports keyboard down/up highlight, enter select, escape close, and preserves mouse/touch click', () => {
  const F = files()
  F.set('pages/select-test', `
    export default function SelectTest() {
      const [val, setVal] = useState('alpha')
      return (
        <Col gap={12}>
          <Text>{'PICKED:' + val}</Text>
          <Select
            label="Fruit"
            value={val}
            onChange={setVal}
            options={[
              { value: 'alpha', label: 'Apple' },
              { value: 'beta', label: 'Banana' },
              { value: 'gamma', label: 'Cherry' },
            ]}
          />
        </Col>
      )
    }
  `)
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'pages/select-test', { screen: size })
    let tree = eng.draw()
    assert.ok(allText(tree).includes('PICKED:alpha'))

    // Open Select
    const trigger = findNode(tree, n => n.label === 'Fruit: Apple')
    assert.ok(trigger, `Expected Select trigger at ${size.width}x${size.height}`)
    eng.fireAt(trigger.k, 'press', { x: 10, y: 10, w: 180, h: 36 })
    tree = eng.draw()
    assert.ok(findNode(tree, n => n.label === 'Banana'), 'Expected dropdown options to open')

    // Press Down twice -> Cherry highlighted, press Up once -> Banana highlighted
    eng.key('down')
    tree = eng.draw()
    let bananaRow = findNode(tree, n => n.label === 'Banana')
    assert.ok(bananaRow?.bg, 'Expected Banana row highlighted after Down')

    eng.key('down')
    tree = eng.draw()
    let cherryRow = findNode(tree, n => n.label === 'Cherry')
    assert.ok(cherryRow?.bg, 'Expected Cherry row highlighted after second Down')

    eng.key('up')
    tree = eng.draw()
    bananaRow = findNode(tree, n => n.label === 'Banana')
    assert.ok(bananaRow?.bg, 'Expected Banana row highlighted after Up')

    // Press Enter -> selects Banana and closes dropdown
    eng.key('enter')
    tree = eng.draw()
    assert.ok(allText(tree).includes('PICKED:beta'), 'Expected Enter to select Banana')
    assert.equal(findNode(tree, n => n.label === 'Cherry'), undefined, 'Expected dropdown closed after Enter')

    // Re-open, press Down, then Escape -> closes dropdown WITHOUT changing value
    const trigger2 = findNode(tree, n => n.label === 'Fruit: Banana')
    eng.fireAt(trigger2.k, 'press', { x: 10, y: 10, w: 180, h: 36 })
    tree = eng.draw()
    eng.key('down')
    tree = eng.draw()
    eng.key('escape')
    tree = eng.draw()
    assert.equal(findNode(tree, n => n.label === 'Cherry'), undefined, 'Expected Escape to close dropdown')
    assert.ok(allText(tree).includes('PICKED:beta'), 'Expected Escape to preserve previous value')

    // Mouse/touch click still selects cleanly
    const trigger3 = findNode(tree, n => n.label === 'Fruit: Banana')
    eng.fireAt(trigger3.k, 'press', { x: 10, y: 10, w: 180, h: 36 })
    tree = eng.draw()
    const cherryOpt = findNode(tree, n => n.label === 'Cherry')
    eng.fireAt(cherryOpt.k, 'press', { x: 10, y: 10, w: 160, h: 34 })
    tree = eng.draw()
    assert.ok(allText(tree).includes('PICKED:gamma'), 'Expected mouse/touch click to select Cherry')
  }
})

// ============================================================================
// Round 52: Clearable Input & Accessible Dialog/Sheet Polish
// ============================================================================

test('Round 52a: Clearable Input shows 1-click clear button only when non-empty and clears cleanly', () => {
  const F = files()
  F.set('pages/input-test', `
    export default function InputTest() {
      const [val, setVal] = useState('hello')
      const [cleared, setCleared] = useState(0)
      return (
        <Col gap={12}>
          <Text>{'VAL:' + JSON.stringify(val) + ',CLEARED:' + cleared}</Text>
          <Input clearable label="Search box" value={val} onChange={setVal} onClear={() => setCleared(c => c + 1)} />
          <Input label="Plain box" value="keep" onChange={() => {}} />
        </Col>
      )
    }
  `)
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'pages/input-test', { screen: size })
    let tree = eng.draw()

    // Plain Input without clearable must NOT show a clear button
    assert.equal(findNode(tree, n => n.label === 'Clear Plain box'), undefined)

    // Clearable Input with non-empty value shows Clear button
    const clearBtn = findNode(tree, n => n.label === 'Clear Search box')
    assert.ok(clearBtn, `Expected Clear button on clearable Input at ${size.width}x${size.height}`)
    eng.fireAt(clearBtn.k, 'press', { x: 4, y: 4, w: 22, h: 22 })
    tree = eng.draw()

    assert.ok(allText(tree).includes('VAL:"",CLEARED:1'), allText(tree))
    assert.equal(findNode(tree, n => n.label === 'Clear Search box'), undefined, 'Clear button should hide once value is empty')
  }
})

test('Round 52b: Dialog and Sheet close cleanly on Escape and use responsive bottom-sheet corners on phone', () => {
  const F = files()
  F.set('pages/modal-test', `
    export default function ModalTest() {
      const [dlg, setDlg] = useState(true)
      const [sht, setSht] = useState(false)
      return (
        <Col gap={12}>
          <Text>{'STATE:dlg=' + dlg + ',sht=' + sht}</Text>
          <Button label="open-sheet" onPress={() => setSht(true)}>Sheet</Button>
          <Dialog open={dlg} title="Confirm Action" onClose={() => setDlg(false)}>
            <Text>Dialog body</Text>
          </Dialog>
          <Sheet open={sht} title="Inspector" onClose={() => setSht(false)}>
            <Text>Sheet body</Text>
          </Sheet>
        </Col>
      )
    }
  `)
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const narrow = size.width < 600
    const eng = openWasm(F, 'pages/modal-test', { screen: size })
    let tree = eng.draw()
    assert.ok(allText(tree).includes('Dialog body'))

    const dlgLayer = findNode(tree, n => n.t === 'layer')
    assert.ok(dlgLayer, 'Expected Dialog Layer')
    assert.equal(dlgLayer.place, narrow ? 'bottom' : 'center')
    if (narrow) {
      const panel = dlgLayer.kids[0]
      assert.ok(Array.isArray(panel.radius) && panel.radius[0] > 0 && panel.radius[1] > 0 && panel.radius[2] === 0 && panel.radius[3] === 0,
        `Expected bottom-sheet top corners [r,r,0,0] on narrow Dialog, got: ${JSON.stringify(panel.radius)}`)
    }

    // Escape closes Dialog
    eng.key('escape')
    tree = eng.draw()
    assert.ok(allText(tree).includes('STATE:dlg=false,sht=false'), 'Expected Escape to close Dialog')

    // Open Sheet
    const openSheet = findNode(tree, n => n.label === 'open-sheet')
    eng.fireAt(openSheet.k, 'press', { x: 4, y: 4, w: 80, h: 30 })
    tree = eng.draw()
    assert.ok(allText(tree).includes('Sheet body'))

    const shtLayer = findNode(tree, n => n.t === 'layer')
    assert.ok(shtLayer, 'Expected Sheet Layer')
    assert.equal(shtLayer.place, narrow ? 'bottom' : 'right')
    if (narrow) {
      const panel = shtLayer.kids[0]
      assert.ok(Array.isArray(panel.radius) && panel.radius[0] > 0 && panel.radius[1] > 0 && panel.radius[2] === 0 && panel.radius[3] === 0,
        `Expected bottom-sheet top corners [r,r,0,0] on narrow Sheet, got: ${JSON.stringify(panel.radius)}`)
    }

    // Escape closes Sheet
    eng.key('escape')
    tree = eng.draw()
    assert.ok(allText(tree).includes('STATE:dlg=false,sht=false'), 'Expected Escape to close Sheet')
  }
})

// ============================================================================
// Round 53: Hardened Chart, Pie Percentage Labels & Stat Sparklines
// ============================================================================

test('Round 53: Chart, Pie, Spark, and Stat handle empty, all-zero, single-point, and negative data with zero NaN/Infinity', () => {
  const F = files()
  F.set('pages/charts-test', `
    export default function ChartsTest() {
      return (
        <Col gap={12}>
          <Chart kind="bar" values={[]} />
          <Chart kind="line" values={[]} />
          <Chart kind="area" series={[]} />
          <Chart kind="bar" values={[0, 0, 0]} labels={['A', 'B', 'C']} />
          <Chart kind="line" values={[0, 0, 0]} />
          <Chart kind="area" values={[42]} labels={['Only']} />
          <Chart kind="line" values={[-12]} />
          <Chart kind="bar" values={[-30, -10, 0, 25, -5]} labels={['M', 'T', 'W', 'T', 'F']} />
          <Chart kind="area" values={[-20, -5, 15, -10]} />
          <Chart kind="line" values={[NaN, Infinity, -Infinity, 10, 20]} />
          <Pie parts={[]} />
          <Pie parts={[{ label: 'Zero', value: 0 }, { label: 'Neg', value: -5 }]} />
          <Pie parts={[{ label: 'Solo', value: 100 }]} />
          <Pie parts={[{ label: 'Design', value: 30 }, { label: 'Code', value: 70 }]} />
          <Stat label="Revenue" value="$12.4k" trend={14} about="vs last week" values={[4, 7, 6, 10, 12, 15]} />
          <Stat label="Single" value="1" values={[42]} />
          <Stat label="Flat" value="0" values={[0, 0, 0]} />
          <Stat label="Plain" value="99" />
        </Col>
      )
    }
  `)
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'pages/charts-test', { screen: size })
    const tree = eng.draw()
    assertNoBadNumbers(tree)

    const txt = allText(tree)
    assert.ok(txt.includes('No data'), 'Expected clean empty state label for empty charts/pies')
    assert.ok(txt.includes('Design') && txt.includes('30%'), 'Expected Pie percentage label for Design (30%)')
    assert.ok(txt.includes('Code') && txt.includes('70%'), 'Expected Pie percentage label for Code (70%)')
    assert.ok(txt.includes('Solo') && txt.includes('100%'), 'Expected single-slice Pie 100% label')
    assert.ok(txt.includes('Revenue') && txt.includes('$12.4k'), 'Expected Stat card with sparkline')

    // Verify single-point line/area renders visible circles (not invisible MoveTo-only paths)
    const nodes = collectNodes(tree)
    const circles = nodes.filter(n => n.t === 'circle')
    assert.ok(circles.length >= 3, 'Expected circles for single-point charts/sparkline and empty pies')
    const paths = nodes.filter(n => n.t === 'path')
    assert.ok(paths.length >= 4, 'Expected valid SVG paths for charts and Stat sparklines')
  }
})

// ============================================================================
// Round 54: Crisp Formatting Helpers in kit/words.jsx
// ============================================================================

test('Round 54: kit/words formatting helpers handle 0, negative, NaN/undefined, and large values cleanly', () => {
  const F = files()
  F.set('pages/words-test', `
    import { fmtBytes, fmtDuration, fmtNumber, plural, truncate, ago, count, thousands, idOf } from 'kit/words'
    export default function WordsTest() {
      const out = {
        bytes: [
          fmtBytes(0),
          fmtBytes(-0),
          fmtBytes(512),
          fmtBytes(-512),
          fmtBytes(1024),
          fmtBytes(1536),
          fmtBytes(1048576),
          fmtBytes(2.5 * 1024 * 1024 * 1024),
          fmtBytes(3 * 1024 ** 4),
          fmtBytes(NaN),
          fmtBytes(undefined),
          fmtBytes(Infinity),
        ],
        duration: [
          fmtDuration(0),
          fmtDuration(450),
          fmtDuration(-750),
          fmtDuration(1000),
          fmtDuration(1500),
          fmtDuration(60000),
          fmtDuration(90000),
          fmtDuration(3600000),
          fmtDuration(5400000),
          fmtDuration(90000000),
          fmtDuration(NaN),
          fmtDuration(undefined),
        ],
        number: [
          fmtNumber(0),
          fmtNumber(-0),
          fmtNumber(1234567),
          fmtNumber(-42500.75),
          fmtNumber(1234.5, 2),
          fmtNumber(1500000, { compact: true }),
          fmtNumber(-2300000000, { compact: true }),
          fmtNumber(4200000000000, { compact: true }),
          fmtNumber(NaN),
          fmtNumber(undefined),
        ],
        plural: [
          plural(0, 'track'),
          plural(1, 'track'),
          plural(2, 'track'),
          plural(-1, 'day'),
          plural(-5, 'day'),
          plural(3, 'child', 'children'),
          plural(1200, 'item'),
          plural(NaN, 'item'),
          plural(undefined, 'item'),
        ],
        truncate: [
          truncate('Hello world', 8),
          truncate('Short', 10),
          truncate('Exact', 5),
          truncate('Hello', 1),
          truncate('Hello', 0),
          truncate('Hello', -3),
          truncate(undefined, 10),
          truncate(null, 10),
          truncate('Fallback max', NaN),
        ],
        legacy: [
          thousands(12345),
          count(1, 'page'),
          count(4, 'page'),
          idOf('screens/home'),
          ago(0),
        ],
      }
      return <Text>{'WORDS:' + JSON.stringify(out)}</Text>
    }
  `)
  const tree = openWasm(F, 'pages/words-test').draw()
  const line = allText(tree).split('\n').find(l => l.startsWith('WORDS:'))
  const out = JSON.parse(line.slice(6))

  assert.deepEqual(out.bytes, ['0 B', '0 B', '512 B', '-512 B', '1 KB', '1.5 KB', '1 MB', '2.5 GB', '3 TB', '0 B', '0 B', '0 B'])
  assert.deepEqual(out.duration, ['0 ms', '450 ms', '-750 ms', '1 s', '1.5 s', '1m', '1m 30s', '1h', '1h 30m', '1d 1h', '0 ms', '0 ms'])
  assert.deepEqual(out.number, ['0', '0', '1,234,567', '-42,500.75', '1,234.50', '1.5M', '-2.3B', '4.2T', '0', '0'])
  assert.deepEqual(out.plural, ['0 tracks', '1 track', '2 tracks', '-1 day', '-5 days', '3 children', '1,200 items', '0 items', '0 items'])
  assert.deepEqual(out.truncate, ['Hello w…', 'Short', 'Exact', '…', '', '', '', '', 'Fallback max'])
  assert.deepEqual(out.legacy, ['12,345', '1 page', '4 pages', 'home', ''])
})

// ============================================================================
// Round 55a: library/start/audio-studio.jsx
// ============================================================================

test('Round 55a: Audio Studio renders on desktop & phone, toggles & persists patterns, taps tempo, and speaks via NeuTTS', () => {
  const F = files()
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'apps/audio-studio', { screen: size })
    let tree = eng.draw()
    assertNoBadNumbers(tree)

    let txt = allText(tree)
    assert.ok(txt.includes('Audio Studio'), `Expected Audio Studio title at ${size.width}x${size.height}`)
    assert.ok(txt.includes('Midnight Groove'), 'Expected seeded Midnight Groove pattern')
    assert.ok(txt.includes('Tap-Tempo Metronome'), 'Expected Tap-Tempo Metronome section')
    assert.ok(txt.includes('NeuTTS Mini 1 Voice'), 'Expected NeuTTS Mini 1 Voice section')

    // Toggle Kick step 2 (currently off -> on) and verify audio_play + persistence
    const kickStep2 = findNode(tree, n => n.label === 'Kick step 2 off')
    assert.ok(kickStep2, 'Expected Kick step 2 off pad')
    eng.fireAt(kickStep2.k, 'press', { x: 4, y: 4, w: 40, h: 40 })
    tree = eng.draw()
    assert.ok(findNode(tree, n => n.label === 'Kick step 2 on'), 'Expected Kick step 2 toggled on')
    let acts = eng.acts()
    assert.ok(acts.some(a => a.app === 'do' && a.args?.[0] === 'audio_play' && a.args?.[1]?.preset === 'kick'),
      `Expected audio_play kick act, got: ${JSON.stringify(acts)}`)

    // Press "Play bar" -> emits audio_play sequence
    const playBarBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Play bar')
    assert.ok(playBarBtn, 'Expected Play bar button')
    eng.fireAt(playBarBtn.k, 'press', { x: 4, y: 4, w: 80, h: 30 })
    tree = eng.draw()
    acts = eng.acts()
    assert.ok(acts.some(a => a.app === 'do' && a.args?.[0] === 'audio_play' && Array.isArray(a.args?.[1]?.sequence) && a.args[1].sequence.length > 0),
      `Expected audio_play sequence from Play bar, got: ${JSON.stringify(acts)}`)

    // Tap tempo twice 500ms apart -> 120 BPM + tick sounds
    const tapBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Tap tempo')
    assert.ok(tapBtn, 'Expected Tap tempo button')
    eng.fireAt(tapBtn.k, 'press', { x: 4, y: 4, w: 90, h: 34 })
    eng.pass(500)
    tree = eng.draw()
    const tapBtn2 = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Tap tempo')
    eng.fireAt(tapBtn2.k, 'press', { x: 4, y: 4, w: 90, h: 34 })
    tree = eng.draw()
    acts = eng.acts()
    assert.ok(acts.some(a => a.app === 'do' && a.args?.[0] === 'audio_play' && a.args?.[1]?.preset === 'tick'), 'Expected tick sound on tap tempo')
    assert.ok(allText(tree).includes('120'), 'Expected 120 BPM after 500ms tap interval')

    // Save a new pattern to ./patterns
    const nameEntry = findNode(tree, n => n.t === 'entry' && n.label === 'New pattern name')
    assert.ok(nameEntry, 'Expected New pattern name Entry')
    eng.fireAt(nameEntry.k, 'change', 'Night Drive')
    tree = eng.draw()
    const saveBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Save')
    eng.fireAt(saveBtn.k, 'press', { x: 4, y: 4, w: 60, h: 30 })
    tree = eng.draw()
    const savedRows = eng.rows('audio-studio/patterns')
    assert.ok(savedRows.some(p => p.name === 'Night Drive'), 'Expected Night Drive persisted in ./patterns')

    // Speak voice via NeuTTS Mini 1
    const speakBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Speak voice')
    assert.ok(speakBtn, 'Expected Speak voice button')
    eng.fireAt(speakBtn.k, 'press', { x: 4, y: 4, w: 110, h: 34 })
    tree = eng.draw()
    acts = eng.acts()
    assert.ok(
      acts.some(a => a.app === 'do' && a.args?.[0] === 'audio_speak' && a.args?.[1]?.voice === 'default' && a.args?.[1]?.language === 'en'),
      `Expected audio_speak act from NeuTTS voice tester, got: ${JSON.stringify(acts)}`
    )

    // Silence audio emits audio_stop
    const silenceBtn = findNode(tree, n => n.label === 'Silence audio')
    assert.ok(silenceBtn, 'Expected Silence audio button')
    eng.fireAt(silenceBtn.k, 'press', { x: 4, y: 4, w: 30, h: 30 })
    tree = eng.draw()
    acts = eng.acts()
    assert.ok(acts.some(a => a.app === 'do' && a.args?.[0] === 'audio_stop'), 'Expected audio_stop act from Silence audio')
  }
})

// ============================================================================
// Round 55b: library/start/mind-board.jsx
// ============================================================================

test('Round 55b: Mind Board renders 3 views (Kanban DnD, Spatial Mind-Map Canvas, Slash Notes Editor) on desktop & phone', () => {
  const F = files()
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'apps/mind-board', { screen: size })
    let tree = eng.draw()
    assertNoBadNumbers(tree)

    let txt = allText(tree)
    assert.ok(txt.includes('Mind Board'), `Expected Mind Board title at ${size.width}x${size.height}`)
    assert.ok(txt.includes('Q3 Product Vision') && txt.includes('Block Note Templates'), 'Expected seeded Kanban cards')

    // 1. Kanban: Drag "Block Note Templates" from Backlog (zone 0) across to In Progress (zone 1)
    const cardDrag = findNode(tree, n => n.label === 'Drag Block Note Templates')
    assert.ok(cardDrag, `Expected Draggable card in Kanban at ${size.width}x${size.height}`)
    eng.fireAt(cardDrag.k, 'drag', { x: 20, y: 20, dx: 0, dy: 0, w: 300, h: 84, phase: 'start' })
    eng.fireAt(cardDrag.k, 'drag', { x: 350, y: 20, dx: 330, dy: 0, w: 300, h: 84, phase: 'move' })
    eng.fireAt(cardDrag.k, 'drag', { x: 350, y: 20, dx: 330, dy: 0, w: 300, h: 84, phase: 'end' })
    tree = eng.draw()
    let items = eng.rows('mind-board/items')
    assert.equal(items.find(it => it.id === 'm3')?.stage, 'In Progress', 'Expected DnD to persist new stage in ./items')

    // Add a new item in Kanban
    const newEntry = findNode(tree, n => n.t === 'entry' && n.label === 'New item title')
    assert.ok(newEntry, 'Expected New item title Entry')
    eng.fireAt(newEntry.k, 'change', 'Audio Integration')
    tree = eng.draw()
    const addBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Add item')
    eng.fireAt(addBtn.k, 'press', { x: 4, y: 4, w: 90, h: 32 })
    tree = eng.draw()
    items = eng.rows('mind-board/items')
    assert.ok(items.some(it => it.title === 'Audio Integration'), 'Expected new item persisted in ./items')

    // 2. Switch to Spatial Mind-Map view (Canvas)
    const mapTab = findNode(tree, n => n.label === 'Mind-Map' && n.on?.press !== undefined)
    assert.ok(mapTab, 'Expected Mind-Map view switcher')
    eng.fireAt(mapTab.k, 'press', { x: 8, y: 8, w: 80, h: 30 })
    tree = eng.draw()
    assertNoBadNumbers(tree)
    assert.ok(findNode(tree, n => n.label === 'Spatial canvas'), 'Expected Canvas in Mind-Map view')
    assert.ok(collectNodes(tree).some(n => n.t === 'path' && String(n.d).includes(' C')), 'Expected cubic bezier mind-map edges')

    // Drag a node on Canvas and verify x/y updates in ./items
    const visionNode = findNode(tree, n => n.label === 'Node Q3 Product Vision')
    assert.ok(visionNode, 'Expected Q3 Product Vision node on Canvas')
    eng.fireAt(visionNode.k, 'drag', { x: 10, y: 10, dx: 0, dy: 0, w: 180, h: 74, phase: 'start' })
    eng.fireAt(visionNode.k, 'drag', { x: 50, y: 30, dx: 40, dy: 20, w: 180, h: 74, phase: 'end' })
    tree = eng.draw()
    items = eng.rows('mind-board/items')
    const moved = items.find(it => it.id === 'm1')
    assert.equal(moved.x, 80, 'Expected snapped Canvas x persisted to ./items')
    assert.equal(moved.y, 140, 'Expected snapped Canvas y persisted to ./items')

    // Connect two nodes via ports and verify links persisted
    const outPort = findNode(tree, n => n.label === 'Connect from Phone Layout Polish')
    const inPort = findNode(tree, n => n.label === 'Connect into Launch Verification')
    assert.ok(outPort && inPort, 'Expected Canvas node ports')
    eng.fireAt(outPort.k, 'press', { x: 4, y: 4, w: 12, h: 12 })
    tree = eng.draw()
    eng.fireAt(inPort.k, 'press', { x: 4, y: 4, w: 12, h: 12 })
    tree = eng.draw()
    items = eng.rows('mind-board/items')
    assert.ok(items.find(it => it.id === 'm4')?.links?.includes('m5'), 'Expected new Canvas link persisted in ./items')

    // 3. Switch to Slash-Command Block Notes view (Editor)
    const notesTab = findNode(tree, n => n.label === 'Notes' && n.on?.press !== undefined)
    assert.ok(notesTab, 'Expected Notes view switcher')
    eng.fireAt(notesTab.k, 'press', { x: 8, y: 8, w: 80, h: 30 })
    tree = eng.draw()
    assertNoBadNumbers(tree)

    // Toggle todo checkbox in Editor and verify Markdown persists in ./items
    const todoToggle = findNode(tree, n => n.label === 'Toggle "Ship responsive mobile layouts"')
    assert.ok(todoToggle, 'Expected interactive Editor todo checkbox')
    eng.fireAt(todoToggle.k, 'press', { x: 4, y: 4, w: 20, h: 20 })
    tree = eng.draw()
    items = eng.rows('mind-board/items')
    assert.ok(items.find(it => it.id === 'm1')?.notes?.includes('- [x] Ship responsive mobile layouts'),
      'Expected Editor todo toggle to persist Markdown into ./items')

    // Keyboard view shortcuts mod+1 / mod+2 / mod+3 work cleanly
    eng.key('mod+1')
    tree = eng.draw()
    assert.ok(findNode(tree, n => n.t === 'entry' && n.label === 'Filter board'), 'Expected mod+1 to return to Kanban view')
    eng.key('mod+2')
    tree = eng.draw()
    assert.ok(findNode(tree, n => n.label === 'Spatial canvas'), 'Expected mod+2 to switch to Mind-Map view')
    eng.key('mod+3')
    tree = eng.draw()
    assert.ok(findNode(tree, n => n.t === 'entry' && n.label === 'Item title'), 'Expected mod+3 to switch to Notes view')
  }
})

if (!process.exitCode) console.log(`\nAll ${passed} QoL Batch 11 Node+WASM tests passed!`)
