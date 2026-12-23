export const page = { title: 'Over by over', icon: 'activity', about: 'A cricket innings, ball by ball', style: {
  dark: false, colors: { bg: '#f6f3e6', surface: '#fffdf4', raised: '#e8e4cf', line: '#c9c3a4', text: '#20301f', muted: '#67705a', accent: '#9c1c1c', onAccent: '#ffffff', good: '#2d6a35' },
  fonts: { body: 'type', title: 'slab' }, sizes: { sm: 14, md: 15, lg: 19 }, radius: { control: 3, card: 0 } } }
// A ball: r runs off the bat, x is wide, no ball, bye or a wicket.
const B = s => s.split(' ').map(b => (b === 'W' ? { r: 0, x: 'W' } : b === 'wd' ? { r: 0, x: 'wd' } : b === 'nb' ? { r: 0, x: 'nb' } : b[0] === 'b' ? { r: +b[1], x: 'b' } : { r: +b }))
const START = B('0 1 0 4 0 0 1 0 0 2 wd 1 0 0 4 4 0 1 W 0 0 1 0 0 6 1 0 b1 0 2 4 0 0 1 1 W 0 0 1 nb 4 1 0 2 0 0 1 4 0')
const NAMES = ['Hale', 'Ramanathan', 'Pike', 'Osei', 'Fenwick', 'Doyle', 'Khan', 'Trent', 'Lacey', 'Moss', 'Yates']
const read = (balls, names) => {
  const bats = names.map(() => ({ r: 0, b: 0, four: 0, six: 0, out: false })), overs = [[]]; let pair = [0, 1], next = 2, total = 0, wickets = 0, legal = 0, extras = 0
  for (const b of balls) {
    const bat = bats[pair[0]], fair = b.x !== 'wd' && b.x !== 'nb', runs = b.r + (fair ? 0 : 1)
    overs.at(-1).push({ ...b, runs }); total += runs
    if (b.x === 'wd' || b.x === 'b' || b.x === 'nb') extras += b.x === 'b' ? b.r : 1
    if (b.x !== 'wd') bat.b++
    if (!b.x || b.x === 'nb') { bat.r += b.r; if (b.r === 4) bat.four++; if (b.r === 6) bat.six++ }
    if (b.x === 'W') { bat.out = true; wickets++; pair = [next++, pair[1]] } else if (b.r % 2) pair = [pair[1], pair[0]]
    if (fair && ++legal % 6 === 0) { pair = [pair[1], pair[0]]; overs.push([]) }
  }
  return { bats, overs, pair, total, wickets, legal, extras }
}
const sign = b => (b.x === 'W' ? 'W' : b.x === 'wd' ? 'wd' : b.x === 'nb' ? (b.r ? `n${b.r}` : 'nb') : b.x === 'b' ? `b${b.r}` : b.r === 0 ? '·' : String(b.r))

export default function OverByOver() {
  const [balls, setBalls] = useSaved('balls', START)
  const [names, setNames] = useSaved('names', NAMES)
  const [target, setTarget] = useSaved('target', 142)
  const [limit, setLimit] = useSaved('limit', 20)
  const [extra, setExtra] = useState(null)
  const small = screen.narrow, g = read(balls, names), over = g.wickets >= 10 || g.legal >= limit * 6 || (target > 0 && g.total >= target), o = n => `${Math.floor(n / 6)}.${n % 6}`
  const bowl = b => { if (!over) setBalls([...balls, b]); setExtra(null) }
  const need = target - g.total, left = limit * 6 - g.legal
  const say = !target ? `Run rate ${(g.total / Math.max(1, g.legal) * 6).toFixed(1)}` : need <= 0 ? `Won by ${10 - g.wickets} ${g.wickets === 9 ? 'wicket' : 'wickets'}` : over ? (need === 1 ? 'A tie, both on the same score' : `Lost by ${need - 1} ${need === 2 ? 'run' : 'runs'}`) : `${need} wanted from ${left} balls, ${(need / left * 6).toFixed(1)} an over`
  const ball = (b, i) => { const hot = b.x === 'W', big = b.r >= 4 && b.x !== 'b'; return <Stack key={i} w={small ? 32 : 38} h={small ? 32 : 38} radius={19} bg={hot ? 'accent' : big ? 'good' : undefined} border={hot ? 'accent' : big ? 'good' : 'line'} borderW={1.5} align="center" justify="center"><Text size={b.x && !hot ? 13 : 16} weight={700} color={hot || big ? '#ffffff' : 'text'}>{sign(b)}</Text></Stack> }
  const rows = g.overs.filter(l => l.length).map((l, i) => ({ l, i, sum: l.reduce((a, b) => a + b.runs, 0) })).reverse()
  const key = (label, fn, tone) => <Stack key={label} h={small ? 54 : 58} w="fill" radius={3} bg={tone ?? 'surface'} border={tone ?? 'line'} align="center" justify="center" opacity={over ? 0.4 : 1} onPress={fn} label={`Ball: ${label}`}><Text font="title" size={24} weight={700} color={tone ? '#ffffff' : 'text'}>{label}</Text></Stack>
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 18] : [56, 40]} gap={small ? 20 : 30}>
      <Two w="fill" align={small ? 'start' : 'end'} gap={small ? 4 : 28}>
        <Text font="title" size={small ? 92 : 150} weight={700} leading={0.9} track={-4}>{g.total}<Text color="accent">{` / ${g.wickets}`}</Text></Text>
        <Col grow={!small} gap={2} pad={[0, small ? 4 : 12]}><Text font="title" size={small ? 22 : 28} weight={600}>{`${o(g.legal)} overs`}</Text><Text>{say}</Text></Col>
        <Row gap={8} pad={[0, 8]}><Text color="muted">Chasing</Text><Input w={72} type="number" label="Target" value={String(target)} onChange={v => setTarget(Math.max(0, Number(v) || 0))} /><Text color="muted">in</Text><Input w={74} type="number" label="Overs" value={String(limit)} onChange={v => setLimit(Math.max(1, Number(v) || 1))} /></Row>
      </Two>
      <Two w="fill" align="start" gap={small ? 24 : 56}>
        <Col grow={!small} gap={0}>
          {!balls.length && <Text color="muted">The first ball is yours to enter.</Text>}
          {rows.slice(0, small ? 4 : 9).map(({ l, i, sum }, k) => (
            <Row key={i} w="fill" minH={small ? 46 : 52} gap={small ? 10 : 18} border="line" borders="b"><Text w={26} color="muted">{i + 1}</Text><Row grow gap={small ? 4 : 8}>{l.map(ball)}{k === 0 && !over && <Col w={8} h={8} radius={4} bg="accent" />}</Row><Text font="title" size={20} weight={700}>{sum}</Text></Row>
          ))}
        </Col>
        <Col w={small ? 'fill' : 400} gap={20}>
          <Col gap={0}>
            {g.pair.filter(i => i < 11).sort((a, b) => a - b).map(i => { const b = g.bats[i], on = g.pair[0] === i; return <Row key={i} w="fill" h={48} gap={10} border="line" borders="b"><Col w={8} h={8} radius={4} bg={on ? 'accent' : 'line/0'} /><Entry grow value={names[i]} onChange={v => setNames(names.map((n, k) => (k === i ? v : n)))} label="Batter" size={18} weight={700} /><Text color="muted" size="sm">{`${b.four} × 4, ${b.six} × 6`}</Text><Text font="title" size={24} weight={700}>{b.r}</Text><Text w={40} color="muted">({b.b})</Text></Row> })}
          </Col>
          <Grid cols={4} gap={8}>
            {[0, 1, 2, 3, 4, 6].map(n => key(String(n), () => bowl(extra === 'nb' ? { r: n, x: 'nb' } : extra === 'b' ? { r: n, x: n ? 'b' : undefined } : { r: n })))}
            {key('W', () => bowl({ r: 0, x: 'W' }), 'accent')}{key('wd', () => bowl({ r: 0, x: 'wd' }))}
          </Grid>
          <Row w="fill" gap={8} wrap><Button size="sm" kind={extra === 'nb' ? 'primary' : 'outline'} onPress={() => setExtra(extra === 'nb' ? null : 'nb')}>No ball and…</Button><Button size="sm" kind={extra === 'b' ? 'primary' : 'outline'} onPress={() => setExtra(extra === 'b' ? null : 'b')}>Byes</Button><Button size="sm" kind="quiet" icon="undo" off={!balls.length} onPress={() => setBalls(balls.slice(0, -1))}>Undo</Button><Button size="sm" kind="quiet" onPress={() => setBalls([])}>New innings</Button></Row>
          <Text size="sm" color="muted">{`Extras ${g.extras}. Out: ${g.bats.map((b, i) => (b.out ? `${names[i]} ${b.r}` : null)).filter(Boolean).join(', ') || 'nobody'}.`}</Text>
        </Col>
      </Two>
    </Col>
  )
}
