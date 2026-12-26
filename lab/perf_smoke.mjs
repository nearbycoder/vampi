#!/usr/bin/env node
// Reproducible, zero-dependency performance & safety smoke scorecard for Vampi.
//
// Measures:
//   1. `scripts/pack.mjs --all` full catalog pack time & output size
//   2. `stage` WASM cold & warm draw latency across key built-in screens
//      (`home`, `chat`, `gallery`, `style-studio`, `devtools`)
//   3. `apps/demo/try.mjs` WASM press latency (when built, or after quick check)
//   4. `packages/stage_lab/hostile.mjs` guard status
//
// Usage:
//   node lab/perf_smoke.mjs [--json] [--skip-hostile] [--warm 5]
import { spawnSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { files as loadRepoFiles } from './ref/files.mjs'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const args = process.argv.slice(2)
const wantJson = args.includes('--json')
const skipHostile = args.includes('--skip-hostile')
const warmIdx = args.indexOf('--warm')
const WARM_RUNS = warmIdx >= 0 ? Math.max(1, Number(args[warmIdx + 1]) || 5) : 5
const SCREENS = ['home', 'chat', 'gallery', 'style-studio', 'devtools']
const VIEWPORT = { width: 1200, height: 800 }
const NOW = Date.UTC(2026, 11, 23, 9, 41)

function toolEnv() {
  const env = { ...process.env }
  const b19 = path.join(os.homedir(), '.blood', 'toolchains', 'v0.0.19')
  if (fs.existsSync(path.join(b19, 'blood'))) {
    env.PATH = `${b19}${path.delimiter}${env.PATH ?? ''}`
  }
  return env
}

function hasCommand(cmd, env) {
  const res = spawnSync('sh', ['-c', `command -v ${cmd}`], { env, encoding: 'utf8' })
  return res.status === 0
}

function kitsOf(filesMap) {
  const out = {}
  for (const [p, s] of filesMap) {
    if (!p.startsWith('kit/')) continue
    const names = [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])
    for (const m of s.matchAll(/^export \{([^}]+)\}/gm)) {
      for (const raw of m[1].split(',')) {
        const name = raw.trim().split(/\s+as\s+/).pop()?.trim()
        if (name && /^[A-Z]\w*$/.test(name) && !names.includes(name)) names.push(name)
      }
    }
    out[p] = names
  }
  return out
}

function median(values) {
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

// 1. Full catalog pack timing & size
function benchPack() {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vampi-perf-pack-'))
  const outPath = path.join(tmpDir, 'vampi-all.pack')
  try {
    const t0 = performance.now()
    const res = spawnSync(process.execPath, [path.join(ROOT, 'scripts/pack.mjs'), '--all', '--out', outPath], {
      cwd: ROOT,
      encoding: 'utf8',
    })
    const ms = performance.now() - t0
    if (res.status !== 0) {
      return { ok: false, ms, bytes: 0, summary: (res.stderr || res.stdout || 'pack failed').trim() }
    }
    const bytes = fs.existsSync(outPath) ? fs.statSync(outPath).size : 0
    return { ok: true, ms, bytes, summary: (res.stdout || '').trim() }
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true })
  }
}

// Ensure dist/stage.wasm is available (building via stage_lab/build.sh if needed and wasm-ld exists)
function ensureStageWasm(env) {
  const wasmPath = path.join(ROOT, 'dist/stage.wasm')
  if (fs.existsSync(wasmPath)) return { ok: true, built: false, buildMs: 0, wasmBytes: fs.statSync(wasmPath).size }
  if (!hasCommand('wasm-ld', env) || !hasCommand('blood', env)) {
    return { ok: false, built: false, buildMs: 0, reason: 'dist/stage.wasm missing and wasm-ld/blood unavailable' }
  }
  const t0 = performance.now()
  const res = spawnSync('sh', [path.join(ROOT, 'packages/stage_lab/build.sh')], {
    cwd: ROOT,
    env,
    encoding: 'utf8',
  })
  const buildMs = performance.now() - t0
  if (res.status !== 0 || !fs.existsSync(wasmPath)) {
    return { ok: false, built: false, buildMs, reason: (res.stderr || res.stdout || 'build.sh failed').trim() }
  }
  return { ok: true, built: true, buildMs, wasmBytes: fs.statSync(wasmPath).size }
}

// 2. Stage WASM cold & warm draw latency across key built-in screens
async function benchScreens(stageReady) {
  if (!stageReady.ok) {
    return { ok: false, skipped: true, reason: stageReady.reason, screens: [] }
  }
  const { load, Lab } = await import('../packages/stage_lab/lab.mjs')
  await load()
  const F = loadRepoFiles()
  const kits = kitsOf(F)
  const results = []
  let allOk = true

  for (const name of SCREENS) {
    const page = `screens/${name}`
    if (!F.has(page)) {
      results.push({ screen: name, ok: false, error: `${page} not found` })
      allOk = false
      continue
    }
    try {
      const world = new Lab(1)
      const loaded = new Set()
      const loadDeps = roots => {
        const queue = [...roots]
        while (queue.length) {
          const p = queue.pop()
          if (loaded.has(p) || !F.has(p)) continue
          loaded.add(p)
          world.do(0, p, F.get(p))
          for (const m of F.get(p).matchAll(/['"`]([\w./-]+)['"`]/g)) {
            if (F.has(m[1])) queue.push(m[1])
          }
        }
      }
      const call = (fn, ...a) => {
        const s = world.do(5, fn, JSON.stringify(a))
        return s ? JSON.parse(s) : undefined
      }
      let coldSteps = 0
      const drawWithDeps = () => {
        while (true) {
          let err = null
          try {
            world.do(3)
            coldSteps += JSON.parse(world.do(4) || '{}').steps ?? 0
          } catch (e) { err = e }
          const wanted = call('wanted') ?? []
          const missing = wanted.filter(p => F.has(p) && !loaded.has(p))
          if (missing.length) {
            loadDeps(missing)
            call('arrived')
          } else if (err) {
            throw err
          } else {
            return
          }
        }
      }

      const tCold0 = performance.now()
      loadDeps([page, 'screens/shell', 'styles/night', ...[...F.keys()].filter(p => p.startsWith('kit/'))])
      world.do(1, JSON.stringify({ kits, page, size: VIEWPORT, now: NOW, previews: 1e9 }))
      drawWithDeps()
      const coldMs = performance.now() - tCold0

      const warmSamples = []
      let warmSteps = 0
      for (let i = 0; i < WARM_RUNS; i++) {
        world.do(11)
        const t0 = performance.now()
        world.do(3)
        warmSamples.push(performance.now() - t0)
        warmSteps = JSON.parse(world.do(4) || '{}').steps ?? warmSteps
      }

      results.push({
        screen: name,
        ok: true,
        coldMs,
        warmMedianMs: median(warmSamples),
        warmMinMs: Math.min(...warmSamples),
        coldSteps,
        warmSteps,
      })
    } catch (e) {
      allOk = false
      results.push({ screen: name, ok: false, error: e.message })
    }
  }
  return { ok: allOk, skipped: false, screens: results }
}

// 3. apps/demo/try.mjs WASM press latency
function benchDemo(env) {
  const demoDir = path.join(ROOT, 'dist/site/demo')
  const coreGz = path.join(demoDir, 'core.wasm.gz')
  const packGz = path.join(demoDir, 'vampi.pack.gz')
  const demoWasm = path.join(ROOT, 'dist/demo.wasm')
  const demoCoreWasm = path.join(ROOT, 'dist/demo-core.wasm')

  if (fs.existsSync(coreGz) && fs.existsSync(packGz)) {
    const t0 = performance.now()
    const res = spawnSync(process.execPath, [path.join(ROOT, 'apps/demo/try.mjs'), demoDir], {
      cwd: ROOT,
      env,
      encoding: 'utf8',
    })
    const totalMs = performance.now() - t0
    const out = `${res.stdout || ''}${res.stderr || ''}`.trim()
    const m = out.match(/A press takes ([0-9.]+) ms/)
    return {
      ok: res.status === 0,
      skipped: false,
      pressMs: m ? Number(m[1]) : null,
      totalMs,
      detail: out,
    }
  }

  // Fallback: check if dist/demo.wasm or dist/demo-core.wasm exists (validates WASM binary)
  const rawWasm = fs.existsSync(demoWasm) ? demoWasm : fs.existsSync(demoCoreWasm) ? demoCoreWasm : null
  if (rawWasm) {
    const bytes = fs.statSync(rawWasm).size
    return {
      ok: true,
      skipped: true,
      pressMs: null,
      detail: `${path.relative(ROOT, rawWasm)} present (${(bytes / 1024).toFixed(0)} KB), but dist/site/demo/{core.wasm.gz,vampi.pack.gz} not packed yet (run scripts/build-site.sh)`,
    }
  }

  return {
    ok: true,
    skipped: true,
    pressMs: null,
    detail: 'demo WASM not built (run scripts/build-site.sh to measure apps/demo/try.mjs press latency)',
  }
}

// 4. packages/stage_lab/hostile.mjs guard status
function benchHostile(stageReady, env) {
  if (skipHostile) return { ok: true, skipped: true, detail: 'skipped via --skip-hostile' }
  if (!stageReady.ok) return { ok: false, skipped: true, detail: stageReady.reason }
  const t0 = performance.now()
  const res = spawnSync(process.execPath, [path.join(ROOT, 'packages/stage_lab/hostile.mjs')], {
    cwd: ROOT,
    env,
    encoding: 'utf8',
  })
  const ms = performance.now() - t0
  const lines = (res.stdout || '').trim().split('\n').filter(Boolean)
  const summary = lines[lines.length - 1] ?? (res.stderr || '').trim()
  const worstLine = lines[0] ?? ''
  const worstMatch = worstLine.match(/^\s*([0-9.]+)\s*ms/)
  return {
    ok: res.status === 0,
    skipped: false,
    ms,
    worstMs: worstMatch ? Number(worstMatch[1]) : null,
    summary,
  }
}

function formatScorecard(report) {
  const lines = []
  lines.push('=== Vampi Performance Smoke Scorecard ===')
  lines.push('')
  const packKb = (report.pack.bytes / 1024).toFixed(1)
  lines.push(`1. Catalog Pack (--all):  ${report.pack.ok ? 'PASS' : 'FAIL'}  ${report.pack.ms.toFixed(1)} ms  (${packKb} KB)`)
  if (report.pack.summary) lines.push(`   ${report.pack.summary}`)
  lines.push('')

  if (report.stage.skipped) {
    lines.push(`2. Stage WASM Screens:    SKIP  (${report.stage.reason})`)
  } else {
    const buildNote = report.stageBuild.built ? ` [built dist/stage.wasm in ${report.stageBuild.buildMs.toFixed(0)} ms]` : ''
    lines.push(`2. Stage WASM Screens:    ${report.stage.ok ? 'PASS' : 'FAIL'}  (warm median of ${WARM_RUNS} runs @ ${VIEWPORT.width}x${VIEWPORT.height})${buildNote}`)
    lines.push('   Screen         Cold (ms)   Warm (ms)   Cold Steps   Status')
    lines.push('   -------------  ----------  ----------  -----------  ------')
    for (const s of report.stage.screens) {
      if (s.ok) {
        lines.push(
          `   ${s.screen.padEnd(13)}  ${s.coldMs.toFixed(1).padStart(10)}  ${s.warmMedianMs.toFixed(2).padStart(10)}  ${String(s.coldSteps).padStart(11)}  PASS`
        )
      } else {
        lines.push(`   ${s.screen.padEnd(13)}  ${'-'.padStart(10)}  ${'-'.padStart(10)}  ${'-'.padStart(11)}  FAIL (${s.error})`)
      }
    }
  }
  lines.push('')

  if (report.demo.skipped) {
    lines.push(`3. Demo WASM Press:       SKIP  (${report.demo.detail})`)
  } else {
    const pressText = report.demo.pressMs !== null ? `${report.demo.pressMs.toFixed(2)} ms/press` : report.demo.detail
    lines.push(`3. Demo WASM Press:       ${report.demo.ok ? 'PASS' : 'FAIL'}  ${pressText}  (total ${report.demo.totalMs.toFixed(0)} ms)`)
  }
  lines.push('')

  if (report.hostile.skipped) {
    lines.push(`4. Hostile Page Guard:    ${report.hostile.ok ? 'SKIP' : 'FAIL'}  (${report.hostile.detail})`)
  } else {
    const worst = report.hostile.worstMs !== null ? `, worst ${report.hostile.worstMs.toFixed(0)} ms` : ''
    lines.push(`4. Hostile Page Guard:    ${report.hostile.ok ? 'PASS' : 'FAIL'}  ${report.hostile.summary} (${(report.hostile.ms / 1000).toFixed(1)} s${worst})`)
  }
  lines.push('')
  lines.push(`Overall: ${report.ok ? 'PASS' : 'FAIL'}`)
  return lines.join('\n')
}

const env = toolEnv()
const pack = benchPack()
const stageBuild = ensureStageWasm(env)
const stage = await benchScreens(stageBuild)
const demo = benchDemo(env)
const hostile = benchHostile(stageBuild, env)
const ok = pack.ok && (stage.ok || stage.skipped) && demo.ok && hostile.ok
const report = { ok, pack, stageBuild, stage, demo, hostile }

if (wantJson) {
  console.log(JSON.stringify(report, null, 2))
} else {
  console.log(formatScorecard(report))
}
process.exit(ok ? 0 : 1)
