// Rules of the board games by their known counts, and every puzzle solved again by another way.
import { inside, page, is, about } from './tools.mjs'
const range = n => Array.from({ length: n }, (_, i) => i)

about('chess-for-two', id => { // positions after so many half moves, as every chess program is tested
  const { FIRST, legal, play, inCheck, anyMove, written } = inside(id, 'FIRST', 'legal', 'play', 'inCheck', 'anyMove', 'written')
  const read = (fen, turn, castle, ep = -1) => ({ b: fen.split('/').flatMap(r => [...r].flatMap(c => /\d/.test(c) ? Array(+c).fill('') : [c])), turn, castle, ep, half: 0 })
  const count = (s, d) => { let n = 0; for (let i = 0; i < 64; i++) for (const to of legal(s, i)) { const last = s.b[i].toLowerCase() === 'p' && (to < 8 || to > 55); for (const promo of last ? ['q', 'r', 'b', 'n'] : [undefined]) n += d === 1 ? 1 : count(play(s, { from: i, to, promo }), d - 1) } return n }
  is('from the start', [1, 2, 3].map(d => count(FIRST, d)), [20, 400, 8902])
  is('castling, pins and en passant', [1, 2].map(d => count(read('r3k2r/p1ppqpb1/bn2pnp1/3PN3/1p2P3/2N2Q1p/PPPBBPPP/R3K2R', 'w', 'KQkq'), d)), [48, 2039])
  is('an end game', [1, 2, 3].map(d => count(read('8/2p5/3p4/KP5r/1R3p1k/8/4P1P1/8', 'w', ''), d)), [14, 191, 2812]); is('promotions', [1, 2].map(d => count(read('r3k2r/Pppp1ppp/1b3nbN/nP6/BBP1P3/q4N2/Pp1P2PP/R2Q1RK1', 'w', 'kq'), d)), [6, 264])
  const sq = n => 'abcdefgh'.indexOf(n[0]) + (8 - n[1]) * 8; let s = FIRST, said = ''; for (const [a, b] of [['f2', 'f3'], ['e7', 'e5'], ['g2', 'g4'], ['d8', 'h4']]) { const m = { from: sq(a), to: sq(b) }, t = play(s, m); said = written(s, m, t); s = t } is('the fool’s mate', [said, inCheck(s.b, 'w'), anyMove(s)], ['Qh4#', true, false])
})
about('draughts-table', id => { // English draughts; the numbers of the literature
  const { START, movesOf, step } = inside(id, 'START', 'movesOf', 'step'), turns = (b, who) => { const out = [], go = (x, from) => { for (const m of movesOf(x, who, from)) { const r = step(x, m); if (r.more >= 0) go(r.b, r.more); else out.push(r.b) } }; go(b, -1); return out }
  const count = (b, who, d) => { const l = turns(b, who); return d === 1 ? l.length : l.reduce((n, x) => n + count(x, 3 - who, d - 1), 0) }; is('turns', [1, 2, 3, 4, 5].map(d => count(START, 1, d)), [7, 49, 302, 1469, 7361])
})
about('turncoats', id => { const { START, movesOf, after } = inside(id, 'START', 'movesOf', 'after'), count = (b, w, d) => { const l = movesOf(b, w); return d === 1 ? l.length : l.reduce((n, i) => n + count(after(b, i, w), 3 - w, d - 1), 0) }; is('turns', [1, 2, 3, 4, 5].map(d => count(START, 1, d)), [4, 12, 56, 244, 1396]) })
about('leather-backgammon', id => {
  const { START, fresh, plays, pips } = inside(id, 'START', 'fresh', 'plays', 'pips'); is('167 pips each', [pips(fresh, 0), pips(fresh, 1)], [167, 167]); is('fifteen men each', [START.filter(n => n > 0).reduce((a, b) => a + b), START.filter(n => n < 0).reduce((a, b) => a + b)], [15, -15])
  const keys = (s, p, dice) => { const r = plays(s, p, dice); return [...(r instanceof Map ? r.values() : r)] }, bare = { b: Array(24).fill(0), bar: [0, 0], off: [0, 0] }
  is('positions after an opening 3-1', new Set(keys(fresh, 0, [3, 1]).map(x => (x.s ?? x).b.join())).size, 16)
  const one = { ...bare, b: bare.b.with(20, 1).with(8, -2), off: [14, 13] }, l = keys(one, 0, [6, 5]); is('two dice, one man', l.every(x => x.moves.length === 2 || x.moves[0][1] === 6), true)
  const either = { ...bare, b: bare.b.with(20, 1).with(9, -2), off: [14, 13] }; is('when only one die goes, it is the larger', keys(either, 0, [6, 5]).every(x => x.moves.length === 1 && x.moves[0][1] === 6), true)
})
about('four-in-line', id => { const { LINES } = inside(id, 'LINES'); is('rows of four on seven by six', LINES.length, 69) })
about('nine-stones', id => { const { MILLS, NEXT } = inside(id, 'MILLS', 'NEXT'); is('mills', MILLS.length, 16); is('ways between points', NEXT.reduce((n, l) => n + l.length, 0) / 2, 32); is('both ways', NEXT.every((l, i) => l.every(j => NEXT[j].includes(i))), true) })
about('clay-mancala', id => { const { START, sow } = inside(id, 'START', 'sow'), r = sow(START, 2, 1), b = r.b ?? r[0] ?? r; is('no seed is lost', b.reduce((a, c) => a + c, 0), 48); is('the third house ends in the store', b.slice(0, 7), [4, 4, 0, 5, 5, 5, 1]) })
about('go-nine', id => { const { place, count } = inside(id, 'place', 'count'); let b = Array(81).fill(0); for (const i of [1, 9]) b = b.with(i, 2); is('no suicide in the corner', place(b, 0, 1, 9), null); b = b.with(0, 1); const c = Array(81).fill(0).with(1, 1).with(0, 2), r = place(c, 9, 1, 9); is('a stone in the corner is taken', [r.took, r.b[0]], [1, 0]); is('an empty board counts for none', count(Array(81).fill(0), [], 9).white, 5.5) })

about('crate-yard', id => { // the fewest pushes, going through all places of crates and the part of the yard the truck can reach
  const { YARDS } = inside(id, 'YARDS'); YARDS.forEach(([least, map], k) => {
    if (least > 19) return
    const rows = map.split('|'), w = rows[0].length, all = rows.join(''), wall = i => all[i] === '#', marks = new Set(range(all.length).filter(i => '.+'.includes(all[i]))), boxes = range(all.length).filter(i => all[i] === 'o'), D = [1, -1, w, -w]
    const reach = (at, on) => { const s = new Set([at]), t = [at]; for (const i of t) for (const d of D) if (!wall(i + d) && !on.has(i + d) && !s.has(i + d)) { s.add(i + d); t.push(i + d) } return s }
    // squares from which a crate can still be brought to a mark
    const live = new Set(marks), t = [...marks]; for (const i of t) for (const d of D) { const from = i - d, back = from - d; if (all[from] && all[back] && !wall(from) && !wall(back) && !live.has(from)) { live.add(from); t.push(from) } }
    let edge = [[boxes, range(all.length).find(i => '@+'.includes(all[i]))]], seen = new Set(), got = -1
    for (let n = 0; edge.length && got < 0 && seen.size < 4e5; n++) { const next = []; for (const [bs, at] of edge) { const on = new Set(bs); if (bs.every(b => marks.has(b))) { got = n; break } const r = reach(at, on); for (const b of bs) for (const d of D) if (r.has(b - d) && live.has(b + d) && !on.has(b + d)) { const nb = bs.map(x => x === b ? b + d : x).sort((x, y) => x - y), key = nb.join() + '/' + Math.min(...reach(b, new Set(nb))); if (!seen.has(key)) { seen.add(key); next.push([nb, b]) } } } edge = next }
    is(`yard ${k + 1}`, got, least)
  })
})
about('ferry-deck', id => { // the fewest moves, by going through every place of the cars
  const { DECKS, cars } = inside(id, 'DECKS', 'cars'); DECKS.forEach(([least], n) => {
    const C = cars(n + 1), spots = (k, p) => range(C[k].l).map(q => C[k].v ? (p + q) * 6 + C[k].f : C[k].f * 6 + p + q); let edge = [C.map(c => c.p)], got = -1; const seen = new Set([edge[0].join()]); is(`deck ${n + 1}: no two cars in one place`, new Set(edge[0].flatMap((p, k) => spots(k, p))).size, C.reduce((a, c) => a + c.l, 0))
    for (let m = 0; edge.length && got < 0; m++) { const next = []; for (const at of edge) { if (at[0] === 4) { got = m; break } const full = Array(36).fill(false); at.forEach((p, k) => spots(k, p).forEach(i => { full[i] = true })); at.forEach((p, k) => { for (const d of [-1, 1]) for (let q = p + d; q >= 0 && q + C[k].l <= 6 && !full[spots(k, q)[d < 0 ? 0 : C[k].l - 1]]; q += d) { const x = at.with(k, q), key = x.join(); if (!seen.has(key)) { seen.add(key); next.push(x) } } }) } edge = next }
    is(`deck ${n + 1}`, got, least)
  })
})
about('word-stairs', id => { const { WORDS, STAIRS } = inside(id, 'WORDS', 'STAIRS'), W = typeof WORDS === 'string' ? WORDS.split(' ') : WORDS; is('all of four letters', W.every(w => w.length === 4), true); for (const [a, b, n] of STAIRS) { let edge = [a], d = 0; const seen = new Set(edge); while (edge.length && !edge.includes(b)) { d++; edge = W.filter(w => !seen.has(w) && edge.some(e => [...e].filter((c, i) => c !== w[i]).length === 1)); edge.forEach(w => seen.add(w)) } is(`${a} to ${b}`, edge.length ? d : null, n) } })
about('cross-stitch', id => { // each picture is the only one with its counts
  const { PICTURES, runs } = inside(id, 'PICTURES', 'runs'); for (const { name, rows } of PICTURES) {
    const n = rows[0].length, on = rows.map(r => [...r].map(c => +(c !== '.'))), across = on.map(r => runs(r).join()), down = range(n).map(x => runs(on.map(r => r[x]))), all = range(1 << n).map(m => range(n).map(x => m >> x & 1)), of = across.map(k => all.filter(l => runs(l).join() === k)); let found = 0
    const ok = (g, x) => { const c = g.map(l => l[x]), want = down[x]; let k = 0, run = 0; for (const v of c) if (v) { run++; if (run > (want[k] ?? 0)) return false } else if (run) { if (run !== want[k]) return false; k++; run = 0 } if (c.length === rows.length) return runs(c).join() === want.join(); const rest = want.slice(k).reduce((a, b) => a + b, 0) + Math.max(0, want.length - k - 1) - run; return rest <= rows.length - c.length }
    const go = g => { if (found > 1) return; if (g.length === rows.length) { found++; return } for (const l of of[g.length]) { const h = [...g, l]; if (range(n).every(x => ok(h, x))) go(h) } }; go([]); is(name, found, 1)
  }
})
about('keepers-logic', id => { // the clues written out as sums; each case must leave one answer, the page's own
  const { CASES } = inside(id, 'CASES'), P = [[0, 1, 2, 3]].flatMap(function all(l) { return l.length < 2 ? [l] : l.flatMap((x, i) => all(l.toSpliced(i, 1)).map(r => [x, ...r])) }), who = (p, x) => p.indexOf(x), wall = [
    (p, t) => t[2] === 3 && t[who(p, 3)] < t[3] && p[0] !== 1 && t[0] !== 1 && [1881, 1894, 1907, 1922][t[who(p, 2)]] - [1881, 1894, 1907, 1922][t[3]] === 13 && t[1] === 0 && p[3] !== 0,
    (p, t) => Math.abs(p[1] - p[who(t, 1)]) === 1 && [1, 3].includes(t[3]) && t[who(p, 3)] === 0 && p[2] === 0 && t[0] !== 2 && t[1] !== 2 && Math.abs(p[0] - p[2]) === 1,
    (p, t) => t[1] === 0 && p[1] === 0 && t[who(p, 1)] - t[0] === 1 && ![1, 2].includes(p[2]) && t[3] >= 2 && p[3] !== 3 && t[who(p, 3)] === 3,
    (p, t) => t[who(p, 1)] - t[who(p, 2)] === 1 && t[0] > t[3] && t[0] < t[2] && ![1, 3].includes(p[2]) && ![0, 3].includes(t[who(p, 3)]) && t[1] === 0]
  CASES.forEach((c, k) => { const l = P.flatMap(p => P.filter(t => wall[k](p, t)).map(t => p.map((v, i) => [v, t[i]]))); is(`${c.title}: answers`, l.length, 1); is(c.title, l[0], c.sol) })
})
about('letter-dial', id => { const { DIALS } = inside(id, 'DIALS'); for (const d of DIALS) for (const w of d.words.split(' ')) { const left = [...d.mid + d.ring]; is(`${w} from ${d.mid}${d.ring}`, w.includes(d.mid) && [...w].every(c => { const i = left.indexOf(c); if (i < 0) return false; left.splice(i, 1); return true }), true) } })
about('half-hour-crossword', id => { const { GRIDS } = inside(id, 'GRIDS'); GRIDS.forEach((g, k) => { const cut = l => l.flatMap(r => r.split('#').filter(w => w.length > 2)), cols = range(g.rows[0].length).map(x => g.rows.map(r => r[x]).join('')); is(`grid ${k + 1}: a clue for every word`, [g.across.length, g.down.length], [cut(g.rows).length, cut(cols).length]); is(`grid ${k + 1}: no loose pair of letters`, [...g.rows, ...cols].flatMap(r => r.split('#')).some(w => w.length === 2), false) }) })
about('twelve-fives', id => { // the answers do use each of the twelve pieces once
  const { BOXES, PIECES, cells } = inside(id, 'BOXES', 'PIECES', 'cells'), key = c => c.map(p => p.join()).join(' '); for (const [name, [w, h, s]] of Object.entries(BOXES)) { is(`${name} is full`, s.length, w * h); is(`${name} holds the twelve`, Object.keys(PIECES).every(k => { const at = range(s.length).filter(i => s[i] === k).map(i => [i % w, Math.floor(i / w)]), a = Math.min(...at.map(p => p[0])), b = Math.min(...at.map(p => p[1])), own = key(at.map(([x, y]) => [x - a, y - b]).sort((p, q) => p[1] - q[1] || p[0] - q[0])); return range(8).some(t => key(cells(k, t)) === own) }), true) }
})
about('seven-tans', id => { // every shape can be laid, found by trying
  const { SHAPES, TANS, spun, quarters } = inside(id, 'SHAPES', 'TANS', 'spun', 'quarters'), name = p => p.map(v => v.toFixed(2)).join()
  const lay = range(7).map(k => { const out = new Map(); for (const flip of [false, true]) for (let r = 0; r < 4; r++) { const l = spun({ k, r, flip }); for (let x = 0; x < 8; x++) for (let y = 0; y < 7; y++) { const m = l.map(([a, b]) => [a + x, b + y]); if (m.some(([a, b]) => a < 0 || b < 0 || a > 7 || b > 6)) continue; const q = quarters(m).map(name); out.set([...q].sort().join(' '), q) } } return [...out.values()] })
  for (const [n, , shape] of SHAPES) { const want = quarters(shape).map(name), set = new Set(want); is(`${n} is as large as the seven`, want.length, 32); const fit = lay.map(l => l.filter(q => q.length && q.every(x => set.has(x)))), go = (k, left) => k === 7 || fit[k].some(q => { if (!q.every(x => left.has(x))) return false; const rest = new Set(left); q.forEach(x => rest.delete(x)); return go(k + 1, rest) }); is(`${n} can be laid`, go(0, set), true) }
  void TANS
})
about('night-porter', id => { const { night, least, press } = inside(id, 'night', 'least', 'press'); for (const n of [1, 5, 12, 30]) { const r = night(n), on = r.on ?? r, l = least(on); is(`night ${n} goes dark`, l.reduce((s, i) => press(s, i), on).some(Boolean), false) } })
about('lacquer-rings', id => { const { nest, next } = inside(id, 'nest', 'next'); for (const n of [3, 4, 5, 6, 7]) { let p = nest(n).posts, k = 0; for (let m; (m = next(p, n)) && k < 999; k++) { const r = p[m[0]].at(-1); if (p[m[1]].at(-1) < r) throw Error('a large ring on a small one'); p = p.with(m[0], p[m[0]].slice(0, -1)).with(m[1], [...p[m[1]], r]) } is(`${n} rings`, k, 2 ** n - 1) } })
about('enamel-fifteen', id => { const { mixed } = inside(id, 'mixed'); for (const side of [3, 4, 5]) { let good = true; for (let k = 0; k < 40; k++) { const l = mixed(side).tiles, t = l.filter(Boolean), odd = t.reduce((n, v, i) => n + t.slice(i + 1).filter(u => u < v).length, 0), row = side - Math.floor(l.indexOf(0) / side); if ((side % 2 ? odd : odd + row + 1) % 2) good = false } is(`${side} by ${side} can always be put right`, good, true) } })
about('turned-pegs', id => { // the smaller boards can be won
  const { BOARDS } = inside(id, 'BOARDS'), at = (h, x, y) => h.findIndex(p => Math.abs(p.x - x) < 0.05 && Math.abs(p.y - y) < 0.05); for (const n of ['Pyramid', 'Triangle']) { const { holes: h, lines } = BOARDS[n], J = h.flatMap((p, i) => lines.flatMap(([a, b]) => [1, -1].map(s => [i, at(h, p.x + a * s, p.y + b * s), at(h, p.x + 2 * a * s, p.y + 2 * b * s)]))).filter(j => j[1] >= 0 && j[2] >= 0), seen = new Set(); let start = 0n; h.forEach((p, i) => { if (!p.open) start |= 1n << BigInt(i) }); const go = (s, left) => { if (left === 1) return true; if (seen.has(s) || seen.size > 6e5) return false; seen.add(s); return J.some(([a, b, c]) => s >> BigInt(a) & 1n && s >> BigInt(b) & 1n && !(s >> BigInt(c) & 1n) && go(s ^ (1n << BigInt(a) | 1n << BigInt(b) | 1n << BigInt(c)), left - 1)) }; is(`${n} can end with one peg`, go(start, h.filter(p => !p.open).length), true) }
})
about('nine-by-nine', id => { // one answer each, by another solver: fill the square with the fewest choices
  const { print } = inside(id, 'print'), many = c => { let best = -1, few = null; for (let i = 0; i < 81; i++) if (!c[i]) { const no = new Set(range(81).filter(j => j % 9 === i % 9 || Math.floor(j / 9) === Math.floor(i / 9) || Math.floor(j / 27) === Math.floor(i / 27) && Math.floor(j % 9 / 3) === Math.floor(i % 9 / 3)).map(j => c[j])), l = range(9).map(v => v + 1).filter(v => !no.has(v)); if (!few || l.length < few.length) { few = l; best = i } } if (best < 0) return 1; let n = 0; for (const v of few) { n += many(c.with(best, v)); if (n > 1) break } return n }
  for (const [s, l] of [[20261223, 'Gentle'], [20261224, 'Steady'], [20270229, 'Severe'], [7, 'Severe']]) { const p = print(s, l), g = p.given ?? p.cells ?? p; is(`${l} ${s}`, many([...g]), 1) }
})
about('five-towers', id => { const { plan, seen, lineOf } = inside(id, 'plan', 'seen', 'lineOf'); is('seen from the street', [seen([2, 1, 4, 3, 5]), seen([5, 4, 3, 2, 1]), seen([1, 2, 3, 4, 5])], [3, 1, 5]); for (const s of [5, 9, 77]) { const p = plan(4, s); let n = 0; const go = g => { if (n > 1) return; const i = g.length; if (i === 16) { if (p.looks.every((v, k) => !v || seen(lineOf(4, k).map(q => g[q])) === v)) n++; return } for (let v = 1; v < 5; v++) if (range(i).every(j => g[j] !== v || (j % 4 !== i % 4 && Math.floor(j / 4) !== Math.floor(i / 4)))) go([...g, v]) }; go([]); is(`plan ${s}`, n, 1) } })
about('false-coin', id => { // three weighings fixed beforehand tell all 24 cases apart, and the page reads each as a balance would
  // Each coin gets its own row of left, right and off, never the reverse of another's; the signs are tried until every weighing has four a side.
  const rows = range(27).map(n => [n % 3 - 1, Math.floor(n / 3) % 3 - 1, Math.floor(n / 9) - 1]).filter(v => v.find(x => x) === 1 && v.join() !== '1,1,1'), signs = range(4096).find(m => [0, 1, 2].every(k => rows.reduce((a, v, i) => a + v[k] * (m >> i & 1 ? 1 : -1), 0) === 0))
  const way = rows.map((v, i) => v.map(x => x * (signs >> i & 1 ? 1 : -1))), PLAN = [0, 1, 2].map(k => [-1, 1].map(s => range(12).filter(i => way[i][k] === s).map(i => 'ABCDEFGHIJKL'[i]).join('')))
  const none = Array(12).fill(0), read = (odd, heavy) => { const p = page(id, { state: { case: { odd, heavy, at: none, notes: none, log: [], end: '', tilt: null } } })
    return [p, PLAN.map(([l, r]) => { for (const c of l) p.press(`Coin ${c}`); for (const c of r) { p.press(`Coin ${c}`); p.press(`Coin ${c}`) } p.press('Weigh'); p.press('Clear pans') }) && [...p.says().matchAll(/\| ([<>=]) \|/g)].map(m => ({ '<': 'r', '>': 'l', '=': '0' })[m[1]]).join('')] }
  const want = (odd, heavy) => PLAN.map(([l, r]) => { const c = 'ABCDEFGHIJKL'[odd]; return l.includes(c) ? (heavy ? 'l' : 'r') : r.includes(c) ? (heavy ? 'r' : 'l') : '0' }).join('')
  const all = range(12).flatMap(o => [true, false].map(h => [o, h])); is('the pans', all.map(([o, h]) => read(o, h)[1]), all.map(([o, h]) => want(o, h)))
  is('no two cases look alike', new Set(all.map(([o, h]) => want(o, h))).size, 24)
})
about('wood-type-word', id => { const { proof, WORDS } = inside(id, 'proof', 'WORDS'); is('two of a letter, one in the word', proof('crane', 'eerie'), [0, 0, 1, 0, 2]); is('one in place, one elsewhere', proof('paper', 'poppy'), [2, 0, 2, 0, 0]); const W = typeof WORDS === 'string' ? WORDS.split(' ') : WORDS; is('five letters each, none twice', W.every(w => w.length === 5) && new Set(W).size === W.length, true) })
