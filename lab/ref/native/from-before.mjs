#!/usr/bin/env node
// What a person made with an earlier Vampi is all there in this one: the app and the server of a download from before, used, and then the
// ones of today over the same folders. On a display nobody sees, with agents that only pretend.
//   scripts/desktop.sh build && scripts/desktop.sh bundle; gh release download v0.2.0 -p '*linux*' -D DIR; tar -C DIR -xzf DIR/*.tar.gz
//   node lab/ref/native/from-before.mjs DIR/Vampi-linux-x86_64
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { serve } from '../../server.mjs'
import { display } from './live.mjs'

const before = path.resolve(process.argv[2]), now = path.resolve(process.argv[3] ?? 'dist/desktop/Vampi-linux-x86_64')
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'vampi-before-')), bin = path.join(dir, 'server')
// Each server with the pages of its own download, whatever the lab says.
const use = at => fs.writeFileSync(bin, `#!/bin/sh
n=$#; while [ $n -gt 0 ]; do a=$1; shift; n=$((n-1)); case $a in --pack|--web) shift; n=$((n-1));; *) set -- "$@" "$a";; esac; done
exec '${at}/bin/vampi-server' "$@" --pack '${at}/share/vampi/vampi.pack' --web '${at}/share/vampi/web'
`, { mode: 0o755 })
const did = what => console.log('ok  ' + what)
use(before)
const s = await serve({ bin }), d = await display({})
let bad = 0
try {
  let a = await d.app({ program: path.join(before, 'bin/vampi'), args: [`${s.url}/#pair=${s.code}`] }); await a.place()
  await a.press('Connect'); await a.says('What do you want to make')
  const home = JSON.parse(fs.readFileSync(`${a.keep}/keep/homes`, 'utf8')).homes[0]
  const act = body => fetch(home.url + '/api/act', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${home.token}` }, body: JSON.stringify(body) })
  let n = 0
  const tell = async (id, words) => { const r = await act({ client: 'labsecondwindow', steps: [{ n: ++n, press: true, do: [{ add: 'chats', id, fields: { title: 'Talk ' + id, agent: 'claude' } }] }, { n: ++n, press: true, do: [{ ask: words, chat: id }] }] }), t = await r.text(); if (!r.ok || t.includes('"why"')) throw Error(t) }
  await tell('labchatone', 'RUN:call put_records {"records":[{"kind":"jobs","id":"j1","fields":{"title":"Order the banners"}}]}ENDRUN')
  await tell('labchattwo', 'RUN:call write ' + JSON.stringify({ path: 'pages/jobs', source: "export const page = { title: 'Jobs', icon: 'list', about: 'What there is to do' }\nexport default function P() { const all = useRecords('jobs'); return <Col pad={20}><Text>Made before</Text>{all.map(j => <Text key={j.id}>{j.title}</Text>)}</Col> }" }) + 'ENDRUN')
  await a.until(async () => (await a.names()).some(n => n.name === 'Jobs'), 'the page'); await a.go('/jobs'); await a.says('Made before'); await a.says('Order the banners')
  did('the one before has a page, a record and two chats')
  if (await a.close() !== 0) throw Error('it did not end well')
  await s.stop(); use(now); await s.start()
  did('the server of today starts with what the one before kept')
  a = await d.app({ program: path.join(now, 'bin/vampi') }); await a.place()
  await a.says('Made before', 20000); await a.says('Order the banners'); await a.until(async () => (await a.told()).link === 'online', 'the line'); did('still paired, on the same page, with its record')
  await tell('labchatthree', 'RUN:call put_records {"records":[{"kind":"jobs","id":"j2","fields":{"title":"Hang them up"}}]}ENDRUN')
  await a.says('Hang them up'); did('an agent adds a record, and the page has it')
  await a.go('/home'); await a.says('What do you want to make'); for (const t of ['one', 'two', 'three']) await a.says('Talk labchat' + t); did('all chats are there')
  await a.press('Settings'); await a.press('About'); await a.says('Vampi ' + execFileSync(path.join(now, 'bin/vampi'), ['--version'], { env: d.env }).toString().split('\n')[0].split(' ').at(-1)); did('and it says its version')
  if (await a.close() !== 0) throw Error('it did not end well')
} catch (x) { console.error('BAD ' + x.message.slice(0, 1800)); console.error(d.log.slice(-8).join('').slice(-1200)); bad = 1 } finally { await d.end(); await s.end(); fs.rmSync(dir, { recursive: true, force: true }) }
process.exit(bad)
