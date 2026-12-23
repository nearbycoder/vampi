#!/usr/bin/env node
// Every screen in every style, wide and narrow, with the whole interface around it: `check.mjs` for each style, a few side by side.
//   node lab/ref/every-style.mjs            node lab/ref/every-style.mjs terminal desk --screens home,styles --at 4
// The pictures are in lab/out/styles/<style>/.
import { execFile } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { ROOT } from './files.mjs'

const args = process.argv.slice(2), take = (n, or) => { const i = args.indexOf(n); return i < 0 ? or : args.splice(i, 2)[1] }
const screens = take('--screens', fs.readdirSync(ROOT + '/screens').filter(f => f.endsWith('.jsx') && f !== 'shell.jsx' && /^export default/m.test(fs.readFileSync(`${ROOT}/screens/${f}`, 'utf8'))).map(f => f.slice(0, -4)).join()).split(','), at = +take('--at', 4)
const styles = args.length ? args : fs.readdirSync(ROOT + '/styles').filter(f => f.endsWith('.jsx')).map(f => f.slice(0, -4)), todo = [...styles], from = Date.now(); let bad = 0
await Promise.all(Array.from({ length: at }, async () => {
  for (let s; (s = todo.shift());) {
    const dir = path.join(ROOT, 'lab/out/styles', s); fs.mkdirSync(dir, { recursive: true })
    const { code, out } = await new Promise(done => execFile(process.execPath, [ROOT + '/lab/ref/check.mjs', ...screens.map(n => 'screens/' + n), '--style', s, '--shell', '--out', dir], { cwd: ROOT, maxBuffer: 1 << 26 }, (e, o, err) => done({ code: e?.code ?? 0, out: o + err })))
    if (code) bad++
    console.log(`${code ? 'FAIL' : 'ok  '} ${s}${code ? '\n' + out.split('\n').filter(l => l && !l.startsWith('sheet ')).map(l => l.slice(0, 300)).join('\n') : ''}`)
  }
}))
console.log(`${styles.length - bad} of ${styles.length} styles are fine, ${((Date.now() - from) / 1000).toFixed(0)} s`)
process.exit(bad ? 1 : 0)
