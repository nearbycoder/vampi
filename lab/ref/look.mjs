// Pictures of one screen in the states a person brings it to.
//   node lab/ref/look.mjs screens/home --shell --style paper --size 1440x900 --key mod+k --press "New chat" --type "Search=board" --out palette
// --key, --press, --type and --wait run in the order they are given. Without --size it draws wide (1440 × 900) and narrow (390 × 844).
import fs from 'node:fs'; import { chromium } from 'playwright-core'
import { files, ROOT } from './files.mjs'; import { open } from './runtime.mjs'; import { paint } from './check.mjs'
const args = process.argv.slice(2), page = args.shift(), steps = [], o = {}
while (args.length) { const k = args.shift().slice(2); if (k === 'shell') o.shell = true; else if (['key', 'press', 'type', 'wait', 'params'].includes(k)) steps.push([k, args.shift()]); else o[k] = args.shift() }
const each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f) } }, words = n => n.label ?? n.text ?? (n.kids ?? []).map(words).join(' ')
const find = (e, name, on) => { let hit; const all = []; each(e.tree.kids, n => { if (n.on?.[on] !== undefined) all.push(n) }); hit = all.find(n => words(n) === name) ?? all.find(n => words(n).includes(name)) ?? (on !== 'press' && all.find(n => n.placeholder?.includes(name))); if (!hit) throw Error(`nothing to ${on} is called "${name}": ${all.map(words).join(' | ')}`); return hit }
const sizes = o.size ? [o.size.split('x').map(Number)] : [[1440, 900], [390, 844]], b = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome-stable' })
fs.mkdirSync(ROOT + '/lab/out', { recursive: true })
for (const [width, height] of sizes) {
  const params = Object.fromEntries(steps.filter(s => s[0] === 'params').map(s => s[1].split('=')))
  const e = open({ files: files(), page, style: o.style ?? 'night', screen: { width, height }, app: { params, ...JSON.parse(o.app ?? '{}') } }); e.shell = !!o.shell; e.draw()
  if (o.set) for (const s of o.set.split(';')) { const [at, v] = s.split('='), [kind, id, field] = at.split('/'); Object.assign(e.db[kind].find(r => r.id === id), { [field]: JSON.parse(v) }) }
  for (const [k, v] of steps) { if (k === 'key') e.key(v); else if (k === 'press') e.fire(find(e, v, 'press').on.press, { x: 1, y: 1, w: 10, h: 10 }); else if (k === 'type') { const [f, ...t] = v.split('='); e.fire(find(e, f, 'change').on.change, t.join('=')) } else if (k === 'wait') e.pass(+v); e.draw() }
  const p = await b.newPage({ viewport: { width, height } }); await paint(e, p)
  const f = `lab/out/${o.out ?? page.replaceAll('/', '-')}-${width < 720 ? 'narrow' : sizes.length > 1 ? 'wide' : width}.png`; await p.screenshot({ path: `${ROOT}/${f}` }); await p.close(); console.log(f)
}
await b.close()
