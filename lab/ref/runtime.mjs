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
export const moduleJs = (src, path) => transformSync(named(src, path), { loader: 'jsx', jsx: 'transform', jsxFactory: '$el', jsxFragment: 'Fragment', format: 'cjs', sourcefile: path, target: 'es2022', supported: { 'template-literal': true } }).code
export const kitsOf = files => Object.fromEntries([...files].filter(([p]) => p.startsWith('kit/')).map(([p, s]) => [p, [...s.matchAll(/^export (?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])]))
const STAGE = fs.readFileSync(ROOT + '/packages/stage/stage.js', 'utf8')
export function open({ files, page, style = 'night', records, screen, saved, now = Date.UTC(2026, 11, 23, 9, 41), app, previews = Infinity, log = () => {}, random }) {
  const live = vm.createContext({ console: { log: (...a) => log(a.map(String).join(' ')), warn() {}, error() {} } }, { codeGeneration: { strings: false, wasm: false } })
  if (random) vm.runInContext('Math', live).random = random
  const made = new Map(), seen = new Map(), source = path => {
    if (!files.has(path)) return
    if (!made.has(path)) made.set(path, vm.runInContext(`(function(module, exports, require) {'use strict';${moduleJs(files.get(path), path)}\n})`, live, { filename: path }))
    return (m, ...a) => { made.get(path)(m, ...a); seen.set(path, m.exports) }
  }
  vm.runInContext(STAGE + '\nglobalThis.$stage = stage', live, { filename: 'stage.js' })
  const engine = live.$stage({ load: source, kits: kitsOf(files), page, style, records, size: screen, saved, now, app, previews })
  Object.assign(live, engine.names)
  engine.begin()
  engine.exportsOf = path => seen.get(path)
  engine.edit = (path, src) => { files.set(path, src); made.delete(path); engine.begin() }
  return engine
}
