// The shop: codes, margins, parcels, tins and trays, each reckoned a second time.
import { inside, page, is, says, about } from './tools.mjs'
const near = (what, p, re, right, by = 0) => { const m = p.says().match(re); is(what, m ? Number(m[1].replace(/[, ]/g, '')) : null, right, by) }

about('barcode-bench', id => { // the standard's own example, and codes read back from their bars
  const { check, bits, L, R, G, PARITY } = inside(id, 'check', 'bits', 'L', 'R', 'G', 'PARITY')
  for (const [d, c] of [['400638133393', 1], ['978020137962', 4], ['629104150021', 3], ['000000000000', 0], ['590123412345', 7]]) is(`the check digit of ${d}`, check(d), c)
  const b = bits('5901234123457'); is('95 modules', b.length, 95); is('guards', [b.slice(0, 3), b.slice(45, 50), b.slice(92)], ['101', '01010', '101'])
  let own = '', side = ''; for (let i = 0; i < 6; i++) { const m = b.slice(3 + i * 7, 10 + i * 7); side += L.includes(m) ? 'L' : 'G'; own += (L.includes(m) ? L : G).indexOf(m) } for (let i = 0; i < 6; i++) own += R.indexOf(b.slice(50 + i * 7, 57 + i * 7)); is('read back', PARITY.indexOf(side) + own, '5901234123457')
  is('no two marks are one', new Set([...L, ...G, ...R]).size, 30)
})
about('ring-sizer', id => { // ISO 8653: the size is the way round in mm; US sizes step 0.8128 mm across
  const { us, work } = inside(id, 'us', 'work'); for (const s of [47, 49.3, 52, 54, 57, 60, 62.8, 67]) is(`US size of ${s}`, us(s), Math.round(((s / Math.PI - 11.63) / 0.8128) * 2) / 2, 0.51)
  is('across a 54', work({ size: 54, metal: 'yellow', wide: 3.5, thick: 1.6, stone: 0, words: '' }).d, 17.19, 0.01); is('a 6.5 mm brilliant is a carat', work({ size: 54, metal: 'yellow', wide: 3, thick: 1, stone: 6.5, words: '' }).carat, 1, 0.03)
})
about('margin-ladder', id => { const net = 49 / 1.21; near('what stays of the price before tax', page(id), /\| ([\d]+)% \| of the price/, (net - 49 * 0.02 - 1.8 - 14.2) / net * 100, 1.6); const { priceFor } = inside(id, 'priceFor'), g = { off: 0, vat: 25, fee: 0, freight: 0, buy: 40 }; is('half stays at', priceFor(g, 50), 40 / 0.5 * 1.25, 5) })
about('markdown-plan', id => { // each step tried again without the page's rule that cuts only deepen
  const { play, best } = inside(id, 'play', 'best'), l = { stock: 62, price: 180, cost: 74, pace: 5, pull: 2 }, worth = c => { const r = play(l, c); return r.cash + r.left * l.cost * 0.2 }, b = worth(best(l)); let top = 0; for (let a = 0; a <= 70; a += 5) for (let c = a; c <= 70; c += 5) for (let d = c; d <= 70; d += 5) top = Math.max(top, worth([a, c, d])); is('nothing beats the best', b >= top - 0.02, true)
  is('nothing is sold twice', play({ ...l, pace: 999 }, [0, 0, 0]).left, 0)
})
about('gift-wrap', id => { const { sheet, ribbon } = inside(id, 'sheet', 'ribbon'), g = { l: 24, w: 18, h: 16 }; is('round the box and an overlap', sheet(g).cut, 2 * (18 + 16) + 3); is('over the ends', sheet(g).across, 24 + 16 * 1.5); is('ribbon both ways and a bow', ribbon(g), 2 * 24 + 2 * 18 + 4 * 16 + 60) })
about('fabric-bolts', id => says('2 m at 28', page(id), '€56.00'))
about('deli-scale', id => { const p = page(id); says('250 g at 16.90', p, '€4.23'); says('146 g at 28', p, '€4.09'); says('the slip adds up', p, '€11.69') })
about('parcel-label', id => { const { price, bulk } = inside(id, 'price', 'bulk'), p = { kg: 1.4, l: 30, w: 22, h: 12 }; is('litres over five', bulk(p), 30 * 22 * 12 / 5000, 1e-9); is('two begun kilos', price(p, 'Tracked'), 6.8 + 2 * 0.95, 1e-9) })
about('paint-counter', id => { const { tins, hex, f } = inside(id, 'tins', 'hex', 'f'); for (const n of [0.5, 1.2, 3.3, 4.8, 7, 12, 26]) { let least = 1e9; for (let a = 0; a < 5; a++) for (let b = 0; b < 7; b++) for (let c = 0; c < 12; c++) for (let d = 0; d < 28; d++) if (a * 10 + b * 5 + c * 2.5 + d >= n) least = Math.min(least, a * 118 + b * 68 + c * 39 + d * 19); is(`the cheapest tins for ${n} l`, tins(n).sum, least) } is('pure red', hex({ h: 0, s: 100, l: 50 }), '#ff0000'); is('pure blue', hex({ h: 240, s: 100, l: 50 }), '#0000ff') })
about('delivery-rounds', id => { // all 720 rounds
  const { drive, better, samples } = inside(id, 'drive', 'better', 'samples'), S = samples['./stops'].map((s, i) => ({ id: 's' + (i + 1), ...s })), all = l => l.length < 2 ? [l] : l.flatMap((x, i) => all(l.toSpliced(i, 1)).map(r => [x, ...r])), cost = l => { const r = drive(l, 470); return r.late * 20 + r.road }
  is('its better order is near the best', cost(better(S, 470)), Math.min(...all(S).map(cost)), 4)
})
about('reorder-line', id => { const { wise } = inside(id, 'wise'); is('3.1 a day for 4 days and a quarter', wise({ day: 3.1, lead: 4 }), 16) })
about('boat-hire', id => says('the fourteen days begin today', page(id), 'W | 23'))
about('campaign-funnel', id => near('45, 12 and 9 in a hundred', page(id), /\| (\d+) \| 9% of those/, Math.floor(5010 * 0.45 * 0.12 * 0.09), 1))
