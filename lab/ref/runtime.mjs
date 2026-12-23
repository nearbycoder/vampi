// Runs packages/stage/stage.js on Node, for writing pages and checking them. Nothing here ships.
import fs from 'node:fs'
process.env.TZ ??= 'UTC' // the same pictures on every machine; set TZ to see a page elsewhere
import vm from 'node:vm'
import * as acorn from 'acorn'
import jsx from 'acorn-jsx'
import { transformSync } from 'esbuild'
import { HOOKS } from './words.mjs'
import { ROOT } from './files.mjs'
const parser = acorn.Parser.extend(jsx())
export const parse = (code, path = 'page') => { try { return parser.parse(code, { ecmaVersion: 2024, sourceType: 'module', locations: true }) } catch (e) { throw Error(`${path}: ${e.message}`) } }
export const walk = (n, f, up = null) => { if (!n || typeof n !== 'object') return; if (Array.isArray(n)) { for (const x of n) walk(x, f, up); return } if (n.type) f(n, up); for (const k in n) if (k !== 'type' && k !== 'loc') walk(n[k], f, n.type ? n : up) }

// `const [open, setOpen] = useState(false)` keeps its value under the name `open`, so an edit that adds or
// moves another one loses nothing.
const named = (code, path) => {
  const cuts = []
  walk(parse(code, path), n => {
    if (n.type !== 'VariableDeclarator' || n.init?.type !== 'CallExpression' || !HOOKS.has(n.init.callee.name)) return
    const id = n.id.type === 'ArrayPattern' ? n.id.elements[0]?.name : n.id.name
    if (id) cuts.push([n.init.callee.end, `.as(${JSON.stringify(id)})`])
  })
  for (const [at, s] of cuts.sort((a, b) => b[0] - a[0])) code = code.slice(0, at) + s + code.slice(at)
  return code
}
const compiled = new Map() // a file is compiled once in a process, however many times pages are opened
// What esbuild may leave as it is, functions for `Math` other than those of Node, and what `Date` takes for the time
// (same.mjs changes them).
export const known = { 'template-literal': true }, maths = {}, watch = { now: null }
export const moduleJs = (src, path) => { const k = path + '\n' + src; if (!compiled.has(k)) compiled.set(k, transformSync(named(src, path), { loader: 'jsx', jsx: 'transform', jsxFactory: '$el', jsxFragment: 'Fragment', format: 'cjs', sourcefile: path, target: 'es2022', supported: known }).code); return compiled.get(k) }
export const kitsOf = files => Object.fromEntries([...files].filter(([p]) => p.startsWith('kit/')).map(([p, s]) => [p, [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])]))
const STAGE = fs.readFileSync(ROOT + '/packages/stage/stage.js', 'utf8')
export const TEXTS = { small: 0.93, standard: 1, large: 1.14, larger: 1.28 }
export function open({ files, page, style = 'night', records, screen, saved, now = Date.UTC(2026, 11, 23, 9, 41), app, previews = Infinity, seed = 1, log = () => {}, random, text }) {
  const live = vm.createContext({ console: { log: (...a) => log(a.map(String).join(' ')), warn() {}, error() {} } }, { codeGeneration: { strings: false, wasm: false } })
  const made = new Map(), seen = new Map(), source = path => {
    if (!files.has(path)) return
    if (!made.has(path)) made.set(path, vm.runInContext(`(function(module, exports, require) {'use strict';${moduleJs(files.get(path), path)}\n})`, live, { filename: path }))
    return (m, ...a) => { made.get(path)(m, ...a); seen.set(path, m.exports) }
  }
  // Chance is the same in every run, so that a fault can be found again.
  vm.runInContext('o => { Object.assign(Math, o) }', live)(maths)
  if (watch.now) vm.runInContext('w => { const D = Date; globalThis.Date = class Date extends D { constructor(...a) { if (a.length) super(...a); else super(w.now()) } static now() { return w.now() } } }', live)(watch)
  let r = seed; vm.runInContext('f => { Math.random = f }', live)(random ?? (() => { r = (r + 0x6d2b79f5) | 0; let t = Math.imul(r ^ r >>> 15, 1 | r); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296 }))
  vm.runInContext(STAGE + '\nglobalThis.$stage = stage', live, { filename: 'stage.js' })
  const engine = live.$stage({ load: source, kits: kitsOf(files), page, style, records, size: screen, saved, now, app, previews })
  Object.assign(live, engine.names)
  engine.begin()
  // The size of text that a person chose in Settings, Look: 1.28 is the largest there.
  if (text && text !== 1) { engine.dress({ sizes: Object.fromEntries(Object.entries(seen.get(`styles/${style}`)?.style?.sizes ?? seen.get('styles/night').style.sizes).map(([k, v]) => [k, Math.max(11, Math.round(v * text))])) }); engine.begin() }
  engine.exportsOf = path => seen.get(path)
  engine.edit = (path, src) => { files.set(path, src); made.delete(path); engine.begin() }
  return engine
}
