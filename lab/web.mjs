#!/usr/bin/env node
// The web client with the real server, in Chrome, from the first pairing on. Eight parts side by side, each with a server and a
// folder of its own; the agents only pretend. Build first: scripts/build-web.sh, blood build vampi.main --release -o dist/bin/vampi
//   node lab/web.mjs            node lab/web.mjs chat --shots lab/out/web
import fs from 'node:fs'
import { serve } from './server.mjs'
import { browser, Hands, sleep } from './hands.mjs'
import { copied, HOSTILE } from './fill.mjs'
import { write } from './ref/copy.mjs'

const args = process.argv.slice(2), at = args.indexOf('--shots'), shots = at < 0 ? null : args.splice(at, 2)[1]
if (shots) fs.mkdirSync(shots, { recursive: true })
const same = (a, b, what) => { if (JSON.stringify(a) !== JSON.stringify(b)) throw Error(`${what}: ${JSON.stringify(a)}, not ${JSON.stringify(b)}`) }
const yes = (a, what) => { if (!a) throw Error(what) }

const PARTS = {
  // Pairing with a code typed by hand, a wrong one first; home; five pages from the website, pasted and used.
  async apps({ h, s, page, did }) {
    await h.open(s.url)
    await h.says('Connect to Vampi')
    await h.write('Pairing code', 'AAAABBBB')
    const field = await h.field('Address')
    if (!await field.evaluate(e => e.value)) await h.write('Address', s.url.replace('http://', ''))
    // A trusted button counts a press only when what it does has stood there for a moment.
    await sleep(500); await h.press(/^Connect to/); await h.until(async () => { const l = await h.names(), i = l.findIndex(n => n.name === 'Works once, for ten minutes.'); return i < 0 }, 'words about the wrong code'); await shot(h, 'pairing')
    did('a wrong code is refused')
    const code = await h.field('Pairing code'); await code.click({ clickCount: 3 }); await page.keyboard.type(s.typed); await sleep(500)
    await h.press(/^Connect to/); await h.says('What do you want to make'); did('paired by hand, and home is there')
    yes(!(await page.evaluate(() => location.href)).includes(s.code), 'the code stayed in the address')
    const use = async (file, press) => {
      const id = file.split('/').at(-1), at = () => h.until(async () => (await h.told()).path === `pages/${id}`, id)
      await h.paste(copied(`library/${file}.jsx`)); await sleep(500); await h.press('Add page'); await at(); await h.until(async () => !(await h.told()).waits, `${id} to be drawn`); await sleep(200)
      const before = await h.words(); await h.press(press); await h.until(async () => await h.words() !== before, `${id} to change`); did(`${id}: pasted and used`)
    }
    await use('start/metronome', 'More'); await shot(h, 'metronome')
    await use('arcade/ten-thousand', 'Roll six')
    await use('kitchen/freezer-drawers', /^Ice, 1/)
    await use('kitchen/egg-minutes', 'It is in the water')
    await use('arcade/curling-sheet', 'More Aim')
    await page.goBack(); await h.until(async () => (await h.told()).path === 'pages/egg-minutes', 'the page before'); did('the browser goes back')
    await page.reload(); await page.evaluate(() => self.vampi.then(v => { self.view = v })); await h.until(async () => (await h.told()).path === 'pages/egg-minutes', 'the same page after loading again'); did('loaded again, it is where it was')
  },

  // Styles from the website: two that dress the frame, one that replaces it, a broken one, and the way out of that.
  async styles({ h, s, page, did }) {
    await h.open(`${s.url}/#pair=${s.code}`); await h.says('What do you want to make')
    const worn = [], ground = () => page.evaluate(() => JSON.parse(self.view.core.tell(5)).bg)
    for (const [title, id] of [['Swiss', 'swiss'], ['Terminal', 'terminal'], ['Desk', 'desk']]) {
      await h.paste(copied(`styles/${id}.jsx`)); await h.says(title); await sleep(500); await h.press('Add style')
      await h.until(async () => (await h.told()).style === `styles/${id}`, `${title} to be worn`); await sleep(500)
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
    await h.paste(copied('library/start/board.jsx')); await sleep(500); await h.press('Add page'); await h.says('Order the banners'); did('an agent wrote a record, and the page that was pasted has it')
    // A page changed while it is on the screen.
    const chat = await page.evaluate(() => 0)
    await s.ask('RUN:call write {"path":"pages/board","source":"export const page = { title: \'Board\', icon: \'board\', about: \'Work by stage\' }\\nexport default function P() { const [n, setN] = useState(0); return <Col><Text>Made by the agent</Text><Button onPress={() => setN(n + 1)}>{\'Pressed \' + n}</Button></Col> }"}ENDRUN', h)
    await h.says('Made by the agent'); await h.press('Pressed 0'); await h.press('Pressed 1'); await h.says('Pressed 2'); did('a page changes while it is open')
    await s.ask('RUN:call edit {"path":"pages/board","edits":[{"old":"Made by the agent","new":"Made again by the agent"}]}ENDRUN', h)
    await h.says('Made again by the agent'); await h.says('Pressed 2'); did('and keeps what it held')
    await h.press('Undo the last change'); await h.until(async () => !(await h.words()).includes('Made again'), 'the change to be gone'); await h.says('Made by the agent'); did('undone')
    // The frame around every page is changed the same way.
    await s.ask('RUN:call edit {"path":"screens/shell","edits":[{"old":"tip=\\"Change how Vampi looks\\"","new":"tip=\\"Change how Vampi looks\\" bg=\\"raised\\""},{"old":"label=\\"Hide the sidebar\\"","new":"label=\\"Fold the sidebar\\""}]}ENDRUN', h)
    await h.says('Fold the sidebar'); did('the frame is changed by an agent too'); await h.press('Undo the last change'); await h.says('Hide the sidebar')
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
    await page.reload(); await page.evaluate(() => self.vampi.then(v => { self.view = v })); await h.says('Made by the agent'); await h.press('Home'); await h.says('What do you want to make'); did('loaded again, all of it is there')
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
      const good = new Hands(await context.newPage()); await good.open(url); await good.says('What do you want to make'); await sleep(600); await good.press(/^RUN:漢字/); const want = await look(good), picture = await good.page.screenshot()
      const page = await context.newPage(), h = new Hands(page); await page.route('**/fonts/**', r => r.abort()); await h.open(url); await h.says('What do you want to make'); await sleep(600); await h.press(/^RUN:漢字/); await look(h)
      yes((await fontsOf(page)).there.length === 0 && !(await page.screenshot()).equals(picture), 'the fonts were there before they came'); await shot(h, 'late-before')
      await page.unroute('**/fonts/**'); await h.until(async () => { const f = await fontsOf(page); return f.lost === 0 && f.there.includes('sans-400') }, 'the fonts to be asked for again', 25000)
      same(await look(h), want, 'where the words stand'); await shot(h, 'late-after'); if (shots) fs.writeFileSync(`${shots}/late-want.png`, picture); yes(await alike(page, picture, await page.screenshot()), 'the picture is another one than with the fonts from the start'); did('words are in fonts that come late, and measured with them')
      same(clients.size, 3, 'clients in three tabs'); did('each tab is a client of its own')
    } finally { await context.close() }
  },
  // Pages and styles that were copied, and copying out. What is on the clipboard never goes further than the sheet before a person adds it.
  async paste({ h, s, page, context, did }) {
    await h.open(`${s.url}/#pair=${s.code}`); await h.says('What do you want to make'); await shot(h, 'home-new')
    const path = p => h.until(async () => (await h.told()).path === p, p), gone = w => h.until(async () => !(await h.words()).includes(w), `“${w}” to be gone`), add = async n => { await sleep(500); await h.press(n) }
    const water = copied('library/start/metronome.jsx'), style = copied('styles/terminal.jsx'), both = copied('library/arcade/ten-thousand.jsx', 'styles/swiss.jsx')
    await h.paste(water); await sleep(900); await shot(h, 'paste-page'); await add('Add page'); await path('pages/metronome'); did('a page')
    await h.press('Undo'); await h.until(async () => (await h.told()).path !== 'pages/metronome' || /not here|gone/.test(await h.words()), 'the page to be gone'); await h.go('/home'); await h.says('What do you want to make'); yes(!(await h.names()).some(n => n.name === 'Metronome'), 'it is still in the list'); did('and undone')
    await h.paste(style); await sleep(900); await shot(h, 'paste-style'); await add('Add style'); await h.until(async () => (await h.told()).style === 'styles/terminal', 'the style'); await h.says('was added'); await h.press('Undo', { last: true }); await h.until(async () => (await h.told()).style !== 'styles/terminal', 'the style before'); did('a style, and undone')
    await h.paste(both); await sleep(900); await shot(h, 'paste-both'); await add('Add both'); await path('pages/ten-thousand'); await h.until(async () => (await h.told()).style === 'styles/swiss', 'the style'); did('both together')
    // Text that cannot be used, each with its words.
    for (const [what, text, words] of [['cut', water.slice(0, water.length >> 1), 'A part of it is missing'], ['damaged', water.replace('export default', 'export  default'), 'The text was changed on its way'], ['newer', water.replace('vampi 1', 'vampi 2'), 'It needs a newer Vampi'], ['too large', water + ' '.repeat(600_000), 'It is too large']]) { await h.paste(text); await h.says(words); did(`${what} is said`); await h.press('Close', { last: true }); await gone(words) }
    // A name that is taken.
    await h.go('/home'); await h.says('What do you want to make'); await h.paste(water); await add('Add page'); await path('pages/metronome')
    await h.paste(water); await h.says('You have this page already'); await h.press('Open it'); await gone('You have this page already'); did('what is here already is opened')
    const other = write({ modules: [{ kind: 'page', id: 'metronome', source: LINES }] })
    await h.paste(other); await h.says('You have Metronome already'); await shot(h, 'paste-taken'); await add('Add page'); await path('pages/metronome-2'); did('a taken name: both stay')
    await h.until(async () => !(await h.names()).some(n => n.name === 'Undo'), 'the notices before to pass', 20000); await h.paste(other); await h.press('Replace'); await h.until(async () => (await h.names()).some(n => n.name === 'Replace Metronome'), 'the button that replaces'); await add('Replace Metronome'); await path('pages/metronome'); await h.says('Line 3'); await h.press('Undo'); await gone('Line 3'); did('or it is replaced, and that is undone')
    // Out, and in again.
    await h.clip('nothing', async () => { await h.press('Metronome: page menu'); await h.press('Copy page'); await h.until(async () => (await h.clipboard()) !== 'nothing', 'the copied text'); same(await h.clipboard(), water, 'the text that was copied out') }); did('copied out, the same bytes')
    // A hostile page only has its picture.
    await h.go('/home'); await h.says('What do you want to make'); const pages = (await h.told()).path; await h.clip(HOSTILE, async () => { await page.keyboard.press('Control+V'); await h.says('Means no good'); await sleep(2500); await shot(h, 'paste-hostile'); same(await h.clipboard(), HOSTILE, 'the clipboard') })
    same((await h.told()).path, pages, 'where a page that is only looked at went'); yes(!(await h.words()).includes('Sly was here') && (await h.words()).includes('Means no good'), 'a page that is only looked at did something'); same(page.context().pages().length, 1, 'tabs'); same((await h.names()).filter(n => n.name === 'Add page').length, 1, 'buttons that add'); yes((await h.names()).some(n => n.role === 'img' && n.name === 'How Sly looks'), 'the picture has no name'); await h.press('Close', { last: true }); did('a hostile page does nothing in its picture')
    // In a field: offered, not sent. A second time it is text.
    await h.write('Ask for anything', 'Look: '); await h.paste(water); await h.says('To put it in as text'); await h.press('Close', { last: true }); await gone('To put it in as text'); const f = await h.field('Ask for anything'); same(await f.evaluate(e => e.value), 'Look: ', 'the prompt'); await f.click(); await h.paste(water); await h.until(async () => (await f.evaluate(e => e.value)).includes('//@ end'), 'the text in the field'); await shot(h, 'prompt-long'); did('in a prompt it is offered, and a second time it is text')
    await page.keyboard.press('Control+A'); await page.keyboard.press('Delete')
    // The button, where the browser does not let it read: a field takes it.
    await rights(context, s, false); await h.clip(style, async () => { await h.go('/styles'); await path('screens/styles'); await h.press('Paste a copied page or style'); await h.says('This device does not let Vampi read'); await shot(h, 'paste-field'); await page.keyboard.press('Control+V'); await h.says('Type a command, and it is done') }); await h.press('Close', { last: true }); did('without the right to read it, a field asks for it')
    await rights(context, s); await h.clip(style, async () => { await h.press('Paste a copied page or style'); await h.says('Type a command, and it is done') }); await h.press('Close', { last: true }); did('with it, one press')
    // Without a server it waits.
    await s.stop(); await h.until(async () => (await h.told()).link !== 'online', 'the end of the line to be noticed', 8000); await h.paste(copied('library/home/bed-linen.jsx')); await h.says('is not connected', 20000); await shot(h, 'paste-offline'); await s.start(); await h.until(async () => (await h.told()).link === 'online', 'the line to be back', 20000); await gone('is not connected'); await add('Add page'); await path('pages/bed-linen'); did('offline it waits, and is added after')
  },
  // What drops down: with the pointer, with the keys, with letters, in a long list, near the lower edge.
  async drops({ h, s, page, did }) {
    await h.open(`${s.url}/#pair=${s.code}`); await h.says('What do you want to make'); await h.paste(copied('lab/ref/drops.jsx')); await sleep(500); await h.press('Add page'); await h.says('Said nothing')
    const key = async (...l) => { for (const k of l) { await page.keyboard.press(k); await sleep(60) } }, has = w => h.says(w), open = async n => { await h.press(n); await sleep(250) }, shut = w => h.until(async () => !(await h.names()).some(n => n.name === w), `${w} to be gone`)
    const at = (await h.find(/^Size/)).at; await open(/^Size/); const low = (await h.find('As it is')).at; yes(low[1] >= at[1] + at[3] && low[1] < at[1] + at[3] + 24, 'it does not hang under its control'); await shot(h, 'drop'); await h.press('Larger'); await has('nothing, Larger,'); await shut('As it is'); did('chosen with the pointer')
    await open(/^Size/); await key('Escape'); await shut('As it is'); await has('nothing, Larger,'); did('escape leaves it as it was')
    await open(/^Size/); await key('ArrowUp', 'ArrowUp', 'Enter'); await has('nothing, As it is,'); did('chosen with the arrows')
    await open(/^Size/); await key('s', 'Enter'); await has('nothing, Small,'); did('a letter finds it')
    await open(/^Who/); await shot(h, 'drop-rich'); await h.press('Only me'); await open(/^Who/); await h.press('Design'); await has(', c, 22'); did('pictures and a second line')
    await open(/^Stone/); await has('Garnet 23'); await shot(h, 'drop-long'); await page.keyboard.type('hazel 3'); await sleep(200); await shot(h, 'drop-found'); await key('Enter'); await has(', c, 31,'); did('a long list opens at what is chosen, and is searched')
    await open(/^Stone/); await page.keyboard.type('zzz'); await has('Nothing has that in its name'); await key('Escape'); await shut('Nothing has that in its name.')
    await open(/^Huge/); await has('Row 500'); await shot(h, 'drop-huge'); await key('ArrowDown', 'Enter'); await has('Row 501'); did('nine hundred of them')
    const up = (await h.find(/^Low/)).at; await open(/^Low/); const last = (await h.names()).filter(n => n.name === 'Small').at(-1).at; yes(last[1] + last[3] <= up[1], 'it goes over the lower edge'); await shot(h, 'drop-up'); await key('Escape'); did('near the edge it opens upwards')
    await open('Do'); await shot(h, 'drop-menu'); await key('ArrowDown', 'ArrowDown', 'ArrowDown', 'Enter'); await has('Said delete'); await open('Do'); await h.press('Rename'); await has('Said rename'); did('a menu, with keys and pointer, past what cannot be done')
    // With the keys alone, from the control on.
    await open(/^Size/); await key('Escape'); await key('Tab', 'Shift+Tab', 'Enter'); await h.says('As it is'); await key('ArrowUp', 'Enter'); await shut('As it is'); await has('rename, Larger,'); did('with the keys alone')
  },
  async sheets({ h, s, page, did }) {
    const d = await page.context().newCDPSession(page); await d.send('Emulation.setSafeAreaInsetsOverride', { insets: { top: 47, bottom: 34, left: 0, right: 0 } })
    const tap = async name => { const { at: [x, y, w, t] } = await h.find(name, { last: true }); await page.touchscreen.tap(x + w / 2, y + t / 2); await sleep(450) }
    await h.open(`${s.url}/#pair=${s.code}`); await h.says('What do you want to make'); await h.paste(copied('lab/ref/drops.jsx')); await sleep(500); await tap('Add page'); await h.says('Said nothing')
    await tap(/^Who/); const rows = (await h.names()).filter(n => ['Everyone', 'Only me', 'Design'].includes(n.name)); yes(rows.every(n => n.at[3] >= 44), 'a row is too low for a finger'); yes(rows.at(-1).at[1] + rows.at(-1).at[3] <= 844 - 34, 'a row is under the home bar'); await shot(h, 'sheet'); await tap('Design'); await h.says(', c, 22'); did('from below, with rows for a finger')
    await tap(/^Stone/); await shot(h, 'sheet-long'); await page.touchscreen.tap(195, 90); await sleep(400); yes(!(await h.names()).some(n => n.name === 'Garnet 23' && n.at[1] > 400), 'it did not close'); did('a tap outside closes')
    await tap('Do'); await shot(h, 'sheet-menu'); await tap('Delete'); await h.says('Said delete'); did('a menu')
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
    await h.paste(LINES); await sleep(500); await tap('Add page'); await h.says('Line 3'); await sleep(300)
    const top = async () => (await h.names()).find(n => /^Line \d+$/.test(n.name)) ? Math.min(...(await h.names()).filter(n => n.name === 'Line 4').map(n => n.at[1]), 9e9) : 9e9, first = await top()
    const sent = [touch('touchStart', [200, 560])]; for (let y = 540; y >= 380; y -= 20) { await sleep(16); sent.push(touch('touchMove', [200, y])) } sent.push(touch('touchEnd')); await Promise.all(sent); const left = await top(); await sleep(700)
    yes(left < first - 60, 'the finger did not take the list along'); const end = await top(); yes(end < left - 20 || end === 9e9, 'the list stopped with the finger'); yes((await h.told()).path === 'pages/lines', 'the finger that scrolled also pressed'); did('a finger scrolls, and the list runs on')
    // Two fingers held open the way out and press nothing.
    await touch('touchStart', [100, 300], [250, 420]); await sleep(1400); await touch('touchEnd'); await h.says('Safe mode'); await tap('Close', { last: true }); await sleep(200)
    yes((await h.told()).path === 'pages/lines', 'two fingers pressed something'); did('two fingers open the way out')
    // The keyboard takes the lower half.
    await tap('Chat'); const f = await h.field('Message'), b = await f.boundingBox(); await touch('touchStart', [b.x + 40, b.y + b.height / 2]); await sleep(50); await touch('touchEnd')
    await h.until(() => f.evaluate(e => e === document.activeElement), 'the cursor in the field')
    await page.evaluate(() => { Object.defineProperty(visualViewport, 'height', { configurable: true, get: () => 500 }); visualViewport.dispatchEvent(new Event('resize')) }); await sleep(400)
    const up = await f.boundingBox(); yes(up.y + up.height <= 500, 'the keyboard is over the field'); await page.keyboard.type('RUN:From a phone'); await shot(h, 'phone-keyboard'); did('the field stays above the keyboard')
    await page.evaluate(() => { delete visualViewport.height; visualViewport.dispatchEvent(new Event('resize')) }); await sleep(200)
    await tap(/^Send/); await h.says('You said: From a phone'); await shot(h, 'phone-chat'); did('an agent answers')
  },
}
// A source by itself, as a person has it from somewhere.
const LINES = `export const page = { title: 'Lines', icon: 'list', about: 'Two hundred of them' }\nexport default function P() { return <Page title="Lines">{Array.from({ length: 200 }, (_, i) => <Row key={i} h={40} w="fill" onPress={() => app.open('home')}><Text>{'Line ' + i}</Text></Row>)}</Page> }`
// Whether Vampi may read the clipboard, as a person says who is asked.
const rights = async (context, s, read = true) => { await context.clearPermissions(); await context.grantPermissions(read ? ['clipboard-read', 'clipboard-write'] : ['clipboard-write'], { origin: s.url }) }
// Whether two pictures are the same to the eye: at the rim of a curve the graphics card rounds now and then by one of 255.
const alike = (page, a, b) => page.evaluate(async l => { const [x, y] = await Promise.all(l.map(async s => { const i = new Image(); i.src = 'data:image/png;base64,' + s; await i.decode(); const c = new OffscreenCanvas(i.width, i.height).getContext('2d'); c.drawImage(i, 0, 0); return c.getImageData(0, 0, i.width, i.height).data })); return x.length === y.length && x.every((v, i) => Math.abs(v - y[i]) <= 2) }, [a, b].map(x => x.toString('base64')))
const fontsOf = page => page.evaluate(() => { const l = [...document.fonts]; return { lost: l.filter(f => f.status === 'error').length, there: l.filter(f => f.status === 'loaded').map(f => f.family.replace(/^\W*v-|\W+$/g, '')) } })
// What is needed to start without a server. The client keeps what changed a second and a half later, and the server stops at once.
const kept = (h, ...names) => h.until(() => h.page.evaluate(async names => { await navigator.serviceWorker.ready; for (const n of names) if (!await caches.match(`fonts/${n}.woff2`)) return false; return true }, names), `the fonts ${names} to be kept`).then(() => sleep(2000))
const shot = async (h, name) => { if (shots) await h.page.screenshot({ path: `${shots}/${name}.png` }) }

const only = args.filter(a => PARTS[a]), names = only.length ? only : Object.keys(PARTS), b = await browser(), from = Date.now()
const results = await Promise.all(names.map(async name => {
  const s = await serve(), context = await b.newContext(['phone', 'sheets'].includes(name) ? { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true, deviceScaleFactor: 3 } : { viewport: { width: 1280, height: 800 } }), page = await context.newPage(), h = new Hands(page), log = []
  // An agent is asked from another device, as a person at a phone would.
  s.ask = async (words, h, agent = 'claude') => { const chat = 'labchat' + Math.random().toString(36).slice(2, 10); await page.evaluate(async ([words, chat, agent]) => { const v = self.view, home = JSON.parse(await new Promise(done => { const r = indexedDB.open('vampi'); r.onsuccess = () => { const g = r.result.transaction('kept').objectStore('kept').getAll(); g.onsuccess = () => done(g.result.find(t => t.includes('"token"')) ?? 'null'); } })); self.lab ??= { n: 0, home }; const find = o => o && typeof o === 'object' ? o.token ? o : Object.values(o).map(find).find(Boolean) : null; const { token } = find(home); const r = await fetch('/api/act', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ client: 'labsecondwindow', steps: [{ n: ++self.lab.n, press: true, do: [{ add: 'chats', id: chat, fields: { title: 'From the lab', agent } }, { ask: words, chat }] }] }) }); const t = await r.text(); if (!r.ok || t.includes('"why"')) throw Error(t) }, [words, chat, agent]) }
  await rights(context, s)
  try { await Promise.race([PARTS[name]({ h, s, b, page, context, did: w => { log.push(w); if (process.env.TELL) console.log(name, w) } }), sleep(150000).then(() => { throw Error('it took longer than 150 seconds after: ' + log.at(-1)) })]); if (h.wrong.filter(w => !/ERR_|Failed to load/.test(w)).length) throw Error('errors in the browser:\n' + h.wrong.join('\n')); return { name, log } }
  catch (e) { await shot(h, `${name}-failed`); return { name, log, error: e } } finally { await context.close(); await s.end() }
}))
await b.close()
for (const { name, log, error } of results) { console.log(`${error ? 'FAIL' : 'ok  '}  ${name}: ${log.join(', ')}`); if (error) console.log('      ' + error.stack.split('\n').slice(0, 60).join('\n      ')) }
console.log(`${((Date.now() - from) / 1000).toFixed(1)} s`)
process.exit(results.some(r => r.error) ? 1 : 0)
