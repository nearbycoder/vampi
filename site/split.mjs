// Takes the pack apart for the site: node site/split.mjs dist/vampi.pack dist/site
//   demo/vampi.pack.gz    the index of everything, with the sources of the kit, the styles, the screens and the guides
//   code/page/ID.txt      each app as it is copied, docs/COPY.md: what the pages of the site put on the clipboard, and what the demo reads
//   code/style/ID.txt     each style in the same way
//   catalog.json          what the pages of the site know of the apps and styles
import { createHash } from 'node:crypto'
import fs from 'node:fs'
import { gzipSync } from 'node:zlib'
import { read, write } from '../lab/ref/copy.mjs'

export function readPack(file) {
  const raw = fs.readFileSync(file), line = raw.indexOf(10), start = line + 1 + +raw.toString('utf8', 0, line).split(' ')[3]
  return {
    raw, start,
    modules: raw.toString('utf8', line + 1, start).split('\n').filter(Boolean).map(l => {
      const [path, hash, at, len, topic, words, meta] = l.split('\t')
      return { path, id: path.split('/').at(-1), hash, topic, words, meta: JSON.parse(meta), source: raw.toString('utf8', start + +at, start + +at + +len) }
    }),
  }
}
export const TOPICS = {
  start: 'To start with', work: 'Work', time: 'Time', money: 'Money', health: 'Health', home: 'Home', kitchen: 'Kitchen', people: 'People', learning: 'Learning', writing: 'Writing', travel: 'Travel', shop: 'Shops',
  music: 'Music', studio: 'Drawing', making: 'Making', science: 'Science', sport: 'Sport', puzzles: 'Puzzles', arcade: 'Games', code: 'Code', control: 'Control rooms',
}
const plain = c => typeof c === 'string' ? c : c?.from ?? '#888888'
// What a page of the web needs to wear a style: colours, corners, lines and the typeface of its titles.
function look(style, night) {
  const s = k => ({ ...night[k], ...style[k] }), colors = s('colors'), css = c => typeof c === 'string' ? c : `linear-gradient(${c.angle ?? 180}deg, ${[c.from, c.via, c.to].filter(Boolean).join(', ')})`
  return { ...Object.fromEntries(['bg', 'surface', 'raised', 'line', 'text', 'muted', 'accent', 'onAccent'].map(k => [k, css(colors[k])])), ground: plain(colors.bg), corner: s('radius').control, card: s('radius').card, stroke: style.line ?? night.line, font: s('fonts').title, weight: s('weights').title }
}

if (import.meta.filename === process.argv[1]) {
  const [, , from, out] = process.argv, { raw, start, modules } = readPack(from), apps = modules.filter(m => m.path.startsWith('apps/')), first = apps.reduce((n, a) => n + Buffer.byteLength(a.source), 0)
  // The apps come last in a pack, so all before them is what is always needed.
  fs.mkdirSync(`${out}/demo`, { recursive: true })
  fs.writeFileSync(`${out}/demo/vampi.pack.gz`, gzipSync(raw.subarray(0, raw.length - first), { level: 9 }))
  for (const [kind, where] of [['page', 'apps/'], ['style', 'styles/']]) {
    fs.mkdirSync(`${out}/code/${kind}`, { recursive: true })
    for (const m of modules.filter(m => m.path.startsWith(where))) {
      const text = write({ title: m.meta.title, modules: [{ kind, id: m.id, source: m.source }] })
      if (read(text)?.modules?.[0].id !== m.id) throw Error(`${m.path} cannot be copied: ${read(text)?.why}`)
      fs.writeFileSync(`${out}/code/${kind}/${m.id}.txt`, text)
    }
  }
  const other = apps.map(a => a.topic).filter(t => !TOPICS[t])
  if (other.length) throw Error(`site/split.mjs has no name for the topics ${[...new Set(other)].join(', ')}`)
  const topics = Object.entries(TOPICS).map(([id, title]) => ({ id, title, count: apps.filter(a => a.topic === id).length })).filter(t => t.count)
  const night = modules.find(m => m.path === 'styles/night').meta.style
  const styles = modules.filter(m => m.path.startsWith('styles/')).sort((a, b) => (b.id === 'night') - (a.id === 'night') || a.meta.title.localeCompare(b.meta.title)).map(m => ({ id: m.id, title: m.meta.title, about: m.meta.about, dark: !!m.meta.dark, parts: m.meta.parts?.length ?? 0, frame: ['Shell', 'WideFrame', 'PhoneFrame'].some(p => m.meta.parts?.includes(p)), look: look(m.meta.style, night) }))
  fs.writeFileSync(`${out}/catalog.json`, JSON.stringify({
    mark: createHash('sha256').update(raw).digest('hex').slice(0, 10), topics, styles,
    apps: apps.map(a => [a.id, a.meta.title, a.meta.about, topics.findIndex(t => t.id === a.topic), plain(a.meta.look?.bg), a.meta.dark ? 1 : 0, a.words || undefined]),
  }))
  console.log(`${apps.length} apps in ${topics.length} topics, ${styles.length} styles, ${styles.filter(s => s.frame).length} with a frame of their own`)
}
