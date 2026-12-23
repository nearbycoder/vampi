export const page = { title: 'Golf card', icon: 'flag', about: 'Eighteen holes in pencil', style: {
  dark: false, colors: { bg: '#fbf8ee', surface: '#fffef8', raised: '#eee8d4', line: '#9fb09a', text: '#1d3426', muted: '#5f7263', accent: '#b8322a', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 15 }, radius: { control: 2, card: 0 } } }
const PAR = [4, 5, 3, 4, 4, 3, 4, 5, 4, 4, 3, 5, 4, 4, 4, 3, 4, 5], METRES = [352, 478, 156, 371, 340, 168, 389, 502, 361, 344, 149, 467, 395, 328, 377, 181, 402, 491], INDEX = [7, 3, 17, 5, 11, 15, 1, 9, 13, 10, 18, 4, 2, 14, 8, 16, 6, 12]
const WORDS = { '-3': 'Albatross', '-2': 'Eagle', '-1': 'Birdie', 0: 'Par', 1: 'Bogey', 2: 'Double bogey' }
const sum = (l, a, b) => l.slice(a, b).reduce((x, y) => x + (y ?? 0), 0)

// Circles are under par, squares over, twice for two.
function Mark({ n, par, size = 34 }) {
  const d = n - par, c = size / 2, r = c - 2
  return (
    <Draw w={size} h={size}>
      {n && d < 0 && <Circle cx={c} cy={c} r={r} stroke="accent" strokeW={1.5} />}{n && d < -1 && <Circle cx={c} cy={c} r={r - 3.5} stroke="accent" strokeW={1.2} />}
      {n && d > 0 && <Rect x={3} y={3} w={size - 6} h={size - 6} stroke="text" strokeW={1.2} />}{n && d > 1 && <Rect x={6.5} y={6.5} w={size - 13} h={size - 13} stroke="text" strokeW={1} />}
      {n && <Label x={c} y={c + 1} anchor="center" base="middle" font="hand" size={size * 0.72} weight={700} color="#2b4a8a">{n}</Label>}
    </Draw>
  )
}

export default function GolfCard() {
  const [players, setPlayers] = useSaved('players', [{ name: 'Alistair', give: 14, hits: [5, 5, 3, 5, 4, 2, 6, 5, 4, 4, 4] }, { name: 'Noor', give: 9, hits: [4, 6, 3, 4, 4, 3, 5, 4, 5, 5, 3] }])
  const [hole, setHole] = useState(11)
  const [who, setWho] = useState(0)
  const small = screen.narrow, W0 = Math.min(1060, screen.width - (small ? 20 : 96)), p = players[who] ?? players[0], par = PAR[hole]
  const extra = (give, h) => Math.floor(give / 18) + (INDEX[h] <= give % 18 ? 1 : 0)
  const points = q => PAR.reduce((a, x, h) => a + (q.hits[h] ? Math.max(0, 2 + x + extra(q.give, h) - q.hits[h]) : 0), 0)
  const over = q => PAR.reduce((a, x, h) => a + (q.hits[h] ? q.hits[h] - x : 0), 0), sign = n => (n > 0 ? `+${n}` : n === 0 ? 'Level' : `−${-n}`)
  const change = (i, c) => setPlayers(players.map((q, k) => (k === i ? { ...q, ...c } : q)))
  const write = n => { change(who, { hits: PAR.map((_, h) => (h === hole ? n : p.hits[h] ?? null)) }); if (n) { if (who + 1 < players.length) setWho(who + 1); else { setWho(0); setHole(Math.min(17, hole + 1)) } } }
  const Nine = ({ from }) => {
    const holes = Array.from({ length: 9 }, (_, i) => from + i), ids = small ? 58 : 170
    const line = (name, cell, end, rest) => (
      <Row w="fill" gap={0} h={small ? 30 : 32} border="line" borders="b" {...rest}><Row w={ids} h="fill" pad={[small ? 4 : 10, 0]}>{typeof name === 'string' ? <Text size="sm" lines={1}>{name}</Text> : name}</Row>
        {holes.map(h => <Stack key={h} grow h="fill" align="center" justify="center" border="line" borders="l" bg={h === hole ? 'raised' : undefined} onPress={() => setHole(h)} label={`Hole ${h + 1}`}>{cell(h)}</Stack>)}
        <Stack w={small ? 34 : 56} h="fill" align="center" justify="center" border="line" borders="l"><Text weight={700} size={small ? 13 : 15}>{end}</Text></Stack></Row>
    )
    return (
      <Col gap={0} bg="surface" border="line" borderW={1.5}>
        {line(<Text size="sm" color="#ffffff">Hole</Text>, h => <Text weight={700} color={h === hole ? 'text' : '#ffffff'} size="sm">{h + 1}</Text>, <Text color="#ffffff">{from ? 'In' : 'Out'}</Text>, { bg: '#1d4a30' })}
        {!small && line('Metres', h => <Text size="sm" color="muted">{METRES[h]}</Text>, sum(METRES, from, from + 9))}
        {line('Par', h => <Text size="sm">{PAR[h]}</Text>, sum(PAR, from, from + 9))}
        {!small && line('Stroke index', h => <Text size="sm" color="muted">{INDEX[h]}</Text>, '')}
        {players.map((q, i) => <Fragment key={i}>{line(<Text font="hand" size={small ? 18 : 24} weight={700} color="#2b4a8a" lines={1}>{q.name || 'Player'}</Text>, h => <Mark n={q.hits[h]} par={PAR[h]} size={small ? 26 : 36} />, sum(q.hits, from, from + 9) || '', { h: small ? 38 : 46 })}</Fragment>)}
      </Col>
    )
  }
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={small ? [10, 18] : [48, 32]} gap={small ? 18 : 24}>
      <Row w={W0} align="end" gap={16}><Col grow gap={0}><Text size={small ? 28 : 42} weight={600} leading={1.1}>Kestrel Heath</Text><Text color="muted" italic>{`Par ${sum(PAR, 0, 18)}, ${sum(METRES, 0, 18)} metres`}</Text></Col>
        <Button kind="quiet" icon="file" onPress={() => { setPlayers(players.map(q => ({ ...q, hits: [] }))); setHole(0); setWho(0) }}>Clear the card</Button></Row>
      <Col w={W0} gap={14}><Nine from={0} /><Nine from={9} /></Col>
      <Grid cols={small ? 1 : ['fill', 420]} gap={small ? 20 : 48} w={W0}>
        <Col gap={12}>
          <Row w="fill" align="baseline" gap={12}><Text size={34} weight={600}>Hole {hole + 1}</Text><Text color="muted" grow>{`par ${par}, ${METRES[hole]} m`}</Text><Text font="hand" size={26} color="#2b4a8a" weight={700}>{p.name}</Text></Row>
          <Row w="fill" gap={small ? 4 : 8}>{Array.from({ length: 7 }, (_, i) => Math.max(1, par - 2) + i).map(n => <Col key={n} grow h={small ? 58 : 64} align="center" justify="center" gap={0} border={p.hits[hole] === n ? 'accent' : 'line'} borderW={p.hits[hole] === n ? 2 : 1} bg="surface" onPress={() => write(p.hits[hole] === n ? null : n)} label={`${n} strokes, ${WORDS[n - par] ?? 'more'}`}><Text size={24} weight={600}>{n}</Text></Col>)}</Row>
          <Text size="sm" color="muted">{p.hits[hole] ? `${WORDS[p.hits[hole] - par] ?? `${p.hits[hole] - par} over`} for ${p.name}` : `Tap what ${p.name} took.`}</Text>
        </Col>
        <Col gap={0}>
          {players.map((q, i) => (
            <Row key={i} w="fill" h={48} gap={10} border="line" borders="b" bg={i === who ? 'raised' : undefined} pad={[8, 0]} onPress={() => setWho(i)} label={`Score for ${q.name}`}>
              <Entry grow value={q.name} onChange={name => change(i, { name })} label="Name" font="hand" size={24} weight={700} color="#2b4a8a" />
              <Text size="sm" color="muted" onPress={() => change(i, { give: (q.give + 1) % 37 })} label={`Handicap ${q.give}`}>handicap {q.give}</Text><Text weight={700} w={48} align="end">{sign(over(q))}</Text><Text w={52} align="end">{points(q)} pts</Text>
              {players.length > 1 && <Button kind="quiet" size="sm" icon="trash" label={`Remove ${q.name}`} onPress={() => { setPlayers(players.filter((_, k) => k !== i)); setWho(0) }} />}
            </Row>
          ))}
          {players.length < 4 && <Button kind="quiet" icon="plus" onPress={() => setPlayers([...players, { name: 'Guest', give: 18, hits: [] }])}>Add a player</Button>}
        </Col>
      </Grid>
    </Col>
  )
}
