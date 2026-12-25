#!/usr/bin/env node
// Packs what ships as source into one file beside the server: the parts of kit/, screens/, the two styles a new Vampi has and
// the guide for agents. packages/coven/shelf.blood says how the file is laid out. It needs nothing but Node.
//
//   node scripts/pack.mjs [--out dist/vampi.pack] [--all]     --all: with the catalog of the website, the apps of library/ and every style
import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const SHIPPED = ['night', 'day'], CATALOG = process.argv.includes('--all')
const arg = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : process.argv[i + 1] }

const hash = s => crypto.createHash('sha256').update(s).digest('hex').slice(0, 16)

// Where the bracket that opens at `at` closes, past strings, templates and comments.
function closes(s, at) {
  let depth = 0
  for (let i = at; i < s.length; i++) {
    const c = s[i]
    if (c === "'" || c === '"' || c === '`') { for (i++; s[i] !== c; i++) if (s[i] === '\\') i++; continue }
    if (c === '/' && s[i + 1] === '/') { i = s.indexOf('\n', i); continue }
    if (c === '/' && s[i + 1] === '*') { i = s.indexOf('*/', i) + 1; continue }
    if ('{[('.includes(c)) depth++
    else if ('}])'.includes(c) && --depth === 0) return i + 1
  }
  throw Error('a bracket is not closed')
}

// The value of `export const NAME = {…}`, which may only be plain data.
function literal(source, name, file) {
  const m = new RegExp(`^export const ${name} = (?=\\{)`, 'm').exec(source)
  if (!m) return null
  const at = m.index + m[0].length
  try { return Function(`"use strict"; return (${source.slice(at, closes(source, at))})`)() } catch (e) { throw Error(`${file}: \`${name}\` must be plain data: ${e.message}`) }
}

const flat = s => String(s ?? '').replace(/\s+/g, ' ').trim()
const COLORS = ['bg', 'surface', 'text', 'muted', 'accent', 'line']
let night, styles

// What the index says about one module.
function describe(at, source, file) {
  const imports = [...source.matchAll(/^(?:import|export)\s[^;]*?\sfrom\s+['"]([^'"]+)['"]/gm)].map(m => m[1])
  const parts = [...source.matchAll(/^export (?:default )?(?:function|const) ([A-Z]\w*)/gm)].map(m => m[1])
  const meta = {}
  if (at.startsWith('styles/')) {
    const style = literal(source, 'style', file) ?? {}
    Object.assign(meta, { title: style.title, about: style.about, dark: style.dark, style })
  } else {
    const page = literal(source, 'page', file)
    if (page) {
      Object.assign(meta, { title: page.title, icon: page.icon, about: page.about })
      if (at.startsWith('apps/')) {
        const own = typeof page.style === 'string' ? styles.get(`styles/${page.style}`) : page.style
        const colors = { ...night.colors, ...own?.colors }
        meta.dark = own?.dark ?? night.dark
        meta.look = Object.fromEntries(COLORS.map(c => [c, colors[c]]))
        if (!page.title) throw Error(`${file}: the page has no title`)
      }
    }
  }
  if (parts.length && !at.startsWith('apps/')) meta.parts = parts
  if (imports.length) meta.imports = imports
  return { meta, tags: at.startsWith('apps/') ? flat([...(literal(source, 'page', file)?.tags ?? [])].join(' ')) : '' }
}

const read = dir => fs.existsSync(path.join(ROOT, dir)) ? fs.readdirSync(path.join(ROOT, dir), { recursive: true }).filter(f => f.endsWith('.jsx')).sort().map(f => [f.slice(0, -4), path.join(dir, f)]) : []
const text = f => fs.readFileSync(path.join(ROOT, f), 'utf8')
styles = new Map(read('styles').map(([n, f]) => [`styles/${n}`, literal(text(f), 'style', f)]))
night = styles.get('styles/night')

const all = [['docs/PAGES.md', '', text('docs/PAGES.md'), {}, ''], ['docs/PROGRAMS.md', '', text('packages/spell/guide.md'), {}, '']]
for (const dir of ['kit', 'styles', 'screens']) for (const [name, file] of read(dir)) {
  if (dir === 'styles' && !CATALOG && !SHIPPED.includes(name)) continue
  const source = text(file), at = `${dir}/${name}`, { meta } = describe(at, source, file)
  all.push([at, '', source, meta, ''])
}
const apps = []
const seen = new Map()
for (const [name, file] of CATALOG ? read('library') : []) {
  const id = path.basename(name), source = text(file), { meta, tags } = describe(`apps/${id}`, source, file)
  if (seen.has(id)) throw Error(`${file} and ${seen.get(id)} have the same name`)
  seen.set(id, file)
  apps.push([`apps/${id}`, path.dirname(name) === '.' ? 'other' : path.dirname(name).split(path.sep)[0], source, meta, tags])
}
const body = [], index = []
let at = 0
for (const [name, topic, source, meta, tags] of [...all, ...apps]) {
  const bytes = Buffer.byteLength(source)
  index.push([name, hash(source), at, bytes, topic, tags, JSON.stringify(meta)].join('\t'))
  body.push(source)
  at += bytes
}
const head = index.join('\n') + '\n', whole = body.join('')
const out = path.resolve(ROOT, arg('out', 'dist/vampi.pack'))
fs.mkdirSync(path.dirname(out), { recursive: true })
fs.writeFileSync(`${out}.new`, `vampi-pack 1 ${hash(head + whole)} ${Buffer.byteLength(head)}\n${head}${whole}`)
fs.renameSync(`${out}.new`, out)
console.log(`${path.relative(ROOT, out)}: ${all.length - 2} modules, ${CATALOG ? `${apps.length} apps, ` : ''}${Math.round(fs.statSync(out).size / 1024)} KB`)
