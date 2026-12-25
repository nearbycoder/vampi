#!/usr/bin/env node
// Node + WASM verification tests for QoL Batch 3 (Rounds 11–15):
//   Round 11: Command Palette & Shortcuts Discovery (screens/search.jsx, screens/shell.jsx)
//   Round 12: Chat Composer Slash Hints, Voice Status & Message Quick Actions (screens/chat-composer.jsx, screens/chat-messages.jsx)
//   Round 13: Gallery Search Ergonomics & "Build Instead" Escape Hatch (screens/gallery.jsx)
//   Round 14: Style Studio Contrast Grades, Undo/Redo, Invert Theme & Signed Bundle (screens/style-studio.jsx)
//   Round 15: DevTools Filtering/Export & Diff Viewer Ergonomics (screens/devtools.jsx, screens/diff-view.jsx)
import assert from 'node:assert/strict'
import { files } from './files.mjs'
import { read as readVampiBundle } from './copy.mjs'
import { load, Lab } from '../../packages/stage_lab/lab.mjs'

await load()

const NOW = Date.UTC(2026, 11, 23, 9, 41)
const kitsOf = F => Object.fromEntries(
  [...F]
    .filter(([p]) => p.startsWith('kit/'))
    .map(([p, s]) => [p, [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])])
)

function openWasm(F, page, { screen = { width: 1200, height: 800 }, style = 'night', params = {}, records = null, previews = 4 } = {}) {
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
  const cfg = { kits: kitsOf(F), page, style, size: screen, now: NOW, previews, app: { params } }
  if (records) cfg.records = records
  lab.do(1, JSON.stringify(cfg))

  const call = (name, ...args) => {
    const raw = lab.do(5, name, JSON.stringify(args))
    return raw ? JSON.parse(raw) : undefined
  }
  const draw = () => {
    for (let turn = 0; turn < 50; turn++) {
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

function findAllNodes(tree, pred) {
  return collectNodes(tree).filter(pred)
}

function pressNode(eng, tree, pred, desc) {
  const n = collectNodes(tree).filter(x => x.on?.press !== undefined && pred(x)).pop()
  assert.ok(n, `Expected pressable node for ${desc}`)
  eng.fireAt(n.k, 'press', { x: 8, y: 8, w: 80, h: 32 })
  return eng.draw()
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

const TARGETS = [
  'screens/search',
  'screens/shell',
  'screens/chat-composer',
  'screens/chat-messages',
  'screens/gallery',
  'screens/style-studio',
  'screens/devtools',
  'screens/diff-view',
]

// ============================================================================
// Static + Runtime stage.check across all 8 modified screens
// ============================================================================

test('stage.check passes with 0 warnings/errors on all 8 QoL Batch 3 screens', () => {
  const F = files()
  for (const path of TARGETS) {
    const report = runCheck(F, path)
    assert.ok(report.startsWith('The page works.'), `stage.check failed for ${path}:\n${report}`)
  }
})

test('all 8 screens render cleanly at desktop (1200x800) and phone (390x844) in WASM', () => {
  const F = files()
  for (const path of TARGETS) {
    for (const [label, screen] of [['desktop', { width: 1200, height: 800 }], ['phone', { width: 390, height: 844 }]]) {
      const eng = openWasm(F, path, { screen })
      const tree = eng.draw()
      assert.ok(collectNodes(tree).length > 5, `${path} (${label}) drew too few nodes`)
    }
  }
})

// ============================================================================
// Round 11: Command Palette & Shortcuts Discovery
// ============================================================================

test('Round 11: Search palette exposes all new Vampi commands and respects SHIPS', () => {
  const F = files()
  // Test commands on a custom page (`board`) via a lightweight wrapper using SearchPanel
  F.set('pages/search-test', `
    import { SearchPanel, commandsOf } from 'screens/search'
    export const page = { title: 'SearchTest', icon: 'search', about: 'test' }
    export default function SearchTest() {
      const at = app.params.at || 'board'
      const none = () => {}
      const frame = { at, title: 'Board', phone: false, go: app.open, openChat: none, newChat: none, setBar: none, setMenu: m => app.notify('menu:' + m), setOver: o => app.notify('over:' + o), select: none, toggleChat: none, toggleSplit: none, fold: none }
      const cmds = commandsOf(frame)
      return (
        <Col w="fill" h={screen.height}>
          <Text>{'CMDS:' + cmds.map(c => c.id).join(',')}</Text>
          <SearchPanel frame={frame} />
        </Col>
      )
    }
  `)
  const eng = openWasm(F, 'pages/search-test', { params: { at: 'board' } })
  let tree = eng.draw()
  let txt = allText(tree)
  for (const id of ['gallery', 'style-studio', 'share', 'devtools', 'variants', 'voice', 'audio-settings']) {
    assert.ok(txt.includes(id), `Expected command "${id}" on non-shipped page, got: ${txt}`)
  }

  // Search by alias: "xray" -> Inspect page (DevTools)
  const input = findNode(tree, n => n.t === 'entry' && n.label === 'Search')
  assert.ok(input, 'Expected search entry')
  eng.fireAt(input.k, 'change', 'xray')
  tree = eng.draw()
  assert.ok(allText(tree).includes('Inspect page (DevTools)'), 'Alias "xray" should match DevTools')

  // Alias: "remix" -> App & Style Gallery
  eng.fireAt(input.k, 'change', 'remix')
  tree = eng.draw()
  assert.ok(allText(tree).includes('App & Style Gallery'), 'Alias "remix" should match Gallery')

  // Alias: "palette" -> Style Studio
  eng.fireAt(input.k, 'change', 'palette')
  tree = eng.draw()
  assert.ok(allText(tree).includes('Style Studio'), 'Alias "palette" should match Style Studio')

  // Alias: "mic" -> Voice dictation
  eng.fireAt(input.k, 'change', 'mic')
  tree = eng.draw()
  assert.ok(allText(tree).includes('Voice dictation'), 'Alias "mic" should match Voice dictation')

  // Shipped pages (`gallery`, `style-studio`, `share`, `devtools`, `quick-capture`) hide page-only Share / A/B variations
  for (const ship of ['gallery', 'style-studio', 'share', 'devtools', 'quick-capture']) {
    const sEng = openWasm(F, 'pages/search-test', { params: { at: ship } })
    const sTxt = allText(sEng.draw())
    const line = sTxt.split('\n').find(l => l.startsWith('CMDS:')) ?? ''
    assert.ok(!line.split(',').includes('share'), `${ship} should be in SHIPS (no share command)`)
    assert.ok(!line.split(',').includes('variants'), `${ship} should be in SHIPS (no variants command)`)
  }
})

test('Round 11: Shell ? Shortcuts dialog lists mod E, mod \\, mod shift I, mod shift M grouped cleanly', () => {
  const F = files()
  const eng = openWasm(F, 'screens/shell')
  eng.draw()
  eng.key('?')
  const tree = eng.draw()
  const txt = allText(tree)
  assert.ok(txt.includes('Keyboard shortcuts'), 'Expected Shortcuts dialog')
  assert.ok(txt.includes('Navigation') && txt.includes('Page') && txt.includes('Workspace'), 'Expected grouped shortcut sections')
  for (const key of ['Ctrl K', 'Ctrl E', 'Ctrl \\', 'Ctrl Shift I', 'Ctrl Shift M']) {
    assert.ok(txt.includes(key), `Expected shortcut "${key}" in ShortcutsLayer, got:\n${txt}`)
  }
})

// ============================================================================
// Round 12: Chat Composer Slash Hints, Voice Status & Message Quick Actions
// ============================================================================

test('Round 12: Composer slash popover, voice/NeuTTS status pills, and attachment type+size chips', () => {
  const F = files()
  const eng = openWasm(F, 'screens/chat-composer', {
    records: {
      attachments: [
        { id: 'att1', name: 'mockup.png', mime: 'image/png', bytes: 43008, width: 800, height: 600, hash: 'abc123' },
        { id: 'att2', name: 'metrics.csv', mime: 'text/csv', bytes: 12288, hash: 'def456' },
      ],
    },
  })
  let tree = eng.draw()
  let txt = allText(tree)
  assert.ok(txt.includes('PNG · 800x600 · 42 KB'), `Expected PNG dims+size chip, got:\n${txt}`)
  assert.ok(txt.includes('CSV · 12 KB'), `Expected CSV type+size chip, got:\n${txt}`)

  // Type "/" -> slash popover opens with all 5 commands
  const entry = findNode(tree, n => n.t === 'entry' && n.label === 'Message')
  assert.ok(entry, 'Expected composer Message entry')
  eng.fireAt(entry.k, 'change', '/')
  tree = eng.draw()
  txt = allText(tree)
  for (const cmd of ['/council', '/variants', '/screenshot', '/remember', '/export']) {
    assert.ok(txt.includes(cmd), `Expected slash command ${cmd} in popover`)
  }

  // Filter to "/var" and press Enter -> inserts template instead of sending raw "/var"
  eng.fireAt(entry.k, 'change', '/var')
  tree = eng.draw()
  const filteredEntry = findNode(tree, n => n.t === 'entry' && n.label === 'Message')
  eng.fireAt(filteredEntry.k, 'enter', '/var')
  tree = eng.draw()
  const afterEntry = findNode(tree, n => n.t === 'entry' && n.label === 'Message')
  assert.ok(afterEntry.value.includes('A/B/C layout variations'), `Expected inserted template, got: ${afterEntry.value}`)

  // Typing "/" then pressing escape dismisses popover
  eng.fireAt(afterEntry.k, 'change', '/')
  tree = eng.draw()
  assert.ok(allText(tree).includes('Slash commands'))
  eng.key('escape')
  tree = eng.draw()
  assert.ok(!allText(tree).includes('Slash commands'), 'Escape should dismiss slash popover')

  // Toggle Voice dictation and NeuTTS Mini 1 read-aloud -> live status pills render
  tree = pressNode(eng, tree, n => n.label?.includes('Voice-to-Vampi'), 'Voice dictation button')
  assert.ok(allText(tree).includes('Listening · Voice-to-Vampi'), 'Expected live listening status pill')

  tree = pressNode(eng, tree, n => n.label?.includes('NeuTTS Mini 1'), 'Read aloud button')
  assert.ok(allText(tree).includes('NeuTTS Mini 1 · Read aloud'), 'Expected NeuTTS read-aloud status pill')

  // Clicking listening pill stops voice dictation
  tree = pressNode(eng, tree, n => n.label === 'Stop voice dictation', 'Listening status pill')
  assert.ok(!allText(tree).includes('Listening · Voice-to-Vampi'), 'Listening pill should disappear after stop')
})

test('Round 12: Chat messages render Copy answer and Read aloud actions on completed replies', () => {
  const F = files()
  const eng = openWasm(F, 'screens/chat-messages', { params: { chat: 'c-done' } })
  let tree = eng.draw()
  const txt = allText(tree)
  assert.ok(txt.includes('Copy answer'), 'Expected Copy answer button')
  assert.ok(txt.includes('Read aloud'), 'Expected Read aloud button')

  eng.acts()
  tree = pressNode(eng, tree, n => n.label === 'Copy answer', 'Copy answer button')
  let acts = eng.acts()
  assert.ok(acts.some(a => a.app === 'copy' && String(a.args?.[0]).includes('three charts')), `Expected copy action, got: ${JSON.stringify(acts)}`)

  tree = pressNode(eng, tree, n => n.label === 'Read aloud', 'Read aloud button')
  acts = eng.acts()
  assert.ok(acts.some(a => a.app === 'do' && a.args?.[0] === 'audio_speak'), `Expected audio_speak action via app.speak, got: ${JSON.stringify(acts)}`)
})

// ============================================================================
// Round 13: Gallery Search Ergonomics & "Build Instead" Escape Hatch
// ============================================================================

test('Round 13: Gallery Installed filter, Sort, / & escape shortcuts, Copy bundle, and Build Instead CTA', () => {
  const F = files()
  const eng = openWasm(F, 'screens/gallery')
  let tree = eng.draw()
  assert.ok(allText(tree).includes('3 apps ready'), 'Expected 3 sample apps initially')

  // Filter to Installed -> only Water
  tree = pressNode(eng, tree, n => n.label === 'Installed', 'Installed pill')
  let txt = allText(tree)
  assert.ok(txt.includes('1 app ready') && txt.includes('Water') && !txt.includes('Metronome'), `Expected only Water installed:\n${txt}`)

  // Filter to Not installed -> Metronome & Invoices
  tree = pressNode(eng, tree, n => n.label === 'Not installed', 'Not installed pill')
  txt = allText(tree)
  assert.ok(txt.includes('2 apps ready') && txt.includes('Metronome') && txt.includes('Invoices') && !txt.includes('Water'))

  // Escape resets active installed filter back to All
  eng.key('escape')
  tree = eng.draw()
  assert.ok(allText(tree).includes('3 apps ready'), 'Escape should clear Installed filter back to All')

  // Copy bundle button on card triggers copy_out
  eng.acts()
  tree = pressNode(eng, tree, n => n.label === 'Copy bundle for Metronome', 'Copy bundle card button')
  let acts = eng.acts()
  assert.ok(acts.some(a => a.app === 'do' && a.args?.[0] === 'copy_out'), `Expected copy_out action, got: ${JSON.stringify(acts)}`)

  // Press '/' -> focuses search input
  eng.key('/')
  tree = eng.draw()
  const searchEntry = findNode(tree, n => n.t === 'entry' && n.label === 'Search gallery')
  assert.ok(searchEntry, 'Expected gallery search entry')

  // Type query with 0 matches -> shows "Ask an agent to build '<query>'" CTA
  eng.fireAt(searchEntry.k, 'change', 'sourdough starter')
  tree = eng.draw()
  txt = allText(tree)
  assert.ok(txt.includes("Ask an agent to build 'sourdough starter'"), `Expected Build Instead button, got:\n${txt}`)

  eng.acts()
  tree = pressNode(eng, tree, n => n.kids && JSON.stringify(n.kids).includes('Ask an agent to build'), 'Build Instead button')
  acts = eng.acts()
  assert.ok(acts.some(a => a.app === 'ask' && String(a.args?.[0]).includes('sourdough starter')), `Expected app.ask action, got: ${JSON.stringify(acts)}`)
  assert.ok(acts.some(a => a.app === 'open' && a.args?.[0] === 'chat'), `Expected app.open('chat'), got: ${JSON.stringify(acts)}`)

  // Escape clears search
  eng.key('escape')
  tree = eng.draw()
  assert.ok(allText(tree).includes('3 apps ready'), 'Escape should clear search text')
})

// ============================================================================
// Round 14: Style Studio Contrast Grades, Undo/Redo, Invert Theme & Copy Bundle
// ============================================================================

test('Round 14: Style Studio WCAG grades, Invert Light/Dark, Undo/Redo (mod+z / mod+shift+z), and valid // vampi 1 bundle', () => {
  const F = files()
  const eng = openWasm(F, 'screens/style-studio')
  let tree = eng.draw()
  let txt = allText(tree)
  assert.ok(txt.includes('AAA') && txt.includes('AA'), 'Expected AAA/AA WCAG grade badges')
  assert.ok(txt.includes('Invert Light'), 'Expected Invert Light button on dark theme')

  // Click Invert Light -> switches to Light theme with preserved accent contrast
  tree = pressNode(eng, tree, n => n.kids && JSON.stringify(n.kids).includes('Invert Light'), 'Invert Light button')
  txt = allText(tree)
  assert.ok(txt.includes('Invert Dark'), 'After inverting to Light, button should offer Invert Dark')
  assert.ok(txt.includes('Inverted to Light theme'), 'Expected inversion status message')

  // Undo via mod+z -> returns to Dark theme
  eng.key('mod+z')
  tree = eng.draw()
  assert.ok(allText(tree).includes('Invert Light'), 'mod+z should undo inversion back to Dark')

  // Redo via mod+shift+z -> returns to Light theme
  eng.key('mod+shift+z')
  tree = eng.draw()
  assert.ok(allText(tree).includes('Invert Dark'), 'mod+shift+z should redo inversion back to Light')

  // Click Copy bundle -> copies valid signed // vampi 1 style bundle
  eng.acts()
  tree = pressNode(eng, tree, n => n.kids && JSON.stringify(n.kids).includes('Copy bundle'), 'Copy bundle button')
  const acts = eng.acts()
  const copyAct = acts.find(a => a.app === 'copy')
  assert.ok(copyAct, `Expected copy action, got: ${JSON.stringify(acts)}`)
  const bundleText = String(copyAct.args?.[0] ?? '')
  assert.ok(bundleText.startsWith('// vampi 1 · '), 'Bundle must start with // vampi 1 header')
  const parsed = readVampiBundle(bundleText)
  assert.ok(parsed && !parsed.why && parsed.modules?.length === 1 && parsed.modules[0].kind === 'style', `Signed bundle failed copy.mjs verification: ${JSON.stringify(parsed)}`)
})

// ============================================================================
// Round 15: DevTools Filtering/Export & Diff Viewer Ergonomics
// ============================================================================

test('Round 15: DevTools Records filter, Copy inspection JSON, and CSV/JSON copy & download exports', () => {
  const F = files()
  const eng = openWasm(F, 'screens/devtools')
  let tree = eng.draw()
  assert.ok(allText(tree).includes('3 of 3 records shown'))

  // Filter by field:value syntax
  const filterEntry = findNode(tree, n => n.t === 'entry' && n.label?.includes('Filter board/cards'))
  assert.ok(filterEntry, 'Expected Records filter input')
  eng.fireAt(filterEntry.k, 'change', 'owner:Mira')
  tree = eng.draw()
  let txt = allText(tree)
  assert.ok(txt.includes('1 of 3 records shown') && txt.includes('Ship DevTools X-Ray') && !txt.includes('Test attachments'), `Expected filtered single row:\n${txt}`)

  // Copy CSV for filtered rows
  eng.acts()
  tree = pressNode(eng, tree, n => n.label === 'Copy board/cards as CSV', 'Copy CSV button')
  let acts = eng.acts()
  const csvAct = acts.find(a => a.app === 'copy')
  assert.ok(csvAct && String(csvAct.args?.[0]).includes('id,title,stage,owner') && String(csvAct.args?.[0]).includes('Ship DevTools X-Ray'), `Expected CSV payload, got: ${JSON.stringify(acts)}`)

  // Download JSON opens /api/export/board/cards?format=json
  eng.acts()
  tree = pressNode(eng, tree, n => n.label === 'Download board/cards JSON', 'Download JSON button')
  acts = eng.acts()
  assert.ok(acts.some(a => a.app === 'link' && String(a.args?.[0]).includes('/api/export/board/cards?format=json')), `Expected export JSON link, got: ${JSON.stringify(acts)}`)

  // Copy inspection JSON in header
  eng.acts()
  tree = pressNode(eng, tree, n => n.label === 'Copy inspection JSON', 'Copy inspection JSON header button')
  acts = eng.acts()
  const jsonAct = acts.find(a => a.app === 'copy')
  assert.ok(jsonAct && JSON.parse(String(jsonAct.args?.[0])).id === 'board', `Expected full inspection JSON, got: ${JSON.stringify(acts)}`)
})

test('Round 15: Diff Viewer keyboard quick-select (1/2/a/b), Copy diff, stat badges, and Full context / Compact hunks toggle', () => {
  const F = files()
  const eng = openWasm(F, 'screens/diff-view')
  let tree = eng.draw()
  let txt = allText(tree)
  assert.ok(txt.includes('+4') && txt.includes('-2'), 'Expected +4 / -2 summary badges')
  assert.ok(txt.includes('Copy diff'), 'Expected Copy diff button on variant cards')

  // Click Copy diff on Variant A
  eng.acts()
  tree = pressNode(eng, tree, n => n.label === 'Copy diff for A', 'Copy diff for A')
  let acts = eng.acts()
  assert.ok(acts.some(a => a.app === 'copy' && String(a.args?.[0]).includes('@@')), `Expected unified diff copy, got: ${JSON.stringify(acts)}`)

  // Keyboard quick-select '1' inspects Variant A
  eng.key('1')
  tree = eng.draw()
  txt = allText(tree)
  assert.ok(txt.includes('All variations') && txt.includes('Compact list'), 'Pressing 1 should open Variant A comparison')

  // Switch to Code diff tab
  tree = pressNode(eng, tree, n => n.label === 'Code diff', 'Code diff mode tab')
  txt = allText(tree)
  assert.ok(txt.includes('+4 lines') && txt.includes('-2 lines'), 'Expected +4 lines / -2 lines badges')
  assert.ok(txt.includes('unchanged line') && txt.includes('Show full context'), `Expected compact hunks by default with hidden unchanged lines:\n${txt}`)

  // Toggle Show full context -> reveals collapsed unchanged lines
  tree = pressNode(eng, tree, n => n.label === 'Show full context', 'Show full context button')
  txt = allText(tree)
  assert.ok(txt.includes('Compact hunks') && txt.includes("import { ago } from 'kit/words'"), `Expected full context lines visible:\n${txt}`)

  // Escape exits inspected variant back to all variations, and 'b' selects Variant B
  eng.key('escape')
  tree = eng.draw()
  assert.ok(!allText(tree).includes('All variations'), 'Escape should exit inspected variant')

  eng.key('b')
  tree = eng.draw()
  assert.ok(allText(tree).includes('Visual gallery') && allText(tree).includes('All variations'), 'Pressing b should quick-select Variant B')
})

console.log(`\n${passed} QoL Batch 3 tests passed`)
