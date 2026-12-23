// How many shapes a frame of each library page has, and how long the client takes over it. The toolkit's window has room for
// 4,096 boxes, triangles and lines each, and leaves out what is more. Build lab/ref/native first.
//   node lab/ref/native/count.mjs [FOLDER OR FILE…] [--jobs 8] [--size 1200x800] [--rows OUT.json]
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'
import { spawn } from 'node:child_process'; import { fileURLToPath } from 'node:url'
import { files as all, ROOT } from '../files.mjs'; import { open } from '../runtime.mjs'; import { trust } from '../trusted.mjs'
const args = process.argv.slice(2), opt = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1] }
const keep = opt('rows'), part = opt('part'), jobs = +opt('jobs', 8), [width, height] = opt('size', '1200x800').split('x').map(Number)
if (!part) {
  const ids = (args.length ? args : ['library']).flatMap(a => { const d = path.join(ROOT, a); return fs.existsSync(d) && fs.statSync(d).isDirectory() ? fs.readdirSync(d, { recursive: true }).filter(f => f.endsWith('.jsx')).map(f => a === 'library' || a.startsWith('library/') ? 'apps/' + path.basename(f, '.jsx') : a + '/' + f.slice(0, -4)) : [a.replace(/^library\/.*\//, 'apps/').replace(/\.jsx$/, '')] })
  const rows = (await Promise.all(Array.from({ length: jobs }, (_, i) => new Promise(done => {
    const c = spawn(process.execPath, [fileURLToPath(import.meta.url), ...ids.filter((_, k) => k % jobs === i), '--part', String(i + 1), '--size', `${width}x${height}`], { stdio: ['ignore', 'pipe', 'inherit'] })
    let s = ''; c.stdout.on('data', d => s += d); c.on('close', () => done(s.split('\n').filter(Boolean).map(JSON.parse)))
  })))).flat()
  if (keep) fs.writeFileSync(keep, JSON.stringify(rows))
  const at = (l, p) => [...l].sort((a, b) => a - b)[Math.min(l.length - 1, Math.floor(l.length * p))]
  console.log(`${rows.length} of ${ids.length} pages at ${width} by ${height}`)
  for (const k of ['nodes', 'quads', 'tris', 'strokes', 'clips', 'images', 'runs']) { const l = rows.map(r => r[k]), over = rows.filter(r => r[k] >= 4096 && k !== 'nodes'); console.log(`${k.padEnd(8)} middle ${at(l, .5)}, 95% ${at(l, .95)}, most ${at(l, 1)}${k === 'nodes' ? '' : `, ${over.length} at 4,096 or more ${over.slice(0, 12).map(r => r.name).join(' ')}`}`) }
  for (const k of ['read', 'lay', 'paint', 'load', 'draw']) { const l = rows.map(r => r[k] / 1e6); console.log(`${k.padEnd(8)} middle ${at(l, .5).toFixed(2)} ms, 95% ${at(l, .95).toFixed(2)} ms, most ${at(l, 1).toFixed(2)} ms`) }
} else {
  const F = all(), dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vampi-count-')), list = `${dir}/pages`, out = fs.openSync(list, 'w')
  for (const name of args) try {
    const e = open({ files: F, page: name, style: 'night', screen: { width, height } }); e.shell = false; e.draw(); trust(e)
    fs.writeSync(out, JSON.stringify({ name, width, height, trusted: [], tree: 0 }).replace(/0}$/, JSON.stringify(e.tree) + '}') + '\n')
  } catch (e) { console.error(name, e.message) }
  fs.closeSync(out)
  spawn(ROOT + '/dist/native/vampi_lab', [list, ROOT + '/assets/fonts/native', '-'], { stdio: ['ignore', 'inherit', 'inherit'] }).on('close', () => fs.rmSync(dir, { recursive: true }))
}
