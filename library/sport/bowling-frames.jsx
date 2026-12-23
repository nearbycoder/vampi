export const page = { title: 'Ten pin', icon: 'target', about: 'Knock the pins down, the sums do themselves', style: {
  colors: { bg: '#10243f', surface: '#17315a', raised: '#1f3f70', line: '#4a6ea3', text: '#fdf3dc', muted: '#a9bcd8', accent: '#ff5d8f', onAccent: '#2a0614', good: '#ffd166' },
  fonts: { body: 'grotesk', title: 'script' }, sizes: { md: 15 }, radius: { control: 22, card: 10 } } }
const PINS = [[0, 3], [-0.5, 2], [0.5, 2], [-1, 1], [0, 1], [1, 1], [-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0]]
// Rolls are lists of the pins that fell. Splits them into ten frames.
const framesOf = rolls => {
  const out = []; let i = 0
  for (let f = 0; f < 10; f++) {
    const a = rolls[i]?.length, b = rolls[i + 1]?.length, c = rolls[i + 2]?.length
    if (a === undefined) { out.push({ rolls: [] }); continue }
    if (f === 9) { const l = [a, b, c].filter(x => x !== undefined), full = b !== undefined && (a === 10 || a + b === 10 ? c !== undefined : true); out.push({ rolls: l, from: i, sum: full ? l.reduce((x, y) => x + y, 0) : null, full }); i += l.length; continue }
    const strike = a === 10, spare = !strike && a + (b ?? 0) === 10 && b !== undefined
    out.push({ rolls: strike ? [10] : b === undefined ? [a] : [a, b], from: i, full: strike || b !== undefined, sum: strike ? (c !== undefined ? 10 + b + c : null) : b === undefined ? null : spare ? (c !== undefined ? 10 + c : null) : a + b })
    i += strike ? 1 : 2
  }
  let t = 0, known = true
  return out.map(f => { if (f.sum == null) known = false; if (known) t += f.sum; return { ...f, total: known && f.rolls.length ? t : null } })
}
const signs = (l, last) => l.map((n, i) => { const fresh = i === 0 || (last && l.slice(0, i).reduce((a, b) => a + b, 0) % 10 === 0 && (l[i - 1] === 10 || i === 2)); return n === 10 && fresh ? 'X' : !fresh && l[i - 1] + n === 10 ? '/' : n === 0 ? '–' : n })

export default function TenPin() {
  const [games, setGames] = useSaved('games', [{ name: 'Rosa', rolls: [[0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 2, 4, 5, 7, 8], [3, 6, 9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], [0, 1, 3, 4, 6, 7, 8, 9], [5]] }, { name: 'Ivan', rolls: [[0, 2, 4, 5, 8, 9], [1, 3, 6], [0, 1, 2, 3, 4, 5, 6, 7, 8], [9], [0, 1, 2, 3, 4, 5, 6, 7, 8, 9]] }])
  const [who, setWho] = useSaved('who', 1)
  const [down, setDown] = useState([])
  const small = screen.narrow, game = games[who], frames = framesOf(game.rolls), at = frames.findIndex(f => !f.full), f = frames[at], over = at < 0
  // Pins that still stand from the ball before in this frame.
  const before = over ? [] : (() => { const n = f.rolls.length; if (!n) return []; const l = game.rolls.slice(-n).flat(); return at === 9 && l.length % 10 === 0 ? [] : f.rolls[n - 1] === 10 ? [] : game.rolls.at(-1) })()
  const best = (() => { let t = 0; if (over) return frames[9].total; const g = [...game.rolls]; if (before.length) g.push([...Array(10 - before.length).keys()]); for (; t < 14; t++) g.push([...Array(10).keys()]); return framesOf(g)[9].total })()
  const roll = fell => {
    if (over) return
    const rolls = [...game.rolls, fell], next = framesOf(rolls)
    setGames(games.map((g, i) => (i === who ? { ...g, rolls } : g))); setDown([])
    if (next[at].full) setWho((who + 1) % games.length)
  }
  const undo = () => { setDown([]); if (game.rolls.length && f?.rolls.length || games.length === 1) return setGames(games.map((g, i) => (i === who ? { ...g, rolls: g.rolls.slice(0, -1) } : g))); const p = (who + games.length - 1) % games.length; if (games[p].rolls.length) { setGames(games.map((g, i) => (i === p ? { ...g, rolls: g.rolls.slice(0, -1) } : g))); setWho(p) } }
  const S = small ? 330 : 400, px = i => S / 2 + PINS[i][0] * S * 0.235, py = i => S * 0.17 + PINS[i][1] * S * 0.21
  const deck = (
    <Draw w={S} h={S * 0.94} label="Pins" cursor="pointer" onPress={e => { const x = e.x / e.w * S, y = e.y / e.h * S * 0.94, i = PINS.findIndex((_, k) => Math.hypot(px(k) - x, py(k) - y) < S * 0.1); if (i >= 0 && !before.includes(i)) setDown(down.includes(i) ? down.filter(d => d !== i) : [...down, i]) }}>
      <Rect x={0} y={0} w={S} h={S * 0.94} r={12} fill={{ from: '#e4b878', to: '#c98f4a' }} />
      {[1, 2, 3, 4, 5, 6, 7].map(i => <Line key={i} x1={S * i / 8} x2={S * i / 8} y1={0} y2={S * 0.94} stroke="#a87233" strokeW={1} opacity={0.5} />)}
      {PINS.map((_, i) => { const gone = before.includes(i), hit = down.includes(i); return <Fragment key={i}>
        <Circle cx={px(i)} cy={py(i)} r={S * 0.075} fill={gone ? '#a87233' : hit ? 'accent' : '#ffffff'} opacity={gone ? 0.45 : 1} motion="smooth" />
        {!gone && <Circle cx={px(i)} cy={py(i)} r={S * 0.052} stroke={hit ? '#ffffff' : '#d7263d'} strokeW={3} />}
        <Label x={px(i)} y={py(i)} anchor="center" base="middle" size={15} weight={700} color={gone ? '#6d4517' : hit ? '#ffffff' : '#10243f'}>{i + 1}</Label>
      </Fragment> })}
    </Draw>
  )
  const sheet = (g, i) => (
    <Col key={i} gap={8}>
      <Row w="fill" gap={8}><Entry grow value={g.name} onChange={name => setGames(games.map((q, k) => (k === i ? { ...q, name } : q)))} label="Player" size={small ? 18 : 20} weight={700} color={i === who ? 'good' : 'text'} />{games.length > 1 && <Button kind="quiet" size="sm" icon="trash" label={`Remove ${g.name}`} onPress={() => { setGames(games.filter((_, k) => k !== i)); setWho(0); setDown([]) }} />}</Row>
      <Grid cols={small ? 5 : 10} gap={small ? 4 : 5}>{framesOf(g.rolls).map((fr, k) => (
        <Col key={k} gap={0} bg="surface" radius={6} clip border={i === who && k === at ? 'good' : 'surface'} borderW={2} onPress={() => { setWho(i); setDown([]) }} label={`${g.name}, frame ${k + 1}`}>
          <Row w="fill" h={24} bg="raised" justify="end" gap={k === 9 ? 6 : 9} pad={[7, 0]}>{signs(fr.rolls, k === 9).map((s, j) => <Text key={j} size={14} weight={700} color={s === 'X' || s === '/' ? 'accent' : 'text'}>{s}</Text>)}</Row>
          <Text w="fill" align="center" size={small ? 20 : 23} weight={700} leading={1.8}>{fr.total ?? ' '}</Text>
        </Col>))}</Grid>
    </Col>
  )
  const Pair = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={small ? [14, 20] : [52, 36]} justify="center" gap={small ? 22 : 40}>
      <Pair w="fill" gap={small ? 18 : 64} align="center">
        {deck}
        <Col grow={!small} gap={small ? 14 : 22}>
          <Text font="title" size={small ? 40 : 68} leading={1.3} color="good">{over ? 'Full house' : `Frame ${at + 1}`}</Text>
          <Text size="lg">{over ? `${game.name} finishes on ${frames[9].total}.` : `${game.name}, ${before.length ? 'second ball' : 'first ball'}. The best still possible is ${best}.`}</Text>
          <Row gap={8} wrap w="fill"><Button size="lg" kind="primary" off={over} onPress={() => roll(down)}>{down.length ? `${down.length} down` : 'Gutter'}</Button><Button size="lg" off={over} onPress={() => roll([...Array(10).keys()].filter(i => !before.includes(i)))}>{before.length ? 'Spare' : 'Strike'}</Button><Button size="lg" kind="quiet" icon="undo" onPress={undo}>Undo</Button></Row>
          <Row gap={8}><Button size="sm" kind="outline" icon="plus" off={games.length > 3} onPress={() => setGames([...games, { name: `Player ${games.length + 1}`, rolls: [] }])}>Player</Button><Button size="sm" kind="outline" onPress={() => { setGames(games.map(g => ({ ...g, rolls: [] }))); setWho(0); setDown([]) }}>New game</Button></Row>
        </Col>
      </Pair>
      <Col gap={18}>{games.map(sheet)}</Col>
    </Col>
  )
}
