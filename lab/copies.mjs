#!/usr/bin/env node
// Copies of everything on the real server: one is made while a client goes on, it is put back, and nothing else is lost by that.
//
//   blood build vampi.main --release -o dist/bin/vampi
//   node lab/copies.mjs [--bin FILE] [--records 4000]
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'
import { person } from './person.mjs'
import { serve } from './server.mjs'

const option = (name, or) => { const i = process.argv.indexOf(`--${name}`); return i > 0 ? process.argv[i + 1] : or }
const sleep = ms => new Promise(d => setTimeout(d, ms)), s = await serve({ bin: option('bin', 'dist/bin/vampi') }), many = +option('records', 4000)
process.on('exit', () => s.child?.kill('SIGKILL'))
let bad = 0, n = 0
const yes = (ok, what) => { n++; if (!ok) { bad++; console.log('NOT SO: ' + what) } }
const until = async (test, what) => { for (let i = 0; i < 1500; i++) { const v = await test().catch(() => null); if (v) return v; await sleep(20) } yes(false, what) }
const pair = async (code, device) => (await (await fetch(`${s.url}/api/pair`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code, device }) })).json()).token
const copies = () => readdirSync(join(s.data, 'copies')).sort()

s.token = await pair(s.code, 'Laptop')
let me = await person(s)
const add = async (k, from, to) => { for (let i = from; i < to; i += 100) { const step = { n: me.next(), press: true, do: Array.from({ length: Math.min(100, to - i) }, (_, j) => ({ put: k, id: `r${i + j}`, fields: { text: `Entry ${i + j} `.repeat(300) } })) }; while ((await s.post('/api/act', { client: me.client, steps: [step] })).status === 429) await sleep(300) } }
await add('notes', 0, many); await me.act({ do: [{ put: 'state', id: 'x', fields: { is: 'before' } }] })

// A copy, and presses meanwhile.
yes(await me.press({ copy: true }) === '', 'a copy is asked for')
const took = []; let done
const from = Date.now(); while (!done && Date.now() - from < 60_000) { const t = performance.now(); await me.act({ do: [{ put: 'state', id: 'y', fields: { t } }] }); took.push(performance.now() - t); done = existsSync(join(s.data, 'copies')) && copies().some(f => f.endsWith('.db')); await sleep(5) }
took.sort((a, b) => a - b)
const [copy] = await until(async () => { const l = await me.want({ kind: 'copies' }); return l?.length && l }, 'it is in the list')
yes(copy.bytes > many * 1000 && !copy.why && !copies().some(f => f.includes('part')), 'it is whole: ' + JSON.stringify(copy))
yes((statSync(copy.path).mode & 0o77) === 0 && (statSync(join(s.data, 'copies')).mode & 0o77) === 0, 'and only its owner reads it')
console.log(`${(copy.bytes / 1e6).toFixed(0)} MB copied and looked over in ${Date.now() - from} ms; presses meanwhile: half under ${took[took.length >> 1].toFixed(1)} ms, the longest ${took.at(-1).toFixed(1)} ms, ${took.length} of them`)

// What happens after it: a change, another device.
await me.act({ do: [{ put: 'state', id: 'x', fields: { is: 'after' } }, { put: 'late', id: 'l', fields: { a: 1 } }] })
const later = await fetch(`${s.url}/api/environment`, { headers: { Authorization: `Bearer ${s.token}` } }); yes(later.ok, 'it is well')
yes((await me.act({ do: [{ restore: `copies/${copy.id}` }] })).length > 0, 'a page cannot put it back')

// It is put back. The same process goes on, and the same token.
const child = s.child
yes(await me.press({ restore: `copies/${copy.id}` }) === '', 'it is agreed to'); await me.ended
me = await until(() => person(s), 'the device comes in again')
yes(child.exitCode === null, 'the server started again by itself')
yes((await me.want({ kind: 'state', where: { id: 'x' } }))[0]?.is === 'before' && (await me.want({ kind: 'late' })).length === 0, 'everything is as it was then')
yes((await me.want({ kind: 'notes', limit: 1 })).length === 1, 'the rest is there')
const list = await me.want({ kind: 'copies' }), first = list.find(c => c.before)
yes(list.length === 2 && first, 'what there was is a copy now: ' + JSON.stringify(list)); yes(!existsSync(join(s.data, 'put-back')) && !existsSync(join(s.data, 'crypt.new')), 'nothing is left lying about')
await me.act({ do: [{ put: 'state', id: 'z', fields: { is: 'new' } }] })
await s.stop(); await s.start(); me = await person(s)
yes((await me.want({ kind: 'state', where: { id: 'z' } }))[0]?.is === 'new' && (await me.want({ kind: 'late' })).length === 0, 'after another start too')

// And forward again.
yes(await me.press({ restore: `copies/${first.id}` }) === '', 'the other one'); await me.ended; me = await until(() => person(s), 'in again')
yes((await me.want({ kind: 'state', where: { id: 'x' } }))[0]?.is === 'after' && (await me.want({ kind: 'late' })).length === 1, 'nothing was lost by going back')

// A damaged copy changes nothing, and says why.
{ const b = readFileSync(copy.path); for (let i = 4096; i < b.length; i += 3) b[i] = 0xa5; writeFileSync(copy.path, b) }
const same = (await me.want({ kind: 'copies' })).find(c => c.path === copy.path)
yes(await me.press({ restore: `copies/${same.id}` }) === '', 'a damaged one'); await me.ended; me = await until(() => person(s), 'in again')
yes((await me.want({ kind: 'state', where: { id: 'x' } }))[0]?.is === 'after', 'nothing changed'); yes((await me.want({ kind: 'copies' })).some(c => c.back && /cannot be used/.test(c.why)), 'it says why: ' + JSON.stringify((await me.want({ kind: 'copies' })).find(c => c.why)))

// By hand, when the database itself is damaged.
await s.stop(); { const f = join(s.data, 'crypt.db'), b = readFileSync(f); for (let i = 0; i < b.length; i += 7) b[i] = 0x5a; writeFileSync(f, b); writeFileSync(join(s.data, 'crypt.db-wal'), '') }
await s.start('--from', join(s.data, 'copies', copies().find(f => f.endsWith('-before.db')))); me = await until(() => person(s), 'in again')
yes((await me.want({ kind: 'state', where: { id: 'x' } }))[0]?.is === 'after' && readdirSync(s.data).some(f => f.startsWith('damaged-')), 'a copy helps when the database is damaged')
{ await s.stop(); const db = new DatabaseSync(join(s.data, 'crypt.db'), { readOnly: true }); yes(db.prepare('PRAGMA integrity_check').get().integrity_check === 'ok', 'SQLite finds it whole'); db.close() }

await s.end(); console.log(bad ? `${bad} of ${n} are not so` : `ok, ${n} checks`); process.exit(bad ? 1 : 0)
