export const page = { title: 'Dots and ink', icon: 'pen', about: 'Close more boxes than the red pen', style: {
  dark: false, colors: { bg: '#fcfbf5', surface: '#ffffff', raised: '#eef1f4', line: '#c9d8e6', text: '#1d3f8f', muted: '#5a6b8c', accent: '#1d3f8f', onAccent: '#ffffff' },
  fonts: { body: 'hand', title: 'hand' }, radius: { control: 16, card: 8 }, sizes: { xs: 15, sm: 19, md: 21, lg: 24 } } }
export const samples = { './games': [{ n: 5, you: 14, it: 11 }, { n: 5, you: 9, it: 16 }, { n: 4, you: 10, it: 6 }] }

// Lines are numbered across first, then down. A box knows its four: top, bottom, left, right.
const RED = '#c2272d', BLUE = '#1d3f8f'
const boxes = n => Array.from({ length: n * n }, (_, i) => { const x = i % n, y = Math.floor(i / n), v = n * (n + 1); return [y * n + x, (y + 1) * n + x, v + y * (n + 1) + x, v + y * (n + 1) + x + 1] })
const LINES = { 4: boxes(4), 5: boxes(5), 6: boxes(6) }
const touching = (n, e) => LINES[n].flatMap((b, i) => b.includes(e) ? [i] : [])
const sides = (n, ink, i) => LINES[n][i].filter(e => ink[e]).length
// How many boxes the other side could close one after another once line e is there.
function gift(n, ink, e) {
  const k = ink.with(e, 3)
  let got = 0
  for (let more = true; more;) { more = false; for (let i = 0; i < n * n; i++) if (sides(n, k, i) === 3) { k[LINES[n][i].find(q => !k[q])] = 3; got++; more = true } }
  return got
}
function answer(n, ink) {
  const free = ink.flatMap((v, e) => v ? [] : [e]), any = l => l[Math.floor(Math.random() * l.length)]
  const close = free.filter(e => touching(n, e).some(i => sides(n, ink, i) === 3))
  if (close.length) return any(close)
  const safe = free.filter(e => touching(n, e).every(i => sides(n, ink, i) < 2))
  if (safe.length) return any(safe)
  let best = free[0], few = 99
  for (const e of free) { const c = gift(n, ink, e); if (c < few) { few = c; best = e } }
  return best
}
const paper = n => ({ n, ink: Array(2 * n * (n + 1)).fill(0), own: Array(n * n).fill(0), turn: 1, last: -1 })

export default function DotsAndInk() {
  const [g, setG] = useSaved('sheet', paper(5))
  const games = useRecords('./games')
  const { n, ink, own, turn } = g, you = own.filter(v => v === 1).length, it = own.filter(v => v === 2).length, end = you + it === n * n
  const draw = e => {
    if (end || e < 0 || ink[e]) return
    const next = ink.with(e, turn), mine = own.map((v, i) => v || (sides(n, next, i) === 4 ? turn : 0)), again = mine.some((v, i) => v !== own[i])
    if (mine.every(Boolean)) games.add({ n, you: mine.filter(v => v === 1).length, it: mine.filter(v => v === 2).length })
    setG({ ...g, ink: next, own: mine, turn: again ? turn : 3 - turn, last: e })
  }
  useInterval(() => draw(answer(n, ink)), turn === 2 && !end ? 480 : null)
  const small = screen.narrow, W = screen.width, H = Math.max(screen.height, small ? 780 : 640), sq = small ? 24 : 28, c = small ? Math.floor((W - 70) / n / 12) * 12 : Math.floor(Math.min((H - 130) / n, (W - 560) / n) / 7) * 7
  const ox = small ? (W - c * n) / 2 : 470, oy = small ? 208 : (H - c * n) / 2
  const ends = e => { const across = e < n * (n + 1), k = across ? e : e - n * (n + 1), x = across ? k % n : k % (n + 1), y = Math.floor(k / (across ? n : n + 1)); return [ox + x * c, oy + y * c, ox + (x + (across ? 1 : 0)) * c, oy + (y + (across ? 0 : 1)) * c] }
  const press = e => {
    if (turn !== 1) return
    let best = -1, near = c * 0.45
    ink.forEach((v, k) => { const [a, b, x, y] = ends(k), d = Math.abs(e.x - (a + x) / 2) + Math.abs(e.y - (b + y) / 2); if (!v && d < near * 1.4) { near = d / 1.4; best = k } })
    draw(best)
  }
  // A pen never draws quite straight; the wobble belongs to the line, so it stays the same.
  const stroke = (e, who) => { const [a, b, x, y] = ends(e), q = k => ((e * 37 + k * 53) % 11 - 5) * 0.55; return <Path key={'l' + e} d={`M${a + q(1)} ${b + q(2)}C${a + (x - a) / 3 + q(3)} ${b + (y - b) / 3 + q(4)} ${a + (x - a) / 1.5 + q(5)} ${b + (y - b) / 1.5 + q(6)} ${x + q(7)} ${y + q(8)}`} stroke={who === 1 ? BLUE : RED} strokeW={e === g.last ? 4.5 : 3} /> }
  const hatch = (i, who) => { const x = ox + i % n * c, y = oy + Math.floor(i / n) * c, m = c * 0.16; return <Path key={'h' + i} d={Array.from({ length: 6 }, (_, k) => { const t = (k + 0.7) / 6.3 * (c - m * 2) * 2, a = Math.min(t, c - m * 2), b = Math.max(0, t - (c - m * 2)); return `M${x + m + b + (k * 7 + i) % 3} ${y + m + a}L${x + m + a} ${y + m + b + (k * 5 + i) % 3}` }).join('')} stroke={who === 1 ? BLUE : RED} strokeW={2.2} opacity={0.65} /> }
  const say = end ? (you === it ? 'All square.' : you > it ? 'You closed more.' : 'Red closed more.') : turn === 1 ? 'Your line' : 'Red is drawing'
  const won = games.filter(x => x.you > x.it).length, left = small ? 24 : 116
  const tally = k => { const g5 = Math.floor(k / 5); return Array.from({ length: Math.ceil(k / 5) }, (_, i) => { const m = i < g5 ? 4 : k % 5, x = i * 28; return Array.from({ length: m }, (_, j) => `M${x + 3 + j * 5} ${3 + j % 2}l${(i + j) % 3 - 1} 25`).join('') + (i < g5 ? `M${x - 1} 24L${x + 22} 6` : '') }).join('') }
  return (
    <Stack w={W} h={H}>
      <Draw x={0} y={0} w={W} h={H} label="Sheet of paper" cursor="crosshair" onPress={press}>
        {Array.from({ length: Math.ceil(W / sq) }, (_, i) => <Line key={'v' + i} x1={i * sq + 0.5} x2={i * sq + 0.5} y1={0} y2={H} stroke="#cfdfec" strokeW={1} />)}
        {Array.from({ length: Math.ceil(H / sq) }, (_, i) => <Line key={'w' + i} y1={i * sq + 0.5} y2={i * sq + 0.5} x1={0} x2={W} stroke="#cfdfec" strokeW={1} />)}
        {!small && <><Line x1={84} x2={84} y1={0} y2={H} stroke="#e79a9a" strokeW={1.5} />{[0.12, 0.5, 0.88].map(p => <Circle key={p} cx={38} cy={H * p} r={12} fill="#d9dcda" stroke="#b9bfbe" strokeW={1} />)}</>}
        {own.map((v, i) => v > 0 && hatch(i, v))}
        {ink.map((v, e) => v > 0 && stroke(e, v))}
        {Array.from({ length: (n + 1) * (n + 1) }, (_, i) => <Circle key={'d' + i} cx={ox + i % (n + 1) * c} cy={oy + Math.floor(i / (n + 1)) * c} r={small ? 4.5 : 5.5} fill="#23252b" />)}
      </Draw>
      <Col x={left} y={small ? 18 : 60} w={small ? W - 48 : 310} gap={small ? 2 : 18}>
        <Text size={small ? 40 : 62} weight={700} leading={1} color={end && it > you ? RED : BLUE}>{say}</Text>
        {!small && <Text size={24} leading={1.25} color="#3b4660">Draw one line between two dots. Close a box and it is yours, and you draw again.</Text>}
        {[['You', you, BLUE], ['Red', it, RED]].map(([l, k, ink]) => <Row key={l} w="fill" h={small ? 38 : 44} gap={12}><Text size={28} weight={700} color={ink} w={48}>{l}</Text><Text size={34} weight={700} color={ink} w={40}>{k}</Text><Draw w={small ? 225 : 210} h={32}>{k > 0 && <Path d={tally(k)} stroke={ink} strokeW={2.4} />}</Draw></Row>)}
      </Col>
      <Col x={left} y={small ? oy + c * n + 34 : H - 190} w={small ? W - 48 : 300} gap={12}>
        <Row gap={8}>{[4, 5, 6].map(k => <Row key={k} h={46} pad={[14, 0]} border={k === n ? BLUE : 'line'} borderW={2} radius={16} bg="#fcfbf5" onPress={() => setG(paper(k))} label={`New sheet, ${k} by ${k}`}><Text size={24} weight={700}>{k} × {k}</Text></Row>)}</Row>
        <Row h={44} onPress={() => setG(paper(n))} label="Start again"><Text size={26} weight={700} underline>{end ? 'Turn the page' : 'Start again'}</Text></Row>
        <Text size={22} color="#3b4660">{won} of {games.length} sheets won</Text>
      </Col>
    </Stack>
  )
}
