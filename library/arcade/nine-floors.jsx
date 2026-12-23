export const page = { title: 'Nine Floors', icon: 'flame', about: 'Down by candle to the bottom of a tower', style: {
  dark: true, colors: { bg: '#0d0b0a', surface: '#1a1614', raised: '#292220', line: '#40352f', text: '#f4e6d2', muted: '#a8937c', accent: '#ff9d3c', onAccent: '#241000', bad: '#ff6f5e' },
  fonts: { body: 'type', title: 'type' }, radius: { control: 2, card: 2 } } }

const N = 23, DIRS = { left: [-1, 0], right: [1, 0], up: [0, -1], down: [0, 1] }, rnd = n => Math.floor(Math.random() * n)
// letter, name, life, bite, first floor, worth
const FOES = [['r', 'rat', 3, 1, 0], ['b', 'bat', 3, 2, 1], ['s', 'sentry', 9, 3, 2], ['w', 'wolf', 8, 4, 3], ['k', 'knight', 16, 4, 5], ['m', 'mage', 9, 6, 6], ['T', 'the Tenant', 48, 7, 9]]
const THINGS = { '!': ['a flask', '#e2584d'], '/': ['a better blade', '#dfe6ea'], ')': ['a better shield', '#c79a5b'], '*': ['a candle', '#ffd27a'], '>': ['stairs', '#f4e6d2'], '&': ['the lamp', '#ffe9a8'] }
function dig(floor) {
  const wall = Array(N * N).fill(1), rooms = [], open = (x, y) => { wall[y * N + x] = 0 }
  for (let i = 0; i < 90 && rooms.length < 7; i++) { const w = 3 + rnd(4), h = 3 + rnd(3), x = 1 + rnd(N - w - 2), y = 1 + rnd(N - h - 2); if (rooms.some(r => x < r.x + r.w + 1 && r.x < x + w + 1 && y < r.y + r.h + 1 && r.y < y + h + 1)) continue; rooms.push({ x, y, w, h, c: [x + (w >> 1), y + (h >> 1)] }); for (let a = x; a < x + w; a++) for (let b = y; b < y + h; b++) open(a, b) }
  for (let i = 1; i < rooms.length; i++) { let [x, y] = rooms[i - 1].c; const [a, b] = rooms[i].c, flat = rnd(2); const go = f => { while (f ? x !== a : y !== b) { if (f) x += Math.sign(a - x); else y += Math.sign(b - y); open(x, y) } }; go(flat); go(!flat) }
  const used = {}, spot = (from = 1) => { for (let k = 0; k < 60; k++) { const r = rooms[Math.min(rooms.length - 1, from + rnd(rooms.length - from))], x = r.x + rnd(r.w), y = r.y + rnd(r.h); if (!used[[x, y]]) { used[[x, y]] = 1; return [x, y] } } return rooms.at(-1).c }
  const me = rooms[0].c, end = rooms.at(-1).c; used[me] = used[end] = 1
  const things = [[end, floor === 9 ? '&' : '>'], [spot(), floor % 2 ? '!' : '*'], ...(floor % 2 ? [[spot(), '/']] : [[spot(), ')']]), ...(floor > 4 ? [[spot(), '!']] : [])].map(([p, k]) => ({ x: p[0], y: p[1], k }))
  const pool = FOES.filter(f => f[4] < floor && f[0] !== 'T').slice(-4), foes = Array.from({ length: 4 + Math.floor(floor * 0.9) }, () => { const f = pool[rnd(pool.length)], [x, y] = spot(); return { x, y, k: f[0], hp: f[2] } })
  if (floor === 9) foes.push({ x: end[0], y: end[1] - 1, k: 'T', hp: 48 })
  return { floor, wall, me, things, foes, seen: Array(N * N).fill(0) }
}
const kind = k => FOES.find(f => f[0] === k)
// What the candle shows: a line to every cell within reach, stopped by walls.
function look(n) {
  const [mx, my] = n.me, r = n.light > 60 ? 6 : n.light > 0 ? 4 : 2, lit = {}, seen = n.seen.slice()
  for (let i = 0; i < 40; i++) { const a = i * Math.PI / 20, dx = Math.cos(a) * 0.5, dy = Math.sin(a) * 0.5; let x = mx + 0.5, y = my + 0.5; for (let k = 0; k < r * 2; k++) { x += dx; y += dy; const c = Math.floor(y) * N + Math.floor(x); lit[c] = Math.hypot(x - mx - 0.5, y - my - 0.5) / r; seen[c] = 1; if (n.wall[c]) break } }
  lit[my * N + mx] = 0; seen[my * N + mx] = 1; n.lit = lit; n.seen = seen
}
const enter = (n, floor) => { Object.assign(n, dig(floor)); look(n) }
function begin() { const n = { hp: 20, max: 20, blade: 2, shield: 0, light: 170, flasks: 1, slain: 0, turns: 0, log: ['The door shuts behind you.'], state: 'play' }; enter(n, 1); return n }
const tell = (n, s) => { n.log = [s, ...n.log].slice(0, 5) }
const at = (n, x, y) => n.foes.find(f => f.x === x && f.y === y)

function turn(n, d) {
  if (n.state !== 'play') return
  n.foes = n.foes.map(f => ({ ...f })); const [x, y] = d ? [n.me[0] + DIRS[d][0], n.me[1] + DIRS[d][1]] : n.me
  if (d && n.wall[y * N + x]) return
  const foe = d && at(n, x, y)
  if (foe) { const hit = Math.max(1, n.blade + rnd(3) - 1), f = kind(foe.k); foe.hp -= hit; if (foe.hp <= 0) { n.foes = n.foes.filter(q => q !== foe); n.slain += 1; tell(n, `You kill the ${f[1].replace('the ', '')}.`) } else tell(n, `You strike the ${f[1].replace('the ', '')} for ${hit}.`) }
  else if (d) {
    n.me = [x, y]; const t = n.things.find(q => q.x === x && q.y === y)
    if (t) {
      if (t.k === '>') { n.hp = Math.min(n.max, n.hp + 3); enter(n, n.floor + 1); tell(n, `Floor ${n.floor}. ${['', '', 'It smells of rain.', 'Something howls.', 'The walls are warm.', 'Your steps come back to you.', 'Iron on stone.', 'Whispering, then not.', 'No sound at all.', 'Somebody has set a table.'][n.floor]}`); return }
      n.things = n.things.filter(q => q !== t); tell(n, t.k === '&' ? 'You take the lamp. It is still warm.' : `You find ${THINGS[t.k][0]}.`)
      if (t.k === '!') n.flasks += 1; if (t.k === '/') n.blade += 1; if (t.k === ')') { n.shield += 1; n.max += 2; n.hp += 2 } if (t.k === '*') n.light += 110; if (t.k === '&') { n.state = 'won'; look(n); return }
    }
  } else if (n.turns % 4 === 0 && n.hp < n.max) n.hp += 1
  n.turns += 1; n.light = Math.max(0, n.light - 1); if (n.light === 60) tell(n, 'The candle burns low.')
  look(n)
  for (const f of n.foes) {
    const dx = n.me[0] - f.x, dy = n.me[1] - f.y, far = Math.abs(dx) + Math.abs(dy)
    if (far === 1) { const q = kind(f.k), hit = Math.max(0, q[3] + rnd(3) - 1 - Math.floor(n.shield / 2)); n.hp -= hit; tell(n, hit ? `The ${q[1].replace('the ', '')} hurts you for ${hit}.` : `The ${q[1].replace('the ', '')} misses.`); if (n.hp <= 0) { n.hp = 0; n.state = 'dead'; n.by = q[1] } continue }
    if (n.lit[f.y * N + f.x] !== undefined) f.awake = 8
    const free = (a, b) => !n.wall[b * N + a] && !at(n, a, b) && !(a === n.me[0] && b === n.me[1])
    let tries = f.awake ? (Math.abs(dx) > Math.abs(dy) ? [[Math.sign(dx), 0], [0, Math.sign(dy)]] : [[0, Math.sign(dy)], [Math.sign(dx), 0]]) : rnd(3) ? [] : [Object.values(DIRS)[rnd(4)]]
    if (f.k === 'b' && rnd(2)) tries = [Object.values(DIRS)[rnd(4)]]
    f.awake = Math.max(0, (f.awake ?? 0) - 1); const s = tries.find(([a, b]) => (a || b) && free(f.x + a, f.y + b)); if (s) { f.x += s[0]; f.y += s[1] }
  }
}
const drink = n => { if (n.flasks && n.hp < n.max && n.state === 'play') { n.flasks -= 1; n.hp = Math.min(n.max, n.hp + 10); tell(n, 'You drink. It tastes of iron.'); turn(n, null) } }

export default function NineFloors() {
  const [g, setG] = useSaved('climb', null), [deep, setDeep] = useSaved('deepest', 0), small = screen.narrow
  const n = useMemo(() => g ?? begin(), [g]), act = f => { const c = { ...n }; f(c); setG(c); if (c.floor > deep) setDeep(c.floor) }
  const step = d => (n.state === 'play' ? act(c => turn(c, d)) : undefined)
  for (const d in DIRS) useKey(d, () => step(d)); useKey('space', () => step(null)); useKey('q', () => act(drink)); useKey('enter', () => n.state !== 'play' && setG(begin()))
  const VW = small ? 13 : 21, VH = small ? 17 : 19, s = Math.min((screen.width - (small ? 20 : 400)) / VW, (screen.height - (small ? 330 : 50)) / VH), ox = Math.max(0, Math.min(N - VW, n.me[0] - (VW >> 1))), oy = Math.max(0, Math.min(N - VH, n.me[1] - (VH >> 1)))
  const sets = useMemo(() => { const m = { wallNear: '', wallFar: '', wallOld: '', near: '', mid: '', far: '', old: '' }; for (let y = oy; y < oy + VH; y++) for (let x = ox; x < ox + VW; x++) { const c = y * N + x; if (!n.seen[c]) continue; const v = n.lit[c], d = `M${(x - ox) * 10} ${(y - oy) * 10}h10v10h-10z`; if (n.wall[c]) m[v === undefined ? 'wallOld' : v < 0.6 ? 'wallNear' : 'wallFar'] += d; else m[v === undefined ? 'old' : v < 0.34 ? 'near' : v < 0.7 ? 'mid' : 'far'] += d } return m }, [n, ox, oy])
  const put = (q, k, color, size = 9) => <Label key={k} x={(q.x - ox) * 10 + 5} y={(q.y - oy) * 10 + 8.1} anchor="center" size={size} font="type" weight={700} color={color}>{q.k}</Label>
  const inside = q => q.x >= ox && q.y >= oy && q.x < ox + VW && q.y < oy + VH, press = e => { if (n.state !== 'play') return setG(begin()); const dx = e.x / e.w * VW + ox - n.me[0] - 0.5, dy = e.y / e.h * VH + oy - n.me[1] - 0.5; step(Math.hypot(dx, dy) < 0.7 ? null : Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up') }
  const field = (
    <Draw w={VW * s} h={VH * s} view={[VW * 10, VH * 10]} bg="bg" onPress={press} label="Tower" cursor="pointer">
      {[['old', '#171310'], ['wallOld', '#241d19'], ['far', '#2c1f15'], ['mid', '#49301b'], ['near', '#6e4622'], ['wallFar', '#54402f'], ['wallNear', '#8c6541']].map(([k, c]) => <Path key={k} d={sets[k]} fill={c} stroke={c} strokeW={0.3} />)}
      {n.things.filter(q => n.seen[q.y * N + q.x] && inside(q)).map((q, i) => put(q, 't' + i, THINGS[q.k][1]))}
      {n.foes.filter(q => n.lit[q.y * N + q.x] !== undefined && inside(q)).map((q, i) => put(q, 'f' + i, q.k === 'T' ? '#ffffff' : '#ff8d7d', 10))}
      <Circle cx={(n.me[0] - ox) * 10 + 5} cy={(n.me[1] - oy) * 10 + 5} r={3.6} fill="#fff3d6" /><Circle cx={(n.me[0] - ox) * 10 + 5} cy={(n.me[1] - oy) * 10 + 5} r={5.6} stroke="#ffcf87" strokeW={0.6} opacity={0.7} />
      {n.state !== 'play' && <><Rect x={0} y={VH * 5 - 17} w={VW * 10} h={34} fill="#0d0b0a" opacity={0.93} /><Label x={VW * 5} y={VH * 5 - 1} anchor="center" size={small ? 9 : 11} font="type" color="text">{n.state === 'won' ? 'You carry the lamp up' : `Killed by ${n.by === 'the Tenant' ? n.by : 'a ' + n.by}`}</Label><Label x={VW * 5} y={VH * 5 + 10} anchor="center" size={small ? 5.6 : 6} font="type" color="accent">Go in again</Label></>}
    </Draw>
  )
  const life = <Col gap={7} w="fill"><Row w="fill" justify="between"><Text size={15} color="muted">Life</Text><Text size={15} color={n.hp < 6 ? 'bad' : 'text'}>{`${n.hp} of ${n.max}`}</Text></Row><Row w="fill" h={7} bg="raised"><Col h={7} w={`${n.hp / n.max * 100}%`} bg={n.hp < 6 ? 'bad' : 'text'} /></Row></Col>
  const wax = <Col gap={7} w="fill"><Row w="fill" justify="between"><Text size={15} color="muted">Candle</Text><Text size={15}>{n.light || 'out'}</Text></Row><Row w="fill" h={7} bg="raised"><Col h={7} w={`${Math.min(100, n.light / 2.8)}%`} bg="accent" /></Row></Col>
  const flask = <Button icon="flask" off={!n.flasks || n.hp >= n.max} onPress={() => act(drink)}>{`Drink, ${n.flasks} left`}</Button>
  const near = [...new Set(n.foes.filter(f => n.lit[f.y * N + f.x] !== undefined).map(f => f.k))].map(k => `${k} ${kind(k)[1]}`).join(', ')
  const Pad = ({ d, icon }) => <Row w={58} h={50} justify="center" bg="raised" onPress={() => step(d)} label={d}><Icon name={icon} size={20} /></Row>
  return small ? (
    <Col w="fill" minH={screen.height} pad={[10, 14]} gap={10} align="center" justify="between"><Row w="fill" gap={18} align="end"><Text size={48} leading={1}>{n.floor}</Text>{life}{wax}</Row>{field}<Text size={15} align="center" lines={2}>{n.log.slice(0, 2).reverse().join(' ')}</Text><Row w="fill" justify="between" align="end"><Col gap={8}>{flask}<Text size={13} color="muted">{`Blade ${n.blade}, shield ${n.shield}`}</Text></Col><Col gap={5} align="center" w="hug"><Pad d="up" icon="arrow-up" /><Row gap={5}><Pad d="left" icon="chevron-left" /><Pad d="down" icon="arrow-down" /><Pad d="right" icon="chevron-right" /></Row></Col></Row></Col>
  ) : (
    <Row w="fill" h={screen.height} justify="center" gap={44} align="center">{field}
      <Col w={270} h={VH * s} justify="between"><Col gap={0}><Text size={15} color="muted">{`Floor, of nine${deep > 1 ? `. Deepest ${deep}` : ''}`}</Text><Text size={130} leading={0.95}>{n.floor}</Text></Col><Col gap={18} w="fill">{life}{wax}<Text size={15}>{`Blade ${n.blade}, shield ${n.shield}, ${n.slain} slain`}</Text>{flask}</Col><Col gap={8} minH={170}>{n.log.map((l, i) => <Text key={i} size={15} color={i ? 'muted' : 'text'} opacity={1 - i * 0.12}>{l}</Text>)}</Col><Text size={14} color="muted" leading={1.5}>{near || 'Arrows walk and strike, space waits, Q drinks.'}</Text></Col>
    </Row>
  )
}
