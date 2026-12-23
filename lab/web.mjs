#!/usr/bin/env node
// The web client with the real server, in Chrome, from the first pairing on. Five parts side by side, each with a server and a
// folder of its own; the agents only pretend. Build first: scripts/build-web.sh, blood build vampi.main --release -o dist/bin/vampi
//   node lab/web.mjs            node lab/web.mjs chat --shots lab/out/web
import fs from 'node:fs'
import { serve } from './server.mjs'
import { browser, Hands, sleep } from './hands.mjs'

const args = process.argv.slice(2), at = args.indexOf('--shots'), shots = at < 0 ? null : args.splice(at, 2)[1]
if (shots) fs.mkdirSync(shots, { recursive: true })
const same = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw Error(`${what}: ${JSON.stringify(a)}, not ${JSON.stringify(b)}`) }
const yes = (a, what) => { if (!a) throw Error(what) }

const PARTS = {
  // Pairing with a code typed by hand, a wrong one first; home; five apps of the library, used.
  async apps({ h, s, page, did }) {
    await h.open(s.url)
    await h.says('Connect to Vampi')
    await h.write('Pairing code', 'AAAABBBB')
    const field = await h.field('Address')
    if (!await field.evaluate(e => e.value)) await h.write('Address', s.url.replace('http://', ''))
    // A trusted button counts a press only when what it does has stood there for a moment.
    await sleep(500); await h.press(/^Connect to/); await h.until(async () => { const l = await h.names(), i = l.findIndex(n => n.name === 'Works once, for ten minutes.'); return i < 0 }, 'words about the wrong code'); await shot(h, 'pairing')
    did('a wrong code is refused')
    const code = await h.field('Pairing code'); await code.click({ clickCount: 3 }); await page.keyboard.type(s.code); await sleep(500)
    await h.press(/^Connect to/); await h.says('What do you want to make'); did('paired by hand, and home is there')
    yes(!(await page.evaluate(() => location.href)).includes(s.code), 'the code stayed in the address')
    await h.press('Library'); await h.says('Afterimage'); did('the library shows its pictures')
    await h.write('Search the library', 'metronome'); await h.press(/^Metronome:/); await h.press('Try it')
    await h.until(async () => (await h.told()).path === 'apps/metronome', 'the metronome')
    const was = await h.words(); await h.press('More'); await h.until(async () => await h.words() !== was, 'another beat'); did('metronome: one more beat')
    const use = async (app, press, shows) => { await h.go(`/apps/${app}`); await h.until(async () => (await h.told()).path === `apps/${app}`, app); const before = await h.words(); await h.press(press); await h.until(async () => { const w = await h.words(); return shows ? shows.test(w) : w !== before }, `${app} to change`); did(`${app}: used`) }
    await use('ten-thousand', 'Roll six')
    await use('freezer-drawers', /^Ice, 1/)
    await use('egg-minutes', 'It is in the water')
    await use('curling-sheet', 'More Aim')
    await page.goBack(); await h.until(async () => (await h.told()).path === 'apps/egg-minutes', 'the page before'); did('the browser goes back')
    await page.reload(); await page.evaluate(() => self.vampi.then(v => { self.view = v })); await h.until(async () => (await h.told()).path === 'apps/egg-minutes', 'the same page after loading again'); did('loaded again, it is where it was')
  },

  // Styles: two that dress the frame, one that replaces it, a broken one, and the way out of that.
  async styles({ h, s, page, did }) {
    await h.open(`${s.url}/#pair=${s.code}`); await h.says('What do you want to make')
    const worn = [], ground = () => page.evaluate(() => JSON.parse(self.view.core.tell(5)).bg)
    for (const [title, id] of [['Swiss', 'swiss'], ['Terminal', 'terminal'], ['Desk', 'desk']]) {
      await h.go('/styles'); await h.until(async () => (await h.told()).path === 'screens/styles', 'the styles')
      const card = await h.until(async () => { const l = await h.names(), n = l.find(n => n.role === 'button' && n.name.startsWith(title + ':')); if (n && n.at[1] > 60 && n.at[1] + 40 < 780) return n; await page.mouse.move(700, 500); await page.mouse.wheel(0, n && n.at[1] <= 60 ? -200 : 200); await sleep(60) }, `the style ${title}`)
      await page.mouse.click(card.at[0] + card.at[2] / 2, Math.min(card.at[1] + card.at[3] / 2, 780))
      // It is on at once, to try, and moves things about; then it is kept.
      await h.until(async () => (await h.told()).style === `styles/${id}`, `${title} to be tried`); await sleep(500)
      await h.press('Keep it'); await h.until(async () => !(await h.names()).some(n => n.name === 'Keep it'), `${title} to be kept`); await sleep(300); same((await h.told()).style, `styles/${id}`, title)
      worn.push(await ground()); await shot(h, `style-${id}`); did(`style ${title}`)
      if (id !== 'swiss') continue
      // Its fonts are kept too: without a server it starts as it was.
      await kept(h, 'grotesk-400', 'grotesk-700'); await s.stop(); await h.again()
      await h.until(async () => (await h.told()).style === 'styles/swiss' && (await fontsOf(page)).there.includes('grotesk-400'), 'the style in its own fonts'); same((await fontsOf(page)).lost, 0, 'fonts that are lost'); await shot(h, 'style-kept')
      await s.start(); await h.until(async () => (await h.told()).link === 'online', 'the line to be back', 20000); did('and in its own fonts without a server')
    }
    yes(new Set(worn).size > 1, 'every style has the same ground')
    await page.reload(); await page.evaluate(() => self.vampi.then(v => { self.view = v })); await h.until(async () => (await h.told()).style === 'styles/desk', 'the style after loading again'); did('the style is there after loading again')
    // Three times escape, whatever the style made of the screen.
    await page.keyboard.press('Escape'); await page.keyboard.press('Escape'); await page.keyboard.press('Escape')
    await h.says('Safe mode'); await shot(h, 'safe'); did('escape three times opens the way out')
  },

  // A chat, a change by an agent and its undo, a question, and a line that drops.
  async chat({ h, s, page, did }) {
    await h.open(`${s.url}/#pair=${s.code}`); await h.says('What do you want to make')
    await h.press('New chat'); const send = async w => { await h.write('Message', w); await page.keyboard.press('Enter') }
    await send('RUN:Hello there'); await h.says('You said: Hello there'); did('an agent answers')
    await send('RUN:call put_records {"records":[{"kind":"board/cards","id":"c1","fields":{"title":"Order the banners","stage":"To do"}}]}ENDRUN')
    await sleep(500); await h.press('Board'); await h.says('Order the banners'); did('an agent writes a record, and the page has it')
    // A page changed while it is on the screen.
    const chat = await page.evaluate(() => 0)
    await s.ask('RUN:call write {"path":"pages/board","source":"export const page = { title: \'Board\', icon: \'board\', about: \'Work by stage\' }\\nexport default function P() { const [n, setN] = useState(0); return <Col><Text>Made by the agent</Text><Button onPress={() => setN(n + 1)}>{\'Pressed \' + n}</Button></Col> }"}ENDRUN', h)
    await h.says('Made by the agent'); await h.press('Pressed 0'); await h.press('Pressed 1'); await h.says('Pressed 2'); did('a page changes while it is open')
    await s.ask('RUN:call edit {"path":"pages/board","edits":[{"old":"Made by the agent","new":"Made again by the agent"}]}ENDRUN', h)
    await h.says('Made again by the agent'); await h.says('Pressed 2'); did('and keeps what it held')
    await h.press('Undo the last change'); await h.until(async () => !(await h.words()).includes('Made again'), 'the change to be gone'); await h.says('Made by the agent'); did('undone')
    // One that breaks when it runs: the last one that worked stays.
    await s.ask('RUN:call edit {"path":"pages/board","edits":[{"old":"<Text>Made by the agent</Text>","new":"<Text>{n > 1 ? null.x : 1}</Text>"}]}ENDRUN', h)
    await sleep(700); await h.says('Made by the agent'); did('a version that breaks leaves the one before')
    // A question, answered over another page. A press that no person made does nothing.
    await s.ask('RUN:anything', h, 'opencode'); await h.press('Home').catch(() => {}); await h.says('Send the weekly report'); await sleep(700); await shot(h, 'question')
    const allow = await h.find('Allow', { last: true }), [x, y] = [allow.at[0] + allow.at[2] / 2, allow.at[1] + allow.at[3] / 2]
    await page.evaluate(([x, y]) => { for (const t of ['pointerdown', 'pointerup']) document.getElementById('screen').dispatchEvent(new PointerEvent(t, { clientX: x, clientY: y, pointerId: 1, bubbles: true })) }, [x, y])
    await sleep(500); yes((await h.words()).includes('Send the weekly report'), 'a made up press answered the question'); did('only a person answers')
    await page.mouse.click(x, y); await h.until(async () => !(await h.words()).includes('Send the weekly report'), 'the question to be gone'); did('a question is answered')
    // The line.
    await page.context().setOffline(true); await sleep(1200); await page.context().setOffline(false); await sleep(300)
    await s.stop(); await sleep(1000); yes(!/offline|not connected|Cannot reach/i.test(await h.words()), 'a second without a line was spoken of')
    await h.until(async () => (await h.told()).link !== 'online', 'the end of the line to be noticed', 8000); await sleep(3500); await shot(h, 'offline'); did('a line that is gone is said, a short drop is not')
    await h.press('Board'); await h.says('Made by the agent'); did('pages open without a server')
    await s.start(); await h.until(async () => (await h.told()).link === 'online', 'the line to be back', 20000); did('it comes back by itself')
    await page.reload(); await page.evaluate(() => self.vampi.then(v => { self.view = v })); await h.says('Made by the agent'); await h.press('Library'); await h.says('Afterimage'); did('loaded again, all of it is there')
  },

  // Fonts that come late: the words are in them all the same, and stand where they would have stood. The words between Chinese
  // signs are measured by the browser, with whatever font it has.
  async late({ s, b, did }) {
    const context = await b.newContext({ viewport: { width: 1280, height: 800 }, serviceWorkers: 'block' }), clients = new Set()
    context.on('request', r => { const m = /\/api\/live\?client=(\w+)/.exec(r.url()); if (m) clients.add(m[1]) })
    try {
      const first = new Hands(await context.newPage()); await first.open(`${s.url}/#pair=${s.code}`); await first.says('What do you want to make')
      await first.press('Show the chat'); await first.write('Message', 'RUN:漢字Interface漢字, 漢Wiggle字 and a word'); await first.page.keyboard.press('Enter'); await first.says('You said: 漢字Interface'); await sleep(300)
      const url = first.page.url(), look = async h => { await h.says('You said: 漢字Interface'); await h.page.mouse.move(640, 5); await sleep(600); return (await h.names()).map(n => [n.name, ...n.at]) }
      const good = new Hands(await context.newPage()); await good.open(url); await good.press(/^RUN:漢字/); const want = await look(good), picture = await good.page.screenshot()
      const page = await context.newPage(), h = new Hands(page); await page.route('**/fonts/**', r => r.abort()); await h.open(url); await h.press(/^RUN:漢字/); await look(h)
      yes((await fontsOf(page)).there.length === 0 && !(await page.screenshot()).equals(picture), 'the fonts were there before they came'); await shot(h, 'late-before')
      await page.unroute('**/fonts/**'); await h.until(async () => { const f = await fontsOf(page); return f.lost === 0 && f.there.includes('sans-400') }, 'the fonts to be asked for again', 25000)
      same(await look(h), want, 'where the words stand'); await shot(h, 'late-after'); yes((await page.screenshot()).equals(picture), 'the picture is another one than with the fonts from the start'); did('words are in fonts that come late, and measured with them')
      same(clients.size, 3, 'clients in three tabs'); did('each tab is a client of its own')
    } finally { await context.close() }
  },
  // A phone with a notch, a home bar and a keyboard on its screen: fingers only.
  async phone({ h, s, page, did }) {
    const d = await page.context().newCDPSession(page)
    await d.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, bottom: 34, left: 0, right: 0 } })
    const touch = (type, ...at) => d.send('Input.dispatchTouchEvent', { type, touchPoints: at.map(([x, y], id) => ({ x, y, id })) })
    const tap = async (name, o) => { const { at: [x, y, w, t] } = await h.find(name, o); await touch('touchStart', [x + w / 2, y + t / 2]); await sleep(50); await touch('touchEnd') }
    await h.open(`${s.url}/#pair=${s.code}`); await h.says('What do you want to make')
    for (const n of await h.names()) if (n.role === 'button' && ['Home', 'Pages', 'Change', 'Chat'].includes(n.name)) yes(n.at[1] + n.at[3] <= 844 - 34, `${n.name} is under the home bar`)
    yes((await h.find('Search')).at[1] >= 47, 'the search is under the notch'); await shot(h, 'phone-home'); did('nothing is under the notch or the home bar')
    const bad = (await d.send('Page.getInstallabilityErrors')).installabilityErrors.filter(e => e.errorId !== 'in-incognito'); same(bad, [], 'why it cannot be installed'); did('it can be installed')
    // The client itself is kept, and opens with no server there.
    await kept(h, 'sans-400', 'sans-500', 'sans-600'); await s.stop(); await page.reload(); await page.evaluate(() => self.vampi.then(v => { self.view = v })); await h.says('What do you want to make')
    await s.start(); await h.until(async () => (await h.told()).link === 'online', 'the line to be back', 20000); did('it starts without a server')
    const { lost, there } = await fontsOf(page); same(lost, 0, 'fonts that are lost'); yes(there.includes('sans-400'), 'the words are not in Inter'); did('in its own fonts')
    // A throw goes on after the finger has left.
    await h.go('/library'); await h.says('Afterimage'); await sleep(300)
    const top = async () => Math.min(...(await h.names()).filter(n => n.name.startsWith('Afterimage')).map(n => n.at[1]), 9e9), first = await top()
    const sent = [touch('touchStart', [200, 700])]; for (let y = 680; y >= 520; y -= 20) { await sleep(16); sent.push(touch('touchMove', [200, y])) } sent.push(touch('touchEnd')); await Promise.all(sent); const left = await top(); await sleep(700)
    yes(left < first - 60, 'the finger did not take the list along'); const end = await top(); yes(end < left - 20 || end === 9e9, 'the list stopped with the finger'); yes((await h.told()).path === 'screens/library', 'the finger that scrolled also pressed'); did('a finger scrolls, and the list runs on')
    // Two fingers held open the way out and press nothing.
    await touch('touchStart', [100, 300], [250, 420]); await sleep(1400); await touch('touchEnd'); await h.says('Safe mode'); await tap('Close', { last: true }); await sleep(200)
    yes((await h.told()).path === 'screens/library', 'two fingers pressed something'); did('two fingers open the way out')
    // The keyboard takes the lower half.
    await tap('Chat'); const f = await h.field('Message'), b = await f.boundingBox(); await touch('touchStart', [b.x + 40, b.y + b.height / 2]); await sleep(50); await touch('touchEnd')
    await h.until(() => f.evaluate(e => e === document.activeElement), 'the cursor in the field')
    await page.evaluate(() => { Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => 500 }); visualViewport.dispatchEvent(new Event('resize')) }); await sleep(400)
    const up = await f.boundingBox(); yes(up.y + up.height <= 500, 'the keyboard is over the field'); await page.keyboard.type('RUN:From a phone'); await shot(h, 'phone-keyboard'); did('the field stays above the keyboard')
    await page.evaluate(() => { delete visualViewport.height; visualViewport.dispatchEvent(new Event('resize')) }); await sleep(200)
    await tap(/^Send/); await h.says('You said: From a phone'); await shot(h, 'phone-chat'); did('an agent answers')
  },
}
const fontsOf = page => page.evaluate(() => { const l = [...document.fonts]; return { lost: l.filter(f => f.status === 'error').length, there: l.filter(f => f.status === 'loaded').map(f => f.family.replace(/^\W*v-|\W+$/g, '')) } })
const kept = (h, ...names) => h.until(() => h.page.evaluate(async names => { await navigator.serviceWorker.ready; for (const n of names) if (!await caches.match(`fonts/${n}.woff2`)) return false; return true }, names), `the fonts ${names} to be kept`)
const shot = async (h, name) => { if (shots) await h.page.screenshot({ path: `${shots}/${name}.png` }) }

const only = args.filter(a => PARTS[a]), names = only.length ? only : Object.keys(PARTS), b = await browser(), from = Date.now()
const results = await Promise.all(names.map(async name => {
  const s = await serve(), context = await b.newContext(name === 'phone' ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 } : { viewport: { width: 1280, height: 800 } }), page = await context.newPage(), h = new Hands(page), log = []
  // An agent is asked from another device, as a person at a phone would.
  s.ask = async (words, h, agent = 'claude') => { const chat = 'labchat' + Math.random().toString(36).slice(2, 10); await page.evaluate(async ([words, chat, agent]) => { const v = self.view, home = JSON.parse(await new Promise(done => { const r = indexedDB.open('vampi'); r.onsuccess = () => { const g = r.result.transaction('kept').objectStore('kept').getAll(); g.onsuccess = () => done(g.result.find(t => t.includes('"token"')) ?? 'null'); } })); self.lab ??= { n: 0, home }; const find = o => o && typeof o === 'object' ? o.token ? o : Object.values(o).map(find).find(Boolean) : null; const { token } = find(home); const r = await fetch('/api/act', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ client: 'labsecondwindow', steps: [{ n: ++self.lab.n, do: [{ add: 'chats', id: chat, fields: { title: 'From the lab', agent } }, { ask: words, chat }] }] }) }); const t = await r.text(); if (!r.ok || t.includes('"why"')) throw Error(t) }, [words, chat, agent]) }
  try { await PARTS[name]({ h, s, b, page, did: w => log.push(w) }); if (h.wrong.filter(w => !/ERR_|Failed to load/.test(w)).length) throw Error('errors in the browser:\n' + h.wrong.join('\n')); return { name, log } }
  catch (e) { await shot(h, `${name}-failed`); return { name, log, error: e } } finally { await context.close(); await s.end() }
}))
await b.close()
for (const { name, log, error } of results) { console.log(`${error ? 'FAIL' : 'ok  '}  ${name}: ${log.join(', ')}`); if (error) console.log('      ' + error.stack.split('\n').slice(0, 60).join('\n      ')) }
console.log(`${((Date.now() - from) / 1000).toFixed(1)} s`)
process.exit(results.some(r => r.error) ? 1 : 0)
