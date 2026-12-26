#!/usr/bin/env node
// Node+WASM verification tests for QoL Batch 8 (Rounds 36-40):
//   Round 36: screens/settings-agents.jsx (Local agent badges, Refresh agents button, Memory quick-rule preset chips)
//   Round 37: screens/settings-integrations.jsx (Catalog live search + category filter pills, active tool counts N tools · M auto)
//   Round 38: screens/settings-safety.jsx (1-click Review diff expandable Live vs @draft side-by-side Preview + unified code diff, grants search/filter)
//   Round 39: screens/share.jsx (Never / 24 hours / 7 days / 30 days expiry presets -> expires_ms, instant Copied link confirmation)
//             screens/quick-capture.jsx (mod+1/2/3 tab switch, mod+enter quick submit, saved confirmation banner with 1-click Open page)
//   Round 40: docs/SCREENS.md reference completeness check
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { files } from './files.mjs'
import { load, Lab } from '../../packages/stage_lab/lab.mjs'

await load()

const NOW = Date.UTC(2026, 11, 23, 9, 41)
const DAY = 24 * 3600_000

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
// 0. Static + Runtime stage.check across all 5 updated screens (0 warnings/errors)
// ============================================================================

test('stage.check passes with 0 warnings/errors on all 5 Batch 8 screens', () => {
  const F = files()
  for (const path of [
    'screens/settings-agents',
    'screens/settings-integrations',
    'screens/settings-safety',
    'screens/share',
    'screens/quick-capture',
  ]) {
    const report = runCheck(F, path)
    assert.ok(report.startsWith('The page works.'), `stage.check failed for ${path}:\n${report}`)
    assert.ok(!report.includes('Warning') && !report.includes('Error'), `Unexpected warning/error in ${path}:\n${report}`)
  }
})

// ============================================================================
// Round 36: Settings -> Agents (Local badges, Refresh agents, Memory quick-rules)
// ============================================================================

test('Round 36: Settings Agents shows Local / No API key badges, Refresh agents action, and 1-click Memory preset chips', () => {
  const F = files()
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/settings-agents', { screen: size })
    let tree = eng.draw()
    let txt = allText(tree)

    // Local/offline agent badges on Ollama & LM Studio
    assert.ok(txt.includes('Ollama') && txt.includes('LM Studio'), 'Expected Ollama and LM Studio in Agents list')
    assert.ok(txt.includes('Local'), 'Expected Local badge for local agents')
    assert.ok(txt.includes('No API key'), 'Expected No API key indicator for local agents')

    // 1-click Refresh agents button in header
    const refreshBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Refresh agents')
    assert.ok(refreshBtn, `Expected Refresh agents button at ${size.width}x${size.height}`)
    eng.fireAt(refreshBtn.k, 'press', { x: 4, y: 4, w: 110, h: 30 })
    const acts = eng.acts()
    assert.ok(
      acts.some(a => a.app === 'do' && a.args?.[0]?.agent === '' && a.args?.[0]?.task === 'look'),
      `Expected app.do({ agent: '', task: 'look' }), got: ${JSON.stringify(acts)}`
    )

    // 1-click quick-rule preset chips in Agent Memory
    for (const preset of ['Metric units', 'Compact density', 'Always verify on phone', 'Prefer dark themes']) {
      const chip = findNode(tree, n => n.label === preset && n.on?.press !== undefined)
      assert.ok(chip, `Expected quick-rule chip "${preset}" at ${size.width}x${size.height}`)
    }

    // Tap "Compact density" and "Always verify on phone" and verify settings/memory updates
    const compactChip = findNode(tree, n => n.label === 'Compact density' && n.on?.press !== undefined)
    eng.fireAt(compactChip.k, 'press', { x: 4, y: 4, w: 90, h: 28 })
    tree = eng.draw()
    const compactActs = eng.acts()
    assert.ok(
      compactActs.some(a => a.put === 'settings/memory' && a.fields?.density === 'compact' && a.fields?.rules?.includes('Compact density')),
      `Expected Compact density preset to update settings/memory, got: ${JSON.stringify(compactActs)}`
    )

    const phoneChip = findNode(tree, n => n.label === 'Always verify on phone' && n.on?.press !== undefined)
    eng.fireAt(phoneChip.k, 'press', { x: 4, y: 4, w: 120, h: 28 })
    tree = eng.draw()
    txt = allText(tree)
    assert.ok(txt.includes('3 rules remembered'), `Expected 3 rules remembered after adding 2 presets, got:\n${txt}`)

    // Tapping "Always verify on phone" again toggles it back off
    const phoneChipAgain = findNode(tree, n => n.label === 'Always verify on phone' && n.on?.press !== undefined)
    eng.fireAt(phoneChipAgain.k, 'press', { x: 4, y: 4, w: 120, h: 28 })
    tree = eng.draw()
    assert.ok(allText(tree).includes('2 rules remembered'), 'Expected toggling preset chip off to remove the rule')
  }
})

// ============================================================================
// Round 37: Settings -> Integrations (Search, Group Filter Pills, Tool Counts)
// ============================================================================

test('Round 37: Settings Integrations shows N tools · M auto counts, category filter pills, and combined live search', () => {
  const F = files()
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/settings-integrations', { screen: size })
    let tree = eng.draw()
    let txt = allText(tree)

    // Connected rows show N tools · M auto cleanly
    assert.ok(txt.includes('14 tools · 10 auto'), `Expected Linear "14 tools · 10 auto" at ${size.width}x${size.height}`)
    assert.ok(txt.includes('9 tools · 1 auto'), `Expected Gmail "9 tools · 1 auto" at ${size.width}x${size.height}`)

    // Category filter pills exist
    for (const pill of ['All', 'Work', 'Mail and chat', 'Files', 'Code']) {
      assert.ok(findNode(tree, n => n.label === pill && n.on?.press !== undefined), `Expected category pill "${pill}"`)
    }

    // Filter to Code -> shows GitLab & Context7, hides Notion & Slack
    const codePill = findNode(tree, n => n.label === 'Code' && n.on?.press !== undefined)
    eng.fireAt(codePill.k, 'press', { x: 4, y: 4, w: 50, h: 28 })
    tree = eng.draw()
    txt = allText(tree)
    assert.ok(txt.includes('GitLab') && txt.includes('Context7'), 'Expected Code services under Code pill')
    assert.ok(!txt.includes('Notion') && !txt.includes('Google Drive'), 'Non-Code services should be filtered out')

    // Combine live search while category pill stays active
    const searchEntry = findNode(tree, n => n.t === 'entry' && String(n.label ?? '').startsWith('Search '))
    assert.ok(searchEntry, 'Expected catalog search Entry')
    eng.fireAt(searchEntry.k, 'change', 'git')
    tree = eng.draw()
    txt = allText(tree)
    assert.ok(txt.includes('GitLab') && !txt.includes('Context7'), 'Expected live search + Code pill to narrow to GitLab')
    // Category pills remain visible during search
    assert.ok(findNode(tree, n => n.label === 'Files' && n.on?.press !== undefined), 'Category pills must stay visible while searching')

    // Switch to Files with search cleared -> shows Google Drive
    const clearBtn = findNode(tree, n => n.label === 'Clear service search')
    assert.ok(clearBtn, 'Expected Clear service search button')
    eng.fireAt(clearBtn.k, 'press', { x: 4, y: 4, w: 28, h: 28 })
    tree = eng.draw()
    const filesPill = findNode(tree, n => n.label === 'Files' && n.on?.press !== undefined)
    eng.fireAt(filesPill.k, 'press', { x: 4, y: 4, w: 50, h: 28 })
    tree = eng.draw()
    txt = allText(tree)
    assert.ok(txt.includes('Google Drive') && !txt.includes('GitLab'), 'Expected Google Drive under Files pill')
  }
})

// ============================================================================
// Round 38: Settings -> Safety (Inline Visual Draft Diffs & Grants Search)
// ============================================================================

test('Round 38: Settings Safety Review diff expands Live vs @draft Previews + unified diff, and grants search filters & revokes', () => {
  const F = files()
  F.set('screens/home@draft', F.get('screens/home'))
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/settings-safety', { screen: size })
    let tree = eng.draw()
    let txt = allText(tree)

    // Draft row displays +/- badges and 1-click Review diff button
    assert.ok(txt.includes('Draft of Home'), 'Expected pending Draft of Home row')
    assert.ok(txt.includes('+2') && txt.includes('-1'), 'Expected +2 / -1 draft diff badges')
    const reviewBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Review diff')
    assert.ok(reviewBtn, `Expected Review diff button at ${size.width}x${size.height}`)

    // Expand Review diff -> shows Live & @draft Previews + UnifiedCodeDiff hunks
    eng.fireAt(reviewBtn.k, 'press', { x: 4, y: 4, w: 90, h: 30 })
    tree = eng.draw()
    txt = allText(tree)
    assert.ok(txt.includes('Hide diff'), 'Expected Review diff button to toggle to Hide diff')
    assert.ok(txt.includes('screens/home') && txt.includes('screens/home@draft'), 'Expected Live and @draft labels/paths')
    const livePreview = findNode(tree, n => n.label === 'Live: screens/home')
    const draftPreview = findNode(tree, n => n.label === 'Draft: screens/home@draft')
    assert.ok(livePreview && draftPreview, 'Expected side-by-side Live & @draft <Preview> cards')
    assert.ok(txt.includes('@@ -12,4 +12,5 @@') && txt.includes('<CalendarStrip />'), 'Expected unified code diff hunk inside expanded draft panel')

    // Collapse Review diff cleanly
    const hideBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Hide diff')
    eng.fireAt(hideBtn.k, 'press', { x: 4, y: 4, w: 90, h: 30 })
    tree = eng.draw()
    assert.ok(!allText(tree).includes('@@ -12,4 +12,5 @@'), 'Expected unified diff panel to collapse on Hide diff')

    // Search grants audit log by device ("Pixel 9")
    const grantSearch = findNode(tree, n => n.t === 'entry' && String(n.label ?? '').includes('Filter permissions'))
    assert.ok(grantSearch, `Expected grants search input at ${size.width}x${size.height}`)
    eng.fireAt(grantSearch.k, 'change', 'Pixel 9')
    tree = eng.draw()
    txt = allText(tree)
    assert.ok(txt.includes('Run Morning brief on weekdays at 08:00'), 'Expected Pixel 9 grant to match filter')
    assert.ok(!txt.includes('Create issue in Linear'), 'Non-matching Linear grant should be hidden')

    // Revoke the filtered grant with 1 click
    const revokeBtn = findNode(tree, n => n.label === 'Take back: Run Morning brief on weekdays at 08:00')
    assert.ok(revokeBtn, 'Expected Take back button on filtered grant')
    eng.fireAt(revokeBtn.k, 'press', { x: 4, y: 4, w: 80, h: 28 })
    tree = eng.draw()
    const revokeActs = eng.acts()
    assert.ok(
      revokeActs.some(a => a.put === 'grants/g3' && a.fields?.on === false),
      `Expected grant revocation put, got: ${JSON.stringify(revokeActs)}`
    )
  }
})

// ============================================================================
// Round 39a: Share Expiry Presets & Instant Copied Link Confirmation
// ============================================================================

test('Round 39a: Share screen passes expires_ms for Never/24h/7d/30d presets and confirms Copied link', () => {
  const F = files()
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/share', { screen: size })
    let tree = eng.draw()

    // Verify all 4 expiry presets exist
    for (const label of ['Never', '24 hours', '7 days', '30 days']) {
      assert.ok(findNode(tree, n => n.label === label && n.on?.press !== undefined), `Expected expiry preset "${label}" at ${size.width}x${size.height}`)
    }

    // Default "Never" omits expires_ms
    let shareTrusted = collectNodes(tree).find(n => n.t === 'trusted' && n.do?.share === 'board')
    assert.ok(shareTrusted, 'Expected Trusted share button')
    assert.equal(shareTrusted.do.expires_ms, undefined, 'Never preset should leave expires_ms undefined')

    // Select each expiry preset and check exact expires_ms delta
    for (const [label, deltaMs] of [['24 hours', DAY], ['7 days', 7 * DAY], ['30 days', 30 * DAY]]) {
      const opt = findNode(tree, n => n.label === label && n.on?.press !== undefined)
      eng.fireAt(opt.k, 'press', { x: 4, y: 4, w: 60, h: 28 })
      tree = eng.draw()
      shareTrusted = collectNodes(tree).find(n => n.t === 'trusted' && n.do?.share === 'board')
      assert.equal(shareTrusted.do.expires_ms, NOW + deltaMs, `Expected expires_ms for ${label} to equal NOW + ${deltaMs}`)
    }

    // Press Copy invite link -> triggers app.copy and shows instant "Copied link" confirmation
    const copyBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Copy invite link')
    assert.ok(copyBtn, 'Expected Copy invite link button')
    eng.fireAt(copyBtn.k, 'press', { x: 4, y: 4, w: 120, h: 30 })
    tree = eng.draw()
    const acts = eng.acts()
    assert.ok(acts.some(a => a.app === 'copy' && String(a.args[0]).includes('#share=')), 'Expected app.copy with share link')
    assert.ok(allText(tree).includes('Copied link'), 'Expected instant "Copied link" visual confirmation')
  }
})

// ============================================================================
// Round 39b: Quick-Capture Keyboard Flow & Saved Confirmation Banner
// ============================================================================

test('Round 39b: Quick-Capture supports mod+1/2/3 tab switch, mod+enter quick submit, and saved banner with Open page', () => {
  const F = files()
  for (const size of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/quick-capture', { screen: size })
    let tree = eng.draw()
    assert.ok(findNode(tree, n => n.t === 'entry' && n.label === 'Quick note'), 'Expected Note tab active initially')

    // Switch to Ask with mod+2, submit with mod+enter
    eng.key('mod+2')
    tree = eng.draw()
    const askEntry = findNode(tree, n => n.t === 'entry' && n.label === 'Quick ask')
    assert.ok(askEntry, 'Expected mod+2 to switch to Ask tab')
    eng.fireAt(askEntry.k, 'change', 'Summarize launch blockers')
    tree = eng.draw()
    eng.key('mod+enter')
    tree = eng.draw()
    const askActs = eng.acts()
    assert.ok(
      askActs.some(a => a.app === 'ask' && a.args[0] === 'Summarize launch blockers'),
      `Expected mod+enter in Ask tab to call app.ask, got: ${JSON.stringify(askActs)}`
    )

    // Switch to Glance with mod+3
    eng.key('mod+3')
    tree = eng.draw()
    assert.ok(findNode(tree, n => n.t === 'scroll' && n.page === 'apps/board'), 'Expected mod+3 to switch to Glance tab with Outlet')

    // Switch back to Note with mod+1, type a note, and submit with mod+enter
    eng.key('mod+1')
    tree = eng.draw()
    const noteEntry = findNode(tree, n => n.t === 'entry' && n.label === 'Quick note')
    assert.ok(noteEntry, 'Expected mod+1 to switch back to Note tab')
    eng.fireAt(noteEntry.k, 'change', 'Follow up with design team')
    tree = eng.draw()
    eng.key('mod+enter')
    tree = eng.draw()

    const noteActs = eng.acts()
    assert.ok(
      noteActs.some(a => String(a.add ?? '').startsWith('board/notes/') && a.fields?.text === 'Follow up with design team'),
      `Expected mod+enter in Note tab to add record to board/notes, got: ${JSON.stringify(noteActs)}`
    )

    // Confirmation banner shows saved message + 1-click Open page button
    const txt = allText(tree)
    assert.ok(txt.includes('Saved to Launch board'), `Expected saved confirmation banner, got:\n${txt}`)
    const openBtn = findNode(tree, n => n.on?.press !== undefined && allText(n) === 'Open page')
    assert.ok(openBtn, 'Expected 1-click Open page button in confirmation banner')
    eng.fireAt(openBtn.k, 'press', { x: 4, y: 4, w: 90, h: 28 })
    const openActs = eng.acts()
    assert.ok(
      openActs.some(a => a.app === 'open' && a.args[0] === 'board'),
      `Expected Open page button to call app.open('board'), got: ${JSON.stringify(openActs)}`
    )
  }
})

// ============================================================================
// Round 40: docs/SCREENS.md documents all 12 new built-in made/device kinds
// ============================================================================

test('Round 40: docs/SCREENS.md documents all new built-in made/device kinds, actions, and trusted steps', () => {
  const doc = readFileSync('docs/SCREENS.md', 'utf8')
  for (const kind of [
    'gallery_apps', 'gallery_styles', 'gallery_published',
    'shares', 'share_invite', 'presence',
    'variants', 'inspect', 'councils',
    'conflicts', 'attachments', 'scans',
  ]) {
    assert.ok(doc.includes(`\`${kind}\``), `docs/SCREENS.md is missing documentation for \`${kind}\``)
  }
  for (const token of [
    'revoke_share', 'gallery_install', 'gallery_remix', 'gallery_publish',
    'request_variants', 'apply_variant', 'council', 'resolve_conflict', 'attach_file', 'popout',
  ]) {
    assert.ok(doc.includes(token), `docs/SCREENS.md is missing documentation for \`${token}\``)
  }
})

if (!process.exitCode) console.log(`\nAll ${passed} QoL Batch 8 Node+WASM tests passed!`)
