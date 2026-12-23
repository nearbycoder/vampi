// Compares how the engine reads pages with how the lab does (lab/ref/check.mjs), and gives it pages with mistakes.
//   node packages/stage_lab/check.mjs            all pages; --run runs them as well, --part 1/4 a part of them
import fs from 'node:fs'
import { files as all } from '../../lab/ref/files.mjs'
import { read } from '../../lab/ref/check.mjs'
import { load, Lab } from './lab.mjs'
const F = all(), kit = new Set([...F].filter(([p]) => p.startsWith('kit/')).flatMap(([, s]) => [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])))
const run = process.argv.includes('--run'), at = process.argv.indexOf('--part'), part = at < 0 ? [1, 1] : process.argv[at + 1].split('/').map(Number)
await load(); const l = new Lab()
const start = performance.now()
for (const [p, s] of F) { const e = l.do(20, p, s); if (e) console.log(`${p}: ${e}`) }
console.log(`${F.size} modules in ${Math.round(performance.now() - start)} ms`)
let pages = 0, off = 0, ms = 0
for (const [p, s] of [...F].filter((_, i) => i % part[1] === part[0] - 1)) {
  pages++
  let theirs = []; try { theirs = read(s, p, kit) } catch (e) { theirs = [e.message] }
  const t = performance.now(), own = l.do(21, p, s).split('\n').filter(Boolean); ms += performance.now() - t
  const lines = x => [...new Set(x.map(t => t.match(/(?:line |:)(\d+):/)?.[1]))].sort().join()
  if (lines(theirs) !== lines(own)) { off++; if (off < 40) console.log(`${p}\n   lab ${theirs.slice(0, 3).join(' | ') || '-'}\n   own ${own.slice(0, 3).join(' | ') || '-'}`) }
}
console.log(`${pages} pages read in ${Math.round(ms)} ms, ${off} otherwise than the lab does`)
if (run) {
  let bad = 0; ms = 0; let most = 0
  for (const [p, s] of [...F].filter(([p], i) => /^(apps|pages|screens)\//.test(p) && i % part[1] === part[0] - 1)) {
    const t = performance.now(), said = l.do(22, p, s), took = performance.now() - t; ms += took; most = Math.max(most, took)
    if (!said.startsWith('The page works')) { bad++; if (bad < 40) console.log(`${p}\n   ${said.trim().split('\n').slice(0, 3).join('\n   ')}`) }
  }
  console.log(`${bad} pages with problems; ${Math.round(ms)} ms, the longest ${Math.round(most)} ms`)
}
