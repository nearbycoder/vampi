// Writes the pages of the site: node site/pages.mjs dist/site
// Everything on them comes from the modules in this checkout, so what is new in library/ or styles/ is on the site at the next build.
// Every app, design and topic has a page of its own that can be read without a script.
import fs from 'node:fs'
import { createHash } from 'node:crypto'
import { readPack } from './split.mjs'
import { GROUPS, HEADLINE, apart, fileOf, hueOf, outline, small, wear } from './wear.mjs'
import { FEATURED, SHOW, NEXT, TOPIC_WORDS } from './chosen.mjs'

const out = process.argv[2] ?? 'dist/site', page = f => new URL(`page/${f}`, import.meta.url), text = f => fs.readFileSync(page(f), 'utf8')
export const HOME = 'https://nearbycoder.github.io/vampi/', SOURCE = 'https://github.com/nearbycoder/vampi', FIRST = 'vampi'
const { modules } = readPack('dist/vampi.pack'), { mark: packed, topics, apps: rows } = JSON.parse(fs.readFileSync(`${out}/catalog.json`)), asks = JSON.parse(fs.readFileSync(new URL('demo/asks.json', import.meta.url)))
// The app, the core and its worker are of one build and lie in a folder with its name, so that no browser mixes two of them.
const parts = ['app', 'demo'], inside = d => fs.readdirSync(`${out}/${d}`, { recursive: true, withFileTypes: true }).filter(e => e.isFile()).map(e => `${e.parentPath}/${e.name}`).sort()
const build = parts.flatMap(inside).reduce((h, f) => h.update(f).update(fs.readFileSync(f)), createHash('sha256')).digest('hex').slice(0, 10)
fs.rmSync(`${out}/live`, { recursive: true, force: true }); fs.mkdirSync(`${out}/live/${build}`, { recursive: true }); for (const d of parts) fs.renameSync(`${out}/${d}`, `${out}/live/${build}/${d}`)
// Every address of a script or a style says which build it is of, also where one script fetches another: at two addresses it would run twice.
const ours = new URL('page/', import.meta.url), mark = createHash('sha256').update(packed + build + fs.readdirSync(ours, { recursive: true }).sort().filter(f => /\.(js|css)$/.test(f)).map(f => fs.readFileSync(new URL(f, ours), 'utf8')).join('') + ['pages.mjs', 'wear.mjs'].map(f => fs.readFileSync(new URL(f, import.meta.url), 'utf8')).join('')).digest('hex').slice(0, 10)
const marked = js => js.replace(/((?:from |import\()['`]\.\.?\/[^'`]*?\.js)(?=['`])/g, `$1?${mark}`).replace('live/BUILD/', `live/${build}/`)
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const write = (f, t) => { fs.mkdirSync(`${out}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(`${out}/${f}`, t) }
const number = n => n.toLocaleString('en-US'), list = l => l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l.at(-1)}`, kb = n => `${(n / 1000).toFixed(1)} kB`, lines = s => s.trimEnd().split('\n').length

// ---- designs

// The site has a design of its own to start with, in which the app wears the dark style it ships with. Those that stand next to it
// are what most people see first; after them neighbours have as little in common as they can.
const OWN = { dark: true, line: 1, colors: { bg: '#c61b36', surface: '#b3162f', raised: '#a9142c', line: '#dd7183', text: '#eeebe9', muted: '#f6dcdf', accent: '#eeebe9', onAccent: '#141211' }, radius: { control: 6, card: 10, pill: 99 }, fonts: { title: 'gloock', body: 'hanken' }, weights: { title: 400 } }
const styles = modules.filter(m => m.path.startsWith('styles/')), night = styles.find(s => s.id === 'night').meta.style
const worn = styles.map(m => ({ ...wear(m.id, m.meta.style, night), module: m, title: m.meta.title, about: m.meta.about, parts: m.meta.parts ?? [] })), first = { ...wear(FIRST, OWN, night), title: 'Vampi', about: 'Where it starts: crimson, bone and black' }
const next = NEXT.map(id => worn.find(d => d.id === id)).filter(Boolean), designs = [first, ...next, ...apart(worn.filter(d => !next.includes(d)), 'lacquer')]
for (const d of designs) write(`d/${d.id}.css`, d.css)
fs.mkdirSync(`${out}/fonts`, { recursive: true })
// The faces that somebody can choose for a style of their own, in site/page/make.js.
const LETTERS = ['sans-600', 'grotesk-600', 'geo-700', 'rounded-800', 'condensed-600', 'black-400', 'serif-600', 'didone-700', 'slab-600', 'mono-600', 'type-700', 'hand-600', 'terminal-400']
for (const f of new Set([...LETTERS, ...designs.flatMap(d => [...d.faces, `${d.look.face}-${d.look.weight}`])])) fs.copyFileSync(fileOf(f), `${out}/fonts/${f}.woff2`)
const FACE = { gloock: 'Gloock', hanken: 'Hanken Grotesk', sans: 'Inter', serif: 'Source Serif 4', mono: 'JetBrains Mono', grotesk: 'Space Grotesk', geo: 'Outfit', rounded: 'Nunito', didone: 'Playfair Display', slab: 'Zilla Slab', display: 'Anton', black: 'Archivo Black', condensed: 'Barlow Condensed', type: 'Courier Prime', hand: 'Caveat', script: 'Pacifico', pixel: 'Press Start 2P', terminal: 'VT323' }
const PART = { WideFrame: 'the frame on a computer', Shell: 'the frame', PhoneFrame: 'the frame on a phone', Home: 'the home page', Prompt: 'the line to ask in', Answer: 'how an answer looks', Button: 'buttons', Input: 'fields', Card: 'cards', Check: 'ticks', Switch: 'switches', Choice: 'choices', Tabs: 'tabs', Progress: 'progress bars', Badge: 'badges', Section: 'sections', SearchLayer: 'the search', SidebarRow: 'the rows of the sidebar', PageSheet: 'the sheet a page lies on' }
const HUE = { '': 'grey', red: 'red', orange: 'orange', yellow: 'yellow', green: 'green', teal: 'teal', blue: 'blue', purple: 'purple', pink: 'pink' }

// ---- apps

const apps = modules.filter(m => m.path.startsWith('apps/')).map(m => {
  const s = m.source, row = rows.find(r => r[0] === m.id), code = s.replace(/^\/\/.*$/gm, '')
  const kinds = [...new Set([...code.matchAll(/useRecords?\(\s*['"`]([\w/-]+)['"`]/g)].map(x => x[1].split('/').at(-1).replace(/[-_]/g, ' ')))].filter(k => !['pages', 'settings', 'kept'].includes(k))
  const marks = [...new Set([...code.matchAll(/\blabel="([A-Z][^"{}]{2,34})"/g), ...code.matchAll(/<Button\b[^>]*>([A-Z][^<{}]{1,34})<\/Button>/g)].map(x => x[1].trim()))].slice(0, 7)
  return { id: m.id, title: m.meta.title, about: m.meta.about, topic: m.topic, source: s, kinds, marks, dark: !!m.meta.dark, ground: row[4], accent: m.meta.look?.accent, saves: /useSaved\(/.test(code) }
})
const appOf = new Map(apps.map(a => [a.id, a])), inTopic = t => apps.filter(a => a.topic === t)
const missing = [...FEATURED, ...SHOW.flat()].filter(x => !appOf.has(x) && !worn.some(d => d.id === x)); if (missing.length) throw Error(`site/chosen.mjs names what is not there: ${missing.join(', ')}`)
const stored = a => a.kinds.length ? `What you put into it (${list(a.kinds.slice(0, 4))}) is kept as records in your own database, where an agent can read and change it too.` : a.saves ? 'It remembers how you left it, on all your devices.' : 'It keeps nothing.'
// Those of a topic that have most in common with one, by the words of what they are about.
const words = new Map(apps.map(a => [a.id, new Set(`${a.title} ${a.about} ${rows.find(r => r[0] === a.id)[6] ?? ''} ${a.kinds.join(' ')}`.toLowerCase().match(/[a-z]{4,}/g))]))
const related = a => { const w = words.get(a.id), all = inTopic(a.topic), i = all.indexOf(a); return all.filter(b => b !== a).map((b, n) => [[...words.get(b.id)].filter(x => w.has(x)).length - Math.abs(n - i) / 100, b]).sort((x, y) => y[0] - x[0]).slice(0, 6).map(x => x[1]) }

// ---- pieces

const ICON = { search: '<path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4"/>', play: '<path d="M8 5l11 7-11 7z"/>' }, svg = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`
const mono = fs.readFileSync('assets/logo-mono.svg', 'utf8'), logo = mono.match(/<path[^]*?\/>/g).join('').replace(/ fill="[^"]*"/g, ''), box = mono.match(/viewBox="[^"]+"/)[0], sign = `<svg ${box} aria-hidden="true">${logo}</svg>`
// Counts visits of the site. The app that runs in it has a page of its own, without this.
const COUNTER = '<script referrerpolicy="no-referrer">(async u=>{try{await fetch(u,{referrerPolicy:"no-referrer"});await import(u)}catch{}})("https://app.bloodhog.com/t.js?k=bhp_hk85EC3uNJRXbgsw8v0IetKFulm3QwCGdns1zIpJgGk")</script>'
const head = ({ title, about, at = '', base = '', design = first, own = false, picture = `${HOME}og.png`, alt = 'Vampi', data, more = '', hide = false }) => `<!doctype html>
<html lang="en" data-design="${design.id}" data-first="${design.id}"${own ? ' data-own="1"' : ''}>
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(about)}">
<meta name="theme-color" content="${design.look.ground}">${hide ? '\n<meta name="robots" content="noindex">' : `\n<link rel="canonical" href="${HOME}${at}">`}
<meta property="og:site_name" content="Vampi"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:image" content="${picture}"><meta property="og:image:alt" content="${esc(alt)}"><meta property="og:url" content="${HOME}${at}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}icon.svg" type="image/svg+xml">
${design.faces.slice(0, 2).map(f => `<link rel="preload" href="${base}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<link rel="stylesheet" href="${base}base.css?${mark}">
<link rel="stylesheet" href="${base}d/${design.id}.css?${mark}">
<script>${small(text('early.js')).replaceAll('BASE', JSON.stringify(base)).replaceAll('MARK', JSON.stringify(mark))}</script>
<script type="module" src="${base}site.js?${mark}"></script>${more}${data ? `\n<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>` : ''}
${COUNTER}
</head>`
const top = (base, here, more = '') => `<a class="skip" href="#main">Go to the content</a>
<header class="top wide"><a class="name" href="${base || './'}"${base ? '' : ' data-do="start"'}>${sign}Vampi</a><nav aria-label="Main">${[['apps/', 'Apps'], ['designs/', 'Designs'], ...(more ? [] : [['#download', 'Download'], [SOURCE, 'Source']])].map(([to, name]) => `<a href="${to[0] === 'h' ? to : base + to}"${here === name ? ' aria-current="page"' : ''}${name === 'Source' ? ' class="far-link"' : ''}>${name}</a>`).join('')}</nav>${more}</header>`
const foot = base => `<footer class="foot wide"><a class="name" href="${base || './'}">${sign}Vampi</a><a href="${base}apps/">Apps</a><a href="${base}designs/">Designs</a><a href="${base}show/">Show</a><a href="${SOURCE}">Source</a><a href="${SOURCE}/blob/main/docs/ARCHITECTURE.md">Architecture</a><a href="${SOURCE}/blob/main/LICENSE">MIT licence</a><a href="https://buymeacoffee.com/nearbycoder" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline;width:1em;height:1em;vertical-align:-.125em;margin-right:.35em"><path d="M4 9h13v7a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4zM17 10h1a3 3 0 0 1 0 6h-1M8 3v2M13 3v2"/></svg>Buy me a coffee</a></footer>`
// What there is to download: .github/workflows/desktop.yml and mobile.yml put these files into each release.
const GETS = [
  ['mac', 'Mac', 'For Apple silicon and Intel, with macOS 15 or newer. Signed, and checked by Apple.', 'Vampi-macos.dmg', '.dmg'],
  ['windows', 'Windows', 'For 64-bit PCs. Unpack it and open Vampi.exe. It is not signed yet, so Windows asks before the first start.', 'Vampi-windows-x86_64.zip', '.zip'],
  ['linux', 'Linux', 'For x86_64 systems from 2024 on, such as Ubuntu 24.04, with a Vulkan driver. Unpack it and start bin/vampi.', 'Vampi-linux-x86_64.tar.gz', '.tar.gz'],
  ['android', 'Android', 'For Android 9 or newer. A window on the Vampi of your computer, which has to let other devices in: see below.', 'Vampi-android-arm64.apk', '.apk'],
]
const crumbs = (base, ...l) => `<nav class="crumbs" aria-label="You are here"><ol>${l.map(([name, to], i) => `<li>${to === undefined ? `<span aria-current="page">${esc(name)}</span>` : `<a href="${base}${to}">${esc(name)}</a>`}</li>`).join('')}</ol></nav>`
const trail = (...l) => ({ '@type': 'BreadcrumbList', itemListElement: l.map(([name, to], i) => ({ '@type': 'ListItem', position: i + 1, name, item: HOME + to })) })
const card = (a, base, now) => { const src = `${base}shots/apps/${a.id}.webp`, tall = `${base}shots/apps/${a.id}-phone.webp`; return `<li class="card" data-app="${a.id}"><a href="${base}apps/${a.id}/"><span class="pic" style="--c:${a.ground}">${now ? `<img data-src="${src}" data-tall="${tall}" width="720" height="480" alt="">` : `<picture><source media="(max-width:700px)" srcset="${tall}" width="390" height="520"><img loading="lazy" src="${src}" width="720" height="480" alt=""></picture>`}</span><b>${esc(a.title)}</b><small>${esc(a.about)}</small></a><button data-copy="page/${a.id}" aria-label="Copy the page ${esc(a.title)}">Copy</button></li>` }
const swatch = (d, base, on) => {
  const l = d.look, v = [`--g:${l.ground}`, `--t:${l.text}`, `--a:${l.accent}`, `--l:${l.line}`, l.corner && `--r:${l.corner}px`, l.stroke !== 1 && `--s:${l.stroke}px`].filter(Boolean).join(';')
  return `<a href="${d === first ? base || './' : `${base}designs/${d.id}/`}" data-design-is="${d.id}" data-about="${esc(d.about)}" data-in="${[...new Set([...d.tags, ...d.groups]), hueOf(l.ground), hueOf(l.accent), l.face].filter(Boolean).join(' ')}" data-face="${l.face} ${l.weight}" data-arrives="${d.arrives}" style="${v}"${on ? ' aria-current="true"' : ''}>${esc(d.title)}</a>`
}
const topicLinks = (base, now, all = true) => `<nav class="topics" aria-label="Topics">${all ? `<a href="${base}apps/"${now === '' ? ' aria-current="true"' : ''}>All</a>` : ''}${topics.map(t => `<a href="${base}topics/${t.id}/" data-topic="${t.id}"${now === t.id ? ' aria-current="true"' : ''}>${t.title}</a>`).join('')}</nav>`
const search = id => `<label>${svg('search')}<input id="${id}" type="search" placeholder="Find an app" aria-label="Find an app" autocomplete="off" spellcheck="false"></label>`
const dock = `<div class="dock" hidden><button data-do="back" aria-label="The design before">‹</button><a class="at" href="#main">${first.title}</a><button data-do="on" aria-label="The next design">›</button><button data-do="surprise">Surprise me</button></div>`
const pic = (id, scene, tall, eager, base = '', what) => `<img src="${base}shots/styles/${id}-${scene}${tall ? '-phone' : ''}.webp" width="${tall ? 390 : 1280}" height="${tall ? 700 : 800}" alt="${esc(what ?? (tall ? 'Vampi on a phone, with the same pages' : 'Vampi on a computer: its home, with six pages'))}"${eager ? ' fetchpriority="high" decoding="sync"' : ' loading="lazy" decoding="async"'}>`

// ---- the front page

export const SCENES = [['home', 'Home'], ['board', 'Board'], ['chat', 'With an agent'], ['day-in-144', 'Another page']]
const AGENTS = ['Claude Code', 'Codex', 'Antigravity', 'OpenCode'], speeds = JSON.parse(fs.readFileSync(new URL('speeds.json', import.meta.url)))
const SAMPLE = fs.readFileSync(new URL('demo/sample.jsx', import.meta.url), 'utf8')
write('index.html', `${head({ title: 'Vampi: software you change by asking', about: `A workspace on your own computer. Say what should be different, and the coding agent you already use rebuilds the screen while you keep working. ${number(apps.length)} apps and ${worn.length} designs to start from.`, alt: 'Software you change by asking: Vampi on a computer and on a phone',
  data: { '@context': 'https://schema.org', '@type': 'SoftwareApplication', name: 'Vampi', url: HOME, description: 'A workspace on your own computer whose every screen a coding agent can change while you use it.', applicationCategory: 'ProductivityApplication', operatingSystem: 'Linux, macOS, Windows, Android, iOS, Web', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, license: `${SOURCE}/blob/main/LICENSE`, codeRepository: undefined, image: `${HOME}og.png` } })}
<body class="front">
${top('', '', `<div class="depth" hidden><span aria-hidden="true">Less</span><input type="range" min="0" max="4" step="1" value="0" aria-label="How much is shown"><span aria-hidden="true">More</span></div>`)}
<main id="main">
<section class="first wide">
  <i class="orn" aria-hidden="true">${'<i></i>'.repeat(5)}</i>
  <h1>${HEADLINE.map(t => `<span>${t}</span>`).join(' ')}</h1>
  <p class="lead">Vampi is a workspace that runs on your own computer. Say what should be different, and the coding agent you already use rebuilds the screen while you keep working on it.</p>
  <p class="acts"><a class="solid" href="#download">Download</a><a class="lined" href="${SOURCE}">Read the source</a></p>
  <div class="choose">
    <h2 class="label" id="see">See it as</h2>
    <nav class="strip" aria-labelledby="see">${designs.slice(0, 7).map((d, i) => swatch(d, '', !i)).join('')}<span class="rest">${designs.slice(7).map(d => swatch(d, '')).join('')}</span></nav>
    <p class="seek"><button data-do="find" aria-expanded="false" aria-controls="ways">All designs</button><button class="lined" data-part="style" data-do="copy-style">Copy style</button></p>
    <div class="ways" id="ways" hidden><div role="group" aria-label="Kinds of design"><button data-way="" aria-pressed="true">All ${designs.length}</button>${Object.entries(GROUPS).filter(([g]) => designs.some(d => d.tags.includes(g))).map(([g, t]) => `<button data-way="${g}" aria-pressed="false">${t}</button>`).join('')}</div><input type="search" placeholder="red, print, calm…" aria-label="Find a design" autocomplete="off" spellcheck="false"><button data-do="surprise">Surprise me</button></div>
  </div>
  <div class="asks" data-part="ask">
    <h2 class="label" id="ask">Ask it to</h2>
    <div role="group" aria-labelledby="ask">${asks.map(r => `<button data-run="${r.id}">${esc(r.short.replace(/^./, c => c.toLowerCase()))}</button>`).join('')}</div>
    <button class="plain" data-do="again" hidden>Start over</button>
    <p class="state" aria-live="polite"></p>
  </div>
  <div class="make" data-part="make" id="make"></div>
  <div class="frames">
    <figure class="far"><div class="glass" data-screen="wide"><picture><source media="(max-width:700px)" srcset="shots/styles/night-home-phone.webp">${pic('night', 'home', false, true)}</picture><button class="touch" aria-label="Use Vampi live, as on a computer"></button></div></figure>
    <figure class="near" data-part="app"><div class="glass tall" data-screen="phone">${pic('night', 'home', true)}<button class="touch" tabindex="-1" aria-label="Use Vampi live, as on a phone"></button></div></figure>
  </div>
  <div class="told">
    <p class="now"><b data-part="style">${first.title}</b><span class="what">This is Vampi itself. Press it, and it runs in this page.</span></p>
    <div class="scenes" data-part="app" role="group" aria-label="What the app shows">${SCENES.map(([id, t], i) => `<button data-scene="${id}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
  </div>
</section>

<section class="wide bone" id="apps">
  <div class="head"><h2>${number(apps.length)} apps to start from</h2><p>Each is one small file with a look of its own. Open one, press Copy, and paste it into Vampi. From then on it is yours, and you change it by asking.</p></div>
  <div class="find">${search('find')}${topicLinks('', '')}</div>
  <ul class="cards" data-list="featured">${FEATURED.map(id => card(appOf.get(id), '', true)).join('')}</ul>
  <p class="more"><a class="lined" href="apps/">All ${number(apps.length)} apps</a><a class="plain" href="show/">${svg('play')}Play them as a show</a></p>
</section>

<section class="wide ink" id="asked">
  <div class="head"><h2>Ask, and it changes</h2><p>These sentences went to Claude Code in a real Vampi. Press one: what the agent did is done again above, on the live app, faster than it happened. Nothing restarts, and what you typed stays.</p></div>
  <ol class="said">${asks.map(r => `<li><button data-run="${r.id}">${esc(r.prompt)}</button></li>`).join('')}</ol>
</section>

<section class="wide bone" id="file">
  <div class="head"><h2>Every part is a small file</h2><p>Pages, buttons, even the frame around them. An agent edits the file, or you do. Vampi checks it, and every open device shows it at once. Change a word here.</p></div>
  <div class="code"><div class="edit"><textarea spellcheck="false" autocapitalize="off" autocomplete="off" aria-label="The source of the page beside this">${esc(SAMPLE)}</textarea><p role="status">pages/tea</p></div><div class="glass" data-screen="file"><img data-src="shots/tea.webp" width="720" height="600" alt="A page that times tea, drawn by the file beside it"><button class="touch" aria-label="Use this page live"></button></div></div>
</section>

<section class="wide ink" id="yours">
  <div class="head"><h2>Your machine, your agent</h2><p>Vampi starts the maker’s own program, as you would in a terminal. Your sign-in stays with that program. Vampi never reads it, stores it or passes it on.</p></div>
  <ul class="names">${AGENTS.map(a => `<li>${a}</li>`).join('')}</ul>
  <div class="sides">
    <div><h3>An agent can</h3><ul><li>Make, change and remove pages, down to the frame and the design</li><li>Add and change your records</li><li>Look at what it drew, wide and narrow</li><li>Propose a feed, a schedule or a call to a service</li></ul></div>
    <div><h3>Only you can</h3><ul><li>Turn a feed or a schedule on</li><li>Connect a service or type a key</li><li>Answer a question for permission</li><li>Pair a device or add what was copied</li></ul></div>
  </div>
</section>

<section class="wide bone" id="devices">
  <div class="head"><h2>One server, all your devices</h2><p>The server runs on a machine you own. Everything else pairs with it by a link or a code.</p></div>
  <div class="tables">
    <table><thead><tr><th scope="col">Client</th><th scope="col">How far it has been tried</th></tr></thead><tbody>${[['Web', 'In Chrome at desktop and phone sizes, against the real server'], ['Linux', 'On one machine'], ['Android', 'On an emulator, not yet on a phone'], ['macOS, Windows', 'The new client has not been tried there yet'], ['iPhone, iPad', 'The new client has not been tried there yet']].map(([a, b]) => `<tr><th scope="row">${a}</th><td>${b}</td></tr>`).join('')}</tbody></table>
    <table><thead><tr><th scope="col">In the web client</th><th scope="col" class="n">Measured</th></tr></thead><tbody>${speeds.rows.map(([a, b]) => `<tr><th scope="row">${a}</th><td class="n">${b}</td></tr>`).join('')}</tbody><caption>${speeds.about}</caption></table>
  </div>
</section>

<section class="wide red" id="download">
  <div class="head"><h2>Download Vampi</h2><p>Open it, press “Use this computer”, and it runs. Your pages and data stay on your machine, and the coding agent you already have does the work.</p></div>
  <ul class="gets">${GETS.map(([os, name, about, file, kind]) => `<li data-os="${os}"><h3>${name}</h3><p>${about}</p><a class="solid" href="${SOURCE}/releases/latest/download/${file}" aria-label="Download Vampi for ${name}">Download<span class="kind">${kind}</span></a></li>`).join('')}</ul>
  <p class="early">There is no iPhone app to download yet: Apple allows that only through its store. All versions, with their checksums, are on <a href="${SOURCE}/releases">GitHub</a>.</p>
  <details class="more-ways"><summary>Use it from your phone and other devices</summary><p>The app keeps Vampi to this computer. To reach it from others, close the app and start the server that came with it by itself. It prints a link and a code for each device. Do this only on a network you trust, or over Tailscale: what passes between them is not encrypted.</p>
  <div class="cmd"><pre tabindex="0"><code>/Applications/Vampi.app/Contents/MacOS/vampi-server --listen 0.0.0.0 --pair   # Mac
bin/vampi-server --listen 0.0.0.0 --pair                                      # Linux</code></pre></div></details>
  <details class="more-ways"><summary>Build it from the source</summary><p>You need <a href="https://github.com/anomalyco/blood#install">Blood 0.0.28</a> and Node 20. The last command prints a link that pairs your browser.</p>
  <div class="cmd"><pre tabindex="0"><code>git clone ${SOURCE} &amp;&amp; cd vampi
blood pkg fetch
scripts/build-web.sh
node scripts/pack.mjs
blood build vampi.main -o dist/bin/vampi
dist/bin/vampi</code></pre><button class="solid" data-do="copy-commands">Copy</button></div></details>
  <p class="early">Vampi is early. Expect rough edges and changes that break your data, so keep a copy of what matters. Do not put it on the open internet: Blood’s cryptography has not been audited.</p>
</section>
</main>
${foot('')}
${dock}
</body>
</html>`)

// ---- the pages of the apps

const paste = what => `<ol class="steps"><li><b>Copy</b> puts the ${what} on your clipboard, as text.</li><li><b>Paste</b> it anywhere in Vampi, with <kbd>Ctrl</kbd> <kbd>V</kbd>, <kbd>⌘</kbd> <kbd>V</kbd> or the Paste button. It shows you what it is, and adds it.</li><li><b>Ask</b> for what should be different. It is your own from then on.</li></ol>`
const whole = (source, what) => `<details class="source"><summary>${what}, ${lines(source)} lines</summary><pre tabindex="0"><code>${esc(source)}</code></pre></details>`
const described = a => `${a.about}. ${a.kinds.length ? `Keeps ${list(a.kinds.slice(0, 3))}. ` : ''}One small file to copy into Vampi and change by asking.`
for (const a of apps) {
  const t = topics.find(t => t.id === a.topic), all = inTopic(a.topic), i = all.indexOf(a), before = all[(i + all.length - 1) % all.length], after = all[(i + 1) % all.length], base = '../../'
  write(`apps/${a.id}/index.html`, `${head({ title: `${a.title}: ${a.about.replace(/^./, c => c.toLowerCase())} · Vampi`, about: described(a), at: `apps/${a.id}/`, base, picture: `${HOME}shots/apps/${a.id}.webp`, alt: `${a.title}, an app for Vampi`,
    data: { '@context': 'https://schema.org', '@graph': [{ '@type': 'SoftwareApplication', name: a.title, description: a.about, url: `${HOME}apps/${a.id}/`, image: `${HOME}shots/apps/${a.id}.webp`, applicationCategory: 'WebApplication', applicationSubCategory: t.title, operatingSystem: 'Any with Vampi', offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' }, isPartOf: { '@type': 'SoftwareApplication', name: 'Vampi', url: HOME } }, trail(['Apps', 'apps/'], [t.title, `topics/${t.id}/`], [a.title, `apps/${a.id}/`])] } })}
<body class="one" data-app="${a.id}">
${top(base, '')}
<main id="main" class="wide">
<article>
  ${crumbs(base, ['Apps', 'apps/'], [t.title, `topics/${t.id}/`], [a.title])}
  <div class="title"><div><h1>${esc(a.title)}</h1><p class="lead">${esc(a.about)}.</p></div><p class="does"><button class="solid" data-copy="page/${a.id}">Copy page</button><button class="lined" data-do="open">Use it here</button></p></div>
  <div class="glass app" style="--c:${a.ground}"><picture><source media="(max-width:700px)" srcset="${base}shots/apps/${a.id}-phone.webp" width="390" height="520"><img src="${base}shots/apps/${a.id}.webp" width="720" height="480" alt="${esc(`${a.title}: ${a.about}`)}" fetchpriority="high"></picture><button class="touch" tabindex="-1" aria-label="Use ${esc(a.title)} here"></button></div>
  <div class="facts">
    <div><h2>Make it yours</h2>${paste('page')}</div>
    <div><h2>What it is</h2><p>${esc(a.title)} is a page of ${lines(a.source)} lines (${kb(a.source.length)}), ${a.dark ? 'dark' : 'light'}${hueOf(a.ground) ? ` on ${HUE[hueOf(a.ground)]}` : ''} by itself, and it takes any of the ${worn.length} designs. ${esc(stored(a))}</p>${a.marks.length > 1 ? `<p>On it: ${esc(a.marks.join(', '))}.</p>` : ''}</div>
  </div>
  ${whole(a.source, 'The whole of it')}
</article>
<section class="bone like"><h2>Near it in ${esc(t.title)}</h2><ul class="cards">${related(a).map(b => card(b, base)).join('')}</ul><p class="more"><a class="plain" href="${base}apps/${before.id}/" rel="prev">‹ ${esc(before.title)}</a><a class="plain" href="${base}topics/${t.id}/">All ${all.length} in ${esc(t.title)}</a><a class="plain" href="${base}apps/${after.id}/" rel="next">${esc(after.title)} ›</a></p></section>
</main>
${foot(base)}
</body>
</html>`)
}

// ---- topics, and all apps

const itemList = (name, items, to) => ({ '@type': 'ItemList', name, numberOfItems: items.length, itemListElement: items.map((a, i) => ({ '@type': 'ListItem', position: i + 1, name: a.title, url: `${HOME}${to}/${a.id}/` })) })
for (const t of topics) {
  const all = inTopic(t.id), base = '../../'
  write(`topics/${t.id}/index.html`, `${head({ title: `${t.title}: ${all.length} apps for Vampi`, about: `${TOPIC_WORDS[t.id]} ${list(all.slice(0, 4).map(a => a.title))}${all.length > 4 ? ' and ' + (all.length - 4) + ' more' : ''}, each to try here and copy.`, at: `topics/${t.id}/`, base, picture: `${HOME}shots/apps/${(all.find(a => FEATURED.includes(a.id)) ?? all[0]).id}.webp`, alt: `An app for ${t.title.toLowerCase()} in Vampi`,
    data: { '@context': 'https://schema.org', '@graph': [itemList(`${t.title}: apps for Vampi`, all, 'apps'), trail(['Apps', 'apps/'], [t.title, `topics/${t.id}/`])] } })}
<body class="all" data-topic="${t.id}">
${top(base, 'Apps')}
<main id="main" class="wide">
${crumbs(base, ['Apps', 'apps/'], [t.title])}
<div class="title"><div><h1>${esc(t.title)}</h1><p class="lead">${esc(TOPIC_WORDS[t.id])}</p></div></div>
<section class="bone list"><div class="find">${search('find')}${topicLinks(base, t.id)}</div>
<ul class="cards" data-list="${t.id}">${all.map(a => card(a, base)).join('')}</ul></section>
</main>
${foot(base)}
</body>
</html>`)
}
const some = [...FEATURED.map(id => appOf.get(id)), ...topics.flatMap(t => inTopic(t.id).filter(a => !FEATURED.includes(a.id)).slice(0, 2))]
write('apps/index.html', `${head({ title: `${number(apps.length)} apps for Vampi, to try and copy`, about: `Small apps for ${list(topics.slice(1, 7).map(t => t.title.toLowerCase()))} and more. Each is one file with a look of its own: open it here, copy it, paste it into Vampi, change it by asking.`, at: 'apps/', base: '../',
  data: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CollectionPage', name: `${number(apps.length)} apps for Vampi`, url: `${HOME}apps/`, hasPart: topics.map(t => ({ '@type': 'CollectionPage', name: t.title, url: `${HOME}topics/${t.id}/` })) }, trail(['Apps', 'apps/'])] } })}
<body class="all">
${top('../', 'Apps')}
<main id="main" class="wide">
<div class="title"><div><h1>${number(apps.length)} apps</h1><p class="lead">Open one and use it. Copy it, paste it into Vampi, and it is yours to change.</p></div><p class="does"><a class="lined" href="../show/">${svg('play')}Play the show</a></p></div>
<section class="bone list"><div class="find">${search('find')}${topicLinks('../', '')}</div>
<ul class="cards" data-list="all">${some.map(a => card(a, '../')).join('')}</ul>
<p class="more" id="rest"><span>All of them, by topic: ${topics.map(t => `<a href="../topics/${t.id}/">${esc(t.title)} (${t.count})</a>`).join(', ')}.</span></p></section>
</main>
${foot('../')}
</body>
</html>`)

// ---- designs

const nearTo = d => worn.filter(o => o !== d).map(o => [o.tags.filter(g => d.tags.includes(g)).length + (o.look.face === d.look.face ? 1 : 0) + (hueOf(o.look.ground) === hueOf(d.look.ground) ? .5 : 0), o]).sort((a, b) => b[0] - a[0] || (a[1].id < b[1].id ? -1 : 1)).slice(0, 4).map(x => x[1])
const plate = (d, base) => `<li class="card plate" data-design-card="${d.id}"><a href="${base}designs/${d.id}/"><span class="pic" style="--c:${d.look.ground}"><img loading="lazy" src="${base}shots/styles/${d.id}-home.webp" width="1280" height="800" alt=""></span><b>${esc(d.title)}</b><small>${esc(d.about)}</small></a><button data-copy="style/${d.id}" aria-label="Copy the style ${esc(d.title)}">Copy</button></li>`
for (const d of worn) {
  const base = '../../', s = d.module.meta.style, tokens = Object.entries({ Ground: d.look.ground, Surface: d.vars.surface, Text: d.look.text, Accent: d.look.accent, Line: d.look.line }), parts = d.parts.map(p => PART[p]).filter(Boolean), title = FACE[s.fonts?.title ?? night.fonts.title], body = FACE[s.fonts?.body ?? night.fonts.body]
  const about = `${d.about}. A design for all of Vampi: every page, on every device, ${title === body ? `in ${title}` : `in ${title} and ${body}`}.`
  write(`designs/${d.id}/index.html`, `${head({ title: `${d.title}: a design for Vampi`, about, at: `designs/${d.id}/`, base, design: d, own: true, picture: `${HOME}shots/styles/${d.id}-home.webp`, alt: `Vampi in the design ${d.title}`,
    data: { '@context': 'https://schema.org', '@graph': [{ '@type': 'CreativeWork', name: d.title, description: d.about, url: `${HOME}designs/${d.id}/`, image: `${HOME}shots/styles/${d.id}-home.webp`, license: `${SOURCE}/blob/main/LICENSE`, isPartOf: { '@type': 'SoftwareApplication', name: 'Vampi', url: HOME } }, trail(['Designs', 'designs/'], [d.title, `designs/${d.id}/`])] } })}
<body class="one" data-style="${d.id}">
${top(base, 'Designs')}
<main id="main" class="wide">
<article>
  ${crumbs(base, ['Designs', 'designs/'], [d.title])}
  <div class="title"><div><h1>${esc(d.title)}</h1><p class="lead">${esc(d.about)}.</p></div><p class="does"><button class="solid" data-copy="style/${d.id}">Copy style</button><a class="lined" href="${base}?design=${d.id}">See the site in it</a></p></div>
  <div class="frames"><figure class="far"><div class="glass">${pic(d.id, 'home', false, true, base, `The home of Vampi on a computer, in the design ${d.title}`)}</div></figure><figure class="near"><div class="glass tall">${pic(d.id, 'home', true, true, base, `The same on a phone, in the design ${d.title}`)}</div></figure></div>
  <div class="facts">
    <div><h2>Make it yours</h2>${paste('style')}</div>
    <div><h2>What it changes</h2><p>${esc(d.title)} sets the colours, letters, corners and spaces of everything${parts.length ? `, and draws ${list(parts.slice(0, 7))} in its own way` : ''}. It is ${lines(d.module.source)} lines (${kb(d.module.source.length)}), and your pages and records stay as they are.</p>
    <dl class="tokens">${tokens.map(([n, c]) => `<div><dt>${n}</dt><dd><i style="background:${c}"></i>${c}</dd></div>`).join('')}<div><dt>Titles</dt><dd>${title}</dd></div><div><dt>Text</dt><dd>${body}</dd></div></dl></div>
  </div>
  <div class="frames"><figure class="far"><div class="glass">${pic(d.id, 'board', false, false, base, `A board in the design ${d.title}`)}</div></figure><figure class="near"><div class="glass tall">${pic(d.id, 'board', true, false, base, `The board on a phone, in the design ${d.title}`)}</div></figure></div>
  ${whole(d.module.source, 'The whole of it')}
</article>
<section class="bone like"><h2>Others near it</h2><ul class="cards plates">${nearTo(d).map(o => plate(o, base)).join('')}</ul><p class="more"><a class="plain" href="${base}designs/">All ${worn.length} designs</a></p></section>
</main>
${foot(base)}
</body>
</html>`)
}
const shown = [...next, ...designs.slice(1 + next.length)]
write('designs/index.html', `${head({ title: `${worn.length} designs for Vampi`, about: `The whole interface in ${worn.length} styles, from ${list(shown.slice(0, 4).map(d => d.title.toLowerCase()))} to ${shown[9].title.toLowerCase()}. Same data, same pages. Copy one and paste it into Vampi.`, at: 'designs/', base: '../',
  data: { '@context': 'https://schema.org', '@graph': [itemList('Designs for Vampi', shown, 'designs'), trail(['Designs', 'designs/'])] } })}
<body class="all">
${top('../', 'Designs')}
<main id="main" class="wide">
<div class="title"><div><h1>${worn.length} designs</h1><p class="lead">The same pages and the same data, drawn in another way. Each is one file, and every one can be changed by asking.</p></div></div>
<section class="bone"><ul class="cards plates">${shown.map(d => plate(d, '../')).join('')}</ul></section>
</main>
${foot('../')}
</body>
</html>`)

// ---- the show, and what is not there

write('show/index.html', `${head({ title: 'Vampi, as a show', about: `${SHOW.length} apps and designs of Vampi, one after another, each of them live. Press any key to stop at one, and copy it.`, at: 'show/', base: '../', own: true, design: worn.find(d => d.id === 'night') })}
<body class="show">
<main id="main"><h1 class="unseen">Vampi, as a show</h1>
<div class="stage" id="stage"></div>
<div class="bar"><a class="name" href="../">${sign}<span class="unseen">Vampi</span></a><p class="now" aria-live="polite"><b></b><span></span></p><button class="plain" data-do="show-back" aria-label="Before">‹</button><button class="plain" data-do="show-play" aria-pressed="true">Pause</button><button class="plain" data-do="show-on" aria-label="Next">›</button><button class="solid" data-do="show-copy">Copy</button></div>
<ol class="unseen">${SHOW.map(x => { const [p, q] = [x].flat(), a = appOf.get(p), d = worn.find(d => d.id === (q ?? p)); return `<li><a href="../${a ? `apps/${a.id}` : `designs/${d.id}`}/">${esc((a ?? d).title)}</a></li>` }).join('')}</ol></main>
</body>
</html>`)
write('404.html', `${head({ title: 'Not here · Vampi', about: 'There is no page at this address.', base: '/vampi/', hide: true })}
<body class="one">
${top('/vampi/', '')}
<main id="main" class="wide"><div class="title"><div><h1>Not here</h1><p class="lead">There is no page at this address. It may have had another name.</p></div></div><div class="find">${search('find')}${topicLinks('/vampi/', '')}</div><p class="more"><a class="solid" href="/vampi/apps/">All apps</a><a class="lined" href="/vampi/designs/">All designs</a></p></main>
${foot('/vampi/')}
</body>
</html>`)
// Vampi itself links here.
write('gallery/index.html', `<!doctype html><html lang="en"><meta charset="utf-8"><title>Apps and designs for Vampi</title><meta name="robots" content="noindex"><link rel="canonical" href="${HOME}apps/"><meta http-equiv="refresh" content="0;url=../apps/"><a href="../apps/">Apps</a>`)
const day = new Date().toISOString().slice(0, 10), urls = ['', 'apps/', 'designs/', 'show/', ...topics.map(t => `topics/${t.id}/`), ...worn.map(d => `designs/${d.id}/`), ...apps.map(a => `apps/${a.id}/`)]
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(u => `<url><loc>${HOME}${u}</loc><lastmod>${day}</lastmod></url>`).join('\n')}\n</urlset>\n`)
write('robots.txt', `User-agent: *\nAllow: /\nSitemap: ${HOME}sitemap.xml\n`)
write('designs.json', JSON.stringify(worn.map(d => [d.id, d.title, d.about, [d.look.ground, d.look.text, d.look.accent].map(c => c.slice(1, 7)).join('')])))
// The names of the letters to choose from, each drawn in its own.
write('letters.json', JSON.stringify(Object.fromEntries([...text('make.js').matchAll(/(\w+): \['([^']+)', (\d+)\]/g)].map(([, f, name, w]) => [f, outline(f, +w, name)]))))
write('show.json', JSON.stringify(SHOW.map(x => { const [app, style] = [x].flat(), a = appOf.get(app), d = worn.find(o => o.id === (style ?? app)); return { app: a?.id, style: d?.id, title: [a?.title, d?.title].filter(Boolean).join(', in '), about: (a ?? d).about } })))

write('base.css', small(text('base.css')))
for (const f of fs.readdirSync(page('.')).filter(f => f.endsWith('.js'))) write(f, marked(text(f)))
for (const f of fs.readdirSync(page('arrive'))) write(`arrive/${f}`, marked(text(`arrive/${f}`)))
console.log(`${urls.length} pages. ${worn.length} designs, ${worn.filter(d => d.composed).length} with a composition of their own`)
