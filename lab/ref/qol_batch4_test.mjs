#!/usr/bin/env node
// Node+WASM verification tests for QoL Batch 4 (Rounds 16-20):
//   Round 16: screens/settings-data.jsx (Import/Export + Off-site encrypted backups)
//   Round 17: screens/settings-devices.jsx (Shared pages + Remote access)
//   Round 18: screens/settings-automations.jsx (filter pills + reactive triggers)
//             screens/settings-about.jsx (Background service & Audio + NeuTTS Mini 1)
//   Round 19: kit/editor.jsx (Undo/Redo, word/char/reading-time footer, Shift+Enter soft break)
//             kit/canvas.jsx (zoom badge/reset, +/-/0/Delete/Backspace shortcuts, Auto-arrange grid)
//             kit/dnd.jsx (Escape cancel drag, ARIA announcements, drop-position indicator)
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

function openWasm(F, page, { screen = { width: 1200, height: 800 }, style = 'night', previews = 4, records = null } = {}) {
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
    acts: () => call('take') ?? [],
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
    if (p.startsWith('kit/') || p.startsWith('styles/') || p.startsWith('screens/')) {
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
// 0. Static + Runtime stage.check across every modified screen & kit module
// ============================================================================

test('stage.check passes with 0 problems on all Batch 4 screens and kit modules', () => {
  const F = files()
  for (const path of [
    'screens/settings-data',
    'screens/settings-devices',
    'screens/settings-automations',
    'screens/settings-about',
    'kit/editor',
    'kit/canvas',
    'kit/dnd',
    'kit/controls',
  ]) {
    const report = runCheck(F, path)
    assert.ok(report.startsWith('The page works.'), `stage.check failed for ${path}:\n${report}`)
  }
})

// ============================================================================
// Round 16: Settings -> Data (Import/Export & Off-site Encrypted Backups)
// ============================================================================

test('Round 16: Settings Data renders Import/Export, calls app.do(import), 1-click export, and VAMPIBK1 card', () => {
  const F = files()
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/settings-data', { screen: size })
    let tree = eng.draw()
    const txt = allText(tree)
    assert.ok(txt.includes('Import & Export'), 'Expected Import & Export section')
    assert.ok(txt.includes('Off-site encrypted backups'), 'Expected Off-site encrypted backups section')
    assert.ok(txt.includes('VAMPIBK1'), 'Expected VAMPIBK1 encryption badge')
    assert.ok(txt.includes('ChaCha20-Poly1305'), 'Expected ChaCha20-Poly1305 details')
    assert.ok(txt.includes('S3 / R2 / Backblaze B2'), 'Expected S3/R2/B2 target')
    assert.ok(txt.includes('Cloud Folder'), 'Expected Cloud Folder target')
    assert.ok(txt.includes('Git Remote'), 'Expected Git Remote target')

    // Change target kind, switch format to JSON, paste data, and submit import
    const kindEntry = findNode(tree, n => n.t === 'entry' && n.label === 'Target kind')
    assert.ok(kindEntry, 'Expected Target kind entry')
    eng.fireAt(kindEntry.k, 'change', 'tasks')
    tree = eng.draw()

    const jsonChoice = findNode(tree, n => n.label === 'JSON')
    assert.ok(jsonChoice, 'Expected JSON format choice')
    eng.fireAt(jsonChoice.k, 'press', { x: 4, y: 4, w: 40, h: 28 })
    tree = eng.draw()
    assert.ok(allText(tree).includes('/api/export/tasks?format=json'), 'Expected live export URL')

    const pasteEntry = findNode(tree, n => n.t === 'entry' && n.label === 'Paste import data')
    assert.ok(pasteEntry, 'Expected Paste import data entry')
    const payload = '[{"id":"t1","title":"Ship batch 4"}]'
    eng.fireAt(pasteEntry.k, 'change', payload)
    tree = eng.draw()

    const importBtn = findNode(tree, n => n.t === 'row' && allText(n) === 'Import data')
    assert.ok(importBtn, 'Expected Import data button')
    eng.fireAt(importBtn.k, 'press', { x: 4, y: 4, w: 90, h: 32 })
    tree = eng.draw()

    const acts = eng.acts()
    assert.ok(
      acts.some(a => a.app === 'do' && a.args[0] === 'import' && a.args[1]?.kind === 'tasks' && a.args[1]?.format === 'json' && a.args[1]?.data === payload),
      `Expected app.do('import', ...) act, got: ${JSON.stringify(acts)}`
    )
    assert.ok(allText(tree).includes('Imported JSON data into "tasks".'), 'Expected inline import feedback')

    // 1-click export link
    const expBtn = findNode(tree, n => n.label === 'Export tasks as CSV')
    assert.ok(expBtn, 'Expected 1-click CSV export button')
    eng.fireAt(expBtn.k, 'press', { x: 4, y: 4, w: 90, h: 32 })
    const expActs = eng.acts()
    assert.ok(
      expActs.some(a => a.app === 'link' && String(a.args[0]).includes('/api/export/tasks?format=csv')),
      `Expected export link act, got: ${JSON.stringify(expActs)}`
    )
  }
})

// ============================================================================
// Round 17: Settings -> Devices (Shared Pages & Remote Access)
// ============================================================================

test('Round 17: Settings Devices lists active shares with revoke_share Trusted button and Remote access card', () => {
  const F = files()
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/settings-devices', { screen: size })
    const tree = eng.draw()
    const txt = allText(tree)
    assert.ok(txt.includes('Shared pages'), 'Expected Shared pages section')
    assert.ok(txt.includes('Alex') && txt.includes('Launch board') && txt.includes('Can edit'), 'Expected Alex edit share')
    assert.ok(txt.includes('Sam') && txt.includes('Reading list') && txt.includes('Read-only'), 'Expected Sam read-only share')

    const trustedNodes = collectNodes(tree).filter(n => n.t === 'trusted')
    assert.ok(
      trustedNodes.some(n => n.do?.revoke_share === 'sh-1' && n.kind === 'danger'),
      `Expected Trusted revoke_share for sh-1, got: ${JSON.stringify(trustedNodes)}`
    )
    assert.ok(
      trustedNodes.some(n => n.do?.revoke_share === 'sh-2' && n.kind === 'danger'),
      'Expected Trusted revoke_share for sh-2'
    )

    assert.ok(txt.includes('Remote access'), 'Expected Remote access card')
    assert.ok(txt.includes('vampi --listen 0.0.0.0 --port 1897 --pair'), 'Expected vampi --listen command')
    assert.ok(txt.includes('tailscale serve --bg 1897'), 'Expected tailscale serve command')
  }
})

// ============================================================================
// Round 18: Settings -> Automations & About
// ============================================================================

test('Round 18a: Settings Automations filter pills separate Schedules, Feeds, and reactive Triggers with bolt icon', () => {
  const F = files()
  const eng = openWasm(F, 'screens/settings-automations', { screen: { width: 1200, height: 800 } })
  let tree = eng.draw()
  let txt = allText(tree)
  assert.ok(txt.includes('Morning brief') && txt.includes('Deploy log') && txt.includes('Flag urgent tasks'))

  // Switch filter to Triggers
  const trigPill = findNode(tree, n => n.label === 'Triggers')
  assert.ok(trigPill, 'Expected Triggers filter pill')
  eng.fireAt(trigPill.k, 'press', { x: 4, y: 4, w: 60, h: 28 })
  tree = eng.draw()
  txt = allText(tree)
  assert.ok(txt.includes('Flag urgent tasks'), 'Expected trigger in Triggers filter')
  assert.ok(txt.includes('Trigger'), 'Expected Trigger badge')
  assert.ok(!txt.includes('Morning brief'), 'Schedules should be hidden under Triggers filter')
  assert.ok(!txt.includes('Deploy log'), 'Feeds should be hidden under Triggers filter')
  assert.ok(collectNodes(tree).some(n => n.t === 'icon' && n.name === 'bolt'), 'Expected bolt icon for reactive trigger')

  // Switch filter to Feeds
  const feedPill = findNode(tree, n => n.label === 'Feeds')
  eng.fireAt(feedPill.k, 'press', { x: 4, y: 4, w: 60, h: 28 })
  tree = eng.draw()
  txt = allText(tree)
  assert.ok(txt.includes('Deploy log') && !txt.includes('Flag urgent tasks') && !txt.includes('Morning brief'))

  // Switch filter to Schedules
  const schedPill = findNode(tree, n => n.label === 'Schedules')
  eng.fireAt(schedPill.k, 'press', { x: 4, y: 4, w: 60, h: 28 })
  tree = eng.draw()
  txt = allText(tree)
  assert.ok(txt.includes('Morning brief') && !txt.includes('Flag urgent tasks') && !txt.includes('Deploy log'))
})

test('Round 18b: Settings About renders Background service & Audio with daemon, update, and NeuTTS Mini 1 commands', () => {
  const F = files()
  const eng = openWasm(F, 'screens/settings-about', { screen: { width: 1200, height: 800 } })
  const tree = eng.draw()
  const txt = allText(tree)
  assert.ok(txt.includes('Background service & Audio'), 'Expected Background service & Audio section')
  assert.ok(txt.includes('vampi --daemon enable'), 'Expected daemon enable command')
  assert.ok(txt.includes('vampi --daemon status'), 'Expected daemon status command')
  assert.ok(txt.includes('vampi --update'), 'Expected self-update command')
  assert.ok(txt.includes('neuphonic/neutts-mini-1'), 'Expected NeuTTS Mini 1 reference')
  assert.ok(txt.includes('neutts-mini-1-q8_0.gguf'), 'Expected NeuTTS GGUF file path')

  const copyBtns = collectNodes(tree).filter(n => n.label === 'Copy')
  assert.ok(copyBtns.length >= 4, `Expected 1-click copy buttons for CLI commands, got ${copyBtns.length}`)
  eng.fireAt(copyBtns[copyBtns.length - 1].k, 'press', { x: 4, y: 4, w: 28, h: 28 })
  const acts = eng.acts()
  assert.ok(
    acts.some(a => a.app === 'copy' && String(a.args[0]).includes('neuphonic/neutts-mini-1')),
    `Expected NeuTTS setup command copied, got: ${JSON.stringify(acts)}`
  )
})

// ============================================================================
// Round 19: Malleable Kit Ergonomics (Editor, Canvas, DnD)
// ============================================================================

test('Round 19a: kit/editor Undo/Redo (mod+z / mod+shift+z + buttons), word/char/reading-time footer, and Shift+Enter', () => {
  const F = files()
  F.set('pages/editor-qol', `
    import { Editor, editorStats, insertSoftBreak } from 'kit/editor'
    export default function EditorQol() {
      const [md, setMd] = useState('Hello world')
      const statsSample = editorStats([{ id: '1', type: 'paragraph', text: 'One two three four' }, { id: '2', type: 'divider', text: '' }])
      return (
        <Col>
          <Text>{'STATS:' + JSON.stringify(statsSample)}</Text>
          <Text>{'SOFT:' + JSON.stringify(insertSoftBreak('line one'))}</Text>
          <Text>{'MD:' + JSON.stringify(md)}</Text>
          <Editor value={md} onChange={setMd} />
        </Col>
      )
    }
  `)
  const eng = openWasm(F, 'pages/editor-qol')
  let tree = eng.draw()
  let txt = allText(tree)
  assert.ok(txt.includes('STATS:{"words":4,"chars":18,"blocks":2,"minutes":1,"readTime":"1 min read"}'), txt)
  assert.ok(txt.includes('SOFT:"line one\\n"'), txt)
  assert.ok(txt.includes('2 words') && txt.includes('11 chars') && txt.includes('1 min read'), txt)

  // Edit text -> updates word/char count and pushes onto Undo history
  const entry = findNode(tree, n => n.t === 'entry' && n.value === 'Hello world')
  assert.ok(entry)
  eng.fireAt(entry.k, 'change', 'Hello brave new world')
  tree = eng.draw()
  txt = allText(tree)
  assert.ok(txt.includes('4 words') && txt.includes('21 chars'), txt)
  assert.ok(txt.includes('MD:"Hello brave new world"'), txt)

  // Shift+Enter inserts soft newline inside active block
  eng.key('shift+enter')
  tree = eng.draw()
  txt = allText(tree)
  assert.ok(txt.includes('MD:"Hello brave new world\\n"'), txt)
  const multiEntry = findNode(tree, n => n.t === 'entry' && n.value === 'Hello brave new world\n')
  assert.ok(multiEntry && multiEntry.lines >= 2, 'Expected multiline Entry after Shift+Enter')

  // Undo via mod+z restores pre-soft-break text
  eng.key('mod+z')
  tree = eng.draw()
  assert.ok(allText(tree).includes('MD:"Hello brave new world"'), allText(tree))

  // Undo via toolbar button restores original text
  const undoBtn = findNode(tree, n => n.label === 'Undo')
  assert.ok(undoBtn)
  eng.fireAt(undoBtn.k, 'press', { x: 4, y: 4, w: 28, h: 28 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('MD:"Hello world"'), allText(tree))

  // Redo via mod+shift+z re-applies edited text
  eng.key('mod+shift+z')
  tree = eng.draw()
  assert.ok(allText(tree).includes('MD:"Hello brave new world"'), allText(tree))

  // Redo via toolbar button re-applies soft break
  const redoBtn = findNode(tree, n => n.label === 'Redo')
  assert.ok(redoBtn)
  eng.fireAt(redoBtn.k, 'press', { x: 4, y: 4, w: 28, h: 28 })
  tree = eng.draw()
  assert.ok(allText(tree).includes('MD:"Hello brave new world\\n"'), allText(tree))
})

test('Round 19b: kit/canvas zoom badge/reset, +/-/0/Delete/Backspace shortcuts, and Auto-arrange grid', () => {
  const F = files()
  F.set('pages/canvas-qol', `
    import { Canvas, autoArrangeGrid } from 'kit/canvas'
    export default function CanvasQol() {
      const [nodes, setNodes] = useState([
        { id: 'n1', title: 'Alpha', x: 500, y: 310 },
        { id: 'n2', title: 'Beta', x: 15, y: 420 },
        { id: 'n3', title: 'Gamma', x: 290, y: 18 },
        { id: 'n4', title: 'Delta', x: 110, y: 205 },
      ])
      const [sel, setSel] = useState('n2')
      const previewGrid = autoArrangeGrid([{ id: 'a', x: 9, y: 9 }, { id: 'b', x: 9, y: 9 }], { cols: 2, grid: 20 })
      return (
        <Col>
          <Text>{'GRID:' + JSON.stringify(previewGrid.map(n => [n.id, n.x, n.y]))}</Text>
          <Text>{'NODES:' + JSON.stringify(nodes.map(n => [n.id, n.x, n.y]))}</Text>
          <Text>{'SEL:' + String(sel)}</Text>
          <Canvas
            nodes={nodes}
            selectedId={sel}
            onSelect={setSel}
            onNodesChange={setNodes}
            onDeleteNode={id => setNodes(prev => prev.filter(n => n.id !== id))}
            grid={20}
            h={480}
          />
        </Col>
      )
    }
  `)
  const eng = openWasm(F, 'pages/canvas-qol', { screen: { width: 1000, height: 700 } })
  let tree = eng.draw()
  assert.ok(allText(tree).includes('GRID:[["a",40,40],["b",280,40]]'), allText(tree))
  assert.ok(allText(tree).includes('100%'), 'Expected live 100% zoom badge')

  // + zooms in, - zooms out, 0 resets view to 100%
  eng.key('+')
  tree = eng.draw()
  assert.ok(allText(tree).includes('125%'), allText(tree))
  eng.key('-')
  tree = eng.draw()
  assert.ok(allText(tree).includes('100%'), allText(tree))
  eng.key('+')
  eng.key('+')
  tree = eng.draw()
  assert.ok(allText(tree).includes('156%'), allText(tree))
  eng.key('0')
  tree = eng.draw()
  assert.ok(allText(tree).includes('100%'), 'Expected 0 shortcut to reset zoom to 100%')

  // Click Auto-arrange grid button
  const arrangeBtn = findNode(tree, n => n.label === 'Auto-arrange grid')
  assert.ok(arrangeBtn, 'Expected Auto-arrange grid button')
  eng.fireAt(arrangeBtn.k, 'press', { x: 4, y: 4, w: 28, h: 28 })
  tree = eng.draw()
  assert.ok(
    allText(tree).includes('NODES:[["n1",40,40],["n2",280,40],["n3",40,180],["n4",280,180]]'),
    allText(tree)
  )

  // Delete key removes selected node n2 via onDeleteNode
  eng.key('delete')
  tree = eng.draw()
  assert.ok(!allText(tree).includes('"n2"'), 'Expected Delete key to remove selected node n2')
  assert.ok(allText(tree).includes('SEL:null'), allText(tree))

  // Select n3 and press Backspace to remove it too
  const n3 = findNode(tree, n => n.label === 'Node Gamma')
  assert.ok(n3)
  eng.fireAt(n3.k, 'press', { x: 10, y: 10, w: 180, h: 74 })
  tree = eng.draw()
  eng.key('backspace')
  tree = eng.draw()
  assert.ok(!allText(tree).includes('"n3"'), 'Expected Backspace key to remove selected node n3')
})

test('Round 19c: kit/dnd Escape cancels drag cleanly, announces ARIA labels, and renders drop-position indicator', () => {
  const F = files()
  F.set('pages/dnd-qol', `
    import { DragProvider, DropZone, Draggable, moveBetweenLists, dragAnnouncement } from 'kit/dnd'
    export default function DndQol() {
      const [cols, setCols] = useState({ todo: ['Alpha', 'Beta', 'Gamma'], doing: ['Delta'] })
      const sampleAnn = dragAnnouncement({ id: 'a', label: 'Task A' }, 'doing', 1)
      return (
        <DragProvider group="qol4" onDrop={({ fromZone, toZone, fromIndex, toIndex }) => setCols(prev => moveBetweenLists(prev, fromZone, toZone, fromIndex, toIndex))}>
          <Text>{'ANN:' + sampleAnn}</Text>
          <Text>{'STATE:' + JSON.stringify(cols)}</Text>
          <Row gap={12}>
            <DropZone id="todo" group="qol4" order={0} count={cols.todo.length}>
              {cols.todo.map((t, i) => (
                <Draggable key={t} id={t} group="qol4" zone="todo" index={i} label={t} itemH={50} colW={220}>
                  <Text>{t}</Text>
                </Draggable>
              ))}
            </DropZone>
            <DropZone id="doing" group="qol4" order={1} count={cols.doing.length}>
              {cols.doing.map((t, i) => (
                <Draggable key={t} id={t} group="qol4" zone="doing" index={i} label={t} itemH={50} colW={220}>
                  <Text>{t}</Text>
                </Draggable>
              ))}
            </DropZone>
          </Row>
        </DragProvider>
      )
    }
  `)
  const eng = openWasm(F, 'pages/dnd-qol')
  let tree = eng.draw()
  assert.ok(allText(tree).includes('ANN:Dragging Task A — drop on doing #2 or press Escape to cancel'), allText(tree))

  // Start dragging Alpha toward Gamma
  const alpha = findNode(tree, n => n.label === 'Drag Alpha')
  assert.ok(alpha)
  eng.fireAt(alpha.k, 'drag', { x: 20, y: 20, dx: 0, dy: 0, w: 200, h: 50, phase: 'start' })
  eng.fireAt(alpha.k, 'drag', { x: 20, y: 120, dx: 0, dy: 100, w: 200, h: 50, phase: 'move' })
  tree = eng.draw()

  // Verify accessible ARIA announcement & drop-position indicator during drag
  const ghostNode = findNode(tree, n => String(n.label ?? '').includes('Dragging Alpha — drop on todo #3 or press Escape to cancel'))
  assert.ok(ghostNode, 'Expected accessible ARIA drag announcement label')
  const indicator = findNode(tree, n => n.label === 'Drop position')
  assert.ok(indicator, 'Expected smooth drop-position indicator line')

  // Press Escape to cancel drag; trailing move/end must NOT commit drop
  eng.key('escape')
  eng.fireAt(alpha.k, 'drag', { x: 20, y: 130, dx: 0, dy: 110, w: 200, h: 50, phase: 'move' })
  eng.fireAt(alpha.k, 'drag', { x: 20, y: 130, dx: 0, dy: 110, w: 200, h: 50, phase: 'end' })
  tree = eng.draw()

  assert.ok(!allText(tree).includes('Moving "Alpha"'), 'Ghost banner should disappear after Escape cancel')
  assert.ok(
    allText(tree).includes('STATE:{"todo":["Alpha","Beta","Gamma"],"doing":["Delta"]}'),
    `State must remain unchanged after Escape cancel, got: ${allText(tree)}`
  )
})

if (!process.exitCode) console.log(`\nAll ${passed} QoL Batch 4 Node+WASM tests passed!`)
