// Finding an app: by its words, in all of them, and by topic. The list of all is fetched when somebody turns to it.
import { $, $$, BASE, lazily } from './site.js'
let data; const load = () => data ??= fetch(new URL('catalog.json', BASE)).then(r => r.json())
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const card = ([id, title, about, , ground]) => { const u = n => new URL(`${n}`, BASE).href; return `<li class="card" data-app="${id}"><a href="${u(`apps/${id}/`)}"><span class="pic" style="--c:${ground}"><img data-src="${u(`shots/apps/${id}.webp`)}" data-tall="${u(`shots/apps/${id}-phone.webp`)}" width="720" height="480" alt=""></span><b>${esc(title)}</b><small>${esc(about)}</small></a><button data-copy="page/${id}" aria-label="Copy the page ${esc(title)}">Copy</button></li>` }
const grid = $('.cards[data-list]'), field = $('.find input'), begin = grid?.innerHTML, front = document.body.classList.contains('front')
let topic = document.body.dataset.topic ?? '', shown = [], had = 0
const said = document.body.appendChild(Object.assign(document.createElement('p'), { className: 'unseen', ariaLive: 'polite' }))

// More of them come as somebody gets near the end, a few for each picture on the screen, so that scrolling and typing never wait for them.
const FEW = 6, end = Object.assign(document.createElement('div'), { className: 'rows-end' }); let turn = 0, close = false
const near = new IntersectionObserver(([e]) => { close = e.isIntersecting; if (close) more() }, { rootMargin: '900px 0px' })
const some = n => { const t = document.createElement('template'); t.innerHTML = shown.slice(had, had += n).map(card).join(''); lazily(t.content); return t.content }
function more(least = 0) {
  if (turn) return
  const mine = turn = requestAnimationFrame(() => setTimeout(() => { if (turn !== mine) return; turn = 0; const most = front ? 18 : shown.length; if (had >= most || !close && had >= least) return; grid.append(some(Math.min(FEW, most - had))); more(least) }))
}
function fill(apps, words) {
  shown = apps; had = turn = 0; close = false
  if (apps.length) { grid.replaceChildren(some(FEW)); more(front ? 18 : 36) } else grid.innerHTML = `<li class="none">No app is called that. In your own Vampi you would ask for it: “Make me ${esc(words) || 'one'}.”</li>`
  if (!front) { grid.after(end); near.unobserve(end); near.observe(end) }
}
const plain = new Map(), plainly = a => { let p = plain.get(a); if (!p) plain.set(a, p = [a[1].toLowerCase(), a[2].toLowerCase(), `${a[1]} ${a[2]} ${a[6] ?? ''} ${a[0]}`.toLowerCase()]); return p }
// Made ready a part at a time, before the first letter is typed.
const ready = (apps, i = 0) => { for (const a of apps.slice(i, i + 150)) plainly(a); if (i + 150 < apps.length) setTimeout(() => ready(apps, i + 150)) }
const rank = (a, words) => { const p = plainly(a); let n = 0; for (const w of words) { if (!p[2].includes(w)) return 0; n += p[0].startsWith(w) ? 5 : p[0].includes(w) ? 3 : p[1].includes(w) ? 2 : 1 } return n }
async function sift() {
  const words = field.value.trim().toLowerCase(), { apps, topics } = await load()
  if (words !== field.value.trim().toLowerCase()) return
  for (const a of $$('.topics a')) { const on = (a.dataset.topic ?? '') === (words ? null : topic); if (on) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current') }
  const i = topics.findIndex(t => t.id === topic)
  if (words) { const w = words.split(/\s+/), by = f => apps.map(a => [f(a), a]).filter(x => x[0]).sort((x, y) => y[0] - x[0]).map(x => x[1]), whole = by(a => rank(a, w)), l = whole.length ? whole : by(a => w.reduce((n, x) => n + rank(a, [x]), 0)); fill(l, words); said.textContent = `${l.length} found` }
  else if (!topic && front) { grid.innerHTML = begin; lazily(grid) }
  else fill(i < 0 ? all(apps, topics) : apps.filter(a => a[3] === i), '')
}
// All of them, so that every row has some of everything.
const all = (apps, topics) => { const by = topics.map((_, i) => apps.filter(a => a[3] === i)), out = []; for (let n = 0; out.length < apps.length; n++) for (const l of by) if (l[n]) out.push(l[n]); return out }
let awake; export function wake() {
  if (awake || !grid) return
  awake = true; load().then(d => ready(d.apps)); field.addEventListener('input', sift)
  // On the front page a topic is shown in place. Everywhere else it is a page.
  if (front) $('.topics').addEventListener('click', e => { const a = e.target.closest('a'); if (!a || e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); topic = a.dataset.topic ?? ''; field.value = ''; const m = $('#apps .more a'); m.href = new URL(topic ? `topics/${topic}/` : 'apps/', BASE); m.dataset.words ??= m.textContent; m.textContent = topic ? `All in ${a.textContent}` : m.dataset.words; sift() })
  field.addEventListener('keydown', e => { if (e.key === 'ArrowDown' || e.key === 'Enter') { const a = $('.card > a', grid); if (a) { e.preventDefault(); if (e.key === 'Enter') a.click(); else a.focus() } } })
  if (field.value) sift()
}
// Arrow keys go through the pictures.
grid?.addEventListener('keydown', e => {
  const l = $$('.card > a', grid), i = l.indexOf(e.target), cols = getComputedStyle(grid).gridTemplateColumns.split(' ').length, by = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: cols, ArrowUp: -cols }[e.key]
  if (i < 0 || !by || !l[i + by]) return
  e.preventDefault(); l[i + by].focus()
})
// The page of all apps begins with some of each and goes on without an end in sight.
export async function rest() {
  const { apps, topics } = await load(), has = new Set($$('.card', grid).map(c => c.dataset.app)); if (field.value) return wake()
  shown = [...apps.filter(a => has.has(a[0])), ...all(apps, topics).filter(a => !has.has(a[0]))]; had = has.size; grid.after(end); near.observe(end)
}
