export const page = { title: 'Umpire', icon: 'activity', about: 'Tennis scoring from the chair', style: {
  dark: false, colors: { bg: '#e9efe6', surface: '#ffffff', raised: '#d6e0d2', line: '#aebcab', text: '#15241c', muted: '#54665a', accent: '#1f5d8c', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'geo' }, radius: { control: 4, card: 4 } } }
// A match is only the list of who won each point. Everything else follows from it.
const play = (points, best) => {
  const need = Math.ceil(best / 2), sets = [[0, 0]], won = [0, 0]; let game = [0, 0], server = 0, tie = false, first = 0
  for (const p of points) {
    if (won[0] === need || won[1] === need) break
    game[p]++
    const set = sets.at(-1), goal = tie ? 7 : 4, o = 1 - p
    if (tie) { if ((game[0] + game[1]) % 2 === 1) server = 1 - server }
    if (game[p] >= goal && game[p] - game[o] >= 2) {
      set[p]++; game = [0, 0]
      if (tie) { server = 1 - first; tie = false } else server = 1 - server
      if ((set[p] >= 6 && set[p] - set[o] >= 2) || set[p] === 7) { won[p]++; if (won[p] < need) sets.push([0, 0]) } else if (set[0] === 6 && set[1] === 6) { tie = true; first = server }
    }
  }
  return { sets, won, game, server, tie, over: won.indexOf(need) }
}
const call = ({ game: [a, b], tie }, i) => { const me = i ? b : a, you = i ? a : b; if (tie) return String(me); if (me >= 3 && you >= 3) return me > you ? 'Ad' : me === you ? '40' : ''; return ['0', '15', '30', '40'][me] }

function Court({ w, h, m, names, onPoint }) {
  const small = screen.narrow, px = small ? 34 : 70, py = small ? 30 : 60, cw = w - 2 * px, ch = h - 2 * py, white = { stroke: '#ffffff', strokeW: small ? 2 : 3, cap: 'butt' }
  const flat = !small, X = (a, b) => (flat ? [px + a * cw, py + b * ch] : [px + b * cw, py + a * ch]), L = (a, b, c, d, more) => { const [x1, y1] = X(a, b), [x2, y2] = X(c, d); return <Line x1={x1} y1={y1} x2={x2} y2={y2} {...white} {...more} /> }
  const odd = (m.game[0] + m.game[1]) % 2 === 1, end = m.server, [bx, by] = X(end ? 1.035 : -0.035, (end ? !odd : odd) ? 0.32 : 0.68)
  return (
    <Draw w={w} h={h} radius={4} label="Court. Tap the half that won the point" onPress={e => onPoint(flat ? (e.x > e.w / 2 ? 1 : 0) : e.y > e.h / 2 ? 1 : 0)} cursor="pointer">
      <Rect x={0} y={0} w={w} h={h} fill="#2f7d5b" /><Rect x={px} y={py} w={cw} h={ch} fill="accent" />
      <Rect x={px} y={py} w={cw} h={ch} {...white} />{L(0, 0.125, 1, 0.125)}{L(0, 0.875, 1, 0.875)}{L(0.23, 0.125, 0.23, 0.875)}{L(0.77, 0.125, 0.77, 0.875)}{L(0.23, 0.5, 0.77, 0.5)}{L(0.5, -0.05, 0.5, 1.05, { strokeW: 2, dash: [3, 3] })}
      {[0, 1].map(i => { const [x, y] = X(i ? 0.75 : 0.25, 0.5), s = m.over < 0 ? call(m, i) : m.won[i]; return <Fragment key={i}>
        <Rect x={x - (small ? 62 : 118)} y={y - (small ? 50 : 100)} w={small ? 124 : 236} h={small ? 120 : 216} fill="accent" />
        <Label x={x} y={y - (small ? 4 : 10)} anchor="center" base="middle" font="title" size={small ? 92 : 168} weight={700} color="#ffffff">{s}</Label>
        <Label x={x} y={y + (small ? 54 : 96)} anchor="center" base="middle" size={small ? 15 : 18} weight={600} color="#ffffff">{names[i]}</Label></Fragment> })}
      {m.over < 0 && <Circle cx={bx} cy={by} r={small ? 8 : 12} fill="#dbe64c" motion="spring" />}
    </Draw>
  )
}

export default function Umpire() {
  const [names, setNames] = useSaved('names', ['H. Lindgren', 'M. Okoye'])
  const [best, setBest] = useSaved('best', 3)
  const [points, setPoints] = useSaved('points', [...'0010011000100111011000010100010011010010001011100010111010010011101101011011'].map(Number))
  const small = screen.narrow, m = play(points, best), W = small ? screen.width - 24 : Math.min(1040, screen.width - 100), H = small ? 480 : 470
  const add = i => m.over < 0 && setPoints([...points, i])
  useKey('left', () => add(0)); useKey('right', () => add(1))
  const need = Math.ceil(best / 2), now1 = m.sets.at(-1)
  const news = m.over >= 0 ? `Game, set and match, ${names[m.over]}` : m.tie ? 'Tie-break' : m.game[0] >= 3 && m.game[0] === m.game[1] ? 'Deuce' : `${names[m.server]} to serve`
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={small ? 18 : 30} pad={small ? [12, 18] : 36}>
      <Col w={W} gap={0}>
        {[0, 1].map(i => (
          <Row key={i} w="fill" h={small ? 46 : 54} gap={small ? 10 : 18} border="line" borders={i ? 'tb' : 't'}>
            <Col w={10} h={10} radius={5} bg={m.server === i && m.over < 0 ? '#93a00c' : 'line/0'} />
            <Entry grow value={names[i]} onChange={v => setNames(names.map((n, k) => (k === i ? v : n)))} label={`Player ${i + 1}`} size={small ? 18 : 24} weight={600} />
            {Array.from({ length: best }, (_, k) => m.sets[k]).map((s, k) => <Text key={k} w={small ? 22 : 34} align="center" font="title" size={small ? 24 : 32} weight={s && s[i] > s[1 - i] ? 700 : 400} color="text">{s ? s[i] : ''}</Text>)}
          </Row>
        ))}
      </Col>
      <Court w={W} h={H} m={m} names={names} onPoint={add} />
      <Row w={W} gap={10} wrap={small}>
        <Text grow={!small} w={small ? '100%' : undefined} size="lg" weight={600}>{`${news}${m.over < 0 && now1[0] + now1[1] ? `. Sets ${m.won[0]} to ${m.won[1]}, first to ${need}` : ''}`}</Text>
        <Button icon="undo" off={!points.length} onPress={() => setPoints(points.slice(0, -1))}>Undo point</Button>
        <Choice value={best} options={[3, 5].map(v => ({ value: v, label: `Best of ${v}` }))} onChange={setBest} />
        <Button kind="quiet" onPress={() => setPoints([])}>New match</Button>
      </Row>
    </Col>
  )
}
