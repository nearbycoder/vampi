export const page = { title: 'Set track', icon: 'grid', about: 'Lay a model railway piece by piece and see if it closes', style: {
  dark: true, colors: { bg: '#2c6349', surface: '#214d38', raised: '#3a7759', line: '#5b9477', text: '#f6f3e4', muted: '#b9d3c3', accent: '#f2c230', onAccent: '#23200f', bad: '#ffc0ae' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 9, card: 14 } } }
// 00 and H0 set track, in millimetres along the middle of the rails. Each curve turns 22.5 degrees, so sixteen make a ring.
const KINDS = {
  S: { name: 'Straight 168', len: 168 }, H: { name: 'Half straight 84', len: 84 },
  l: { name: 'Left, tight 371', r: 371.5, way: -1 }, r: { name: 'Right, tight 371', r: 371.5, way: 1 },
  L: { name: 'Left, wide 438', r: 438, way: -1 }, R: { name: 'Right, wide 438', r: 438, way: 1 },
}
const LAYOUTS = { Oval: 'SSRRRRRRRRSSRRRRRRRR', Ring: 'rrrrrrrrrrrrrrrr', Bean: 'SSLRRRRRRRRRSSLRRRRRRRRR', Table: 'SSRRRRSRRRRSSRRRRSRRRR' }
const BOARDS = ['1200 × 900', '1200 × 1200', '1800 × 1200', '2400 × 1200']
const TURN = Math.PI / 8

// Walk a piece from a place and a heading, giving points along it and the pose at its end.
const walk = (k, [x, y, a]) => {
  const q = KINDS[k], long = q.len ?? q.r * TURN
  const at = t => {
    if (q.len) return [x + Math.cos(a) * q.len * t, y + Math.sin(a) * q.len * t, a]
    const b = a + q.way * TURN * t
    return [x + q.r * q.way * (Math.sin(b) - Math.sin(a)), y - q.r * q.way * (Math.cos(b) - Math.cos(a)), b]
  }
  return { k, long, pts: (q.len ? [0, 1] : [0, .25, .5, .75, 1]).map(at), at, end: at(1) }
}

export default function SetTrack() {
  const n = screen.narrow, [track, setTrack] = useSaved('track', LAYOUTS.Table), [board, setBoard] = useSaved('board', BOARDS[2])
  const [on, setOn] = useState(null), [run, setRun] = useState(false), [far, setFar] = useState(700)
  const laid = useMemo(() => { let pose = [0, 0, 0]; return [...track].map(k => { const w = walk(k, pose); pose = w.end; return w }) }, [track])
  const end = laid.at(-1)?.end ?? [0, 0, 0], gap = Math.hypot(end[0], end[1]), skew = Math.abs(((end[2] * 180 / Math.PI + 180) % 360 + 360) % 360 - 180)
  const closed = laid.length > 7 && gap < 8 && skew < 1, total = laid.reduce((s, w) => s + w.long, 0)
  useInterval(() => setFar(f => (f + 22) % total), run && closed ? 50 : null)

  const all = laid.flatMap(w => w.pts), span = i => { const v = [0, ...all.map(p => p[i])]; return [Math.min(...v), Math.max(...v)] }
  const [x0, x1] = span(0), [y0, y1] = span(1), wide = x1 - x0 + 90, deep = y1 - y0 + 90, [bw, bh] = board.split(' × ').map(Number)
  const turned = wide > bw && wide <= bh && deep <= bw, B = turned ? [bh, bw] : [bw, bh], fits = wide <= B[0] && deep <= B[1]
  // On a phone the board stands on its short side.
  const W = screen.width, H = n ? 440 : screen.height - 214, up = n && B[0] > B[1], long = Math.max(B[0], wide), short = Math.max(B[1], deep)
  const u = Math.min((W - (n ? 24 : 96)) / (up ? short : long), (H - (n ? 24 : 56)) / (up ? long : short)), [rw, rh] = up ? [B[1] * u, B[0] * u] : [B[0] * u, B[1] * u]
  const P = ([x, y]) => { const a = (x - (x0 + x1) / 2) * u, b = (y - (y0 + y1) / 2) * u; return up ? [W / 2 - b, H / 2 + a] : [W / 2 + a, H / 2 + b] }
  const side = ([x, y, a], o) => [x - Math.sin(a) * o, y + Math.cos(a) * o]
  const line = (pts, o = 0) => pts.map((p, i) => (i ? 'L' : 'M') + P(side(p, o)).map(v => v.toFixed(1)).join(' ')).join('')
  const rails = laid.map(w => line(w.pts, 8.25) + line(w.pts, -8.25)).join(''), bed = laid.map(w => line(w.pts)).join('')
  const ends = laid.map(w => line([w.end], -20) + 'L' + P(side(w.end, 20)).map(v => v.toFixed(1)).join(' ')).join('')
  const place = d => { let r = ((d % total) + total) % total; for (const w of laid) { if (r <= w.long) return w.at(r / w.long); r -= w.long } return end }
  const cars = closed ? [0, 1, 2, 3].map(i => line([0, 38, 76, 114].map(d => place(far - i * 128 - d)))) : []

  const put = t => { setTrack(t); setOn(null); setRun(false) }
  const add = k => { if (on === null) put(track + k); else { put(track.slice(0, on + 1) + k + track.slice(on + 1)); setOn(on + 1) } }
  const press = e => {
    const d = laid.map((w, i) => [Math.min(...[.2, .5, .8].map(t => { const [x, y] = P(w.at(t)); return Math.hypot(x - e.x, y - e.y) })), i]).sort((a, b) => a[0] - b[0])[0]
    setOn(d && d[0] < 34 && d[1] !== on ? d[1] : null)
  }
  const say = !laid.length ? 'An empty board' : closed ? 'It closes' : `${Math.round(gap)} mm apart`
  return (
    <Col w="fill" minH={screen.height} gap={0} justify="between">
      <Draw w={W} h={H} label="The board. Tap a piece to choose it" onPress={press} cursor="pointer">
        <Rect x={(W - rw) / 2} y={(H - rh) / 2} w={rw} h={rh} r={4} fill="#37775a" stroke={fits ? '#d9b77e' : 'bad'} strokeW={5} />
        <Path d={bed} stroke="#8b8a7c" strokeW={42 * u} cap="butt" />
        <Path d={bed} stroke="#4a3524" strokeW={31 * u} dash={[4.5 * u, 6.5 * u]} cap="butt" />
        <Path d={rails} stroke="#e9ecec" strokeW={Math.max(1.3, 3 * u)} /><Path d={ends} stroke="#214d38" strokeW={1.6} />
        {laid[on] && <Path d={line(laid[on].pts)} stroke="accent" strokeW={46 * u} opacity={.55} cap="butt" />}
        {cars.map((d, i) => <Fragment key={i}><Path d={d} stroke="#1b1712" strokeW={36 * u} cap="butt" /><Path d={d} stroke={i ? '#a3262a' : '#f2c230'} strokeW={28 * u} cap="butt" /></Fragment>)}
        {!closed && <><Circle cx={P([0, 0])[0]} cy={P([0, 0])[1]} r={7} fill="text" /><Circle cx={P(end)[0]} cy={P(end)[1]} r={9} stroke="accent" strokeW={4} fill="bg" /></>}
      </Draw>
      <Row w="fill" wrap={n} align="center" gap={n ? 16 : 36} pad={n ? [14, 14] : [48, 22]} bg="surface">
        <Col w={n ? 'fill' : 250} minW={n ? W - 28 : 250} gap={4}>
          <Text size={n ? 34 : 40} weight={700} leading={1}>{say}</Text>
          <Text color={fits ? 'muted' : 'bad'} leading={1.4}>{!laid.length ? 'Put down a first piece.' : `${Math.round(wide)} by ${Math.round(deep)} mm. ${fits ? '' : 'Too big for the board. '}${closed ? `One lap is ${(total / 1000).toFixed(1)} m.` : skew > 1 ? `Still ${+skew.toFixed(1)}° to turn.` : 'The ends point the same way.'}`}</Text>
        </Col>
        <Col grow minW={n ? W - 28 : 400} gap={10}>
          <Grid cols={n ? 3 : 6} gap={8}>
            {Object.entries(KINDS).map(([k, q]) => <Col key={k} align="center" gap={3} pad={[4, 8]} radius="control" bg="raised" hover={{ bg: 'line' }} onPress={() => add(k)} label={`Add: ${q.name}`}>
              <Draw w={70} h={30}><Path d={q.len ? `M${q.len > 100 ? 8 : 22} 15H${q.len > 100 ? 62 : 48}` : `M8 ${q.way > 0 ? 6 : 24}Q${q.r < 400 ? 38 : 42} ${q.way > 0 ? 6 : 24} 60 ${q.way > 0 ? (q.r < 400 ? 27 : 20) : (q.r < 400 ? 3 : 10)}`} stroke="text" strokeW={7} cap="butt" /></Draw>
              <Text size={12} weight={600} align="center" leading={1.2}>{q.name}</Text><Text size={12} color="muted">{[...track].filter(x => x === k).length || 'none'}</Text></Col>)}
          </Grid>
          <Row w="fill" wrap gap={8}>
            {on !== null && laid[on] ? <Button kind="primary" icon="trash" onPress={() => put(track.slice(0, on) + track.slice(on + 1))}>Take this one up</Button>
              : <Button icon="undo" off={!track} onPress={() => put(track.slice(0, -1))}>Take the last up</Button>}
            <Button kind={closed && on === null ? 'primary' : 'outline'} icon={run ? 'pause' : 'play'} off={!closed} onPress={() => setRun(!run)}>{run ? 'Stop' : 'Run a train'}</Button>
            <Select w={150} label="Board" value={board} options={BOARDS} onChange={setBoard} />
            <Menu items={[...Object.entries(LAYOUTS).map(([k, t]) => ({ label: k, onPress: () => put(t) })), { label: 'Clear the board', onPress: () => put('') }]}><Button kind="plain">Start from</Button></Menu>
          </Row>
        </Col>
      </Row>
    </Col>
  )
}
