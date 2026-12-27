#!/usr/bin/env node
// The desktop app with the real server, on a display nobody sees, from the first pairing on. Parts side by side, each with a server,
// a display and a folder of its own; the agents only pretend. Build first: scripts/desktop.sh build, blood build vampi.main --release
// -o dist/bin/vampi. The same as lab/web.mjs does with the web client.
//   node lab/ref/native/use.mjs            node lab/ref/native/use.mjs chat --shots lab/out/desktop
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync } from 'node:child_process'
import { serve } from '../../server.mjs'
import { display, sleep } from './live.mjs'
import { copied, HOSTILE } from '../../fill.mjs'
import { write } from '../copy.mjs'

const args = process.argv.slice(2), at = args.indexOf('--shots'), shots = at < 0 ? null : path.resolve(args.splice(at, 2)[1])
if (shots) fs.mkdirSync(shots, { recursive: true })
const yes = (a, what) => { if (!a) throw Error(what) }

// An agent is asked from another device, as a person at a phone would. `home` is one the app is paired with.
let n = 0
const ask = async (home, words, agent = 'claude') => { const chat = 'labchat' + Math.random().toString(36).slice(2, 10), r = await fetch(home.url + '/api/act', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${home.token}` }, body: JSON.stringify({ client: 'labsecondwindow', steps: [{ n: ++n, press: true, do: [{ add: 'chats', id: chat, fields: { title: 'From the lab', agent } }, { ask: words, chat }] }] }) }), t = await r.text(); if (!r.ok || t.includes('"why"')) throw Error(t) }
const homesOf = a => JSON.parse(fs.readFileSync(`${a.keep}/keep/homes`, 'utf8')).homes
// The clipboard of the hidden display is filled by a page with a button for each text: nothing but the app itself runs there.
async function clips(a, texts) {
  await ask(homesOf(a)[0], 'RUN:call write ' + JSON.stringify({ path: 'pages/clips', source: `export const page = { title: 'Clips', icon: 'copy', about: 'For the lab' }\nconst T = ${JSON.stringify(texts).replaceAll('RUN', 'RU\\u004e')}\nexport default () => <Col pad={20} gap={8}>{Object.keys(T).map(k => <Button key={k} onPress={() => app.copy(T[k])}>{'Take ' + k}</Button>)}</Col>` }) + 'ENDRUN')
  await a.until(async () => (await a.names()).some(n => n.name === 'Clips'), 'the page with the texts')
}
const take = async (d, a, name) => { await a.go('/clips'); await a.press('Take ' + name); await sleep(150); await d.keys('ctrl+v') }

// The server that comes with the app is where `scripts/desktop.sh bundle` puts it.
const OWN = path.resolve('dist/desktop/Vampi-linux-x86_64/bin/vampi'), servers = () => { try { return execFileSync('/usr/bin/pgrep', ['-f', `${path.dirname(OWN)}/[v]ampi-server`], { encoding: 'utf8' }).trim() } catch { return '' } }

const PARTS = {
  // The download as a new user has it: one press and Vampi runs here, it ends with the app however that ends, and comes back with it.
  async own({ d, did, shot }) {
    if (!fs.existsSync(OWN)) return did('left out: build it with scripts/desktop.sh bundle')
    let a = await d.app({ program: OWN }); await a.place(); await a.says('Run Vampi on this computer'); await sleep(500); await shot('own')
    await a.press('Use this computer'); await a.says('What do you want to make', 20000); did('one press, and home is there')
    yes(servers(), 'no server runs'); a.child.kill('SIGKILL'); for (let i = 0; servers() && i < 100; i++) await sleep(50)
    yes(!servers(), 'the server goes on without the app'); did('the server ends with the app')
    a = await d.app({ program: OWN }); await a.place(); await a.says('What do you want to make', 20000); for (let i = 0; !servers() && i < 100; i++) await sleep(50)
    yes(servers(), 'the server did not start again'); did('both are there again')
  },
  // Pairing with a code typed by hand, a wrong one first; home; five pages from the website, pasted and used.
  async apps({ d, s, did, shot }) {
    let a = await d.app(); await a.place()
    await a.says('Connect to Vampi')
    await a.write('Address', s.url.replace('http://', '')); await a.write('Pairing code', 'AAAABBBB'); await sleep(450)
    await a.press(/^Connect/); await a.gone('Works once, for ten minutes.'); await shot('pairing'); did('a wrong code is refused')
    await a.write('Pairing code', ''); await d.keys('ctrl+a'); await d.type(s.typed); await sleep(450)
    await a.press(/^Connect to/); await a.says('What do you want to make'); await shot('home'); did('paired by hand, and home is there')
    const at = p => a.until(async () => (await a.told()).path === p, p), FILES = { metronome: 'start', 'ten-thousand': 'arcade', 'freezer-drawers': 'kitchen', 'egg-minutes': 'kitchen', 'curling-sheet': 'arcade' }
    await clips(a, Object.fromEntries(Object.entries(FILES).map(([f, d]) => [f, copied(`library/${d}/${f}.jsx`)])))
    const use = async (app, press) => { await take(d, a, app); await a.says('It is code from someone else'); await sleep(600); await a.press('Add page'); await at(`pages/${app}`); await sleep(400); const before = await a.words(); await a.press(press); await a.until(async () => await a.words() !== before, `${app} to change`); await sleep(300); await shot(app); did(`${app}: pasted and used`) }
    await use('metronome', 'More')
    await use('ten-thousand', 'Roll six')
    await use('freezer-drawers', /^Ice, 1/)
    await use('egg-minutes', 'It is in the water')
    await use('curling-sheet', 'More Aim')
    const held = await a.words(); for (const code of [273, 274]) { await a.press('More Aim', {}, code); await sleep(200) }
    yes(await a.words() === held, 'the right or the middle button presses'); did('only the left button presses')
    await d.keys('alt+left'); await at('pages/clips'); await a.go('/egg-minutes'); await at('pages/egg-minutes'); did('back by key')
    yes(await a.close() === 0, 'it did not end well')
    a = await d.app(); await a.place(); await at('pages/egg-minutes'); await a.says('It is in the water').catch(() => {}); did('started again, it is where it was')
    yes((fs.statSync(`${a.keep}/keep/homes`).mode & 0o777) === 0o600, 'others can read the tokens'); did('only this user can read the tokens')
  },

  // Styles from the website: two that dress the frame, one that replaces it, and the way out.
  async styles({ d, s, did, shot }) {
    let a = await d.app({ args: [`${s.url}/#pair=${s.code}`] }); await a.place()
    await a.press('Connect'); await a.says('What do you want to make'); did('a link pairs, once it is allowed')
    await clips(a, { swiss: copied('styles/swiss.jsx'), terminal: copied('styles/terminal.jsx'), desk: copied('styles/desk.jsx') })
    for (const [title, id] of [['Swiss', 'swiss'], ['Terminal', 'terminal'], ['Desk', 'desk']]) {
      await take(d, a, id); await a.says('It is code from someone else'); await sleep(600); await shot(`paste-${id}`); await a.press('Add style'); await a.until(async () => (await a.told()).style === `styles/${id}`, `${title} in force`); await sleep(500)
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
    const own = homesOf(a)[0], tell = (words, agent) => ask(own, words, agent)
    await clips(a, { board: copied('library/start/board.jsx') })
    await a.press('New chat'); const send = async w => { await a.write('Message', w); await d.keys('enter') }
    await send('RUN:Hello there'); await a.says('You said: Hello there'); did('an agent answers')
    await send('RUN:long'); await a.says('Part 3'); await shot('streaming'); await a.says('Part 9', 20000); did('a long answer streams')
    await send('RUN:call put_records {"records":[{"kind":"board/cards","id":"c1","fields":{"title":"Order the banners","stage":"To do"}}]}ENDRUN')
    await sleep(500); await take(d, a, 'board'); await a.says('It is code from someone else'); await sleep(600); await a.press('Add page'); await a.says('Order the banners'); await shot('board'); did('an agent writes a record, and the page has it')
    await tell('RUN:call write {"path":"pages/board","source":"export const page = { title: \'Board\', icon: \'board\', about: \'Work by stage\' }\\nexport default function P() { const [n, setN] = useState(0); return <Col><Text>Made by the agent</Text><Button onPress={() => setN(n + 1)}>{\'Pressed \' + n}</Button></Col> }"}ENDRUN')
    await a.says('Made by the agent'); await a.press('Pressed 0'); await a.press('Pressed 1'); await a.says('Pressed 2'); did('a page changes while it is open')
    await tell('RUN:call edit {"path":"pages/board","edits":[{"old":"Made by the agent","new":"Made again by the agent"}]}ENDRUN')
    await a.says('Made again by the agent'); await a.says('Pressed 2'); did('and keeps what it held')
    await a.press('Undo the last change'); await a.gone('Made again'); await a.says('Made by the agent'); did('undone')
    // A question, answered over another page.
    await tell('RUN:anything', 'opencode'); await a.says('Send the weekly report'); await sleep(700); await shot('question')
    await a.press('Allow', { last: true }); await a.gone('Send the weekly report'); did('a question is answered')
    // The line.
    await s.stop(); await sleep(1000); yes(!/offline|not connected|Cannot reach/i.test(await a.words()), 'a second without a line was spoken of')
    await a.until(async () => (await a.told()).link !== 'online', 'the end of the line to be noticed'); await sleep(3500); await shot('offline'); did('a line that is gone is said, a short drop is not')
    await a.press('Home'); await a.says('What do you want to make'); await a.press('Board'); await a.says('Made by the agent'); did('pages open without a server')
    await s.start(); await a.until(async () => (await a.told()).link === 'online', 'the line to be back', 20000); did('it comes back by itself')
    yes(await a.close() === 0, 'it did not end well')
    a = await d.app(); await a.place(); await a.says('Made by the agent'); await a.press('Home'); await a.says('What do you want to make'); did('started again, all of it is there')
  },
  // Pages and styles that were copied, by key and by button, and copying out.
  async paste({ d, s, did, shot }) {
    const a = await d.app({ args: [`${s.url}/#pair=${s.code}`] }); await a.place()
    await a.press('Connect'); await a.says('What do you want to make')
    const water = copied('library/start/metronome.jsx'), at = p => a.until(async () => (await a.told()).path === p, p), add = async n => { await sleep(600); await a.press(n) }
    const other = write({ modules: [{ kind: 'page', id: 'metronome', source: `export const page = { title: 'Lines', icon: 'list', about: 'Another one' }\nexport default () => <Text>Line one</Text>\n` }] })
    await clips(a, { page: water, both: copied('library/arcade/ten-thousand.jsx', 'styles/swiss.jsx'), damaged: water.replace('export default', 'export  default'), other, hostile: HOSTILE, words: 'Just words' })
    await take(d, a, 'page'); await a.says('Keep time'); await sleep(1200); await shot('paste-page'); await add('Add page'); await at('pages/metronome'); did('a page')
    await a.press('Metronome: page menu'); await a.press('Copy page'); await a.says('Copied. Paste it'); await a.go('/home'); await a.says('What do you want to make'); await d.keys('ctrl+v'); await a.says('You have this page already'); did('copied out, it is the same page'); await add('Open it'); await at('pages/metronome')
    await take(d, a, 'damaged'); await a.says('The text was changed on its way'); await shot('paste-damaged'); await a.press('Close', { last: true }); await a.gone('The text was changed'); did('damaged text is said')
    await take(d, a, 'other'); await a.says('You have Metronome already'); await add('Add page'); await at('pages/metronome-2'); did('a taken name: both stay')
    await take(d, a, 'hostile'); await a.says('Means no good'); await sleep(1500); await shot('paste-hostile'); yes((await a.told()).path === 'pages/clips' && !(await a.words()).includes('Sly was here'), 'a page that is only looked at did something'); await a.press('Close', { last: true }); did('a hostile page does nothing in its picture')
    // The button; and in a field the words are offered, and other words go in.
    await take(d, a, 'both'); await a.says('Ten Thousand'); await a.press('Close', { last: true }); await a.go('/styles'); await a.press('Paste a copied page or style'); await add('Add both'); await at('pages/ten-thousand'); await a.until(async () => (await a.told()).style === 'styles/swiss', 'the style'); did('both, with the button')
    await take(d, a, 'words'); await a.press('Home'); await a.write('Ask for anything', ''); await d.keys('ctrl+v'); await a.until(async () => (await a.fields()).some(f => (f.value ?? '').includes('Just words')), 'the words in the field'); did('other words go into the field')
    yes(await a.close() === 0, 'it did not end well')
  },
  // Fields with a picker, text to and from the clipboard, a second environment beside the first, and a question that calls from there.
  async fields({ d, s, did, shot }) {
    const other = await serve({ web: '/nowhere' })
    try {
      const a = await d.app({ args: [`${s.url}/#pair=${s.code}`] }); await a.place()
      await a.press('Connect'); await a.says('What do you want to make')
      const homes = () => homesOf(a)
      const page = `export const page = { title: 'Fields', icon: 'edit', about: 'Fields to fill in' }\nexport default function P() { const [v, setV] = useState({ day: '2026-12-23', at: '16:05', ink: '#c0322f', words: 'Some words' }); const set = k => x => setV(o => ({ ...o, [k]: x })); return <Col pad={32} gap={16} w={420}><Text size={22} weight={600}>Fields</Text><Field label="Launch" type="date" value={v.day} onChange={set('day')} /><Field label="Doors" type="time" value={v.at} onChange={set('at')} /><Field label="Ink" type="color" value={v.ink} onChange={set('ink')} /><Field label="Words" value={v.words} onChange={set('words')} /><Text>{'Now ' + [v.day, v.at, v.ink, v.words].join(', ')}</Text></Col> }`
      await ask(homes()[0], 'RUN:call write ' + JSON.stringify({ path: 'pages/fields', source: page }) + 'ENDRUN')
      await a.press('Fields'); await a.says('Now 2026-12-23'); await sleep(300); await shot('fields')
      const at = async name => (await a.until(async () => (await a.fields()).find(f => f.name === name), name)).at, field = async name => { const [x, y, w, h] = await at(name); await a.click(x + w / 2, y + h / 2) }
      await field('Launch'); await a.says('December 2026'); await sleep(200); await shot('pick-day'); await d.keys('right', 'down', 'enter'); await a.says('Now 2026-12-31'); did('a day chosen with keys')
      await field('Launch'); await a.says('December 2026'); await a.press('17'); await a.says('Now 2026-12-17'); did('and with the pointer')
      await field('Doors'); await a.says('Minute'); await sleep(200); await shot('pick-time'); await a.press('09'); await a.press('30'); await a.press('Done'); await a.says('09:30'); did('a time')
      await field('Ink'); await a.says('Strength'); await a.press('#2f5fb3'); await sleep(200); await shot('pick-colour'); await a.press('Done'); await a.says('#2f5fb3'); did('a colour')
      await a.write('Words', ''); await d.keys('ctrl+a', 'ctrl+c', 'end'); await d.keys('ctrl+v'); await a.says('Some wordsSome words'); did('copied and pasted')
      // The second environment.
      await a.again(`${other.url}/#pair=${other.code}`); await a.press('Connect'); await a.until(async () => homes().length === 2, 'two environments')
      await a.says('What do you want to make'); await a.until(async () => !(await a.names()).some(n => n.name === 'Fields'), 'the pages of the other one'); did('a second environment')
      await a.press(/: environments$/); await a.says('Add an environment'); await sleep(300); await shot('environments'); await d.keys('esc')
      await a.go('/styles'); await a.says('Warm white, ink'); did('a link in the other')
      const [first, second] = homes(); yes(first.url !== second.url, 'one machine twice')
      // Another program is in front, and the environment that does not show asks something.
      const front = await d.app({ name: 'front' }); await sleep(600); did('another program in front')
      await ask(first, 'RUN:anything', 'opencode'); did('asked'); await a.until(() => d.notes.length > 0, 'a notice'); yes(d.notes[0].includes('Send the weekly report'), d.notes[0]); did('a question there calls')
      await front.close(); yes(await a.close() === 0, 'it did not end well')
    } finally { await other.end() }
  },
}

const only = args.filter(a => PARTS[a]), names = only.length ? only : Object.keys(PARTS), from = Date.now()
const results = await Promise.all(names.map(async name => {
  const s = await serve({ web: '/nowhere' }), d = await display(), log = [], shot = n => shots && d.whole(`${shots}/${n}.png`)
  try { await Promise.race([PARTS[name]({ d, s, did: w => { log.push(w); if (process.env.TELL) console.log(name, w) }, shot }), sleep(120000).then(() => { throw Error('it took longer than 120 seconds after: ' + log.at(-1)) })]); if (d.log.some(l => /^vampi: (?!vampi: listening)/.test(l) && !/kwin/.test(l))) log.push('SAID: ' + d.log.filter(l => /^vampi:/.test(l)).join('').slice(0, 500)); return { name, log } }
  catch (e) { await shot(`${name}-failed`); return { name, log, error: e } } finally { await d.end(); await s.end() }
}))
for (const { name, log, error } of results) { console.log(`${error ? 'FAIL' : 'ok  '}  ${name}: ${log.join(', ')}`); if (error) console.log('      ' + error.stack.split('\n').slice(0, 60).join('\n      ')) }
console.log(`${((Date.now() - from) / 1000).toFixed(1)} s`)
process.exit(results.some(r => r.error) ? 1 : 0)
