#!/usr/bin/env node
// Comprehensive Node unit & integration tests for Wave 2G features running on the real psychoscript WASM stage:
//   #6 Live Embedded Pages (<Embed> + library/start/mission-control.jsx)
//   #7 Drag-and-Drop (kit/dnd.jsx: DragProvider, DropZone, Draggable, useDnd)
//   #8 Rich-Text Block Editor (kit/editor.jsx: Editor, markdownToBlocks, blocksToMarkdown)
//   #9 Infinite Spatial Canvas (kit/canvas.jsx: Canvas, pan/zoom, snap, bezier edges, minimap)
//   #10 Visual Style Studio & Image-to-Style Extractor (screens/style-studio.jsx)
//
// Zero external npm dependencies: runs against dist/stage.wasm (built by `sh packages/stage_lab/build.sh`).
import assert from 'node:assert/strict'
import { files } from './files.mjs'
import { load, Lab } from '../../packages/stage_lab/lab.mjs'

await load()

const NOW = Date.UTC(2026, 11, 23, 9, 41)
const kitsOf = F => Object.fromEntries(
  [...F]
    .filter(([p]) => p.startsWith('kit/'))
    .map(([p, s]) => [p, [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])])
)

function openWasm(F, page, { screen = { width: 1200, height: 800 }, style = 'night', previews = 4 } = {}) {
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
  lab.do(1, JSON.stringify({ kits: kitsOf(F), page, style, size: screen, now: NOW, previews }))

  const call = (name, ...args) => {
    const raw = lab.do(5, name, JSON.stringify(args))
    return raw ? JSON.parse(raw) : undefined
  }
  const draw = () => {
    for (let turn = 0; turn < 20; turn++) {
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

function runCheck(F, path) {
  const lab = new Lab(1)
  for (const [p, s] of F) {
    if (p.startsWith('kit/') || p.startsWith('styles/') || p.startsWith('screens/') || p === 'apps/board' || p === 'apps/metronome') {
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
// Static + Runtime stage.check across all new/modified Wave 2G modules
// ============================================================================

test('stage.check passes with 0 problems on all Wave 2G modules', () => {
  const F = files()
  for (const path of [
    'kit/dnd',
    'kit/editor',
    'kit/canvas',
    'kit/controls',
    'screens/style-studio',
    'screens/styles',
    'apps/mission-control',
  ]) {
    const report = runCheck(F, path)
    assert.ok(report.startsWith('The page works.'), `stage.check failed for ${path}:\n${report}`)
  }
})

// ============================================================================
// Feature #6: Live Embedded Pages (<Embed>) + Mission Control
// ============================================================================

test('#6 Embed renders sibling instances with isolated state, shared records, and resize-aware screen', () => {
  const F = files()
  F.set('pages/widget', `
    export const page = { title: 'Widget', icon: 'star', about: 'Counter widget' }
    export default function Widget() {
      const [count, setCount] = useState(0)
      const items = useRecords('shared_items')
      const s = useScreen()
      return (
        <Col>
          <Text>{app.params.slot + ':c=' + count + ',r=' + items.length + ',w=' + s.width + ',narrow=' + s.narrow}</Text>
          <Button label={'inc-' + app.params.slot} onPress={() => { setCount(c => c + 1); items.add({ name: app.params.slot }) }}>Inc</Button>
        </Col>
      )
    }
  `)
  F.set('pages/host', `
    export const page = { title: 'Host', icon: 'layout', about: 'Host dashboard' }
    export default function Host() {
      return (
        <Row>
          <Embed key="a" page="pages/widget" params={{ slot: 'A' }} w={400} h={240} radius="card" border="line" />
          <Embed key="b" page="pages/widget" params={{ slot: 'B' }} w={800} h={240} radius="card" border="line" />
        </Row>
      )
    }
  `)
  const eng = openWasm(F, 'pages/host')
  let tree = eng.draw()
  let txt = allText(tree)
  assert.ok(txt.includes('A:c=0,r=0,w=400,narrow=true'), txt)
  assert.ok(txt.includes('B:c=0,r=0,w=800,narrow=false'), txt)

  const btnA = findNode(tree, n => n.label === 'inc-A')
  assert.ok(btnA, 'Expected inc-A button')
  eng.fireAt(btnA.k, 'press', { x: 4, y: 4, w: 40, h: 30 })
  tree = eng.draw()
  txt = allText(tree)
  assert.ok(txt.includes('A:c=1,r=1,w=400,narrow=true'), txt)
  assert.ok(txt.includes('B:c=0,r=1,w=800,narrow=false'), txt)
})

test('#6 Embed guards against direct self-embedding, indirect cycles, and max-depth=3', () => {
  const F = files()
  F.set('pages/self', `export default () => <Col><Text>self-ok</Text><Embed page="pages/self" h={150} /></Col>`)
  const txtSelf = allText(openWasm(F, 'pages/self').draw())
  assert.ok(txtSelf.includes('self-ok') && txtSelf.includes('circular page reference'), txtSelf)

  F.set('pages/d0', `export default () => <Col><Text>L0</Text><Embed page="pages/d1" h={300} /></Col>`)
  F.set('pages/d1', `export default () => <Col><Text>L1</Text><Embed page="pages/d2" h={260} /></Col>`)
  F.set('pages/d2', `export default () => <Col><Text>L2</Text><Embed page="pages/d3" h={220} /></Col>`)
  F.set('pages/d3', `export default () => <Col><Text>L3</Text><Embed page="pages/d4" h={180} /></Col>`)
  F.set('pages/d4', `export default () => <Text>L4-SHOULD-NOT-SHOW</Text>`)
  const txtDepth = allText(openWasm(F, 'pages/d0').draw())
  assert.ok(txtDepth.includes('L0') && txtDepth.includes('L1') && txtDepth.includes('L2') && txtDepth.includes('L3'))
  assert.ok(!txtDepth.includes('L4-SHOULD-NOT-SHOW'))
  assert.ok(txtDepth.includes('max embed depth (3)'), txtDepth)
})

test('#6 library/start/mission-control.jsx embeds live apps/board and apps/metronome', () => {
  const F = files()
  const eng = openWasm(F, 'apps/mission-control', { screen: { width: 1280, height: 860 } })
  const txt = allText(eng.draw())
  assert.ok(txt.includes('Mission Control'))
  assert.ok(txt.includes('Agree on launch pricing'), 'Expected live embedded Launch Board')
  assert.ok(txt.includes('Metronome'), 'Expected live embedded Metronome panel')
})

// ============================================================================
// Feature #7: First-Class Drag-and-Drop (kit/dnd.jsx)
// ============================================================================

test('#7 dnd pure helpers + interactive Kanban drag reorder, cross-column drop, ghost & mod+arrow keys', () => {
  const F = files()
  F.set('pages/dnd-test', `
    import { DragProvider, DropZone, Draggable, reorderList, moveBetweenLists, computeDropTarget } from 'kit/controls'
    export default function DndTest() {
      const [cols, setCols] = useState({ todo: ['Alpha', 'Beta', 'Gamma'], doing: ['Delta'] })
      const pure = {
        r1: reorderList(['a', 'b', 'c', 'd'], 0, 2),
        r2: reorderList(['a', 'b', 'c'], 2, 0),
        m1: moveBetweenLists({ x: [1, 2], y: [3] }, 'x', 'y', 0, 1),
        t1: computeDropTarget({ dx: 0, dy: 112, index: 0, count: 3, zoneIndex: 0, zoneCount: 2, itemH: 56, colW: 240 }),
        t2: computeDropTarget({ dx: 250, dy: 0, index: 0, count: 3, zoneIndex: 0, zoneCount: 3, itemH: 56, colW: 240 }),
      }
      return (
        <DragProvider onDrop={({ fromZone, toZone, fromIndex, toIndex }) => setCols(prev => moveBetweenLists(prev, fromZone, toZone, fromIndex, toIndex))}>
          <Text>{'PURE:' + JSON.stringify(pure)}</Text>
          <Text>{'STATE:' + JSON.stringify(cols)}</Text>
          <Row gap={12}>
            <DropZone id="todo" order={0} count={cols.todo.length}>
              {cols.todo.map((t, i) => (
                <Draggable key={t} id={t} zone="todo" index={i} label={t} itemH={50} colW={220}>
                  <Text>{t}</Text>
                </Draggable>
              ))}
            </DropZone>
            <DropZone id="doing" order={1} count={cols.doing.length}>
              {cols.doing.map((t, i) => (
                <Draggable key={t} id={t} zone="doing" index={i} label={t} itemH={50} colW={220}>
                  <Text>{t}</Text>
                </Draggable>
              ))}
            </DropZone>
          </Row>
        </DragProvider>
      )
    }
  `)
  const eng = openWasm(F, 'pages/dnd-test')
  let tree = eng.draw()
  const pureLine = allText(tree).split('\n').find(l => l.startsWith('PURE:'))
  const pure = JSON.parse(pureLine.slice(5))
  assert.deepEqual(pure.r1, ['b', 'c', 'a', 'd'])
  assert.deepEqual(pure.r2, ['c', 'a', 'b'])
  assert.deepEqual(pure.m1, { x: [2], y: [3, 1] })
  assert.equal(pure.t1.zoneIndex, 0)
  assert.equal(pure.t1.index, 2)
  assert.equal(pure.t2.zoneIndex, 1)

  // 1. Within-list drag reorder + ghost indicator
  const alpha = findNode(tree, n => n.label === 'Drag Alpha')
  assert.ok(alpha)
  eng.fireAt(alpha.k, 'drag', { x: 20, y: 20, dx: 0, dy: 0, w: 200, h: 50, phase: 'start' })
  eng.fireAt(alpha.k, 'drag', { x: 20, y: 120, dx: 0, dy: 100, w: 200, h: 50, phase: 'move' })
  tree = eng.draw()
  assert.ok(allText(tree).includes('Moving "Alpha"'), 'Expected active drag ghost indicator')
  eng.fireAt(alpha.k, 'drag', { x: 20, y: 120, dx: 0, dy: 100, w: 200, h: 50, phase: 'end' })
  tree = eng.draw()
  assert.ok(allText(tree).includes('STATE:{"todo":["Beta","Gamma","Alpha"],"doing":["Delta"]}'), allText(tree))

  // 2. Cross-column drag drop
  const beta = findNode(tree, n => n.label === 'Drag Beta')
  eng.fireAt(beta.k, 'drag', { x: 20, y: 20, dx: 0, dy: 0, w: 200, h: 50, phase: 'start' })
  eng.fireAt(beta.k, 'drag', { x: 260, y: 20, dx: 240, dy: 0, w: 200, h: 50, phase: 'move' })
  eng.fireAt(beta.k, 'drag', { x: 260, y: 20, dx: 240, dy: 0, w: 200, h: 50, phase: 'end' })
  tree = eng.draw()
  assert.ok(allText(tree).includes('STATE:{"todo":["Gamma","Alpha"],"doing":["Beta","Delta"]}'), allText(tree))

  // 3. Keyboard reorder (mod+down, mod+left, mod+up, mod+right)
  eng.key('mod+down')
  tree = eng.draw()
  assert.ok(allText(tree).includes('STATE:{"todo":["Gamma","Alpha"],"doing":["Delta","Beta"]}'), allText(tree))
  eng.key('mod+left')
  tree = eng.draw()
  assert.ok(allText(tree).includes('STATE:{"todo":["Gamma","Beta","Alpha"],"doing":["Delta"]}'), allText(tree))
  eng.key('mod+up')
  tree = eng.draw()
  assert.ok(allText(tree).includes('STATE:{"todo":["Beta","Gamma","Alpha"],"doing":["Delta"]}'), allText(tree))
  eng.key('mod+right')
  tree = eng.draw()
  assert.ok(allText(tree).includes('STATE:{"todo":["Gamma","Alpha"],"doing":["Beta","Delta"]}'), allText(tree))
})

// ============================================================================
// Feature #8: Rich-Text / Block Editor (kit/editor.jsx)
// ============================================================================

test('#8 Editor markdownToBlocks <-> blocksToMarkdown round-trip + slash palette + todo + inline toolbar', () => {
  const F = files()
  F.set('pages/editor-test', `
    import { Editor, markdownToBlocks, blocksToMarkdown, applyInlineFormat, filterSlashCommands } from 'kit/controls'
    const SAMPLE = [
      '# Launch Plan', '', '## Goals', '', '### Details', '',
      'Ship **fast** with *confidence* and \`zero\` regressions.', '',
      '- First bullet', '- Second bullet', '',
      '1. Step one', '2. Step two', '',
      '- [ ] Write docs', '- [x] Run tests', '',
      '> Make it work, make it right, make it fast.', '',
      '\`\`\`js', 'const x = 1', 'console.log(x)', '\`\`\`', '',
      '---',
    ].join('\\n')
    export default function EditorTest() {
      const [md, setMd] = useState('# Hello\\n\\n- [ ] Ship it')
      const parsed = markdownToBlocks(SAMPLE)
      const round = blocksToMarkdown(parsed)
      const check = {
        types: parsed.map(b => b.type),
        todo0: parsed[8].checked,
        todo1: parsed[9].checked,
        codeLang: parsed[11].lang,
        codeText: parsed[11].text,
        exact: round === SAMPLE,
        bold: applyInlineFormat('hello', 'bold'),
        unbold: applyInlineFormat('**hello**', 'bold'),
        italic: applyInlineFormat('note', 'italic'),
        code: applyInlineFormat('x + 1', 'code'),
        link: applyInlineFormat('Vampi', 'link', 'https://vampi.dev'),
        slashAll: filterSlashCommands('').length,
        slashTodo: filterSlashCommands('/to').map(c => c.type),
      }
      return (
        <Col>
          <Text>{'CHECK:' + JSON.stringify(check)}</Text>
          <Text>{'MD:' + JSON.stringify(md)}</Text>
          <Editor value={md} onChange={setMd} />
        </Col>
      )
    }
  `)
  const eng = openWasm(F, 'pages/editor-test')
  let tree = eng.draw()
  const check = JSON.parse(allText(tree).split('\n').find(l => l.startsWith('CHECK:')).slice(6))
  assert.deepEqual(
    check.types,
    ['h1', 'h2', 'h3', 'paragraph', 'bullet', 'bullet', 'numbered', 'numbered', 'todo', 'todo', 'quote', 'code', 'divider']
  )
  assert.equal(check.todo0, false)
  assert.equal(check.todo1, true)
  assert.equal(check.codeLang, 'js')
  assert.equal(check.codeText, 'const x = 1\nconsole.log(x)')
  assert.equal(check.exact, true, 'Markdown round-trip should match verbatim')
  assert.equal(check.bold, '**hello**')
  assert.equal(check.unbold, 'hello')
  assert.equal(check.italic, '*note*')
  assert.equal(check.code, '`x + 1`')
  assert.equal(check.link, '[Vampi](https://vampi.dev)')
  assert.equal(check.slashAll, 10)
  assert.ok(check.slashTodo.includes('todo'))

  // Toggle interactive todo checkbox
  const todoCheck = findNode(tree, n => n.label === 'Toggle "Ship it"')
  assert.ok(todoCheck)
  eng.fireAt(todoCheck.k, 'press', { x: 4, y: 4, w: 20, h: 20 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('MD:"# Hello\\n\\n- [x] Ship it"'), allText(tree))

  // Type '/qu' into block 1 to open slash palette and convert to Quote
  const h1Entry = findNode(tree, n => n.t === 'entry' && n.value === 'Hello')
  assert.ok(h1Entry)
  eng.fireAt(h1Entry.k, 'change', '/qu')
  tree = eng.draw()
  const quoteCmd = findNode(tree, n => n.label === 'Turn into Quote')
  assert.ok(quoteCmd, 'Expected SlashPalette with Quote command')
  eng.fireAt(quoteCmd.k, 'press', { x: 10, y: 10, w: 120, h: 30 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('MD:"> \\n\\n- [x] Ship it"'), allText(tree))

  // Click Bold in inline formatting toolbar
  const boldBtn = findNode(tree, n => n.label === 'Bold')
  assert.ok(boldBtn)
  eng.fireAt(boldBtn.k, 'press', { x: 4, y: 4, w: 24, h: 24 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('**bold**'), allText(tree))
})

// ============================================================================
// Feature #9: Infinite Spatial Canvas & Node Graph (kit/canvas.jsx)
// ============================================================================

test('#9 Canvas geometry + pan, wheel/button zoom clamping (0.25x-3x), snap drag, connect, add, minimap', () => {
  const F = files()
  F.set('pages/canvas-test', `
    import { Canvas, clampZoom, snapToGrid, screenToWorld, worldToScreen, zoomAtPoint, bezierEdgePath } from 'kit/canvas'
    export default function CanvasTest() {
      const [nodes, setNodes] = useState([
        { id: 'n1', title: 'Input', x: 40, y: 60 },
        { id: 'n2', title: 'Output', x: 320, y: 140 },
      ])
      const [edges, setEdges] = useState([{ id: 'e1', from: 'n1', to: 'n2' }])
      const [sel, setSel] = useState(null)
      const vp = { x: 100, y: -40, zoom: 2 }
      const wPt = screenToWorld(260, 120, vp)
      const zVp = zoomAtPoint(vp, 1.25, 260, 120)
      const pure = {
        lo: clampZoom(0.05), hi: clampZoom(10), mid: clampZoom(1.5),
        s1: snapToGrid(29, 20), s2: snapToGrid(31, 20),
        wPt, sPt: worldToScreen(wPt.x, wPt.y, vp),
        zZoom: zVp.zoom, zBack: worldToScreen(wPt.x, wPt.y, zVp),
        d: bezierEdgePath(100, 50, 320, 150),
      }
      return (
        <Col>
          <Text>{'PURE:' + JSON.stringify(pure)}</Text>
          <Text>{'GRAPH:' + JSON.stringify({ nodes: nodes.map(n => [n.id, n.x, n.y]), edges: edges.length, sel })}</Text>
          <Canvas
            nodes={nodes}
            edges={edges}
            selectedId={sel}
            onSelect={setSel}
            onNodesChange={setNodes}
            onAddNode={({ x, y }) => setNodes(prev => [...prev, { id: 'n' + (prev.length + 1), title: 'New', x, y }])}
            onConnect={({ from, to }) => setEdges(prev => [...prev, { id: 'e' + (prev.length + 1), from, to }])}
            grid={20}
            h={480}
          />
        </Col>
      )
    }
  `)
  const eng = openWasm(F, 'pages/canvas-test', { screen: { width: 1000, height: 700 } })
  let tree = eng.draw()
  const pure = JSON.parse(allText(tree).split('\n').find(l => l.startsWith('PURE:')).slice(5))
  assert.equal(pure.lo, 0.25)
  assert.equal(pure.hi, 3)
  assert.equal(pure.mid, 1.5)
  assert.equal(pure.s1, 20)
  assert.equal(pure.s2, 40)
  assert.deepEqual(pure.wPt, { x: 80, y: 80 })
  assert.deepEqual(pure.sPt, { x: 260, y: 120 })
  assert.equal(pure.zZoom, 2.5)
  assert.ok(Math.abs(pure.zBack.x - 260) < 1e-6 && Math.abs(pure.zBack.y - 120) < 1e-6)
  assert.ok(pure.d.startsWith('M100 50 C') && pure.d.endsWith('320 150'))

  assert.ok(findNode(tree, n => n.label === 'Canvas minimap'), 'Expected minimap')
  assert.ok(collectNodes(tree).some(n => n.t === 'path' && String(n.d).includes(' C')), 'Expected cubic bezier edge path')

  // Snap-to-grid node drag: n1 (40,60) + (33,14) -> snapped to (80,80)
  const n1 = findNode(tree, n => n.label === 'Node Input')
  eng.fireAt(n1.k, 'drag', { x: 10, y: 10, dx: 0, dy: 0, w: 180, h: 74, phase: 'start' })
  eng.fireAt(n1.k, 'drag', { x: 43, y: 24, dx: 33, dy: 14, w: 180, h: 74, phase: 'end' })
  tree = eng.draw()
  assert.ok(allText(tree).includes('"nodes":[["n1",80,80],["n2",320,140]]') && allText(tree).includes('"sel":"n1"'), allText(tree))

  // Zoom clamping via buttons & wheel
  const zoomIn = findNode(tree, n => n.label === 'Zoom in')
  for (let i = 0; i < 12; i++) eng.fireAt(zoomIn.k, 'press', { x: 4, y: 4, w: 28, h: 28 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('300%'), 'Expected zoom clamped at 300%')

  const surface = findNode(tree, n => n.label === 'Spatial canvas')
  for (let i = 0; i < 20; i++) eng.fireAt(surface.k, 'wheel', { dx: 0, dy: 400, zoom: 0.5, x: 400, y: 240, w: 960, h: 480 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('25%'), 'Expected zoom clamped at 25%')

  // Add node + connect ports
  const addBtn = findNode(tree, n => n.t === 'row' && allText(n) === 'Node')
  eng.fireAt(addBtn.k, 'press', { x: 4, y: 4, w: 60, h: 28 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('"n3"'))

  const outPort = findNode(tree, n => n.label === 'Connect from Output')
  const inPort = findNode(tree, n => n.label === 'Connect into New')
  eng.fireAt(outPort.k, 'press', { x: 4, y: 4, w: 12, h: 12 })
  tree = eng.draw()
  eng.fireAt(inPort.k, 'press', { x: 4, y: 4, w: 12, h: 12 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('"edges":2'), 'Expected new edge after connecting ports')
})

// ============================================================================
// Feature #10: Visual Style Studio & Image-to-Style Extractor
// ============================================================================

test('#10 Image-to-Style Extractor (median-cut + k-means, WCAG pairing, deterministic source) & Studio UI', () => {
  const F = files()
  F.set('pages/extractor-test', `
    import { extractPaletteFromPixels, parseHexPalette, wcagContrast, autoPairContrast, paletteToStyleTokens, generateStyleSource } from 'screens/style-studio'
    export default function ExtractorTest() {
      const rgba = []
      for (let i = 0; i < 60; i++) rgba.push(14, 20, 34, 255)
      for (let i = 0; i < 30; i++) rgba.push(240, 92, 66, 255)
      for (let i = 0; i < 20; i++) rgba.push(238, 242, 248, 255)
      for (let i = 0; i < 40; i++) rgba.push(0, 255, 0, 0)
      const centroids = extractPaletteFromPixels(rgba, 3)
      const parsedHexes = parseHexPalette('bg: #112, accent: #FF0055, dup: #ff0055')
      const darkTokens = paletteToStyleTokens(centroids, { mode: 'dark' })
      const lightTokens = paletteToStyleTokens(centroids, { mode: 'light' })
      const srcA = generateStyleSource('Coral Harbor', { title: 'Coral Harbor', about: 'Navy and coral' }, darkTokens)
      const srcB = generateStyleSource('Coral Harbor', { title: 'Coral Harbor', about: 'Navy and coral' }, darkTokens)
      const out = {
        centroidHexes: centroids.map(c => c.hex),
        parsedHexes,
        darkTextC: wcagContrast(darkTokens.colors.text, darkTokens.colors.bg),
        darkOnAccentC: wcagContrast(darkTokens.colors.onAccent, darkTokens.colors.accent),
        darkMutedC: wcagContrast(darkTokens.colors.muted, darkTokens.colors.bg),
        lightTextC: wcagContrast(lightTokens.colors.text, lightTokens.colors.bg),
        lightOnAccentC: wcagContrast(lightTokens.colors.onAccent, lightTokens.colors.accent),
        autoDarkC: wcagContrast(autoPairContrast('#0e1422', '#1a2030', 4.5), '#0e1422'),
        darkTokens,
        deterministic: srcA === srcB,
        srcA,
      }
      return <Text>{'EXTRACTED:' + JSON.stringify(out)}</Text>
    }
  `)
  const exTree = openWasm(F, 'pages/extractor-test').draw()
  const ex = JSON.parse(allText(exTree).split('\n').find(l => l.startsWith('EXTRACTED:')).slice(10))

  assert.equal(ex.centroidHexes[0], '#0e1422')
  assert.ok(ex.centroidHexes.includes('#f05c42'))
  assert.ok(ex.centroidHexes.includes('#eef2f8'))
  assert.deepEqual(ex.parsedHexes, ['#111122', '#ff0055'])
  assert.ok(ex.darkTextC >= 4.5 && ex.darkOnAccentC >= 4.5 && ex.darkMutedC >= 4.5)
  assert.ok(ex.lightTextC >= 4.5 && ex.lightOnAccentC >= 4.5 && ex.autoDarkC >= 4.5)
  for (const k of ['bg', 'surface', 'raised', 'line', 'text', 'muted', 'accent', 'onAccent', 'good', 'warn', 'bad']) {
    assert.match(ex.darkTokens.colors[k], /^#[0-9a-f]{6}$/)
  }
  assert.equal(ex.deterministic, true)
  assert.ok(ex.srcA.includes('export const style = {'))

  // Verify the generated styles/coral-harbor.jsx actually compiles and renders as a live style!
  const F2 = files()
  F2.set('styles/coral-harbor', ex.srcA)
  const styled = openWasm(F2, 'apps/board', { style: 'coral-harbor' }).draw()
  assert.ok(styled.bg.startsWith(ex.darkTokens.colors.bg), `Expected bg ${ex.darkTokens.colors.bg}, got ${styled.bg}`)

  // Verify screens/styles links cleanly to Style Studio
  const stylesEng = openWasm(F, 'screens/styles', { screen: { width: 1280, height: 800 } })
  const stylesTree = stylesEng.draw()
  const studioBtn = findNode(stylesTree, n => n.t === 'row' && allText(n) === 'Style Studio')
  assert.ok(studioBtn, 'Expected Style Studio link on screens/styles')
  stylesEng.fireAt(studioBtn.k, 'press', { x: 10, y: 10, w: 120, h: 34 })
  assert.ok(stylesEng.acts().some(a => a.app === 'open' && a.args[0] === 'screens/style-studio'))

  // Verify interactive Style Studio UI: Extract preset, switch Home/Chat/Settings previews, Save & Apply
  const eng = openWasm(F, 'screens/style-studio', { screen: { width: 1280, height: 860 } })
  let tree = eng.draw()
  assert.ok(allText(tree).includes('Style Studio'))
  const extractTab = findNode(tree, n => n.label === 'Extract')
  eng.fireAt(extractTab.k, 'press', { x: 10, y: 10, w: 80, h: 32 })
  tree = eng.draw()
  const sunsetBtn = findNode(tree, n => n.t === 'row' && allText(n) === 'Sunset Coast')
  eng.fireAt(sunsetBtn.k, 'press', { x: 10, y: 10, w: 100, h: 30 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('Quantized'), allText(tree))

  for (const label of ['Chat', 'Settings', 'Home']) {
    const pTab = findNode(tree, n => n.label === label)
    assert.ok(pTab, `Expected preview tab ${label}`)
    eng.fireAt(pTab.k, 'press', { x: 10, y: 10, w: 70, h: 28 })
    tree = eng.draw()
  }

  const saveBtn = findNode(tree, n => n.t === 'row' && allText(n) === 'Save & Apply')
  eng.fireAt(saveBtn.k, 'press', { x: 10, y: 10, w: 110, h: 30 })
  tree = eng.draw()
  const styleRows = eng.rows('styles')
  assert.ok(styleRows.some(s => s.id === 'sunset-coast' && s.own === true), 'Expected saved style in styles records')
  assert.ok(eng.acts().some(a => a.app === 'setStyle' && a.args[0] === 'sunset-coast'), 'Expected setStyle act')
})

if (!process.exitCode) console.log(`\nAll ${passed} Wave 2G Node+WASM tests passed!`)
