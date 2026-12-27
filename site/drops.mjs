#!/usr/bin/env node
// What drops down, used with keys, a mouse and a finger: the letters, the colour and the design of an app, wide and on a phone. Then the
// open list in every design: can its rows be read, the chosen one and the one that is pointed at too?
//   node site/drops.mjs dist/site [--walk|--read] [--ids a,b]
import { readFileSync } from 'node:fs'
import { chromium } from '../lab/node_modules/playwright-core/index.mjs'
import { legible } from './legible.mjs'
import { serve } from './serve.mjs'

const args = process.argv.slice(2), has = k => args.includes(k), dir = args.find(a => !a.startsWith('--')) ?? 'dist/site', from = Date.now(), bad = [], s = await serve(dir), b = await chromium.launch({ channel: 'chrome' })
const ids = has('--ids') ? args[args.indexOf('--ids') + 1].split(',') : ['vampi', ...JSON.parse(readFileSync(`${dir}/designs.json`, 'utf8')).map(d => d[0])]

async function walk(shape) {
  const phone = shape === 'phone', c = await b.newContext({ viewport: phone ? { width: 390, height: 844 } : { width: 1280, height: 800 }, isMobile: phone, hasTouch: phone }), p = await c.newPage(), dev = await c.newCDPSession(p); let n = 0
  p.setDefaultTimeout(20_000); p.on('pageerror', e => bad.push(`${shape}: ${e.message}`))
  const is = (what, ok) => { n++; if (!ok) bad.push(`${shape}: ${what}`) }, wait = ms => p.waitForTimeout(ms), key = async (...l) => { for (const k of l) { await p.keyboard.press(k); await wait(40) } }, press = l => phone ? l.tap() : l.click()
  const state = () => p.evaluate(() => {
    const o = document.querySelector('.over:not([inert])'), panel = o?.querySelector('.panel'), r = panel?.getBoundingClientRect(), at = panel?.querySelector('.row.at'), l = panel?.querySelector('[role=listbox]'), a = document.activeElement, by = a.getAttribute('aria-activedescendant'), t = at?.getBoundingClientRect(), box = l?.getBoundingClientRect(), style = getComputedStyle(document.documentElement)
    return {
      open: !!o, over: o?.matches(':popover-open'), inside: !!r && r.left >= 0 && r.top >= 0 && r.right <= innerWidth + .5 && r.bottom <= innerHeight + .5, bottom: !!r && Math.abs(r.bottom - innerHeight) < 1, high: at?.offsetHeight, at: at && (at.querySelector('svg')?.getAttribute('aria-label') ?? at.querySelector('span').textContent),
      seen: !!t && t.top >= box.top - 1 && t.bottom <= box.bottom + 1, told: !!by && document.getElementById(by) === at && at?.getAttribute('role') === 'option', role: a.getAttribute('role'), focus: a.className || a.tagName, chosen: panel?.querySelectorAll('[aria-selected=true]').length, first: panel?.querySelector('[role=group]')?.ariaLabel, second: panel?.querySelector('[role=group] .row span')?.textContent,
      expanded: document.querySelectorAll('.drop[aria-expanded=true], .dot[aria-expanded=true]').length, head: getComputedStyle(document.querySelector('h1')).fontFamily, accent: style.getPropertyValue('--accent').trim(), y: scrollY, dialog: !!document.querySelector('dialog.view[open]'), hex: panel?.querySelector('.ends input')?.value,
    }
  })
  const drag = async (x, y, to, steps = 8, ms = 16) => {
    if (!phone) { await p.mouse.move(x, y); await p.mouse.down(); for (let i = 1; i <= steps; i++) await p.mouse.move(x + (to[0] - x) * i / steps, y + (to[1] - y) * i / steps); return p.mouse.up() }
    const t = (type, x, y) => dev.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] }); await t('touchStart', x, y); for (let i = 1; i <= steps; i++) { await t('touchMove', x + (to[0] - x) * i / steps, y + (to[1] - y) * i / steps); await wait(ms) } await t('touchEnd')
  }
  await p.goto(`${s.url}?design=blueprint&depth=4`, { waitUntil: 'load' }); await p.waitForSelector('.make .drop'); await wait(500)

  // The letters, with keys.
  const list = p.locator('.make .drop[aria-label=Letters]'), was = (await state()).head; await list.scrollIntoViewIfNeeded(); await list.focus(); await key('ArrowDown'); await wait(200); let t = await state()
  is('a list opens with the arrow, in the top layer', t.open && t.over && t.expanded === 1); is('it lies within the window', t.inside); is('the one that is worn is pointed at and marked, once', t.at === 'As they are' && t.chosen === 1); is('a screen reader is told which', t.told && t.role === 'combobox')
  await key('End'); await wait(700); t = await state(); is('End goes to the last, which is in view', t.at === 'Screen' && t.seen); is('what is pointed at is tried on the page', t.head.includes('m-terminal'))
  await key('Home'); is('Home goes to the first', (await state()).at === 'As they are'); await key('PageDown'); is('a page down goes on by more than one', !['As they are', 'Plain'].includes((await state()).at)); await key('Escape'); await wait(250); t = await state()
  is('Escape closes it, puts the letters back and gives the focus back', !t.open && t.head === was && t.focus === 'drop' && !t.expanded)
  await key('s'); await wait(250); t = await state(); is('a letter opens it at what starts with that', t.open && t.at === 'Soft'); await key('l'); is('more letters find more', (await state()).at === 'Slab'); await key('Enter'); await wait(700); t = await state(); is('Enter chooses', !t.open && t.head.includes('m-slab') && await list.textContent() === 'Slab' && t.focus === 'drop')
  await key(' '); await wait(200); is('Space opens it', (await state()).open); await key('Tab'); await wait(200); t = await state(); is('Tab leaves it for what comes next', !t.open && t.focus !== 'drop' && t.head.includes('m-slab'))
  // With a mouse or a finger.
  await press(list); await wait(250); t = await state(); is('a press opens it', t.open && t.at === 'Slab')
  // It slides in, which takes a busy machine longer.
  if (phone) { for (let i = 0; i < 40 && !t.bottom; i++) { await wait(50); t = await state() } is('it comes from below, with rows for a finger', t.bottom && t.high >= 44) } else { await p.locator('.row', { has: p.locator('svg[aria-label=Code]') }).hover(); await wait(600); t = await state(); is('a mouse over one tries it', t.at === 'Code' && t.head.includes('m-mono')); const y = t.y; await p.mouse.move(8, 400); await p.mouse.wheel(0, 500); await wait(150); is('the page behind stays', (await state()).y === y) }
  if (phone) { const q = await p.locator('.panel .says').boundingBox(); await drag(q.x + 150, q.y + 20, [q.x + 150, q.y + 220]); await wait(300); is('pushed down it goes', !(await state()).open); await press(list); await wait(250) }
  if (phone) await p.touchscreen.tap(200, 30); else await p.mouse.click(8, 400); await wait(300); t = await state(); is('a press beside it closes it and changes nothing', !t.open && t.head.includes('m-slab') && t.y >= 0)

  // A short one has no field: typing goes to what starts with it, and one further than the last is the first.
  await p.evaluate(async () => { const { drop } = await import(new URL('pick.js' + new URL(document.querySelector('script[type=module][src]').src).search, document.baseURI)), d = drop({ label: 'Short', value: 'Two', list: ['One', 'Two', 'Three', 'Four', 'Forty'].map(t => ({ value: t, title: t })) }); d.id = 'short'; document.querySelector('.make .set').append(d) })
  const short = p.locator('#short'); await short.focus(); await key('Enter'); await wait(250); t = await state(); is('a short list has no field', t.open && t.focus === 'drop' && t.at === 'Two'); await key('ArrowUp', 'ArrowUp'); is('up from the first is the last', (await state()).at === 'Forty'); await key('ArrowDown'); is('down from the last is the first', (await state()).at === 'One')
  await key('f'); is('a letter finds', (await state()).at === 'Four'); await key('f'); is('the same again finds the next', (await state()).at === 'Forty'); await wait(750); await key('t', 'h'); is('two letters find', (await state()).at === 'Three'); await key(' '); await wait(750); await key('Escape'); await wait(200)

  // A colour.
  const any = p.locator('.make .any').first(), old = (await state()).accent; await press(any); await wait(300); t = await state(); is('the colour opens', t.open && t.inside && t.expanded === 1)
  const q = await p.locator('.plane').boundingBox(); await drag(q.x + 20, q.y + 20, [q.x + q.width * .75, q.y + q.height * .3]); await wait(80); t = await state(); is('the page follows the colour', t.accent !== old && t.accent === t.hex)
  await p.locator('.hue').focus(); const before = t.accent; await key('End', 'ArrowLeft', 'ArrowLeft'); t = await state(); is('keys change the hue', t.accent !== before && t.accent === t.hex); await key('Escape'); await wait(250); t = await state(); is('Escape puts the colour back', !t.open && t.accent === old)
  await press(any); await wait(250); await p.locator('.ends input').fill('#2a9'); await key('Enter'); await wait(300); t = await state(); is('a number can be typed, and Enter keeps it', !t.open && t.accent === '#22aa99')
  await p.locator('.make .back').click(); await wait(300); t = await state(); is('all goes back to how it was', t.head === was && t.accent === old && await list.textContent() === 'As they are')

  // The design of an app, in its dialog.
  await p.goto(`${s.url}apps/`, { waitUntil: 'load' }); await wait(400); await press(p.locator('.card > a').first()); const pick = p.locator('dialog.view .drop'); await pick.waitFor(); await wait(400); await press(pick); await wait(300); t = await state()
  is('the designs open over the dialog', t.open && t.over && t.inside && t.dialog); is('on a computer the field has the focus, on a phone it waits', phone ? t.focus !== 'asked' : t.focus === 'asked')
  await p.keyboard.type('comi', { delay: 30 }); await wait(100); t = await state(); is('typing finds', t.at === 'Comic' && t.told && t.focus === 'asked'); await key('Escape'); await wait(250); t = await state(); is('Escape closes the list and not the dialog', !t.open && t.dialog)
  await press(pick); await wait(250); await press(p.locator('.row', { hasText: 'Broadsheet' })); await wait(400); is('a press chooses', await pick.textContent() === 'In Broadsheet' && p.url().includes('in=broadsheet'))
  await press(pick); await wait(300); t = await state(); is('what was used last stands first', t.first === 'Used last' && t.second === 'Broadsheet' && t.at === 'Broadsheet' && t.seen); await key('Escape')
  console.log(`What drops down does as it should (${shape}, ${n} things)`); await c.close()
}

async function read(some) {
  const c = await b.newContext({ viewport: { width: 760, height: 620 }, reducedMotion: 'reduce' }), p = await c.newPage(); let n = 0; p.on('pageerror', e => bad.push(e.message))
  for (const id of some) {
    await p.goto(`${s.url}?design=${id}`, { waitUntil: 'load' })
    // On a ground of the design, with nothing else beside it.
    await p.evaluate(async () => {
      const { drop } = await import(new URL('pick.js' + new URL(document.querySelector('script[type=module][src]').src).search, document.baseURI)), l = ['One', 'Two', 'Three', 'Four'].map((t, i) => ({ value: t, title: t, colors: ['#111111', '#eeeeee', '#c61b36'], group: i ? 'All designs' : 'Used last' }))
      const at = document.createElement('div'), d = drop({ label: 'Test', search: true, list: l, value: 'Two' }); at.className = 'make'; at.style.cssText = 'display:block;position:fixed;inset:0;z-index:50;margin:0;padding:60px;background:var(--ground)'; at.append(d); document.body.append(at)
      await d.known; await Promise.race([document.fonts.ready, new Promise(f => setTimeout(f, 2000))]); d.click(); await new Promise(f => setTimeout(f, 90)); document.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }))
      const field = document.querySelector('.asked'), says = document.createElement('p'); says.textContent = field.placeholder; says.style.color = getComputedStyle(field, '::placeholder').color; says.className = 'asked'; says.style.lineHeight = '36px'; field.after(says)
    })
    await p.waitForTimeout(60); const l = await p.evaluate(legible, [760, (await p.screenshot()).toString('base64'), '.over, .drop'])
    if (await p.locator('.row.at').count() !== 1) l.push('nothing is pointed at'); if (l.length) bad.push(`${id}: ${l.slice(0, 5).join(', ')}`); else n++
  }
  console.log(`${n} of ${some.length} lists can be read`); await c.close()
}
await Promise.all([...(has('--read') ? [] : [walk('wide'), walk('phone')]), ...(has('--walk') ? [] : [0, 1].map(i => read(ids.filter((_, k) => k % 2 === i))))])
await b.close(); s.close()
if (bad.length) { console.error(bad.slice(0, 60).join('\n')); process.exit(1) }
console.log(`What drops down is as it should be. ${((Date.now() - from) / 1000).toFixed(0)} s`); process.exit(0)
