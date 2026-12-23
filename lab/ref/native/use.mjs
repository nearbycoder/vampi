#!/usr/bin/env node
// The desktop app with the real server, on a display nobody sees, from the first pairing on. Parts side by side, each with a server,
// a display and a folder of its own; the agents only pretend. Build first: scripts/desktop.sh build, blood build vampi.main --release
// -o dist/bin/vampi. The same as lab/web.mjs does with the web client.
//   node lab/ref/native/use.mjs            node lab/ref/native/use.mjs chat --shots lab/out/desktop
import fs from 'node:fs'
import path from 'node:path'
import { serve } from '../../server.mjs'
import { display, sleep } from './live.mjs'

const args = process.argv.slice(2), at = args.indexOf('--shots'), shots = at < 0 ? null : path.resolve(args.splice(at, 2)[1])
if (shots) fs.mkdirSync(shots, { recursive: true })
const yes = (a, what) => { if (!a) throw Error(what) }

const PARTS = {
  // Pairing with a code typed by hand, a wrong one first; home; five apps of the library, used.
  async apps({ d, s, did, shot }) {
    let a = await d.app(); await a.place()
    await a.says('Connect to Vampi')
    await a.write('Address', s.url.replace('http://', '')); await a.write('Pairing code', 'AAAABBBB'); await sleep(450)
    await a.press(/^Connect/); await a.gone('Works once, for ten minutes.'); await shot('pairing'); did('a wrong code is refused')
    await a.write('Pairing code', ''); await d.keys('ctrl+a'); await d.type(s.code); await sleep(450)
    await a.press(/^Connect to/); await a.says('What do you want to make'); await shot('home'); did('paired by hand, and home is there')
    await a.press('Library'); await a.says('Afterimage'); await sleep(1500); await shot('library'); did('the library shows its pictures')
    await a.write('Search the library', 'metronome'); await a.press(/^Metronome:/); await a.press('Try it')
    const at = p => a.until(async () => (await a.told()).path === p, p)
    await at('apps/metronome')
    const tempo = () => a.names().then(l => l.map(n => n.name).filter(w => /^\d+$/.test(w)).join())
    const was = await tempo(); await a.press('More'); await a.until(async () => await tempo() !== was, 'another tempo'); await shot('metronome'); did('metronome: faster')
    const use = async (app, press) => { await a.go(`/apps/${app}`); await at(`apps/${app}`); const before = await a.words(); await a.press(press); await a.until(async () => await a.words() !== before, `${app} to change`); await sleep(300); await shot(app); did(`${app}: used`) }
    await use('ten-thousand', 'Roll six')
    await use('freezer-drawers', /^Ice, 1/)
    await use('egg-minutes', 'It is in the water')
    await use('curling-sheet', 'More Aim')
    await d.keys('alt+left'); await at('apps/egg-minutes'); did('back by key')
    yes(await a.close() === 0, 'it did not end well')
    a = await d.app(); await a.place(); await at('apps/egg-minutes'); await a.says('It is in the water').catch(() => {}); did('started again, it is where it was')
    yes((fs.statSync(`${a.keep}/keep/homes`).mode & 0o777) === 0o600, 'others can read the tokens'); did('only this user can read the tokens')
  },

  // Styles: two that dress the frame, one that replaces it, and the way out.
  async styles({ d, s, did, shot }) {
    let a = await d.app({ args: [`${s.url}/#pair=${s.code}`] }); await a.place()
    await a.press('Connect'); await a.says('What do you want to make'); did('a link pairs, once it is allowed')
    for (const [title, id] of [['Swiss', 'swiss'], ['Terminal', 'terminal'], ['Desk', 'desk']]) {
      await a.go('/styles'); await a.until(async () => (await a.told()).path === 'screens/styles', 'the styles')
      const card = await a.until(async () => { const l = await a.names(), n = l.find(n => n.role === 'button' && n.name.startsWith(title + ':')); if (n && n.at[1] > 60 && n.at[1] + n.at[3] < 720) return n; await a.move(700, 500); await d.hand(`wheel 0 ${n && n.at[1] <= 60 ? -30 : 30}`); await sleep(60) }, `the style ${title}`)
      await a.click(card.at[0] + card.at[2] / 2, card.at[1] + card.at[3] / 2)
      await a.press('Keep it'); await a.gone('Keep it'); await a.until(async () => (await a.told()).style === `styles/${id}`, `${title} in force`); await sleep(500)
      await shot(`style-${id}`); did(`style ${title}`)
    }
    yes(await a.close() === 0, 'it did not end well')
    a = await d.app(); await a.place(); await a.until(async () => (await a.told()).style === 'styles/desk', 'the style after starting again'); did('the style is there after starting again')
    await d.keys('esc', 'esc', 'esc'); await a.says('Safe mode'); await shot('safe'); await a.press('Close'); await a.gone('Safe mode'); did('escape three times opens the way out')
    await a.again('--safe'); await a.says('Safe mode'); await a.press('Use the plain style'); await sleep(300); await shot('plain'); did('and so does the menu entry')
  },

  // A chat, a change by an agent and its undo, a question, and a line that drops.
  async chat({ d, s, did, shot }) {
    let a = await d.app({ args: [`${s.url}/#pair=${s.code}`] }); await a.place()
    await a.press('Connect'); await a.says('What do you want to make')
    // An agent is asked from another device, as a person at a phone would.
    const { token } = JSON.parse(fs.readFileSync(`${a.keep}/keep/homes`, 'utf8')).homes[0]; let n = 0
    const ask = async (words, agent = 'claude') => { const chat = 'labchat' + Math.random().toString(36).slice(2, 10), r = await fetch(s.url + '/api/act', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ client: 'labsecondwindow', steps: [{ n: ++n, do: [{ add: 'chats', id: chat, fields: { title: 'From the lab', agent } }, { ask: words, chat }] }] }) }), t = await r.text(); if (!r.ok || t.includes('"why"')) throw Error(t) }
    await a.press('New chat'); const send = async w => { await a.write('Message', w); await d.keys('enter') }
    await send('RUN:Hello there'); await a.says('You said: Hello there'); did('an agent answers')
    await send('RUN:long'); await a.says('Part 3'); await shot('streaming'); await a.says('Part 9', 20000); did('a long answer streams')
    await send('RUN:call put_records {"records":[{"kind":"board/cards","id":"c1","fields":{"title":"Order the banners","stage":"To do"}}]}ENDRUN')
    await sleep(500); await a.press('Board'); await a.says('Order the banners'); await shot('board'); did('an agent writes a record, and the page has it')
    await ask('RUN:call write {"path":"pages/board","source":"export const page = { title: \'Board\' }\\nexport default function P() { const [n, setN] = useState(0); return <Col><Text>Made by the agent</Text><Button onPress={() => setN(n + 1)}>{\'Pressed \' + n}</Button></Col> }"}ENDRUN')
    await a.says('Made by the agent'); await a.press('Pressed 0'); await a.press('Pressed 1'); await a.says('Pressed 2'); did('a page changes while it is open')
    await ask('RUN:call edit {"path":"pages/board","edits":[{"old":"Made by the agent","new":"Made again by the agent"}]}ENDRUN')
    await a.says('Made again by the agent'); await a.says('Pressed 2'); did('and keeps what it held')
    await a.press('Undo the last change'); await a.gone('Made again'); await a.says('Made by the agent'); did('undone')
    // A question, answered over another page.
    await ask('RUN:anything', 'opencode'); await a.says('Send the weekly report'); await sleep(700); await shot('question')
    await a.press('Allow', { last: true }); await a.gone('Send the weekly report'); did('a question is answered')
    // The line.
    await s.stop(); await sleep(1000); yes(!/offline|not connected|Cannot reach/i.test(await a.words()), 'a second without a line was spoken of')
    await a.until(async () => (await a.told()).link !== 'online', 'the end of the line to be noticed'); await sleep(3500); await shot('offline'); did('a line that is gone is said, a short drop is not')
    await a.press('Home'); await a.says('What do you want to make'); await a.press('Board'); await a.says('Made by the agent'); did('pages open without a server')
    await s.start(); await a.until(async () => (await a.told()).link === 'online', 'the line to be back', 20000); did('it comes back by itself')
    yes(await a.close() === 0, 'it did not end well')
    a = await d.app(); await a.place(); await a.says('Made by the agent'); await a.press('Library'); await a.says('Afterimage'); did('started again, all of it is there')
  },
}

const only = args.filter(a => PARTS[a]), names = only.length ? only : Object.keys(PARTS), from = Date.now()
const results = await Promise.all(names.map(async name => {
  const s = await serve({ web: '/nowhere' }), d = await display(), log = [], shot = n => shots && d.whole(`${shots}/${n}.png`)
  try { await PARTS[name]({ d, s, did: w => log.push(w), shot }); if (d.log.some(l => /^vampi: (?!vampi: listening)/.test(l) && !/kwin/.test(l))) log.push('SAID: ' + d.log.filter(l => /^vampi:/.test(l)).join('').slice(0, 500)); return { name, log } }
  catch (e) { await shot(`${name}-failed`); return { name, log, error: e } } finally { await d.end(); await s.end() }
}))
for (const { name, log, error } of results) { console.log(`${error ? 'FAIL' : 'ok  '}  ${name}: ${log.join(', ')}`); if (error) console.log('      ' + error.stack.split('\n').slice(0, 60).join('\n      ')) }
console.log(`${((Date.now() - from) / 1000).toFixed(1)} s`)
process.exit(results.some(r => r.error) ? 1 : 0)
