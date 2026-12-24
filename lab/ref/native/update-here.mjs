// An update of the real app on the Mac or PC this runs on, for a machine nobody uses, such as GitHub's: it is fetched by itself, and in place at
// the next start. FOLDER has the version that is out, with its vampi-update.txt, made as lab/updates.sh makes it: for this address and key.
//   node lab/ref/native/update-here.mjs APP FOLDER VERSION       APP is Vampi.app or the folder of Vampi.exe
import { execFileSync, spawn } from 'node:child_process'
import { createReadStream, existsSync, mkdirSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { createServer } from 'node:http'
import { tmpdir } from 'node:os'
import { basename, dirname, join, resolve } from 'node:path'

const [app, folder, version] = process.argv.slice(2).map((x, i) => i < 2 ? resolve(x) : x), mac = process.platform === 'darwin', sleep = ms => new Promise(d => setTimeout(d, ms))
const program = mac ? join(app, 'Contents/MacOS/vampi') : join(app, 'Vampi.exe'), server = mac ? join(app, 'Contents/MacOS/vampi-server') : join(app, 'vampi-server.exe')
const before = mac ? join(dirname(app), '.Vampi-before.app') : join(app, '.vampi-before')
const dir = mkdtempSync(join(tmpdir(), 'vampi-up-')), keep = join(dir, 'config'), from = Date.now(), step = t => console.log(`${((Date.now() - from) / 1000).toFixed(1).padStart(6)} s  ${t}`)
const said = name => existsSync(join(keep, 'update', name)) ? readFileSync(join(keep, 'update', name), 'utf8').trim() : ''
// The server of the app runs too, so that its files are in use.
mkdirSync(keep, { recursive: true }); writeFileSync(join(keep, 'host'), '1')
const env = { ...process.env, VAMPI_CONFIG_DIR: keep, VAMPI_LAB: join(dir, 'lab'), XDG_DATA_HOME: join(dir, 'data'), LOCALAPPDATA: join(dir, 'data') }; mkdirSync(env.VAMPI_LAB); mkdirSync(env.XDG_DATA_HOME)
const site = createServer((q, a) => { const f = join(folder, basename(q.url)); console.log('        asked for', q.url, q.headers['user-agent']); if (!existsSync(f)) return a.writeHead(404).end(); a.writeHead(200, { 'content-length': statSync(f).size }); createReadStream(f).pipe(a) }).listen(18977, '127.0.0.1')
const must = (yes, what) => { if (yes) return; console.error(`NOT SO  ${what}\nready “${said('ready')}”, trying “${said('trying')}”, bad “${said('bad')}”\n${log.join('').slice(-3000)}`); quit(); process.exit(1) }
const log = [], until = async (test, what, ms) => { for (const end = Date.now() + ms; !test(); await sleep(200)) must(Date.now() < end, what) }
const start = () => { const c = spawn(program, [], { env, stdio: ['ignore', 'pipe', 'pipe'] }); for (const s of [c.stdout, c.stderr]) s.on('data', t => log.push(String(t))); c.on('exit', code => { c.over = code ?? 'killed' }); return c }
const run = (cmd, args) => { try { return execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] }).toString() } catch (e) { return `${e.stdout ?? ''}${e.stderr ?? ''}` } }
/** Our programs, by their path. */
const running = () => mac ? run('/bin/ps', ['-axo', 'pid=,args=']).split('\n').filter(l => l.includes(app + '/Contents/')) : run('powershell', ['-NoProfile', '-Command', 'Get-Process vampi* | ForEach-Object { "$($_.Id) $($_.Path)" }']).split('\n').filter(l => l.toLowerCase().includes('vampi'))
/** As a person closes it. */
function quit() { if (mac) run('/usr/bin/osascript', ['-e', `tell application "${app}" to quit`]); else run('taskkill', ['/IM', 'Vampi.exe']) }
const says = p => run(p, ['--version']).split('\n')[0].trim().split(' ').at(-1), picture = name => mac && run('/usr/sbin/screencapture', ['-x', join(folder, name)])

const old = says(program); step(`${old} is there`)
const one = start()
await until(() => said('ready') === version || one.over !== undefined, 'it does not come by itself', 120_000); must(one.over === undefined, `it ended with ${one.over}`)
step(`${version} was fetched and looked over`); must(says(program) === old, 'it is in place too early'); picture('before.png')
must(running().length >= 2, `the server does not run: ${running()}`)
quit(); await until(() => one.over !== undefined && !running().length, `it does not close: ${running()}`, 30_000); step(`closed with ${one.over}`)
const two = start(); await until(() => two.over !== undefined, 'the start does not hand over', 60_000); must(two.over === 0, `the start ended with ${two.over}`)
await until(() => running().length >= 2, 'the new one does not run', 40_000); step('the new one runs')
must(says(program) === version && says(server) === version, `in place are ${says(program)} and ${says(server)}`); must(existsSync(before), 'the one before is not kept')
if (mac) must(run('/usr/bin/codesign', ['--verify', '--deep', '--strict', app]) === '', 'its signature does not hold')
await until(() => !existsSync(before) && !said('trying'), 'it never counts as one that works', 60_000); step('it ran for a while, and the one before is gone'); picture('after.png')
quit(); await until(() => !running().length, `it does not close: ${running()}`, 30_000); step('closed'); site.close(); process.exit(0)
