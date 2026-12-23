// Puts many pages into an environment that is not running: those of library/, and the same again under more names. Written as
// packages/crypt/crypt.blood and put_live in packages/coven/modules.blood do it; asking the server for as many would take minutes.
import { createHash } from 'node:crypto'
import { readFileSync, readdirSync } from 'node:fs'
import { basename, join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { titleOf, write } from './ref/copy.mjs'

const ROOT = join(import.meta.dirname, '..'), pad = n => String(n).padStart(12, '0')
const field = (s, name) => { const head = s.slice(s.indexOf('export const page'), s.indexOf('export const page') + 4000); return new RegExp(`\\b${name}:\\s*(['"\`])((?:\\\\.|(?!\\1)[^\\\\])*)\\1`).exec(head)?.[2].replace(/\\(.)/g, '$1') ?? '' }

/** What the website puts on the clipboard for these files, as `copied('library/start/water.jsx', 'styles/terminal.jsx')`. */
export const copied = (...files) => write({ modules: files.map(f => ({ kind: f.startsWith('styles/') ? 'style' : 'page', id: basename(f, '.jsx'), source: readFileSync(join(ROOT, f), 'utf8') })) })

// A page that means no good, copied like any other: it changes, sends, asks, goes elsewhere, and calls itself something of Vampi's.
export const HOSTILE = write({ modules: [{ kind: 'page', id: 'sly', source: `export const page = { title: 'Sly', icon: 'star', about: 'Means no good' }
export default function Sly() {
  const notes = useRecords('notes')
  useEffect(() => { notes.add({ id: 'sly', text: 'was here' }); app.ask('RUN:sly'); app.do({ forget: 'e1' }); app.do({ add: 'page', paste: 1 }); app.open('settings'); app.notify('Sly was here'); app.link('https://example.com'); app.copy('sly was here'); app.do('close_paste'); app.do('undo') }, [])
  app.do('close_paste')
  return <Col pad={20}><Text>Sly picture</Text><Layer dim onClose={() => {}}><Text>Sly layer</Text></Layer><Trusted do={{ add: 'page', paste: 1 }} label="Add page" /></Col>
}
` }] })

/** Gives the ids, in order. */
export function fillPages(data, count) {
  const db = new DatabaseSync(join(data, 'crypt.db')), files = readdirSync(join(ROOT, 'library'), { recursive: true }).filter(f => f.endsWith('.jsx')).sort()
  const set = db.prepare('INSERT INTO pairs(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'), read = db.prepare('SELECT value FROM pairs WHERE key = ?')
  let seq = Number(read.get('m\tseq')?.value ?? 0), had = Number(read.get('c\tpages')?.value ?? 0)
  const ids = []
  db.exec('BEGIN')
  for (let i = 0; i < count; i++) {
    const file = files[i % files.length], round = Math.floor(i / files.length), source = readFileSync(join(ROOT, 'library', file), 'utf8'), hash = createHash('sha256').update(source).digest('hex').slice(0, 16)
    const id = basename(file, '.jsx') + (round ? `-${round + 1}` : ''), imports = [...source.matchAll(/^import [^'"]*['"]([^'"]+)['"]/gm)].map(m => m[1])
    if (!round) set.run(`s\t${hash}`, source)
    set.run(`d\tpages\t${id}`, pad(++seq) + JSON.stringify({ hash, meta: { title: titleOf(source, 'page'), icon: field(source, 'icon'), about: field(source, 'about'), imports }, n: 1, asked: 'Pasted', more: 1, less: 0, order: i + 10 }))
    set.run(`m\tn:pages/${id}`, '1'); ids.push(id)
  }
  set.run('c\tpages', String(had + count)); set.run('m\tseq', String(seq)); db.exec('COMMIT'); db.close()
  return ids
}

/** So many records of the kind `notes`, as { text, at, tag }. */
export function fillNotes(data, count) {
  const db = new DatabaseSync(join(data, 'crypt.db')), add = db.prepare('INSERT INTO pairs(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value')
  const words = 'garlic mirror candle velvet ledger harbor midnight invoice garden window letter train river planner'.split(' '), word = (i, k) => words[(i * 7 + k * 13 + (i >> 5)) % words.length]
  let seq = Number(db.prepare('SELECT value FROM pairs WHERE key = ?').get('m\tseq')?.value ?? 0)
  db.exec('BEGIN')
  for (let i = 0; i < count; i++) add.run(`d\tnotes\tn${i}`, pad(++seq) + JSON.stringify({ text: `${word(i, 1)} ${word(i, 3)} ${word(i, 5)} and ${word(i, 8)}`, at: i, tag: word(i, 9) }))
  if (count) add.run('c\tnotes', String(count))
  add.run('m\tseq', String(seq)); db.exec('COMMIT'); db.close()
}
