// The page around the screens. The server core lives in a worker, and each screen is Vampi's web
// client in a frame, joined to it by a port.
const $ = id => document.getElementById(id)
const narrow = matchMedia('(max-width: 1100px)'), finger = matchMedia('(pointer: coarse)')
const glasses = [...document.querySelectorAll('.glass')]

// Screens

const SCREENS = {
  desk: { least: 1284, follows: true, start: [{ go: 'board' }] },
  phone: { least: 390, follows: true, start: [{ go: 'board' }] },
  small: { least: 340, start: [{ go: 'launch' }] },
  tour: { least: 1120, start: [{ go: 'home' }] },
}
let worker, ready, frames = new Map()

function begin() {
  worker?.terminate()
  worker = new Worker(new URL('demo/worker.js', import.meta.url), { type: 'module' })
  ready = new Promise(done => { worker.addEventListener('message', ({ data }) => { if (data.ready) done() }) })
  worker.onmessage = ({ data }) => {
    for (const [name, value] of Object.entries(data)) heard[name]?.(value, data)
  }
  worker.onerror = ev => { ev.preventDefault(); broken(ev.message) }
}
function broken(why) {
  console.error(why)
  $('state').textContent = 'The live demo could not start in this browser. Everything else on the page still applies.'
}

const shown = new IntersectionObserver(all => {
  for (const { target, isIntersecting } of all) {
    const name = target.dataset.screen, f = frames.get(name)
    if (isIntersecting && !f && target.clientWidth) mount(target)
    else if (f) worker.postMessage({ t: 'seen', name, seen: isIntersecting })
  }
}, { rootMargin: '300px' })

async function mount(glass) {
  const name = glass.dataset.screen, want = SCREENS[name], frame = document.createElement('iframe')
  frames.set(name, { glass, frame })
  frame.title = glass.dataset.title
  fit(name)
  await ready
  frame.src = 'app/index.html'
  glass.append(frame)
  if (finger.matches) guard(glass)
}
// A screen keeps the size its layout needs, and is drawn smaller where there is less room.
function fit(name) {
  const { glass, frame } = frames.get(name), room = glass.clientWidth, high = glass.clientHeight
  if (!room) return
  const least = narrow.matches && room < 720 ? 340 : SCREENS[name].least, wide = Math.max(least, room), scale = room / wide
  frame.style.width = `${wide}px`
  frame.style.height = `${Math.ceil(high / scale)}px`
  frame.style.transform = scale === 1 ? '' : `scale(${scale})`
}
new ResizeObserver(() => { for (const name of frames.keys()) fit(name) }).observe(document.body)

// A finger on a screen moves what is in it. Until someone asks for that, it scrolls the page.
function guard(glass) {
  const cover = document.createElement('button')
  cover.className = 'touch'
  cover.innerHTML = '<span>Tap to use it</span>'
  cover.onclick = () => {
    cover.remove()
    addEventListener('pointerdown', () => glass.append(cover), { once: true })
  }
  glass.append(cover)
}

addEventListener('message', ev => {
  if (ev.origin !== location.origin || ev.data !== 'vampi') return
  for (const [name, f] of frames) {
    if (f.frame.contentWindow !== ev.source) continue
    const { port1, port2 } = new MessageChannel()
    f.port = port1
    worker.postMessage({ t: 'seat', name, start: SCREENS[name].start, follows: SCREENS[name].follows, port: port2 }, [port2])
  }
})

// What the worker says

const requests = [...document.querySelectorAll('[data-run]')]
let run = '', stop = 'home'
const say = text => { $('state').textContent = text }
const heard = {
  seated(name, { env }) {
    const { frame, port, glass } = frames.get(name)
    frame.contentWindow.postMessage(env, location.origin, [port])
    glass.classList.add('on')
  },
  playing(id, { seconds }) {
    run = id
    for (const b of requests) { b.disabled = true; b.toggleAttribute('aria-current', b.dataset.run === id) }
    if (id) say(`Claude Code is working. The real run took ${seconds} seconds; this one is shorter.`)
  },
  asking(on) {
    if (on) document.querySelector('.big .touch')?.remove()
    if (on) say('It wants to read GitHub, and only you can allow that. Press Allow on the screen.')
  },
  played(id) {
    if (id) requests.find(b => b.dataset.run === id).dataset.done = ''
    for (const b of requests) { b.removeAttribute('aria-current'); b.disabled = 'done' in b.dataset }
    if (id) { say(DONE[id]); $('again').hidden = false }
    run = ''
  },
  record(id, { text }) { if (id === 'views/launch' && !writing) load(text) },
  wrote(why) { $('wrong').textContent = why; $('saved').textContent = why ? 'Not saved' : 'Saved' },
}
const DONE = {
  filters: 'Done. Type in the new search field, or press a name.',
  pulls: 'Done. Press Refresh to read the samples again. One check has finished since.',
  metrics: 'Done. Fill in a week at the top and watch the charts take it.',
  calendar: 'Done. Press Add milestone, or change a status.',
  light: 'Done. The theme is a record too, so it changed on both screens at once.',
}
for (const b of requests) b.onclick = async () => { await ready; worker.postMessage({ t: 'play', run: b.dataset.run }) }
$('again').onclick = () => {
  for (const b of requests) { delete b.dataset.done; b.disabled = false }
  $('again').hidden = true
  say('Started over.')
  const old = frames
  frames = new Map()
  for (const { glass, frame } of old.values()) { frame.remove(); glass.classList.remove('on'); glass.querySelector('.touch')?.remove(); shown.unobserve(glass) }
  begin()
  open()
}

// A record to edit by hand

const box = $('record-text')
const RECORD = `{
  "title": "Before launch",
  "icon": "star",
  "root": {
    "type": "scroll", "w": "fill", "h": "fill", "pad": 24,
    "let": {"left": {"count": "todos", "where": {"done": {"not": true}}}},
    "children": [
      {"type": "col", "w": "fill", "gap": 14, "children": [
        {"type": "text", "text": "Before launch", "size": "title"},
        {"type": "text", "text": "{left} left to do", "color": "muted"},
        {"type": "input", "bind": "find", "placeholder": "Search", "w": "fill"},
        {"type": "each", "from": "todos", "as": "t",
          "where": {"text": {"has": "{state.find}"}},
          "child": {"type": "check", "text": "{t.text}", "checked": "{t.done}",
            "do": [{"toggle": "todos/{t.id}", "field": "done"}]}}
      ]}
    ]
  }
}`
const EDITS = [
  ['Hide what is done', '"where": {"text": {"has": "{state.find}"}}', '"where": {"text": {"has": "{state.find}"}, "done": {"not": true}}'],
  ['Add a progress bar', '"color": "muted"},\n', '"color": "muted"},\n        {"type": "progress", "value": {"when": {"gt": ["{left}", 2]}, "then": 0.25, "else": 0.75}},\n'],
  ['Show each on a card',
    '"child": {"type": "check", "text": "{t.text}", "checked": "{t.done}",\n            "do": [{"toggle": "todos/{t.id}", "field": "done"}]}}',
    '"child": {"type": "card", "children": [{"type": "check", "text": "{t.text}", "checked": "{t.done}",\n            "do": [{"toggle": "todos/{t.id}", "field": "done"}]}]}}'],
  ['Add a field for new tasks', '"w": "fill"},\n        {"type": "each"', '"w": "fill"},\n        {"type": "input", "name": "task", "placeholder": "New task, then Enter", "w": "fill",\n          "enter": [{"add": "todos", "fields": {"text": "{form.task}", "done": false}}]},\n        {"type": "each"'],
]
let writing = false, later
function load(text) { box.value = text }
async function write() {
  await ready
  let view
  try { view = JSON.parse(box.value) } catch (err) { return heard.wrote(`Not JSON yet: ${err.message}`) }
  worker.postMessage({ t: 'write', view: { ...view, id: 'launch' } })
}
box.value = RECORD
box.addEventListener('input', () => { writing = true; $('saved').textContent = 'Checking'; clearTimeout(later); later = setTimeout(write, 250) })
for (const [name, from, to] of EDITS) {
  const b = document.createElement('button')
  b.textContent = name
  b.onclick = () => {
    const undo = box.value.includes(to), a = undo ? to : from, z = undo ? from : to, at = box.value.indexOf(a)
    if (at < 0) return heard.wrote('That part of the record looks different now.')
    writing = true
    box.value = box.value.slice(0, at) + z + box.value.slice(at + a.length)
    b.setAttribute('aria-pressed', !undo)
    // Shows what changed, without taking the page to it.
    let head = 0
    while (head < Math.min(a.length, z.length) && a[head] === z[head]) head++
    box.focus({ preventScroll: true })
    box.setSelectionRange(at + head, at + Math.max(head, z.length - (a.length - head)))
    const line = box.value.slice(0, at).split('\n').length
    box.scrollTop = Math.max(0, line * 22.7 - box.clientHeight / 2)
    write()
  }
  $('edits').append(b)
}

// The tour

const STOPS = {
  home: [{ go: 'home' }],
  pick: [{ go: 'board' }, { pick: true }, { set: { page: 'open' } }],
  find: [{ go: 'board' }, { set: { palette: 'open', find: '' } }],
  model: [{ go: 'chat' }, { set: { over: 'model' } }],
  bonds: [{ set: { section: 'bonds' } }, { go: 'settings' }],
  tides: [{ set: { section: 'tides' } }, { go: 'settings' }],
  undo: [{ go: 'launch' }, { set: { page_menu: 'history' } }],
}
const calm = [{ pick: false }, { unpick: true }, { set: { over: '', open: '', palette: '', page: '', page_menu: '', panel: 'off' } }]
for (const b of document.querySelectorAll('[data-stop]')) b.onclick = () => {
  for (const o of document.querySelectorAll('[data-stop]')) o.setAttribute('aria-pressed', o === b)
  stop = b.dataset.stop
  $('told').textContent = b.querySelector('span').textContent
  if (frames.has('tour')) worker.postMessage({ t: 'act', name: 'tour', list: [...calm, ...STOPS[stop]] })
}

$('copy').onclick = async () => {
  await navigator.clipboard.writeText($('commands').innerText.trim())
  $('copy').textContent = 'Copied'
  setTimeout(() => { $('copy').textContent = 'Copy' }, 1600)
}

async function open() {
  await ready
  SCREENS.tour.start = [...calm, ...STOPS[stop]]
  await write()
  for (const g of glasses) shown.observe(g)
}
begin()
open()
