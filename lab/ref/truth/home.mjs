// The house: paint, cloth, tiles, wood, water, cats, and which week it is.
import { inside, page, is, says, about } from './tools.mjs'
about('wall-paint', id => { const { tinsFor } = inside(id, 'tinsFor'), sum = l => l.reduce((a, b) => a + b, 0); for (let l = .1; l < 60; l += .37) if (sum(tinsFor(l)) < l - 1e-6) is(`${l} litres are covered`, sum(tinsFor(l)), l); is('one big tin, not five small ones', tinsFor(9.9), [10]); is('five and a half', sum(tinsFor(5.5)), 6); is('none', tinsFor(0), []); is('never many', Math.max(...Array.from({ length: 99 }, (_, i) => tinsFor(i / 10 + .1).length)) <= 4, true) })
about('curtain-cloth', id => says('four drops of the pattern', page(id), `Cut 4 lengths of ${(Math.ceil((235 + 15 + 8) / 32) * 32 / 100).toFixed(2)} m`))
about('tile-floor', id => { const p = page(id), pitch = 20.3, over = len => { const n = Math.floor(len / pitch), rest = len - n * pitch; let k = n, first = rest / 2; return first < pitch * .3 ? n + 1 : n + 2 }, all = over(230) * over(180); says('tiles', p, `${Math.ceil(all * 1.08)} tiles`); says('boxes', p, `${Math.ceil(Math.ceil(all * 1.08) / 25)} boxes`) })
about('fed-the-cat', id => { const p = page(id); is('two meals a day for two weeks', p.has('missed') && p.has('Not yet'), false) })
about('firewood-stack', id => { const { samples } = inside(id, 'samples'); is('the date of the last fire is kept as a date', typeof page(id, { state: { last: '2027-03-01' } }).says(), 'string'); says('and not as so many days from today', page(id, { state: { last: '2027-03-01' } }), '1 March') })
about('sun-on-the-floor', id => { const r = Math.PI / 180, high = Math.asin(Math.sin(51 * r) * Math.sin(-23.44 * r) + Math.cos(51 * r) * Math.cos(23.44 * r) * Math.cos(15 * r)) / r; says('eleven in December, 51 north', page(id), `The sun stands ${Math.round(high)}° high`) })
about('guest-room', id => { const p = page(id); says('nights', p, '4 nights'); says('days', p, 'In 3 days') })
about('chore-wheel', id => says('the week starts on Monday', page(id), 'From 21 December'))
about('meter-dials', id => { const p = page(id), a = 283 / 23; says('a day', p, `€${(a * .29).toFixed(2)}`) })
about('rain-barrel', id => says('5 mm on 24 m²', page(id), `${Math.round(5 * 24 * .9)} l in`))
about('bins-tonight', id => says('tomorrow is Thursday', page(id), 'They are emptied on Thursday, 24 December'))
about('seed-tray', id => says('33 of 40', page(id), `${Math.round(33 / 40 * 100)}%`))
