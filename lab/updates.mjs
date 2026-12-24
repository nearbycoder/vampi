// New versions of the desktop app, from finding one to going back, with the real app on a display nobody sees. Build first: lab/updates.sh
import { execFileSync } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { createServer } from 'node:http'
import { join } from 'node:path'
import { display, sleep, ROOT } from './ref/native/live.mjs'

const BUILT = join(ROOT, 'dist/updates'), pics = process.env.PICS
let latest = '0.2.0', asked = []
const site = createServer((q, a) => {
  asked.push(`${q.url} ${q.headers['user-agent']} ${Object.keys(q.headers).sort().join(' ')}`)
  const m = q.url.match(/^\/(?:latest\/download|download\/v([\d.]+))\/([\w.-]+)$/), file = m && join(BUILT, 'v' + (m[1] ?? latest), m[2])
  if (!file || !existsSync(file)) return a.writeHead(404).end()
  a.writeHead(200, { 'content-length': statSync(file).size }); createReadStream(file).pipe(a)
}).listen(18977, '127.0.0.1')
await new Promise(d => site.once('listening', d))

const d = await display({}), shot = async name => { if (pics) await d.whole(join(pics, name + '.png')) }
const seconds = (from => () => ((performance.now() - from) / 1000).toFixed(1))(performance.now()), step = t => console.log(`${seconds().padStart(5)} s  ${t}`)
const must = (yes, what) => { if (!yes) throw Error(what) }
/** Another place with the app of 0.2.0 in it, among files of others. */
const place = name => { const at = join(d.dir, name); mkdirSync(join(at, 'bin'), { recursive: true }); execFileSync('/usr/bin/tar', ['-C', at, '--strip-components=1', '-xzf', join(BUILT, 'v0.2.0', readdirSync(join(BUILT, 'v0.2.0')).find(f => f.endsWith('.tar.gz')))]); return at }
const version = (at, p = 'vampi') => execFileSync(join(at, 'bin', p), ['--version'], { env: d.env }).toString().split('\n')[0].split(' ').at(-1)
/** Our programs that run from `at`. */
const running = at => readdirSync('/proc').filter(p => /^\d+$/.test(p)).flatMap(p => { try { const c = readFileSync(`/proc/${p}/cmdline`, 'utf8').split('\0'); return c[0].startsWith(at) ? [`${p} ${c[0].slice(at.length)}`] : [] } catch { return [] } })
const stopped = async (at, ms = 8000) => { for (const end = Date.now() + ms; running(at).length; await sleep(50)) must(Date.now() < end, `still runs: ${running(at)}`) }
const ended = (a, ms = 25000) => a.child.exitCode ?? new Promise((done, not) => { a.child.once('exit', done); setTimeout(() => not(Error('it did not end')), ms).unref() })
const update = a => join(a.keep, 'update'), said = f => existsSync(f) ? readFileSync(f, 'utf8').trim() : ''
/** Starts what is there now, with the settings of `a`, and says how that ended. */
const start = (at, a) => new Promise(done => d.start(join(at, 'bin/vampi'), [], { VAMPI_CONFIG_DIR: a.keep, VAMPI_LAB: a.keep + '-lab' }).once('exit', done))
let bad = 0
try {
  const one = place('one'), a = await d.app({ name: 'a', program: join(one, 'bin/vampi') })
  await a.place(); await a.says('Use this computer'); await sleep(700); await a.press('Use this computer'); await a.says('What do you want to make', 20000)
  step(`${version(one)} runs`)
  await a.press('Settings'); await a.press('About'); await a.says('Vampi 0.2.0'); await a.says('This is the newest version', 20000)
  latest = '9.9.9'; await a.press('Look now'); await a.says('Version 9.9.9 is ready', 40000); await a.says('Restart to update')
  step('9.9.9 was found, fetched and looked over'); await sleep(600); await shot('update-ready')
  must(version(one) === '0.2.0', 'it was put in place too early')
  // The only thing that is said about who asks.
  must(asked.length === 3, asked.join('\n')); must(asked.every(l => / vampi accept host user-agent$/.test(l)), asked.join('\n'))
  const port = () => said(join(a.keep + '-lab', 'port')), was = port()
  await a.press('Restart to update'); must(await ended(a) === 0, `it ended with ${a.child.exitCode}`)
  for (const end = Date.now() + 20000; port() === was || !port(); await sleep(50)) must(Date.now() < end, 'the new one did not start')
  step('it ended and the new one is there')
  const about = async () => { await a.says('Settings', 20000); await sleep(700); await a.place(); if (!(await a.words()).includes('Look now')) { await a.press('Settings'); await a.press('About') }; await a.says('Vampi 9.9.9') }
  await about(); await sleep(400); await shot('update-done')
  must(version(one, 'vampi-server') === '9.9.9' && running(one).length === 2, `these run: ${running(one)}`)
  const copies = execFileSync('/usr/bin/find', [d.dir, '-name', '*-update.db']).toString().trim().split('\n').filter(Boolean)
  must(copies.length === 1, `copies made first: ${copies}`)
  step('it is 9.9.9, with the same data, and a copy of what there was')
  for (const end = Date.now() + 30000; existsSync(join(one, '.vampi-before')); await sleep(200)) must(Date.now() < end, 'the one before stays for ever')
  step('the one before it is gone'); d.keys('ctrl+q'); await stopped(one)

  // By itself, and in place at the next start.
  const two = place('two'), b = await d.app({ name: 'b', program: join(two, 'bin/vampi') })
  for (const end = Date.now() + 40000; said(join(update(b), 'ready')) !== '9.9.9'; await sleep(100)) must(Date.now() < end, 'it does not come by itself')
  await sleep(300); await b.place(); await sleep(300); must(await b.close() === 0, 'closed badly'); must(version(two) === '0.2.0', 'too early'); await stopped(two)
  must(await start(two, b) === 0 && version(two) === '9.9.9', 'the next start is not the new one')
  await sleep(1500); must(running(two).length === 1, `these run: ${running(two)}`); step('one that came by itself is there at the next start'); await b.place(); d.keys('ctrl+q'); await stopped(two)

  // One that ends at each start.
  latest = '9.9.10'
  const three = place('three'), e = await d.app({ name: 'e', program: join(three, 'bin/vampi') })
  for (const end = Date.now() + 40000; said(join(update(e), 'ready')) !== '9.9.10'; await sleep(100)) must(Date.now() < end, 'it does not come by itself')
  await e.place(); must(await e.close() === 0, 'closed badly'); await stopped(three)
  await start(three, e); await stopped(three); must(version(three) === '9.9.10', 'it is not in place')
  for (let i = 0; i < 2; i++) must(await start(three, e) === 3, 'it should end')
  must(await start(three, e) === 0, 'it should go back'); await sleep(1500)
  must(version(three) === '0.2.0' && version(three, 'vampi-server') === '0.2.0' && running(three).length === 1, `after going back: ${version(three)}, ${running(three)}`)
  must(said(join(update(e), 'bad')).startsWith('9.9.10 '), 'it does not know that it was bad')
  await sleep(9500); must(!said(join(update(e), 'ready')), 'it takes the bad one again')
  step('one that ends at each start gives way to the one before, and is not taken again'); await shot('update-back')
} catch (x) { console.error(x.message.slice(0, 2500)); console.error(asked.slice(-6).join('\n')); console.error(d.log.slice(-10).join('').slice(-1500)); await shot('update-failed'); bad = 1 } finally { for (const l of running(d.dir)) process.kill(+l.split(' ')[0]); await d.end(); site.close() }
process.exit(bad)
