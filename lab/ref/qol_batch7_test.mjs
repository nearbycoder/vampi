#!/usr/bin/env node
// Node + WASM verification tests for QoL Batch 7 (Rounds 31–35):
//   Round 31: Home Polish & Quick Actions (screens/home.jsx)
//   Round 32: Chat & Chat List Ergonomics (screens/chat.jsx, screens/chat-list.jsx)
//   Round 33: Styles Browser Filtering & 1-Click Remix in Style Studio (screens/styles.jsx)
//   Round 34: Questions Flow Context & Notices Clear-All (screens/questions.jsx, screens/notices.jsx)
//   Round 35: Offline Sync & Field-by-Field Conflict Resolver Polish (screens/offline.jsx)
import assert from 'node:assert/strict'
import { files } from './files.mjs'
import { load, Lab } from '../../packages/stage_lab/lab.mjs'

await load()

const NOW = 1798018860000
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
    if (p.startsWith('kit/') || p === 'styles/night' || p === `styles/${style}` || (style !== 'night' && p.startsWith('screens/'))) put(p)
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
  'screens/home',
  'screens/chat',
  'screens/chat-list',
  'screens/styles',
  'screens/notices',
  'screens/questions',
  'screens/offline',
]

// ============================================================================
// 0. Static + Runtime stage.check and Desktop + Phone rendering
// ============================================================================

test('stage.check passes with 0 warnings/errors on all 7 QoL Batch 7 screens', () => {
  const F = files()
  for (const path of TARGETS) {
    const report = runCheck(F, path)
    assert.ok(report.startsWith('The page works.'), `stage.check failed for ${path}:\n${report}`)
  }
})

test('all 7 screens render cleanly at desktop (1200x800) and phone (390x844) in WASM', () => {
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
// Round 31: Home Polish & Quick Actions (screens/home.jsx)
// ============================================================================

test('Round 31: Home SetUp mentions local/open agents (Ollama, LM Studio, Gemini CLI)', () => {
  const F = files()
  const eng = openWasm(F, 'screens/home', {
    records: {
      pages: [], chats: [], asks: [], automations: [],
      agents: [{ id: 'claude', name: 'Claude Code', status: 'missing' }],
    },
  })
  const txt = allText(eng.draw())
  for (const name of ['Claude Code', 'Codex', 'Antigravity', 'OpenCode', 'Gemini CLI', 'Ollama', 'LM Studio']) {
    assert.ok(txt.includes(name), `Expected SetUp copy to mention ${name}, got:\n${txt}`)
  }
})

test('Round 31: Home Quick actions strip opens Gallery, Style Studio, and Quick capture on desktop & phone', () => {
  const F = files()
  for (const screen of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/home', { screen })
    let tree = eng.draw()
    const txt = allText(tree)
    assert.ok(txt.includes('Quick actions'), 'Expected Quick actions label')

    tree = pressNode(eng, tree, n => n.label === 'Gallery', 'Gallery quick action')
    assert.ok(eng.acts().some(a => a.app === 'open' && a.args[0] === 'gallery'), 'Expected app.open(gallery)')

    tree = pressNode(eng, tree, n => n.label === 'Style Studio', 'Style Studio quick action')
    assert.ok(eng.acts().some(a => a.app === 'open' && a.args[0] === 'screens/style-studio'), 'Expected app.open(screens/style-studio)')

    tree = pressNode(eng, tree, n => n.label === 'Quick capture', 'Quick capture quick action')
    assert.ok(eng.acts().some(a => a.app === 'open' && a.args[0] === 'quick-capture'), 'Expected app.open(quick-capture)')
  }
})

test('Round 31: Home shows inline conflict & pending sync banner with 1-click resolve/sync actions', () => {
  const F = files()
  // Conflict + pending state
  const eng = openWasm(F, 'screens/home', {
    records: {
      session: [{ id: 'this', env_name: 'Studio', link: 'online', pending: 2 }],
      conflicts: [{ id: 'ob1', kind: 'cards', rec_id: 'c1', op: 'put', base: { title: 'A' }, local: { title: 'B' }, remote: { title: 'C' }, fields: ['title'], at_ms: NOW - 60000 }],
    },
  })
  let tree = eng.draw()
  const txt = allText(tree)
  assert.ok(txt.includes('1 sync conflict') && txt.includes('2 offline edits'), `Expected conflict + pending banner, got:\n${txt}`)
  pressNode(eng, tree, n => allText(n) === 'Resolve conflicts', 'Resolve conflicts button')
  assert.ok(eng.acts().some(a => a.app === 'open' && a.args[0] === 'screens/offline'), 'Expected Resolve conflicts to open screens/offline')

  // Pending-only state (no conflicts) exposes Sync now + Review
  const engPending = openWasm(F, 'screens/home', {
    records: {
      session: [{ id: 'this', env_name: 'Studio', link: 'online', pending: 3 }],
      conflicts: [],
    },
  })
  let treePending = engPending.draw()
  assert.ok(allText(treePending).includes('3 offline edits queued to sync.'), 'Expected pending-only banner')
  pressNode(engPending, treePending, n => allText(n) === 'Sync now', 'Home Sync now button')
  assert.ok(engPending.acts().some(a => a.app === 'do' && a.args[0] === 'sync_now'), 'Expected Sync now to call app.do(sync_now)')
})

// ============================================================================
// Round 32: Chat & Chat List Ergonomics (screens/chat.jsx, screens/chat-list.jsx)
// ============================================================================

test('Round 32: ChatStart mentions local agents and includes A/B layout & phone check quick-start idea', () => {
  const F = files()
  // No ready agents
  const engNone = openWasm(F, 'screens/chat', {
    params: { chat: 'new' },
    records: { agents: [{ id: 'claude', name: 'Claude Code', status: 'missing' }], chats: [] },
  })
  const noneTxt = allText(engNone.draw())
  for (const name of ['Claude Code', 'Codex', 'Antigravity', 'OpenCode', 'Gemini CLI', 'Ollama', 'LM Studio']) {
    assert.ok(noneTxt.includes(name), `Expected ChatStart no-agent copy to mention ${name}, got:\n${noneTxt}`)
  }

  // Ready agent, new general chat -> has A/B layout & phone check idea
  const engNew = openWasm(F, 'screens/chat', { params: { chat: 'new' } })
  let tree = engNew.draw()
  const txt = allText(tree)
  assert.ok(txt.includes('Try A/B layouts & check on a phone'), `Expected A/B + phone quick-start idea, got:\n${txt}`)
  pressNode(engNew, tree, n => n.label === 'Try A/B layouts & check on a phone', 'A/B + phone idea')
  assert.ok(engNew.acts().some(a => a.app === 'ask' && String(a.args[0]).includes('A/B layout variations')), 'Expected pressing idea to call app.ask(...)')

  // Page-scoped chat -> has Compare A/B layout variations & Check this page on a phone
  const engPage = openWasm(F, 'screens/chat', { params: { chat: 'new', about: 'board' } })
  const pageTxt = allText(engPage.draw())
  assert.ok(pageTxt.includes('Compare A/B layout variations'), 'Expected page-scoped A/B layout idea')
  assert.ok(pageTxt.includes('Check this page on a phone'), 'Expected page-scoped phone check idea')
})

test('Round 32: Chat List filter pills (All/Active/Pinned/Archived), clear badges, and 1-click Pin/Archive toggles', () => {
  const F = files()
  for (const screen of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/chat-list', { screen })
    let tree = eng.draw()
    const initialTxt = allText(tree)
    for (const pill of ['All', 'Active', 'Pinned', 'Archived']) {
      assert.ok(initialTxt.includes(pill), `Expected filter pill "${pill}"`)
    }
    // Waiting and unread badges visible clearly
    assert.ok(initialTxt.includes('Needs you'), 'Expected Needs you waiting badge')
    assert.ok(initialTxt.includes('New'), 'Expected New unread badge')

    // Filter: Pinned -> shows pinned chats only
    tree = pressNode(eng, tree, n => n.label === 'Pinned', 'Pinned filter pill')
    let txt = allText(tree)
    assert.ok(txt.includes('Weekly metrics with a chart for each number'), 'Expected pinned chat c-done')
    assert.ok(!txt.includes('Show blocked cards first'), 'Unpinned chat should be hidden under Pinned')

    // Filter: Active -> shows running / waiting / unread chats
    tree = pressNode(eng, tree, n => n.label === 'Active', 'Active filter pill')
    txt = allText(tree)
    assert.ok(txt.includes('Show blocked cards first'), 'Running chat should show in Active')
    assert.ok(txt.includes('Track my open pull requests'), 'Unread chat should show in Active')
    assert.ok(!txt.includes('Weekly metrics with a chart for each number'), 'Idle read chat should not show in Active')

    // Filter: Archived -> shows archived chats immediately without scrolling/expanding
    tree = pressNode(eng, tree, n => n.label === 'Archived', 'Archived filter pill')
    txt = allText(tree)
    assert.ok(txt.includes('Import contacts from a CSV'), 'Expected archived chat c8 under Archived')
    assert.ok(!txt.includes('Show blocked cards first'), 'Active chat should not show under Archived')

    // Quick 1-click Pin toggle on a chat row (switch back to Active and pin c-live)
    tree = pressNode(eng, tree, n => n.label === 'Active', 'Active filter pill for quick toggle')
    tree = pressNode(eng, tree, n => n.label === 'Pin Show blocked cards first', 'Quick pin button')
    const pinnedRow = eng.rows('chats').find(c => c.id === 'c-live')
    assert.equal(pinnedRow?.pinned, true, 'Expected 1-click Pin toggle to set pinned=true')

    // Quick 1-click Archive toggle on c-live
    tree = pressNode(eng, tree, n => n.label === 'Archive Show blocked cards first', 'Quick archive button')
    const archivedRow = eng.rows('chats').find(c => c.id === 'c-live')
    assert.equal(archivedRow?.archived, true, 'Expected 1-click Archive toggle to set archived=true')
  }
})

// ============================================================================
// Round 33: Styles Browser Filtering & 1-Click Remix in Style Studio (screens/styles.jsx)
// ============================================================================

test('Round 33: Styles live search, All/Dark/Light toggle, Active badge, and 1-click Customize in Studio', () => {
  const F = files()
  const stylesRecs = [
    { id: 'night', title: 'Night', about: 'Near black, warm greys and one deep red', dark: true, style: {} },
    { id: 'day', title: 'Day', about: 'Warm white, ink and one deep red', dark: false, style: {} },
    { id: 'harbour', title: 'Harbour', about: 'Slate blue and brass', dark: true, own: true, style: {} },
    { id: 'news', title: 'Newspaper', about: 'Ink, rules and serifs', dark: false, own: true, style: {} },
  ]
  for (const screen of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/styles', {
      screen,
      records: {
        session: [{ id: 'this', env_name: 'Studio', link: 'online' }],
        settings: [{ id: 'look', style: 'night' }],
        styles: stylesRecs,
      },
    })
    let tree = eng.draw()
    const txt = allText(tree)
    assert.ok(txt.includes('Active'), 'Expected "Active" badge on current style')
    assert.ok(!txt.includes('In use'), 'Old "In use" label should be replaced by "Active"')
    assert.ok(txt.includes('Customize in Studio'), 'Expected Customize in Studio action on cards')

    // Dark filter
    tree = pressNode(eng, tree, n => n.label === 'Dark', 'Dark filter toggle')
    let filteredTxt = allText(tree)
    assert.ok(filteredTxt.includes('Night') && filteredTxt.includes('Harbour'), 'Expected dark styles under Dark')
    assert.ok(!filteredTxt.includes('Newspaper'), 'Light style Newspaper should be hidden under Dark')

    // Light filter
    tree = pressNode(eng, tree, n => n.label === 'Light', 'Light filter toggle')
    filteredTxt = allText(tree)
    assert.ok(filteredTxt.includes('Day') && filteredTxt.includes('Newspaper'), 'Expected light styles under Light')
    assert.ok(!filteredTxt.includes('Harbour'), 'Dark style Harbour should be hidden under Light')

    // All filter + live search
    tree = pressNode(eng, tree, n => n.label === 'All', 'All filter toggle')
    const searchEntry = findNode(tree, n => n.t === 'entry' && n.label === 'Search styles')
    assert.ok(searchEntry, 'Expected live Search styles input')
    eng.fireAt(searchEntry.k, 'change', 'brass')
    tree = eng.draw()
    const searchTxt = allText(tree)
    assert.ok(searchTxt.includes('Harbour'), 'Search for "brass" should match Harbour')
    assert.ok(!searchTxt.includes('Newspaper'), 'Search for "brass" should hide Newspaper')

    // 1-click Customize in Studio passes { from: style.id }
    pressNode(eng, tree, n => n.label === 'Customize Harbour in Studio', 'Customize Harbour in Studio button')
    assert.ok(
      eng.acts().some(a => a.app === 'open' && a.args[0] === 'screens/style-studio' && a.args[1]?.from === 'harbour'),
      'Expected Customize in Studio to call app.open("screens/style-studio", { from: "harbour" })'
    )

    // Empty search -> Clear filters resets
    eng.fireAt(searchEntry.k, 'change', 'nonexistent-theme-xyz')
    tree = eng.draw()
    assert.ok(allText(tree).includes('No matching styles'), 'Expected empty state for unmatched search')
    tree = pressNode(eng, tree, n => allText(n) === 'Clear filters', 'Clear filters button')
    assert.ok(allText(tree).includes('Night') && allText(tree).includes('Day'), 'Clear filters should restore all styles')
  }
})

// ============================================================================
// Round 34: Questions Flow Context & Notices Clear-All (screens/questions.jsx, screens/notices.jsx)
// ============================================================================

test('Round 34: Questions shows header count, cross-service from -> to warn badge, and relative timestamps', () => {
  const F = files()
  for (const screen of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/questions', {
      screen,
      records: {
        asks: [
          {
            id: 'a1', chat: 'c2', kind: 'allow', status: 'pending', service: 'Slack',
            from: ['Gmail'], to: 'Slack',
            title: 'Send summary to #finance',
            detail: 'Q4 revenue report attached.',
            options: [{ id: 'once', name: 'Allow once' }, { id: 'no', name: 'Do not allow' }],
            at_ms: NOW - 6 * 60000,
          },
          {
            id: 'a2', chat: 'c3', kind: 'allow', status: 'pending', service: 'GitHub',
            title: 'Comment on PR #42',
            options: [{ id: 'once', name: 'Allow once' }, { id: 'no', name: 'Do not allow' }],
            at_ms: NOW - 18 * 60000,
          },
        ],
      },
    })
    const tree = eng.draw()
    const txt = allText(tree)
    assert.ok(txt.includes('2 requests waiting'), `Expected crisp header count badge, got:\n${txt}`)
    assert.ok(txt.includes('Gmail -> Slack'), `Expected cross-service from -> to flow badge, got:\n${txt}`)
    assert.ok(txt.includes('Cross-service data flow'), 'Expected cross-service context label')
    assert.ok(txt.includes('6 min') && txt.includes('18 min'), `Expected relative ago() timestamps, got:\n${txt}`)
  }
})

test('Round 34: Notices renders relative timestamps and 1-click Clear all when 2+ notices exist', () => {
  const F = files()
  for (const screen of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/notices', {
      screen,
      records: {
        notices: [
          { id: 'n1', text: 'First change saved', tone: 'good', at_ms: NOW - 120000 },
          { id: 'n2', text: 'Second change refused', tone: 'bad', at_ms: NOW - 300000 },
        ],
      },
    })
    let tree = eng.draw()
    const txt = allText(tree)
    assert.ok(txt.includes('2 min') && txt.includes('5 min'), `Expected relative timestamps, got:\n${txt}`)
    assert.ok(txt.includes('Clear all'), 'Expected Clear all button when 2+ notices exist')

    tree = pressNode(eng, tree, n => allText(n) === 'Clear all', 'Clear all button')
    assert.equal(eng.rows('notices').length, 0, 'Expected Clear all to remove every notice')
    assert.ok(allText(tree).includes('No notices'), 'Expected empty state after Clear all')
  }

  // Only 1 notice -> Clear all should not appear
  const engOne = openWasm(F, 'screens/notices', {
    records: { notices: [{ id: 'n1', text: 'Single notice', at_ms: NOW - 60000 }] },
  })
  const oneTxt = allText(engOne.draw())
  assert.ok(!oneTxt.includes('Clear all'), 'Clear all should only appear when 2+ notices exist')
})

// ============================================================================
// Round 35: Offline Sync & Field-by-Field Conflict Resolver Polish (screens/offline.jsx)
// ============================================================================

test('Round 35: Offline conflict cards show Base / Yours / Server, live pending counter, and 1-click Sync now', () => {
  const F = files()
  for (const screen of [{ width: 1200, height: 800 }, { width: 390, height: 844 }]) {
    const eng = openWasm(F, 'screens/offline', {
      screen,
      records: {
        session: [{ id: 'this', env: 'studio', env_name: 'Studio', url: 'studio.local:1897', link: 'online', pending: 4 }],
        environments: [{ id: 'studio', name: 'Studio', url: 'studio.local:1897', link: 'online', current: true }],
        conflicts: [
          {
            id: 'ob1', kind: 'cards', rec_id: 'c1', op: 'put',
            base: { title: 'Draft', status: 'todo' },
            local: { title: 'Local title', status: 'doing' },
            remote: { id: 'c1', title: 'Server title', status: 'done' },
            fields: ['title', 'status'],
            at_ms: NOW - 180000,
          },
        ],
      },
    })
    let tree = eng.draw()
    const txt = allText(tree)
    // Field-by-field Base / Yours / Server labels & values
    for (const want of ['Base', 'Yours', 'Server', 'Draft', 'Local title', 'Server title', 'todo', 'doing', 'done']) {
      assert.ok(txt.includes(want), `Expected "${want}" in 3-way conflict comparison, got:\n${txt}`)
    }
    // Live pending-outbox mutation counter
    assert.ok(txt.includes('4 pending') && txt.includes('4 mutations saved on this device'), `Expected pending outbox counter, got:\n${txt}`)

    // 1-click Sync now button
    pressNode(eng, tree, n => allText(n) === 'Sync now', 'Sync now button')
    assert.ok(eng.acts().some(a => a.app === 'do' && a.args[0] === 'sync_now'), 'Expected Sync now to call app.do(sync_now)')

    // Keep Mine / Keep Server / Merge resolution actions still work
    pressNode(eng, tree, n => allText(n) === 'Merge', 'Merge conflict button')
    assert.ok(
      eng.acts().some(a => a.app === 'do' && a.args[0] === 'resolve_conflict' && a.args[1]?.id === 'ob1' && a.args[1]?.choice === 'merge'),
      'Expected Merge button to dispatch resolve_conflict'
    )
  }
})

test('Round 35: OfflineBar shows live pending-outbox badge and 1-click Sync now action', () => {
  const F = files()
  F.set('pages/offline-bar-test', `
    import { OfflineBar } from 'screens/offline'
    export const page = { title: 'OfflineBarTest', icon: 'wifi', about: 'test' }
    export default function OfflineBarTest() {
      return <Col w="fill"><OfflineBar /></Col>
    }
  `)
  const eng = openWasm(F, 'pages/offline-bar-test', {
    records: {
      session: [{ id: 'this', env_name: 'Studio', link: 'online', pending: 5 }],
      conflicts: [],
    },
  })
  const tree = eng.draw()
  const txt = allText(tree)
  assert.ok(txt.includes('5 mutations pending'), `Expected pending counter in OfflineBar, got:\n${txt}`)
  pressNode(eng, tree, n => allText(n) === 'Sync now', 'OfflineBar Sync now button')
  assert.ok(eng.acts().some(a => a.app === 'do' && a.args[0] === 'sync_now'), 'Expected OfflineBar Sync now to call app.do(sync_now)')
})

test('all 7 screens render cleanly across night, day, terminal, and brutal styles', () => {
  const F = files()
  for (const style of ['night', 'day', 'terminal', 'brutal']) {
    for (const path of TARGETS) {
      const eng = openWasm(F, path, { style, screen: { width: 1200, height: 800 } })
      const tree = eng.draw()
      assert.ok(collectNodes(tree).length > 5, `${path} in style "${style}" drew too few nodes`)
    }
  }
})

console.log(`\nQoL Batch 7 tests: ${passed} passed`)
