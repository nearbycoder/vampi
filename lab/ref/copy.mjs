// What is on the clipboard when somebody copies a page or a style: docs/COPY.md. `write` makes it, `read` takes it apart. No imports,
// nothing to wait for: it runs in a browser and in Node, and Vampi itself does the same in packages/client/core/copied.blood.
//
//   write({ title, modules: [{ kind: 'page', id: 'metronome', source }, { kind: 'style', id: 'terminal', source }] })  → text
//   read(text)  → { title, modules }, or { why: 'cut' | 'damaged' | 'newer' | 'large' | 'names' }, or null when it is something else
//
// `node lab/ref/copy.mjs library/start/water.jsx styles/terminal.jsx` prints such a text; `--read FILE` says what is in one; `--check` tries both.
export const VERSION = 1, SOURCE_BYTES = 200_000, TEXT_BYTES = 600_000, MODULES = 40
const MARK = /^\/\/@ (page|style|part|end)[ \t]+(\S+)[ \t]*$/, ID = /^[a-z0-9][a-z0-9-]{0,59}$/, SOURCE = { page: /^export const page = \{/m, style: /^export const style = \{/m }
const bytes = s => new TextEncoder().encode(s)

/** `title` is said in the first line, and left out it is made from the modules: "Metronome, in Terminal". */
export function write({ title, modules }) {
  title ??= titled(modules)
  // A line of a source that looks like one of ours gets a space in front, so that it stays part of the source.
  const own = s => s.replace(/\r\n?/g, '\n').replace(/^(?=\/\/@ (page|style|part|end)\b)/gm, ' ').replace(/\n*$/, '\n')
  const body = modules.map(m => `//@ ${m.kind} ${m.id}\n${own(m.source)}`).join('')
  return `// vampi ${VERSION} · ${title.replace(/\s+/g, ' ').trim()}\n// Paste this into Vampi to add it.\n${body}//@ end ${sha256(body).slice(0, 16)}\n`
}

export function read(text) {
  const lines = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n')
  const top = lines.findIndex(l => l.trim()), head = /^\/\/ vampi (\d+)(?: · (.*))?$/.exec((lines[top] ?? '').trim()), from = lines.findIndex(l => MARK.test(l))
  if (!head && (from < 0 || from !== top)) return bare(text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n'))
  if (head && Number(head[1]) > VERSION) return { why: 'newer' }
  if (bytes(text).length > TEXT_BYTES) return { why: 'large' }
  const end = lines.findIndex(l => l.startsWith('//@ end'))
  if (from < 0 || end < 0 || !/^\/\/@ end [0-9a-f]{16}\s*$/.test(lines[end])) return { why: 'cut' }
  const body = lines.slice(from, end).join('\n') + '\n'
  if (sha256(body).slice(0, 16) !== lines[end].trim().slice(8)) return { why: 'damaged' }
  const modules = []
  for (const line of lines.slice(from, end)) {
    const m = MARK.exec(line)
    if (m) modules.push({ kind: m[1], id: m[2], source: '' })
    else modules.at(-1).source += line + '\n'
  }
  const names = modules.map(m => `${m.kind} ${m.id}`)
  if (!modules.length || modules.length > MODULES || modules.some(m => !ID.test(m.id)) || new Set(names).size < names.length) return { why: 'names' }
  if (modules.some(m => bytes(m.source).length > SOURCE_BYTES)) return { why: 'large' }
  return { title: head?.[2] || titled(modules), modules }
}

// A source alone, without our lines around it.
function bare(text) {
  const source = text.replace(/^\n+/, '').replace(/\n*$/, '\n'), kind = SOURCE.page.test(source) ? 'page' : SOURCE.style.test(source) ? 'style' : null
  if (!kind) return null
  if (bytes(source).length > SOURCE_BYTES) return { why: 'large' }
  const title = titleOf(source, kind)
  return { title, modules: [{ kind, id: named(title), source }] }
}

export const titleOf = (source, kind) => new RegExp(`^export const ${kind} = \\{[^]*?\\btitle:\\s*(['"\`])((?:\\\\.|(?!\\1)[^\\\\])*)\\1`, 'm').exec(source)?.[2].replace(/\\(.)/g, '$1') ?? 'Untitled'
/** `Crème brûlée, twice` is `creme-brulee-twice`. */
export const named = title => title.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40).replace(/-$/, '') || 'untitled'
const titled = modules => {
  const [page, style] = ['page', 'style'].map(k => modules.find(m => m.kind === k)).map(m => m && titleOf(m.source, m.kind))
  return page && style ? `${page}, in ${style}` : page ?? style ?? modules[0]?.id ?? ''
}

/** In hex. The browser's own one has to be waited for, and by then some no longer let a press reach the clipboard. */
export function sha256(text) {
  const primes = [], frac = x => (x - Math.floor(x)) * 2 ** 32 | 0
  for (let n = 2; primes.length < 64; n++) if (primes.every(p => n % p)) primes.push(n)
  const K = primes.map(p => frac(Math.cbrt(p))), H = primes.slice(0, 8).map(p => frac(Math.sqrt(p))), data = bytes(text), size = (data.length + 72 >> 6) << 6
  const view = new DataView(new ArrayBuffer(size)), w = new Int32Array(64), r = (x, n) => x >>> n | x << 32 - n
  data.forEach((b, i) => view.setUint8(i, b)); view.setUint8(data.length, 128); view.setUint32(size - 4, data.length * 8)
  for (let at = 0; at < size; at += 64) {
    for (let i = 0; i < 64; i++) w[i] = i < 16 ? view.getInt32(at + i * 4) : (r(w[i - 2], 17) ^ r(w[i - 2], 19) ^ w[i - 2] >>> 10) + w[i - 7] + (r(w[i - 15], 7) ^ r(w[i - 15], 18) ^ w[i - 15] >>> 3) + w[i - 16]
    let [a, b, c, d, e, f, g, h] = H
    for (let i = 0; i < 64; i++) {
      const t = h + (r(e, 6) ^ r(e, 11) ^ r(e, 25)) + (e & f ^ ~e & g) + K[i] + w[i] | 0, u = (r(a, 2) ^ r(a, 13) ^ r(a, 22)) + (a & b ^ a & c ^ b & c) | 0;
      [a, b, c, d, e, f, g, h] = [t + u | 0, a, b, c, d + t | 0, e, f, g]
    }
    [a, b, c, d, e, f, g, h].forEach((x, i) => { H[i] = H[i] + x | 0 })
  }
  return H.map(x => (x >>> 0).toString(16).padStart(8, '0')).join('')
}

if (typeof process !== 'undefined' && process.argv?.[1] && import.meta.url.endsWith('/lab/ref/copy.mjs') && process.argv[1].endsWith('copy.mjs')) {
  const fs = await import('node:fs'), path = await import('node:path'), args = process.argv.slice(2)
  const load = f => ({ kind: /^export const style = \{/m.test(fs.readFileSync(f, 'utf8')) ? 'style' : 'page', id: path.basename(f, '.jsx'), source: fs.readFileSync(f, 'utf8') })
  if (args[0] === '--read') console.log(JSON.stringify(read(fs.readFileSync(args[1], 'utf8')), (k, v) => k === 'source' ? `${bytes(v).length} bytes` : v, 1))
  else if (args[0] === '--check') await check(fs, load)
  else process.stdout.write(write({ modules: args.map(load) }))
}

async function check(fs, load) {
  const crypto = await import('node:crypto'), files = d => fs.readdirSync(d, { recursive: true }).filter(f => f.endsWith('.jsx')).map(f => `${d}/${f}`)
  const must = (yes, what) => { if (!yes) { console.error(`wrong: ${what}`); process.exitCode = 1 } }
  const apps = files('library').map(load), styles = files('styles').map(load)
  for (const [i, m] of [...apps, ...styles].entries()) {
    const modules = i % 3 || m.kind === 'style' ? [m] : [m, styles[i % styles.length]], text = write({ modules }), back = read(text)
    must(back?.modules?.every((b, n) => b.source === modules[n].source && b.id === modules[n].id && b.kind === modules[n].kind) && write(back) === text, `${m.kind} ${m.id} comes back as it was`)
    must(read(`\r\n\r\n${text.replaceAll('\n', '\r\n')}\r\n`)?.modules?.[0].source === m.source, `${m.id} with the line ends of Windows`)
    must(read(m.source)?.modules?.[0].source === m.source, `${m.id} as a bare source`)
    if (i % 25 === 0) for (const [what, bad] of [['cut', text.slice(0, text.length >> 1)], ['cut', text.slice(0, -4)], ['damaged', text.replace('export const', 'export cunst')], ['newer', text.replace('vampi 1', 'vampi 2')]]) must(read(bad)?.why === what, `${m.id}, ${what}`)
  }
  for (const s of ['', 'a', 'é'.repeat(31), 'x'.repeat(55), 'x'.repeat(56), 'x'.repeat(64), 'x'.repeat(5000)]) must(sha256(s) === crypto.createHash('sha256').update(s).digest('hex'), `the sum of ${s.length} letters`)
  for (const s of ['', 'Make me a page', 'export const x = 1', '// vampire\nhello', 'see //@ page x']) must(read(s) === null, `"${s}" is only words`)
  console.log(`${apps.length} pages and ${styles.length} styles`)
}
