// The arcade: hands and dice scored against the known odds, and games that must be winnable, played by a simple player.
import { inside, page, is, about } from './tools.mjs'
const range = n => Array.from({ length: n }, (_, i) => i)
// Runs through every hand of five cards of 52 is too slow; the 1,287 hands of one suit and a fair sample do.
const five = (n, f) => { for (let a = 0; a < n; a++) for (let b = a + 1; b < n; b++) for (let c = b + 1; c < n; c++) for (let d = c + 1; d < n; d++) for (let e = d + 1; e < n; e++) f([a, b, c, d, e]) }

about('poker-squares', id => { // one card in each rank of 24 cards: the known counts for a pack of six ranks, C(24,5) = 42,504
  const { hand } = inside(id, 'hand'), n = {}, deck = [0, 1, 2, 3].flatMap(s => range(6).map(r => s * 13 + r + 7)); five(24, l => { const k = hand(l.map(i => deck[i]))[0] || 'nothing'; n[k] = (n[k] ?? 0) + 1 })
  is('every hand of the six high ranks', [n['Royal flush'], n['Straight flush'], n['Four alike'], n['Full house'], n.Flush, n.Straight, n['Three alike'], n['Two pairs'], n.Pair], [4, 4, 120, 720, 16, 2040, 6 * 4 * 10 * 16, 15 * 36 * 16, 6 * 6 * 10 * 64])
  is('ace to five is a straight', hand([12, 13, 27, 41, 3])[0], 'Straight'); is('queen, king, ace, two, three is not', hand([10, 24, 12, 13, 27])[0], ''); is('four cards are no straight', hand([0, 14, 28, 42, null])[0], '')
})
about('twenty-one-table', id => { const { total, natural } = inside(id, 'total', 'natural'); is('hands', [[0, 12], [0, 0], [0, 5, 9], [9, 10, 1], [0, 0, 8], [4, 0, 0, 0, 0]].map(l => total(l).n), [21, 12, 17, 22, 21, 19]); is('an ace and a king', natural([0, 12]), true); is('seven, seven, seven is no natural', natural([6, 6, 6]), false) })
about('poker-dice-hall', id => { // the odds of five poker dice, of 7,776
  const { hand } = inside(id, 'hand'), n = {}; for (let i = 0; i < 7776; i++) { const d = range(5).map(k => Math.floor(i / 6 ** k) % 6), t = hand(d).order[0]; n[t] = (n[t] ?? 0) + 1 } is('all throws', range(8).map(k => n[k]), [240 * 2, 3600, 1800, 1200, 240, 300, 150, 6])
})
about('ten-thousand', id => { const { worth, best } = inside(id, 'worth', 'best'); for (const [d, v] of [[[1], 100], [[5, 5], 100], [[2, 2, 2], 200], [[1, 1, 1], 1000], [[1, 1, 1, 1], 2000], [[6, 6, 6, 6, 6], 2400], [[1, 2, 3, 4, 5, 6], 1500], [[2, 2, 3, 3, 4, 4], 1500], [[2, 3], 0], [[1, 1, 1, 5, 5, 2], 0], [[4, 4, 4, 1, 5], 550]]) is(d.join(' '), worth(d), v); is('the best of 1 1 1 5 2 3', best([1, 1, 1, 5, 2, 3])[0], 1050)
  let bust = 0; for (let i = 0; i < 46656; i++) if (!best(range(6).map(k => 1 + Math.floor(i / 6 ** k) % 6))) bust++; is('a throw of six is worth nothing 1,080 times in 46,656', bust, 1080) })
about('pennant-dice', id => { const { LINES } = inside(id, 'LINES'), n = LINES.map(() => 0); for (let i = 0; i < 7776; i++) { const d = range(5).map(k => 1 + Math.floor(i / 6 ** k) % 6); LINES.forEach((l, k) => { if (l[2](d)) n[k]++ }) } is('how often each line scores', n.slice(6, 12), [1656, 156, 300, 1200, 240, 6]) })
about('bluff-dice', id => { const { odds, higher, count } = inside(id, 'odds', 'higher', 'count'); is('one of three', odds(1, 3), 1 - (2 / 3) ** 3, 1e-9); is('all of three', odds(3, 3), 1 / 27, 1e-9); is('ones count for all', count([[1, 4, 4], [4, 2]], 4), 4); is('a bid must rise', [higher([3, 4], [3, 3]), higher([3, 3], [3, 3]), higher([4, 1], [3, 6])], [true, false, true]) })
about('hearts-four', id => { const { cost, may } = inside(id, 'cost', 'may'); is('26 points in a pack', range(52).reduce((s, c) => s + cost(c), 0), 26); const g = (hands, trick, broken = false) => ({ hands, trick: trick.map(c => ({ c, by: 0 })), broken, lead: 0, who: 0 }); is('the two of clubs opens', may(g([range(13)], []), 0), [0]); is('one follows suit', may(g([[1, 2, 40, 41]], [5]), 0), [1, 2]); is('hearts stay in until broken', may(g([[14, 40, 41]], []), 0), [14]) })
about('klondike-felt', id => { const { deal } = inside(id, 'deal'), g = deal(false), all = [...g.cols.flat().map(x => x.c), ...g.stock]; is('all 52, once', [all.length, new Set(all).size, g.stock.length], [52, 52, 24]) })
about('spider-ledger', id => { const { deal } = inside(id, 'deal'), g = deal(2); is('54 laid out, 50 in the stock', [g.cols.flat().length, g.stock.length], [54, 50]); const n = {}; for (const c of [...g.cols.flat(), ...g.stock]) n[c.s * 13 + c.r] = (n[c.s * 13 + c.r] ?? 0) + 1; is('each card four times', [Object.keys(n).length, new Set(Object.values(n)).size, n[0]], [26, 1, 4]) })
about('calculation-patience', id => { const { due, deal } = inside(id, 'due', 'deal'); is('the four rows count by one, two, three and four', range(4).map(k => range(13).map(n => due(k, n)).join(' ')), ['1 2 3 4 5 6 7 8 9 10 11 12 0', '2 4 6 8 10 12 1 3 5 7 9 11 0', '3 6 9 12 2 5 8 11 1 4 7 10 0', '4 8 12 3 7 11 2 6 10 1 5 9 0']); is('48 cards are left', deal().stock.length, 48) })
about('crazy-eights', id => { const { deal, cost } = inside(id, 'deal', 'cost'), g = deal(); is('three times seven, one up, thirty left', [g.hands.map(h => h.length), g.heap.length, g.deck.length], [[7, 7, 7], 1, 30]); is('what is left in the hand', [cost(7), cost(0), cost(12), cost(4)], [20, 1, 10, 5]) })
about('typebar-race', id => { const { wpmOf } = inside(id, 'wpmOf'); is('300 strokes in a minute are 60 words', wpmOf(300, 60000), 60) })
about('five-lamps', id => { const { middle } = inside(id, 'middle'); is('of an odd number', middle([300, 210, 250]), 250); is('of an even one', middle([200, 300, 220, 260]), 240) })
about('floorplan-heist', id => { const { PLANS, open, way } = inside(id, 'PLANS', 'open', 'way'); PLANS.forEach((p, k) => { const g = open(k); is(`${p.name}: every work can be reached`, g.works.every(w => way(g.m, g.door, w).at(-1).join() === w.join()), true); is(`${p.name}: guards can walk their round`, g.guards.every(o => o.stops.every(s => way(g.m, o.p, s).at(-1).join() === s.join())), true) }) })

about('emberdeck', id => { // a player who only looks at the next blow
  const { begin, play, rest, meet, CARDS, next } = inside(id, 'begin', 'play', 'rest', 'meet', 'CARDS', 'next'), rank = 'fan brand wild ring hearth smoke bank flare melt blaze twin stoke ash'.split(' '); let wins = 0
  for (let k = 0; k < 60; k++) { let g = begin(); for (let guard = 0; g.state !== 'over' && guard < 3000; guard++) {
    if (g.state === 'pick') { const c = [...g.offer].sort((a, b) => rank.indexOf(a) - rank.indexOf(b))[0]; g = rank.indexOf(c) < 10 && g.life > 18 ? meet({ ...g, fight: g.fight + 1, deck: [...g.deck, c] }) : meet({ ...g, fight: g.fight + 1, life: Math.min(g.max, g.life + 14) }); continue }
    const [a, v] = next(g.foe), hurt = a === 'hit' || a === 'twice' ? (v + g.foe.grow) * (a === 'twice' ? 2 : 1) : 0, need = Math.max(0, hurt - g.wall); let b = null, top = 0
    g.hand.forEach((c, i) => { const [, price, f] = CARDS[c[0]]; if (price > g.warm) return; const dmg = f.hit ? Math.max(0, (f.hit + (f.melt ? g.foe.burn : 0)) * (f.times ?? 1) - g.foe.wall) : 0, val = ((dmg >= g.foe.life ? 99 : 0) + dmg + (f.burn ? f.burn * 3.2 : 0) + (f.fan ? g.foe.burn * 3 : 0) + (f.wall ? Math.min(need, f.wall) * 1.5 : 0) + (f.heal && g.life < g.max ? 3 : 0) + (f.draw ? 2 : 0) + (f.warm ? 3 : 0)) / Math.max(0.5, price); if (val > top) { top = val; b = i } })
    g = b === null ? rest(g) : play(g, b) } if (g.home) wins++ }
  is(`it can be won and lost, ${wins} of 60`, wins > 5 && wins < 55, true)
})
about('nine-floors', id => { // a player who rests, fights what stands beside, and walks to the nearest thing
  const F = inside(id, 'begin', 'turn', 'drink', 'DIRS', 'N'), N = F.N; let wins = 0, shut = 0
  const path = (n, to) => { const s = n.me[1] * N + n.me[0], t = to[1] * N + to[0], from = { [s]: null }, q = [s]; for (const c of q) { if (c === t) break; for (const [d, [a, b]] of Object.entries(F.DIRS)) { const m = c + a + b * N; if (n.wall[m] || m in from) continue; from[m] = [c, d]; q.push(m) } } if (!(t in from)) return null; let c = t, d = null; while (from[c]) [c, d] = from[c]; return d }
  for (let k = 0; k < 12; k++) { const n = F.begin(); for (let guard = 1; n.state === 'play' && guard < 6000; guard++) {
    const far = f => Math.abs(f.x - n.me[0]) + Math.abs(f.y - n.me[1]), near = n.foes.filter(f => far(f) === 1).sort((a, b) => a.hp - b.hp), close = n.foes.some(f => far(f) < 5)
    if (n.hp <= (near.length ? 9 : 0) && n.flasks) { F.drink(n); continue } if (near.length) { const f = near[0]; F.turn(n, Object.entries(F.DIRS).find(([, v]) => v[0] === f.x - n.me[0] && v[1] === f.y - n.me[1])[0]); continue }
    if (!close && n.hp < n.max) { F.turn(n, null); continue } if (close) { F.turn(n, null); if (guard % 7) continue }
    const t = n.things.find(q => q.k !== '>' && q.k !== '&') ?? n.things[0], d = path(n, [t.x, t.y]); if (!d) { shut++; break } F.turn(n, d) } if (n.state === 'won') wins++ }
  is(`it can be won, ${wins} of 12`, wins > 1, true); is('there is always a way', shut, 0)
})
void page
