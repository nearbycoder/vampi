export const page = { title: 'Island hopper', icon: 'ship', about: 'Join islands by ferry, count nights and fares', style: {
  dark: false, colors: { bg: '#bfe6e2', surface: '#f5fbf7', raised: '#a5d8d4', line: '#7fc0bd', text: '#073b4a', muted: '#2f6b75', accent: '#f0532d', onAccent: '#fff7ef', good: '#1c7a5e', warn: '#97560a', bad: '#c03a22' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 20, card: 18 } } }
const ISLES = { Mirra: [.14, .62, 62, 1], Sant: [.3, .3, 44, 2], Kalo: [.44, .62, 36, 3], Vessa: [.55, .2, 54, 4], Orla: [.67, .5, 48, 5], Tindo: [.86, .26, 38, 6], Pellas: [.86, .74, 58, 7], Amber: [.56, .86, 30, 8] }
// Ferries: hours, fare, and the days they sail (0 is Sunday).
const BOATS = [['Mirra', 'Sant', 2.5, 24, 'daily'], ['Mirra', 'Kalo', 3, 28, 'daily'], ['Sant', 'Vessa', 1.75, 19, 'Mon, Wed, Fri'], ['Sant', 'Kalo', 2, 17, 'Tue, Sat'], ['Kalo', 'Orla', 1.5, 16, 'daily'], ['Kalo', 'Amber', 1, 9, 'daily'],
  ['Vessa', 'Orla', 2, 21, 'Thu, Sun'], ['Vessa', 'Tindo', 3.25, 33, 'Wed, Sun'], ['Orla', 'Tindo', 1.5, 18, 'daily'],
    ['Orla', 'Pellas', 2.25, 22, 'daily'], ['Amber', 'Pellas', 2.75, 26, 'Mon, Fri'], ['Tindo', 'Pellas', 3.5, 35, 'Sat']]
export const samples = { './stops': ['Mirra', 'Sant', 'Vessa', 'Orla', 'Pellas'].map((isle, n) => ({ isle, nights: [2, 3, 1, 4, 2][n], n })) }
const boat = (a, b) => BOATS.find(([x, y]) => x === a && y === b || x === b && y === a)
const span = h => `${Math.floor(h)} h${h % 1 ? ` ${Math.round(h % 1 * 60)}` : ''}`
const coast = (cx, cy, r, seed, by = 1) => { const p = Array.from({ length: 11 }, (_, i) => { const a = i / 11 * Math.PI * 2, k = r * by * (.72 + .42 * Math.abs(Math.sin(seed * 3.7 + i * 2.3))); return [cx + Math.cos(a) * k * 1.2, cy + Math.sin(a) * k * .86] }), mid = (a, b) => `${((a[0] + b[0]) / 2).toFixed(1)} ${((a[1] + b[1]) / 2).toFixed(1)}`
  return `M${mid(p[10], p[0])}` + p.map((q, i) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${mid(q, p[(i + 1) % 11])}`).join('') + 'Z' }

export default function Islands() {
  const stops = useRecords('./stops', { sort: 'n' }), small = screen.narrow
  const W = small ? screen.width : screen.width - 380,
    H = small ? 440 : screen.height, last = stops.at(-1), k = small ? .5 : 1
  const at = n => [ISLES[n][0] * W, 30 + ISLES[n][1] * (H - 80)],
    legs = stops.slice(1).map((s, i) => boat(stops[i].isle, s.isle)),
    cost = legs.reduce((a, l) => a + (l?.[3] ?? 0), 0), hours = legs.reduce((a, l) => a + (l?.[2] ?? 0), 0), nights = stops.reduce((a, s) => a + s.nights, 0)
  const reach = last ? BOATS.filter(([a, b]) => a === last.isle || b === last.isle).map(([a, b]) => a === last.isle ? b : a) : Object.keys(ISLES)
  const tap = n => { if (last?.isle === n) stops.remove(last.id); else if (reach.includes(n)) stops.add({ isle: n, nights: 2, n: (last?.n ?? 0) + 1 }); else app.notify(`No ferry sails from ${last.isle} to ${n}`) }
  return (
    <Row w="fill" wrap={small} align="start">
      <Stack w={W} h={H}>
        <Draw x={0} y={0} w={W} h={H}>
          {Object.entries(ISLES).map(([n, [, , r, s]]) => { const [x, y] = at(n); return <Path key={'s' + n} d={coast(x, y, r * k, s, 1.75)} fill="#d3efe9" /> })}
          {BOATS.map(([a, b]) => { const [x1, y1] = at(a), [x2, y2] = at(b), next = last && (a === last.isle || b === last.isle); return <Path key={a + b} d={`M${x1} ${y1}Q${(x1 + x2) / 2 + (y2 - y1) * .16} ${(y1 + y2) / 2 - (x2 - x1) * .16} ${x2} ${y2}`} stroke={next ? 'text' : 'muted'} strokeW={next ? 2 : 1.2} dash={[2, 7]} opacity={next ? 1 : 0.55} /> })}
          {legs.map((l, i) => { if (!l) return null; const [a, b] = l, [x1, y1] = at(a), [x2, y2] = at(b); return <Path key={'r' + i} d={`M${x1} ${y1}Q${(x1 + x2) / 2 + (y2 - y1) * .16} ${(y1 + y2) / 2 - (x2 - x1) * .16} ${x2} ${y2}`} stroke="accent" strokeW={5} /> })}
          {Object.entries(ISLES).map(([n, [, , r, s]]) => { const [x, y] = at(n), been = stops.some(p => p.isle === n); return <Fragment key={n}><Path d={coast(x, y, r * k, s)} fill={been ? '#f6d58b' : '#f3ecd2'} stroke="text" strokeW={1.5} />
            <Path d={coast(x - r * .1 * k, y - r * .08 * k, r * k, s + 2, .5)} fill={been ? '#e3a94e' : '#cfd9a8'} /></Fragment> })}
          {!small && [0, 1, 2, 3].map(i => <Path key={i} d={`M${W * [.2, .72, .36, .94][i]} ${H * [.12, .92, .88, .5][i]}q8 -9 16 0t16 0t16 0`} stroke="muted" strokeW={1.5} opacity={0.6} />)}
        </Draw>
        {Object.entries(ISLES).map(([n, [, , r]]) => { const [x, y] = at(n), i = stops.findLastIndex(p => p.isle === n), size = Math.max(64, r * 2.2 * k)
          return <Stack key={n} x={x - size / 2} y={y - size / 2} w={size} h={size} align="center" justify="center" onPress={() => tap(n)} label={n} opacity={i >= 0 || reach.includes(n) ? 1 : 0.6}>
            {i >= 0 && <Stack w={small ? 24 : 34} h={small ? 24 : 34} radius={17} bg="accent" align="center" justify="center" enter="pop"><Text weight={600} size={small ? 13 : 17} color="onAccent">{i + 1}</Text></Stack>}
            <Text y={size - (small ? 14 : 4)} x={-14} w={size + 28} align="center" font="title" italic size={small ? 16 : 22} weight={600} leading={1}>{n}</Text></Stack> })}
      </Stack>
      <Col w={small ? screen.width : 380} minH={small ? 0 : H} bg="surface" pad={small ? 20 : 32} gap={22}>
        <Row w="fill" align="end" gap={10}><Text font="title" size={64} leading={0.9} weight={500}>{nights}</Text>
          <Text grow size={18} leading={1.2}>nights on {new Set(stops.map(s => s.isle)).size} islands</Text></Row>
        <Row gap={18}><Text weight={600} size={16}>{cost} in fares</Text>
          <Text weight={600} size={16}>{span(hours)} at sea</Text></Row>
        <Col gap={0}>
          {stops.map((s, i) => (
            <Col key={s.id} gap={0} enter="fade">
              {i > 0 && <Row gap={12} h={40} pad={[13, 0]}><Col w={2} h={40} bg="accent" />
                <Text size="sm" color="muted">{legs[i - 1] ? `${span(legs[i - 1][2])}, sails ${legs[i - 1][4]}` : 'No ferry here'}</Text></Row>}
              <Row w="fill" gap={12}><Stack w={28} h={28} radius={14} bg="accent" align="center" justify="center"><Text size={14} weight={600} color="onAccent">{i + 1}</Text></Stack>
                <Text grow font="title" size={22} weight={600}>{s.isle}</Text>
                  <Stepper value={s.nights} min={0} max={21} onChange={v => stops.put(s.id, { nights: v })} /></Row>
            </Col>))}
          {!stops.length && <Text color="muted" size={16}>Press the island where you land. From there, press any that a ferry reaches.</Text>}
        </Col>
        {stops.length > 0 && <Row gap={8}><Button icon="undo" onPress={() => stops.remove(last.id)}>Last one off</Button>
          <Button kind="quiet" label="Clear the route" onPress={() => stops.forEach(s => stops.remove(s.id))}>Clear</Button></Row>}
      </Col>
    </Row>
  )
}
