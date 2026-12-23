// Starts the server of a download as the app does, pairs with it, looks at its page and lets go of it: it has to end by itself then.
//   node scripts/try-server.mjs PROGRAM [ARGS…]
import { spawn } from 'node:child_process'
import { mkdtempSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const [program, ...args] = process.argv.slice(2), dir = mkdtempSync(join(tmpdir(), 'vampi-try-')), port = 20000 + Math.floor(Math.random() * 20000)
const c = spawn(/[\\/]/.test(program) ? resolve(program) : program, [...args, '--attached', '--port', String(port), '--data', join(dir, 'data')], { cwd: dir, stdio: ['pipe', 'pipe', 'pipe'] })
let said = '', over = null
for (const s of [c.stdout, c.stderr]) s.on('data', t => { said += t })
c.on('error', e => { over = e.message }); c.on('exit', (code, sign) => { over = `it ended with ${code ?? sign}` })
const stop = why => { console.error(`${why}\n${said}`); c.kill('SIGKILL'); process.exit(1) }, until = async (test, what, ms = 30_000) => { for (const end = Date.now() + ms; ;) { const got = test(); if (got) return got; if (over || Date.now() > end) stop(`${what}: ${over ?? 'not in time'}`); await new Promise(f => setTimeout(f, 50)) } }
setTimeout(() => stop('it took longer than a minute'), 60_000).unref()
const from = Date.now(), [, url, code] = await until(() => /(http:\/\/\S+)\/#pair=(\S+)/.exec(said), 'it did not start'), took = Date.now() - from
const page = await fetch(url), html = await page.text(); if (!page.ok || !/client\.js/.test(html)) stop(`its page is not there: ${page.status}`)
for (const f of ['client.js', 'core.wasm']) { const r = await fetch(`${url}/${f}`); if (!r.ok) stop(`${f}: ${r.status}`) }
const r = await fetch(`${url}/api/pair`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, device: 'Try' }) }), p = await r.json().catch(() => ({}))
if (!r.ok || !p.token) stop(`it does not pair: ${r.status} ${JSON.stringify(p)}`)
c.stdin.end(); const at = Date.now(); while (!over && Date.now() - at < 15_000) await new Promise(f => setTimeout(f, 20))
if (!over) stop('it goes on after the app is gone')
console.log(`The server starts in ${took} ms, gives its page, pairs, and ends ${Date.now() - at} ms after the app.`)
try { rmSync(dir, { recursive: true, force: true }) } catch {}
process.exit(0)
