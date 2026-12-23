// An app of the catalog, open and live: over the page it was pressed on, or on a page of its own. As it was made, or in any design.
import { Glass, hear, spare } from './live.js'
import { drop } from './pick.js'
import { $, $$, BASE, calm, copy, root, textOf } from './site.js'
const catalog = fetch(new URL('catalog.json', BASE)).then(r => r.json()), designs = fetch(new URL('designs.json', BASE)).then(r => r.json())
const path = id => new URL(`apps/${id}/`, BASE).href

// The worlds are kept from app to app, so the second one opens at once. One without a frame, and one with, for designs.
class Stage {
  constructor(host) { this.host = host; this.on = new Map() }
  async open(id, style) {
    const mine = this.wanted = `${id} ${style}`, name = style ? 'open-in' : 'open', app = `apps/${id}`, first = !this.on.has(name)
    this.host.classList.remove('on')
    if (first) this.on.set(name, new Glass(this.host, { world: `${name}${Stage.n = (Stage.n ?? 0) + 1}`, make: { alone: !style }, start: [...(style ? [{ style }] : []), { open: app }], title: 'An app, live' }))
    for (const [n, g] of this.on) g.frame.hidden = n !== name
    const g = this.on.get(name)
    if (!first) await g.act([...(style ? [{ style }] : []), { open: app }])
    g.fit()
    const ok = await g.show(app, style || undefined)
    if (this.wanted === mine && ok) { this.host.classList.add('on'); $('.load', this.host)?.remove(); g.frame.title = `${id}, live` }
    return ok
  }
  use() { [...this.on.values()].find(g => !g.frame.hidden)?.use() }
  close() { for (const g of this.on.values()) g.close(); this.on.clear() }
}
const loading = host => { const b = host.appendChild(Object.assign(document.createElement('i'), { className: 'load' })), off = hear(({ came, whole, broken }) => { if (whole) b.style.setProperty('--got', Math.min(1, came / whole).toFixed(3)); if (broken) { host.classList.add('broken'); host.dataset.why = 'Vampi could not start in this browser. This is a picture of the app.' } if (!b.isConnected || broken) off() }) }
// Any design to see an app in. The ones used last stand first.
const LAST = 'vampi-designs', used = () => { try { return JSON.parse(localStorage[LAST] ?? '[]') } catch { return [] } }, use = id => { if (id) try { localStorage[LAST] = JSON.stringify([id, ...used().filter(o => o !== id)].slice(0, 5)) } catch {} }
const chooser = (value, choose) => drop({
  label: 'The design it is shown in', search: 'Find a design', value, choose: v => { use(v); choose(v) },
  list: designs.then(l => [{ value: '', title: 'As it was made' }, ...l.map(([id, title, about, c]) => ({ value: id, title, said: `In ${title}`, about, colors: c.match(/.{6}/g).map(h => '#' + h) }))]),
  order: ([own, ...l]) => { const had = used().map(id => l.find(o => o.value === id)).filter(Boolean); return [own, ...had.map(o => ({ ...o, group: 'Used last' })), ...l.filter(o => !had.includes(o)).map(o => ({ ...o, group: 'All designs' }))] },
})

let box, stage, pick, at, list, before
async function build() {
  // The address is that of the app while one is open, so what is on the page behind it says in full where it leads.
  for (const [q, k] of [['a[href]', 'href'], ['link[rel~=icon]', 'href'], ['img[src]', 'src']]) for (const e of $$(q)) if (!e.getAttribute(k).startsWith('#')) e[k] = e[k]
  for (const i of $$('img[data-src]')) for (const k of ['src', 'tall']) if (i.dataset[k]) i.dataset[k] = new URL(i.dataset[k], document.baseURI).href
  box = Object.assign(document.createElement('dialog'), { className: 'view', innerHTML: `<div class="bar"><p class="now" aria-live="polite"><b></b><span></span></p><button class="plain" data-go="-1" aria-label="The app before">‹</button><button class="plain" data-go="1" aria-label="The next app">›</button><button class="solid" data-do-copy>Copy page</button><button class="plain" data-close aria-label="Close">✕</button></div><div class="glass"><img alt=""><button class="touch" tabindex="-1" aria-label="Use it"></button></div>` })
  document.body.append(box); stage = new Stage($('.glass', box)); pick = chooser('', () => { state(); live(); address(true) }); $('.now', box).after(pick)
  box.addEventListener('click', e => { const g = e.target.closest('[data-go]'); if (g) go(+g.dataset.go); if (e.target.closest('[data-close]')) shut(); const c = e.target.closest('[data-do-copy]'); if (c) take(c); if (e.target.closest('.touch')) live() })
  box.addEventListener('cancel', e => { e.preventDefault(); shut() })
  box.addEventListener('keydown', e => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === 'ArrowRight') go(1); else if (e.key === 'ArrowLeft') go(-1); else if (e.key === 'c') take($('[data-do-copy]', box)); else return; e.preventDefault() })
  addEventListener('popstate', e => { const v = e.state?.view; if (v) showApp(v, true); else if (box.open) close() })
}
const style = () => pick.value, what = () => `page/${at}${style() ? ` style/${style()}` : ''}`, take = b => copy(what(), b)
const state = () => { const b = $('[data-do-copy]', box); b.textContent = style() ? 'Copy both' : 'Copy page'; delete b.dataset.words; for (const w of what().split(' ')) textOf(w).catch(() => {}) }
const address = again => { const u = path(at) + (style() ? `?in=${style()}` : ''); history[again ? 'replaceState' : 'pushState']({ view: at }, '', u) }
const live = () => { if (!$('.load', box)) loading($('.glass', box)); return stage.open(at, style()) }
async function showApp(id, quiet) {
  const { apps } = await catalog, a = apps.find(a => a[0] === id); if (!a) return
  at = id; const g = $('.glass', box), i = $('img', g), tall = innerWidth <= 700
  g.classList.remove('on'); g.style.setProperty('--c', a[4]); i.src = new URL(`shots/apps/${id}${tall ? '-phone' : ''}.webp`, BASE); i.alt = `${a[1]}: ${a[2]}`
  $('.now b', box).textContent = a[1]; $('.now span', box).textContent = a[2]; document.title = `${a[1]} · Vampi`; state()
  if (!box.open) { before = document.activeElement; box.tabIndex = -1; box.showModal(); box.focus() }
  if (!spare() || stage.on.size) live()
  const i_ = list.indexOf(id); for (const n of [1, -1]) { const o = list[(i_ + n + list.length) % list.length]; new Image().src = new URL(`shots/apps/${o}${tall ? '-phone' : ''}.webp`, BASE); textOf(`page/${o}`).catch(() => {}) }
}
let title, home
export async function open(id, from) {
  if (!box) await build()
  title ??= document.title; home = location.href
  // Those that stand beside it on the page come before and after it.
  list = $$('[data-app]', from?.closest('ul') ?? document).map(c => c.dataset.app); if (!list.includes(id)) list = [id]
  if (!history.state?.view) history.replaceState({ ...history.state, view: undefined }, '')
  await showApp(id); address()
}
function go(n) { const id = list[(list.indexOf(at) + n + list.length) % list.length]; showApp(id).then(() => address(true)) }
const shut = () => history.back()
function close() { stage.close(); box.close(); $('.glass', box).classList.remove('on'); document.title = title; const c = $(`.card[data-app="${at}"] > a`) ?? before; c?.focus({ preventScroll: true }); c?.scrollIntoView({ block: 'nearest', behavior: calm.matches ? 'instant' : 'auto' }) }

// On the page of one app: the same, in the place of its picture.
let own
export async function here(id) {
  const host = $('.glass.app'); if (own) return own.use()
  own = new Stage(host); loading(host)
  const button = $('[data-do=open]'), pick = chooser('', () => { const u = new URL(location); if (pick.value) u.searchParams.set('in', pick.value); else u.searchParams.delete('in'); history.replaceState(history.state, '', u); now() }); button.replaceWith(pick); await pick.known
  const first = new URLSearchParams(location.search).get('in'); if (first && (await designs).some(d => d[0] === first)) pick.value = first
  const now = () => { const b = $('.title [data-copy]'); b.dataset.copy = `page/${id}${pick.value ? ` style/${pick.value}` : ''}`; b.textContent = pick.value ? 'Copy both' : 'Copy page'; delete b.dataset.words; return own.open(id, pick.value) }
  if (await now()) own.use()
}
