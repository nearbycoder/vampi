#!/usr/bin/env node
// Node+WASM verification suite for style polish:
//   - Layout fixes in styles/blueprint.jsx (narrow 390x844 & --text larger) and styles/swiss.jsx (settings-safety 1200x800 & 390x844)
//   - 3 signature new styles: styles/crimson-velvet.jsx, styles/matcha-paper.jsx, styles/cyber-phosphor.jsx + styles/tags.json
//   - stage.check (0 errors) + WASM rendering across screens/home, screens/chat, screens/settings, screens/settings-safety, screens/shell
//   - Desktop (1200x800), Phone (390x844), and --text larger (1.28x) scale
//   - scripts/pack.mjs and lab/ref/copy.mjs --check
import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import { readFileSync, rmSync, existsSync } from 'node:fs'
import path from 'node:path'
import { files, ROOT } from './files.mjs'
import { load, Lab } from '../../packages/stage_lab/lab.mjs'

await load()

const NOW = Date.UTC(2026, 11, 23, 9, 41)
const TEXT_LARGER = 1.28
const STYLES = ['blueprint', 'swiss', 'crimson-velvet', 'matcha-paper', 'cyber-phosphor']
const SCREENS = ['screens/home', 'screens/chat', 'screens/settings', 'screens/settings-safety']
const SIZES = [
  { name: 'desktop', width: 1200, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]

const kitsOf = F => Object.fromEntries(
  [...F]
    .filter(([p]) => p.startsWith('kit/'))
    .map(([p, s]) => [p, [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])])
)

function parseSizes(src) {
  const m = /sizes:\s*\{([^}]+)\}/.exec(src)
  if (!m) return null
  const out = {}
  for (const [, k, v] of m[1].matchAll(/(\w+):\s*(\d+)/g)) out[k] = Number(v)
  return out
}

function parseStyleMeta(src, file) {
  const m = /^export const style = (?=\{)/m.exec(src)
  assert.ok(m, `${file}: missing export const style = {...}`)
  const start = m.index + m[0].length
  let depth = 0, end = -1
  for (let i = start; i < src.length; i++) {
    const c = src[i]
    if (c === "'" || c === '"' || c === '`') {
      for (i++; src[i] !== c; i++) if (src[i] === '\\') i++
      continue
    }
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); continue }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 1; continue }
    if ('{[('.includes(c)) depth++
    else if ('}])'.includes(c) && --depth === 0) { end = i + 1; break }
  }
  assert.ok(end > start, `${file}: unclosed style literal`)
  return Function(`"use strict"; return (${src.slice(start, end)})`)()
}

function openWasm(F, page, { screen = { width: 1200, height: 800 }, style = 'night', textScale = 1, previews = 4, params = null } = {}) {
  const lab = new Lab(1)
  const loaded = new Set()
  const put = p => {
    if (loaded.has(p) || !F.has(p)) return false
    loaded.add(p)
    lab.do(0, p, F.get(p))
    return true
  }
  for (const p of F.keys()) {
    if (p.startsWith('kit/') || p.startsWith('screens/') || p === 'styles/night' || p === `styles/${style}`) put(p)
  }
  put(page)
  const cfg = { kits: kitsOf(F), page, style, size: screen, now: NOW, previews }
  if (params) cfg.app = { params }
  lab.do(1, JSON.stringify(cfg))

  const call = (name, ...args) => {
    const raw = lab.do(5, name, JSON.stringify(args))
    return raw ? JSON.parse(raw) : undefined
  }
  if (textScale !== 1) {
    const base = parseSizes(F.get(`styles/${style}`)) ?? parseSizes(F.get('styles/night'))
    const scaled = Object.fromEntries(Object.entries(base).map(([k, v]) => [k, Math.max(11, Math.round(v * textScale))]))
    call('dress', { sizes: scaled })
    call('begin')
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
    throw Error(`Too many module fetch rounds for ${page} (${style})`)
  }
  return {
    draw,
    call,
    fireAt: (k, on, ...args) => call('fireAt', k, on, ...args),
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

function runStageCheck(F, modPath) {
  const lab = new Lab(1)
  for (const [p, s] of F) {
    if ((p.startsWith('kit/') || p.startsWith('styles/') || p.startsWith('screens/') || p.startsWith('apps/')) && p !== modPath) {
      lab.do(20, p, s)
    }
  }
  const readErrors = lab.do(21, modPath, F.get(modPath)).trim()
  const checkReport = lab.do(22, modPath, F.get(modPath)).trim()
  return { readErrors, checkReport }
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

const F = files()

// ============================================================================
// 1. Static + runtime stage.check (0 errors) on all 5 styles and 4 screens
// ============================================================================

test('stage.check passes with 0 errors on all 5 styles and 4 core screens', () => {
  for (const id of STYLES) {
    const modPath = `styles/${id}`
    assert.ok(F.has(modPath), `Missing ${modPath}.jsx`)
    const { readErrors, checkReport } = runStageCheck(F, modPath)
    assert.equal(readErrors, '', `page_read errors in ${modPath}:\n${readErrors}`)
    assert.ok(checkReport.startsWith('The page works.'), `stage.check failed for ${modPath}:\n${checkReport}`)
    assert.ok(!/Warning|Error/i.test(checkReport), `Unexpected warning/error in ${modPath}:\n${checkReport}`)
  }
  for (const screenPath of SCREENS) {
    const { readErrors, checkReport } = runStageCheck(F, screenPath)
    assert.equal(readErrors, '', `page_read errors in ${screenPath}:\n${readErrors}`)
    assert.ok(checkReport.startsWith('The page works.'), `stage.check failed for ${screenPath}:\n${checkReport}`)
  }
})

// ============================================================================
// 2. Style metadata & styles/tags.json integrity
// ============================================================================

test('styles/tags.json entries and style metadata are valid for all 5 styles', () => {
  const tagsDoc = JSON.parse(readFileSync(path.join(ROOT, 'styles/tags.json'), 'utf8'))
  const validWords = new Set(tagsDoc.words)
  const expectedNewTags = {
    'crimson-velvet': ['dark', 'warm', 'elegant', 'bold'],
    'matcha-paper': ['light', 'warm', 'calm', 'paper', 'nature'],
    'cyber-phosphor': ['dark', 'cold', 'dense', 'computer', 'science'],
  }

  for (const id of STYLES) {
    const meta = parseStyleMeta(F.get(`styles/${id}`), `styles/${id}.jsx`)
    assert.equal(typeof meta.title, 'string', `${id}: title must be string`)
    assert.ok(meta.title.trim().length > 0 && meta.title.trim().split(/\s+/).length <= 2, `${id}: title must be 1-2 words`)
    assert.equal(typeof meta.about, 'string', `${id}: about must be string`)
    assert.equal(typeof meta.dark, 'boolean', `${id}: dark must be boolean`)
    assert.ok(meta.colors?.bg && meta.colors?.surface && meta.colors?.text && meta.colors?.accent, `${id}: missing core colors`)

    const list = tagsDoc.styles[id]
    assert.ok(Array.isArray(list), `styles/tags.json missing "${id}"`)
    assert.ok(list.length >= 3 && list.length <= 5, `${id}: expected 3-5 tags, got ${list.length}`)
    for (const t of list) assert.ok(validWords.has(t), `${id}: invalid tag "${t}"`)
    assert.equal(new Set(list).size, list.length, `${id}: duplicate tag in tags.json`)

    if (expectedNewTags[id]) {
      assert.deepEqual(list, expectedNewTags[id], `${id}: tags.json mismatch`)
      assert.deepEqual(meta.tags, expectedNewTags[id], `${id}: style.tags mismatch`)
    }
  }

  // Verify Cyber Phosphor enforces 0px radii
  const cyber = parseStyleMeta(F.get('styles/cyber-phosphor'), 'styles/cyber-phosphor.jsx')
  assert.deepEqual(cyber.radius, { control: 0, card: 0, pill: 0 }, 'cyber-phosphor must use 0px radii')
  assert.equal(cyber.fonts.title, 'terminal')
  assert.equal(cyber.fonts.body, 'mono')

  // Verify Crimson Velvet uses dark crimson/gold + serif title
  const crimson = parseStyleMeta(F.get('styles/crimson-velvet'), 'styles/crimson-velvet.jsx')
  assert.equal(crimson.dark, true)
  assert.equal(crimson.fonts.title, 'didone')

  // Verify Matcha Paper is light, calm, warm with serif title
  const matcha = parseStyleMeta(F.get('styles/matcha-paper'), 'styles/matcha-paper.jsx')
  assert.equal(matcha.dark, false)
  assert.equal(matcha.fonts.title, 'serif')
})

// ============================================================================
// 3. Full WASM render matrix: 5 styles x 4 screens x (1200x800, 390x844) x (1x, 1.28x larger)
// ============================================================================

test('WASM renders all 5 styles across home, chat, settings, settings-safety at desktop, phone, and --text larger', () => {
  let rendered = 0
  for (const style of STYLES) {
    for (const screenPath of SCREENS) {
      for (const sz of SIZES) {
        for (const textScale of [1, TEXT_LARGER]) {
          const eng = openWasm(F, screenPath, {
            screen: { width: sz.width, height: sz.height },
            style,
            textScale,
            params: screenPath === 'screens/settings' ? { section: 'safety' } : null,
          })
          const tree = eng.draw()
          const nodes = collectNodes(tree)
          const txt = allText(tree)
          assert.ok(nodes.length > 10, `${style} ${screenPath} ${sz.name} x${textScale}: too few nodes (${nodes.length})`)
          assert.ok(txt.length > 20, `${style} ${screenPath} ${sz.name} x${textScale}: empty text`)
          assert.ok(!/\b(NaN|Infinity|undefined)\b/.test(txt), `${style} ${screenPath} ${sz.name} x${textScale}: bogus value in text`)
          rendered++
        }
      }
    }
  }
  assert.equal(rendered, STYLES.length * SCREENS.length * SIZES.length * 2)
})

// ============================================================================
// 4. Blueprint narrow-screen layout fix regressions (390x844 & --text larger)
// ============================================================================

test('Blueprint narrow-screen fixes: no 34px setting gutter on phone, compact filter input, safe RecentPages & PhoneTabs', () => {
  // Desktop keeps the signature 34px numbered gutter in SettingGroup
  const bpDesk = openWasm(F, 'screens/settings-safety', { screen: { width: 1200, height: 800 }, style: 'blueprint' }).draw()
  const deskGutters = collectNodes(bpDesk).filter(n => n.t === 'stack' && n.w === 34)
  assert.ok(deskGutters.length >= 4, `Expected numbered 34px blueprint gutters on desktop, got ${deskGutters.length}`)

  // Phone drops the 34px side gutter so rows & Review diff previews have full width
  const bpPhoneEng = openWasm(F, 'screens/settings-safety', { screen: { width: 390, height: 844 }, style: 'blueprint' })
  let bpPhone = bpPhoneEng.draw()
  const phoneGutters = collectNodes(bpPhone).filter(n => n.t === 'stack' && n.w === 34)
  assert.equal(phoneGutters.length, 0, 'Blueprint phone SettingGroup must omit 34px side gutter to prevent overflow')

  // Long filter placeholder uses condensed 12px font on phone (even at --text larger)
  const bpPhoneLarger = openWasm(F, 'screens/settings-safety', { screen: { width: 390, height: 844 }, style: 'blueprint', textScale: TEXT_LARGER }).draw()
  const filterEntry = findNode(bpPhoneLarger, n => n.t === 'entry' && (n.placeholder ?? '').includes('Filter permissions'))
  assert.ok(filterEntry, 'Expected GrantLog filter entry on blueprint phone')
  assert.equal(filterEntry.font, 'condensed', 'Blueprint phone long-placeholder Input should use condensed font')
  assert.ok((filterEntry.size ?? 99) <= 12, `Expected compact size <= 12 on long phone placeholder, got ${filterEntry.size}`)

  // Expand Review diff on phone cleanly
  const reviewBtn = findNode(bpPhone, n => n.on?.press !== undefined && allText(n).includes('Review diff'))
  assert.ok(reviewBtn, 'Expected Review diff button on blueprint phone')
  bpPhoneEng.fireAt(reviewBtn.k, 'press', { x: 5, y: 5, w: 80, h: 36 })
  bpPhone = bpPhoneEng.draw()
  assert.ok(allText(bpPhone).includes('Live vs @draft preview'), 'Expected DraftDiffPanel after pressing Review diff')

  // Home on phone: RecentPages centers previews with inset room for corner marks
  const bpHome = openWasm(F, 'screens/home', { screen: { width: 390, height: 844 }, style: 'blueprint' }).draw()
  const previewStacks = collectNodes(bpHome).filter(n => n.t === 'stack' && typeof n.w === 'number' && n.w > 200 && n.w < 360)
  assert.ok(previewStacks.length >= 1, 'Expected blueprint phone RecentPages preview stack')
  for (const st of previewStacks) {
    assert.ok(st.w <= 342, `Blueprint phone preview stack too wide for 7px corner marks: ${st.w}px`)
  }

  // Phone shell tabs render cleanly at --text larger
  const bpShell = openWasm(F, 'screens/shell', { screen: { width: 390, height: 844 }, style: 'blueprint', textScale: TEXT_LARGER }).draw()
  const shellTxt = allText(bpShell)
  assert.ok(shellTxt.includes('Sheet 1') && shellTxt.includes('Home'), 'Expected Blueprint PhoneTabs on shell')
})

// ============================================================================
// 5. Swiss settings-safety desktop & phone layout fix regressions
// ============================================================================

test('Swiss settings-safety fixes: flush-left SettingRow, roomy split column, clean Review diff on desktop & phone', () => {
  // Desktop standalone & inside Settings (with 232px rail)
  for (const [pg, params] of [['screens/settings-safety', null], ['screens/settings', { section: 'safety' }]]) {
    const eng = openWasm(F, pg, { screen: { width: 1200, height: 800 }, style: 'swiss', params })
    let tree = eng.draw()
    const col1040 = findNode(tree, n => n.t === 'col' && n.maxW === 1040)
    assert.ok(col1040, `Expected Swiss SettingsColumn maxW=1040 on ${pg}`)
    const splitHeads = collectNodes(tree).filter(n => n.t === 'col' && n.w === 176)
    assert.ok(splitHeads.length >= 3, `Expected Swiss SettingGroup left column w=176 on ${pg}, got ${splitHeads.length}`)

    const reviewBtn = findNode(tree, n => n.on?.press !== undefined && allText(n).includes('Review diff'))
    assert.ok(reviewBtn, `Expected Review diff button on Swiss ${pg}`)
    eng.fireAt(reviewBtn.k, 'press', { x: 5, y: 5, w: 80, h: 32 })
    tree = eng.draw()
    assert.ok(allText(tree).includes('Live vs @draft preview'), `Expected DraftDiffPanel on Swiss ${pg}`)
    assert.ok(allText(tree).includes('screens/home → screens/home@draft'), `Expected UnifiedCodeDiff header on Swiss ${pg}`)
  }

  // Phone: SettingGroup stacks (no 176px split column), long filter hint uses compact size at --text larger
  const swPhoneEng = openWasm(F, 'screens/settings-safety', { screen: { width: 390, height: 844 }, style: 'swiss', textScale: TEXT_LARGER })
  let swPhone = swPhoneEng.draw()
  assert.equal(collectNodes(swPhone).filter(n => n.t === 'col' && n.w === 176).length, 0, 'Swiss phone SettingGroup must stack')
  const filterEntry = findNode(swPhone, n => n.t === 'entry' && (n.placeholder ?? '').includes('Filter permissions'))
  assert.ok(filterEntry, 'Expected filter entry on Swiss phone')
  assert.ok((filterEntry.size ?? 99) <= 12, `Expected Swiss phone long filter hint size <= 12, got ${filterEntry.size}`)

  // Expand Review diff on Swiss phone
  const reviewBtn = findNode(swPhone, n => n.on?.press !== undefined && allText(n).includes('Review diff'))
  assert.ok(reviewBtn, 'Expected Review diff button on Swiss phone')
  swPhoneEng.fireAt(reviewBtn.k, 'press', { x: 5, y: 5, w: 80, h: 42 })
  swPhone = swPhoneEng.draw()
  assert.ok(allText(swPhone).includes('Show full context'), 'Expected expanded UnifiedCodeDiff on Swiss phone')
})

// ============================================================================
// 6. Signature distinctiveness across Home, Chat, Settings, and Shell for all 3 new styles
// ============================================================================

test('3 new signature styles render distinct custom chrome across Home, Chat, Settings, and Shell', () => {
  // Crimson Velvet
  const cvHome = openWasm(F, 'screens/home', { screen: { width: 1200, height: 800 }, style: 'crimson-velvet' }).draw()
  assert.ok(allText(cvHome).includes('Atelier'), 'Crimson Velvet Home should show Atelier masthead')
  assert.ok(collectNodes(cvHome).some(n => n.t === 'draw'), 'Crimson Velvet Home should include gothic arch & filigree drawings')
  const cvChat = openWasm(F, 'screens/chat', { screen: { width: 1200, height: 800 }, style: 'crimson-velvet' }).draw()
  assert.ok(collectNodes(cvChat).some(n => n.t === 'col' && n.bg?.from === '#5e1224ff'), 'Crimson Velvet Chat should render velvet crimson Prompt bubble')
  const cvSettings = openWasm(F, 'screens/settings-safety', { screen: { width: 1200, height: 800 }, style: 'crimson-velvet' }).draw()
  assert.ok(collectNodes(cvSettings).some(n => n.t === 'text' && n.font === 'didone' && n.text === 'Safety'), 'Crimson Velvet Settings should use didone serif title')

  // Matcha Paper
  const mpHome = openWasm(F, 'screens/home', { screen: { width: 1200, height: 800 }, style: 'matcha-paper' }).draw()
  assert.ok(allText(mpHome).includes('Washi Desk'), 'Matcha Paper Home should show Washi Desk masthead')
  assert.ok(allText(mpHome).includes('01') && allText(mpHome).includes('02'), 'Matcha Paper Home should show editorial numbered page cards')
  const mpChat = openWasm(F, 'screens/chat', { screen: { width: 1200, height: 800 }, style: 'matcha-paper' }).draw()
  assert.ok(collectNodes(mpChat).some(n => n.t === 'row' && n.bg === '#e4ece0ff'), 'Matcha Paper Chat should render sage washi Prompt note')
  const mpSettings = openWasm(F, 'screens/settings-safety', { screen: { width: 1200, height: 800 }, style: 'matcha-paper' }).draw()
  assert.ok(collectNodes(mpSettings).some(n => n.t === 'text' && n.font === 'serif' && n.text === 'Safety'), 'Matcha Paper Settings should use serif print title')

  // Cyber Phosphor
  const cpHome = openWasm(F, 'screens/home', { screen: { width: 1200, height: 800 }, style: 'cyber-phosphor' }).draw()
  const cpHomeTxt = allText(cpHome)
  assert.ok(cpHomeTxt.includes('SYS://VAMPI') && cpHomeTxt.includes('INPUT_BUFFER // PROMPT') && cpHomeTxt.includes('CH-01'), 'Cyber Phosphor Home should render CRT telemetry HUD chrome')
  const cpChat = openWasm(F, 'screens/chat', { screen: { width: 1200, height: 800 }, style: 'cyber-phosphor' }).draw()
  const cpChatTxt = allText(cpChat)
  assert.ok(cpChatTxt.includes('TX › USER') && cpChatTxt.includes('RX // SYSTEM'), 'Cyber Phosphor Chat should render TX/RX telemetry stream headers')
  const cpSettings = openWasm(F, 'screens/settings-safety', { screen: { width: 1200, height: 800 }, style: 'cyber-phosphor' }).draw()
  assert.ok(allText(cpSettings).includes('// Safety'), 'Cyber Phosphor Settings should render // Safety telemetry title')
  const cpShell = openWasm(F, 'screens/shell', { screen: { width: 1200, height: 800 }, style: 'cyber-phosphor' }).draw()
  const cpShellTxt = allText(cpShell)
  assert.ok(cpShellTxt.includes('CMD // SEARCH') && cpShellTxt.includes('// MODULES'), 'Cyber Phosphor Shell should render custom telemetry Sidebar')
})

// ============================================================================
// 7. copy.mjs --check and scripts/pack.mjs end-to-end verification
// ============================================================================

test('lab/ref/copy.mjs --check and scripts/pack.mjs succeed with all new styles', () => {
  const copyOut = execFileSync(process.execPath, [path.join(ROOT, 'lab/ref/copy.mjs'), '--check'], { cwd: ROOT, encoding: 'utf8' })
  assert.match(copyOut, /\d+ pages and \d+ styles/, `Unexpected copy.mjs output: ${copyOut}`)

  const packPath = '/tmp/styles_polish_test.pack'
  const catPath = '/tmp/styles_polish_test_gallery.json'
  try {
    const packOut = execFileSync(process.execPath, [path.join(ROOT, 'scripts/pack.mjs'), '--out', packPath, '--catalog', catPath], { cwd: ROOT, encoding: 'utf8' })
    assert.match(packOut, /catalog styles/, `Unexpected pack.mjs output: ${packOut}`)
    const manifest = JSON.parse(readFileSync(catPath, 'utf8'))
    const styleIds = new Set(manifest.styles.map(s => s.id))
    for (const id of STYLES) assert.ok(styleIds.has(id), `Gallery catalog missing style "${id}"`)
  } finally {
    if (existsSync(packPath)) rmSync(packPath)
    if (existsSync(catPath)) rmSync(catPath)
  }
})

console.log(`\n${passed} tests passed`)
