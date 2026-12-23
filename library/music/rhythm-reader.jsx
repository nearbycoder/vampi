export const page = { title: 'Rhythm reader', icon: 'target', about: 'Read a bar, tap it, see how close you were', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#efefef', line: '#d9d9d9', text: '#0b0b0b', muted: '#6a6a6a', accent: '#e30613', onAccent: '#ffffff', good: '#0a7d3c' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { hero: 64 }, radius: { control: 0, card: 0 } } }
// A beat is cut in sixteenths; a minus is a rest. Three pools, from plain to crossed.
const POOLS = [['4', '2 2', '-4', '2 2'], ['1 1 1 1', '2 1 1', '1 1 2', '2 2', '4', '-2 2'], ['1 2 1', '3 1', '-1 1 2', '1 1 2', '-2 1 1', '2 -1 1', '1 3']]
const LEVELS = ['Plain', 'Sixteenths', 'Crossed'], R4 = 'M15 -88 31 -68Q26 -62 23 -58Q20 -54 20 -49Q20 -46 23 -42Q25 -38 30 -31L29 -29Q24 -32 20 -32Q18 -32 16 -30Q15 -28 15 -26Q15 -22 16 -20Q18 -17 20 -14L19 -12Q12 -17 8 -21Q5 -26 5 -30Q5 -35 8 -37Q10 -39 14 -39Q17 -39 22 -36L7 -57Q17 -66 17 -74Q17 -80 10 -88Z', R8 = 'M16 -27 25 -61Q23 -59 20 -58Q18 -57 15 -57Q11 -57 8 -60Q5 -62 5 -66Q5 -69 7 -71Q9 -73 12 -73Q15 -73 17 -71Q19 -69 19 -66Q19 -64 18 -62Q24 -62 29 -70H31L19 -27Z'
const place = (d, x, y, s) => d.replace(/([MLQH])([^MLQHZ]*)/g, (_, c, r) => c + r.trim().split(' ').map((v, i) => (c !== 'H' && i % 2 ? y + v * s : x + v * s).toFixed(1)).join(' '))
const make = level => { const pool = level ? [...POOLS[level], ...POOLS[level - 1].slice(0, 2)] : POOLS[0], b = Array.from({ length: 4 }, () => pool[Math.floor(Math.random() * pool.length)]); if (b[0][0] === '-') b[0] = '2 2'; return b }
const read = bar => bar.flatMap((cell, b) => { let at = b * 4; return cell.split(' ').map(Number).map(d => { const n = { at, len: Math.abs(d), rest: d < 0, beat: b }; at += n.len; return n }) })

function Staff({ notes, head, marks }) {
  return (
    <Draw w="fill" h={210} label="The bar to read">
      {({ w }) => {
        const L = 34, step = (w - L - 16) / 16, x = at => L + (at + 0.5) * step, Y = 118, top = 50
        return (
          <>
            {head >= 0 && head < 16 && <Rect x={L + head * step} y={20} w={3} h={150} fill="accent" />}
            <Line x1={0} x2={w} y1={Y} y2={Y} stroke="text" strokeW={1.4} /><Line x1={1} x2={1} y1={Y - 28} y2={Y + 28} stroke="text" strokeW={2} /><Line x1={w - 9} x2={w - 9} y1={Y - 28} y2={Y + 28} stroke="text" strokeW={1.5} /><Line x1={w - 3} x2={w - 3} y1={Y - 28} y2={Y + 28} stroke="text" strokeW={6} cap="butt" />
            {[0, 1, 2, 3].map(b => {
              const cell = notes.filter(n => n.beat === b), hit = cell.filter(n => !n.rest), first = hit[0], last = hit.at(-1)
              return <Fragment key={b}>
                <Label x={x(b * 4)} y={200} size={14} weight={600} anchor="center" color="muted">{b + 1}</Label>
                {hit.length > 1 && <Rect x={x(first.at) + 8} y={top} w={x(last.at) - x(first.at) + 2} h={8} fill="text" />}
                {hit.length > 1 && hit.map((n, i) => { if (n.len !== 1) return null; const m = hit[i + 1], one = m && m.len === 1; return one ? <Rect key={i} x={x(n.at) + 8} y={top + 13} w={x(m.at) - x(n.at) + 2} h={8} fill="text" /> : hit[i - 1]?.len === 1 ? null : <Rect key={i} x={x(n.at) + (m ? 8 : -4)} y={top + 13} w={14} h={8} fill="text" /> })}
                {hit.length === 1 && first.len < 4 && [0, first.len === 1 && 12].map((o, i) => o !== false && <Path key={i} d={`M${x(first.at) + 9} ${top + o}q2 14 13 20q4 8 -1 18q-1 -14 -12 -18Z`} fill="text" strokeW={0} />)}
                {cell.map(n => n.rest ? <Path key={n.at} d={n.len === 4 ? place(R4, x(n.at) - 16, Y + 42, 0.86) : place(R8, x(n.at) - 14, Y + 44, 0.86)} fill="text" strokeW={0} /> : <Fragment key={n.at}>
                  <Path d={`M${x(n.at) - 10} ${Y + 4}C${x(n.at) - 12} ${Y - 6} ${x(n.at) + 6} ${Y - 12} ${x(n.at) + 10} ${Y - 4}C${x(n.at) + 12} ${Y + 6} ${x(n.at) - 6} ${Y + 12} ${x(n.at) - 10} ${Y + 4}Z`} fill="text" strokeW={0} />
                  <Line x1={x(n.at) + 9} x2={x(n.at) + 9} y1={Y - 3} y2={top} stroke="text" strokeW={2} cap="butt" />{n.len === 3 && <Circle cx={x(n.at) + 19} cy={Y - 7} r={2.8} fill="text" />}</Fragment>)}
              </Fragment>
            })}
            {marks.map((m, i) => <Circle key={i} cx={Math.max(6, Math.min(w - 6, x(m.at)))} cy={168} r={6} fill={m.ok ? 'good' : 'accent'} />)}
          </>
        )
      }}
    </Draw>
  )
}
export default function RhythmReader() {
  const n = screen.narrow, Box = n ? Col : Row
  const [level, setLevel] = useSaved('level', 1)
  const [bpm, setBpm] = useSaved('bpm', 72)
  const [best, setBest] = useSaved('best', [0, 0, 0])
  const [row, setRow] = useState(0)
  const [bar, setBar] = useState(['2 2', '1 1 2', '4', '3 1'])
  const [start, setStart] = useState(null)
  const [taps, setTaps] = useState([])
  const [score, setScore] = useState(null)
  const notes = read(bar), six = 15000 / bpm, t = now(), head = start === null ? -99 : (t - start) / six - 16
  // Each note takes the tap nearest to it, at most half a sixteenth and a bit away.
  const finish = () => {
    const want = notes.filter(x => !x.rest), left = [...taps]; let off = 0, hits = 0
    for (const w of want) { const near = left.sort((a, b) => Math.abs(a.at - w.at) - Math.abs(b.at - w.at))[0]; if (near && Math.abs(near.at - w.at) < 0.75) { hits++; off += (near.at - w.at) * six; left.shift() } }
    const pct = Math.round(Math.max(0, hits - left.length * 0.5) / want.length * 100), clean = pct === 100, run = clean ? row + 1 : 0
    setScore({ pct, off: hits ? Math.round(off / hits) : 0, extra: left.length, missed: want.length - hits }); setStart(null); setRow(run)
    if (run > best[level]) setBest(best.map((b, i) => i === level ? run : b))
  }
  useInterval(() => { if (head > 16.6) finish(); else setTaps(l => [...l]) }, start === null ? null : 50)
  const begin = () => { setTaps([]); setScore(null); setStart(now()) }
  const tap = () => { if (start === null) { begin(); return } const at = (now() - start) / six - 16; if (at > -0.9) setTaps([...taps, { at, ok: notes.some(x => !x.rest && Math.abs(x.at - at) < 0.75) }]) }
  const fresh = (l = level) => { setBar(make(l)); setTaps([]); setScore(null); setStart(null) }
  useKey('space', tap); useKey('right', () => fresh())
  const count = head < 0 && start !== null ? Math.max(1, Math.min(4, Math.floor(head / 4) + 5)) : null
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Box w="fill" gap={n ? 12 : 20} pad={n ? [18, 18] : [48, 32]}>
        <Row gap={18} grow={!n}>{LEVELS.map((l, i) => <Text key={l} size={n ? 17 : 22} weight={700} color={i === level ? 'text' : '#8a8a8a'} onPress={() => { setLevel(i); setRow(0); fresh(i) }}>{l}</Text>)}</Row>
        <Row gap={8}><Button icon="minus" label="Slower" onPress={() => setBpm(Math.max(40, bpm - 4))} /><Text w={76} align="center" weight={600}>{bpm} bpm</Text><Button icon="plus" label="Faster" onPress={() => setBpm(Math.min(160, bpm + 4))} /><Button kind="primary" bg="text" iconEnd="chevron-right" onPress={() => fresh()}>New bar</Button></Row>
      </Box>
      <Col w="fill" pad={n ? [14, 12] : [48, 20]}><Staff notes={notes} head={head} marks={taps} /></Col>
      <Row w="fill" pad={n ? [18, 10] : [48, 14]} gap={n ? 20 : 48} align="start" minH={96}>
        {score ? <><Col gap={0}><Text size={n ? 34 : 44} weight={700} leading={1}>{score.pct}%</Text><Text color="muted">{score.missed ? `${score.missed} missed` : 'all found'}{score.extra ? `, ${score.extra} too many` : ''}</Text></Col>
          <Col gap={0}><Text size={n ? 34 : 44} weight={700} leading={1}>{Math.abs(score.off)} ms</Text><Text color="muted">{Math.abs(score.off) < 12 ? 'on the beat' : score.off < 0 ? 'early on average' : 'late on average'}</Text></Col></>
          : <Text color="muted" size="lg" maxW={520}>{start === null ? 'Four beats are counted in, then the red line moves. Tap every note, leave the rests alone.' : 'Keep going to the end of the bar.'}</Text>}
        <Space /><Col align="end" gap={0} minW={n ? 116 : 160}><Text size={n ? 34 : 44} weight={700} leading={1}>{row}</Text><Text color="muted">in a row, best {best[level]}</Text></Col>
      </Row>
      <Col w="fill" grow minH={n ? 260 : 280} bg="accent" align="center" justify="center" gap={4} onPress={tap} label="Tap" press={{ opacity: 0.9 }}>
        <Text size={n ? 96 : 150} weight={700} color="onAccent" leading={1}>{count ?? (start === null ? 'Start' : 'Tap')}</Text><Text color="onAccent">{n ? 'Press anywhere on the red' : 'Press here or the space bar'}</Text>
      </Col>
    </Col>
  )
}
