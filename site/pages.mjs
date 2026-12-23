// Writes the pages of the site: node site/pages.mjs dist/site
// Everything on them comes from the modules in this checkout, so what is new in library/ or styles/ is on the site at the next build.
import fs from 'node:fs'
import { readPack } from './split.mjs'
import { GROUPS, HEADLINE, apart, hueOf, small, wear } from './wear.mjs'

const out = process.argv[2] ?? 'dist/site', page = f => new URL(`page/${f}`, import.meta.url), text = f => fs.readFileSync(page(f), 'utf8')
export const HOME = 'https://nearbycoder.github.io/vampi/', SOURCE = 'https://github.com/nearbycoder/vampi', FIRST = 'lacquer'
const { modules } = readPack('dist/vampi.pack'), { mark, topics, apps: rows } = JSON.parse(fs.readFileSync(`${out}/catalog.json`))
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c])
const write = (f, t) => { fs.mkdirSync(`${out}/${f}`.replace(/\/[^/]*$/, ''), { recursive: true }); fs.writeFileSync(`${out}/${f}`, t) }

// Designs
const styles = modules.filter(m => m.path.startsWith('styles/')), night = styles.find(s => s.id === 'night').meta.style
const designs = apart(styles.map(m => ({ ...wear(m.id, m.meta.style, night), title: m.meta.title, about: m.meta.about })), FIRST), first = designs[0]
for (const d of designs) write(`d/${d.id}.css`, d.css)
for (const f of new Set(designs.flatMap(d => [...d.faces, `${d.look.face}-${d.look.weight}`]))) { fs.mkdirSync(`${out}/fonts`, { recursive: true }); fs.copyFileSync(`assets/fonts/web/${f}.woff2`, `${out}/fonts/${f}.woff2`) }
export const SCENES = [['home', 'Home'], ['board', 'Board'], ['chat', 'Agent at work'], ['twelve-weeks', 'Twelve Weeks'], ['day-in-144', 'Day in 144'], ['delivery-rounds', 'Delivery Rounds']]

const icon = { search: '<path d="M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM20 20l-4-4"/>' }, svg = n => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${icon[n]}</svg>`
const logo = fs.readFileSync('assets/logo-mono.svg', 'utf8').match(/<path[^]*?\/>/g).join('').replace(/ fill="[^"]*"/g, ''), box = fs.readFileSync('assets/logo-mono.svg', 'utf8').match(/viewBox="[^"]+"/)[0]
const number = n => n.toLocaleString('en-US')

const swatch = (d, base, on) => {
  const l = d.look, v = [`--g:${l.ground}`, `--t:${l.text}`, `--a:${l.accent}`, `--l:${l.line}`, l.corner && `--r:${l.corner}px`, l.stroke !== 1 && `--s:${l.stroke}px`].filter(Boolean).join(';')
  return `<a href="${base}designs/${d.id}/" data-design-is="${d.id}" data-about="${esc(d.about)}" data-in="${[...d.groups, hueOf(l.ground), hueOf(l.accent), l.face].filter(Boolean).join(' ')}" data-face="${l.face} ${l.weight}" data-arrives="${d.arrives}" style="${v}"${on ? ' aria-current="true"' : ''}>${esc(d.title)}</a>`
}
const head = ({ title, about, at = '', base = '', design = first, picture = `${HOME}og.png`, more = '' }) => `<!doctype html>
<html lang="en" data-design="${design.id}">
<head>
<meta charset="utf-8">
<title>${esc(title)}</title>
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="${esc(about)}">
<meta name="theme-color" content="${design.look.ground}">
<link rel="canonical" href="${HOME}${at}">
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(about)}"><meta property="og:image" content="${picture}"><meta property="og:url" content="${HOME}${at}"><meta property="og:type" content="website"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${base}icon.svg" type="image/svg+xml">
${design.faces.slice(0, 2).map(f => `<link rel="preload" href="${base}fonts/${f}.woff2" as="font" type="font/woff2" crossorigin>`).join('')}
<link rel="stylesheet" href="${base}base.css?${mark}">
<link rel="stylesheet" href="${base}d/${design.id}.css?${mark}">
<script>${small(text('early.js')).replace('BASE', JSON.stringify(base)).replace('MARK', JSON.stringify(mark))}</script>
<script type="module" src="${base}site.js?${mark}"></script>${more}
</head>`
const top = (base, here) => `<a class="skip" href="#main">Go to the content</a>
<header class="top wide"><a class="name" href="${base || './'}"><svg ${box} aria-hidden="true">${logo}</svg>Vampi</a><nav aria-label="Main">${[['apps/', 'Apps'], ['designs/', 'Designs'], ['#run', 'Run it'], [SOURCE, 'Source']].map(([to, name]) => `<a href="${to[0] === 'h' ? to : base + to}"${here === name ? ' aria-current="page"' : ''}${name === 'Source' ? ' class="far"' : ''}>${name}</a>`).join('')}</nav></header>`
const foot = base => `<footer class="foot wide"><a class="name" href="${base || './'}"><svg ${box} aria-hidden="true">${logo}</svg>Vampi</a><a href="${base}apps/">Apps</a><a href="${base}designs/">Designs</a><a href="${SOURCE}">Source</a><a href="${SOURCE}/blob/main/LICENSE">MIT licence</a><span>Written in <a href="https://github.com/anomalyco/blood">Blood</a>.</span></footer>`

const pic = (id, scene, tall, eager) => `<img src="shots/styles/${id}-${scene}${tall ? '-phone' : ''}.webp" width="${tall ? 390 : 1280}" height="${tall ? 700 : 800}" alt="${tall ? 'Vampi on a phone, with the same pages' : 'Vampi on a computer: its home, with six pages'}"${eager ? ' fetchpriority="high"' : ''} decoding="sync">`
write('index.html', `${head({ title: 'Vampi: software you change by asking', about: `A workspace on your own computer that a coding agent rebuilds while you use it. Take any of ${number(rows.length)} apps and ${designs.length} designs, and change them by asking.` })}
<body class="front">
${top('', '')}
<main id="main">
<section class="first wide">
  <i class="orn" aria-hidden="true">${'<i></i>'.repeat(5)}</i>
  <h1>${HEADLINE.map(t => `<span>${t}</span>`).join(' ')}</h1>
  <p class="lead">Vampi is a workspace on your own computer, open on all your devices. Say what should be different, and the coding agent you already use rewrites that part while you keep working. Choose a design: this page changes with it.</p>
  <p class="acts"><a class="solid" href="#run">Run it yourself</a><a class="lined" href="apps/">See the apps</a></p>
  <div class="choose">
    <h2 class="unseen">Designs</h2>
    <div class="ways"><div role="group" aria-label="Kinds of design"><button data-way="" aria-pressed="true">All ${designs.length}</button>${Object.entries(GROUPS).filter(([g]) => designs.some(d => d.groups.includes(g))).map(([g, t]) => `<button data-way="${g}" aria-pressed="false">${t}</button>`).join('')}</div><input type="search" placeholder="red, print, calm…" aria-label="Find a design" autocomplete="off" spellcheck="false"><button class="any" data-do="surprise">Surprise me</button></div>
    <nav class="strip" aria-label="Designs">${designs.map((d, i) => swatch(d, '', !i)).join('')}</nav>
  </div>
  <div class="told">
    <p class="now" aria-live="polite"><b>${first.title}</b><span>${esc(first.about)}</span></p>
    <div class="scenes" role="group" aria-label="What Vampi shows">${SCENES.map(([id, t], i) => `<button data-scene="${id}" aria-pressed="${!i}">${t}</button>`).join('')}</div>
    <button class="solid" data-do="copy-style">Copy style</button>
  </div>
  <div class="frames">
    <figure class="far"><figcaption>On a computer</figcaption><div class="glass" data-screen="wide">${pic(FIRST, 'home', false, true)}<button class="touch" aria-label="Use Vampi live, as on a computer"><span>Use it live</span></button></div></figure>
    <figure class="near"><figcaption>On a phone, same data</figcaption><div class="glass tall" data-screen="phone">${pic(FIRST, 'home', true, true)}<button class="touch" aria-label="Use Vampi live, as on a phone"><span>Use it live</span></button></div></figure>
  </div>
</section>
</main>
${foot('')}
<div class="dock" hidden><button data-do="back" aria-label="The design before">‹</button><a class="at" href="#main">${first.title}</a><button data-do="on" aria-label="The next design">›</button><button data-do="surprise">Surprise me</button></div>
</body>
</html>`)

write('base.css', small(text('base.css')))
for (const f of ['site.js', 'live.js', 'arrive.js', ...fs.readdirSync(page('arrive')).map(f => `arrive/${f}`)]) write(f, text(f))
console.log(`${designs.length} designs, ${designs.filter(d => d.composed).length} with a composition of their own`)
