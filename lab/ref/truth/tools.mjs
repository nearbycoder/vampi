// What the tests of the truth use: the functions inside a page, and a page that is pressed and read as a person would.
import { files } from '../files.mjs'
import { open } from '../runtime.mjs'
const F = files(), results = []
const each = (l, f) => { for (const n of l ?? []) { f(n); each(n.kids, f) } }
/** Names inside a page, functions or lists: `const { wayOut } = inside('darts-501', 'wayOut')`. */
export const inside = (id, ...names) => { const page = 'apps/' + id, G = new Map(F); G.set(page, F.get(page) + `\nexport const $inside = { ${names.join(', ')} }`); const e = open({ files: G, page }); e.draw(); return e.exportsOf(page).$inside }
/** A page as it is drawn. `state` is what useSaved holds, `records` lie over the samples. */
export const page = (id, { state = {}, records, now, width = 1200, height = 800 } = {}) => {
  const e = open({ files: F, page: 'apps/' + id, now, screen: { width, height } }); e.draw()
  const home = id
  for (const [k, v] of Object.entries(state)) e.saved[`${home}/${k}`] = v
  for (const [k, l] of Object.entries(records ?? {})) e.db[`${home}/${k}`] = l.map((r, i) => ({ id: `s${i + 1}`, ...r }))
  e.draw()
  const all = () => { const l = []; each(e.tree.kids, n => l.push(n)); return l }, words = n => n.label ?? n.text ?? n.runs?.map(r => r.text ?? '').join('') ?? (n.kids ?? []).map(words).filter(Boolean).join(' ')
  const p = { e, words: () => all().flatMap(n => [n.text ?? n.runs?.map(r => r.text ?? '').join(''), typeof n.value === 'string' ? n.value : null]).filter(x => x !== undefined && x !== null && x !== '').map(String), says: () => p.words().join(' | '),
    has: w => (w instanceof RegExp ? w.test(p.says()) : p.says().includes(w)), all,
    press: (w, i = 0) => { const l = all().filter(n => n.on?.press !== undefined), hit = l.filter(n => words(n) === w), m = (hit.length ? hit : l.filter(n => words(n).includes(w)))[i]; if (!m) throw Error(`${id}: nothing to press is called "${w}": ${l.map(words).join(' | ').slice(0, 500)}`); e.fire(m.on.press, { x: 5, y: 5, w: 40, h: 40 }); e.draw(); return p },
    set: (w, v, i = 0) => { const l = all().filter(n => n.on?.change !== undefined), m = l.filter(n => (words(n) || n.placeholder || '').includes(w) || n.placeholder?.includes(w))[i]; if (!m) throw Error(`${id}: nothing to fill in is called "${w}": ${l.map(n => words(n) || n.placeholder).join(' | ').slice(0, 500)}`); e.fire(m.on.change, v); e.draw(); return p },
    wait: ms => { e.pass(ms); e.draw(); return p } }
  return p
}
/** One fact: what the page says, and what is right. Numbers may differ by `by`. */
export const is = (what, got, right, by = 0) => { const same = typeof right === 'number' && typeof got === 'number' ? Math.abs(got - right) <= by + 1e-9 : JSON.stringify(got) === JSON.stringify(right); results.push(same); if (!same) console.log(`  ${what}: ${JSON.stringify(got)?.slice(0, 300)}, and right is ${JSON.stringify(right)?.slice(0, 300)}`) }
export const says = (what, p, words) => { const ok = p.has(words); results.push(ok); if (!ok) console.log(`  ${what}: "${words}" is not said. It says: ${p.says().slice(0, 700)}`) }
export const about = (id, f) => { const n = results.length; try { f(id) } catch (x) { results.push(false); console.log(`  ${id}: ${x.message.slice(0, 600)}`) } if (results.slice(n).includes(false)) console.log(`${id} is wrong`) }
export const tally = () => ({ right: results.filter(Boolean).length, all: results.length })
