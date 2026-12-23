export const page = { title: 'Valve fingering', icon: 'music', about: 'Press three valves and see every note they give', style: {
  dark: true, colors: { bg: '#0d3b3a', surface: '#124a48', raised: '#1b5a57', line: '#3a7672', text: '#fdf3dc', muted: '#a3c6bd', accent: '#f0bf58', onAccent: '#2b1c05', bad: '#ff9b85', good: '#b9e08c' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { md: 16, sm: 14, lg: 20 }, radius: { control: 24, card: 18 } } }
// Half steps each fingering lowers the tube, and the open notes of the tube as written for trumpet. 60 is middle C.
const LOWER = { '': 0, 2: 1, 1: 2, 12: 3, 23: 4, 13: 5, 123: 6 }, OPEN = [60, 67, 72, 76, 79, 84], NAMES = ['C', 'C#', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'], LETTER = [0, 0, 1, 2, 2, 3, 3, 4, 5, 5, 6, 6], SIGN = [0, 1, 0, -1, 0, 0, 1, 0, -1, 0, -1, 0]
const say = m => NAMES[m % 12] + (Math.floor(m / 12) - 1), step = m => LETTER[m % 12] + (Math.floor(m / 12) - 5) * 7
// The fingering a teacher gives first: the shortest tube that reaches the note.
const best = m => Object.entries(LOWER).filter(([, d]) => OPEN.includes(m + d)).sort((a, b) => a[1] - b[1])[0]?.[0] ?? ''
const TIPS = { 13: 'Sharp by nature. Push the third slide out.', 123: 'Very sharp. Third slide out as far as it goes.', 12: 'A little sharp. Ease the first slide out.', 23: 'Sits well in tune.' }
export const samples = { './tries': [[61, 0], [68, 1], [63, 0], [70, 1], [66, 1], [61, 1]].map(([note, right]) => ({ note, right: !!right })) }

export default function ValveFingering() {
  const tries = useRecords('./tries'), n = screen.narrow, Box = n ? Col : Row
  const [down, setDown] = useState('12')
  const [ask, setAsk] = useState(null)
  const [told, setTold] = useState(null)
  const flip = v => { setTold(null); setDown(down.includes(v) ? down.replace(v, '') : [...down + v].sort().join('')) }
  useKey('1', () => flip('1')); useKey('2', () => flip('2')); useKey('3', () => flip('3'))
  const low = LOWER[down === '3' ? '12' : down], notes = OPEN.map(o => o - low), missed = [...new Set(tries.filter(t => !t.right).map(t => t.note))].map(m => [m, tries.filter(t => t.note === m && !t.right).length - tries.filter(t => t.note === m && t.right).length]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1])
  const next = () => { const all = Array.from({ length: 31 }, (_, i) => 54 + i), k = tries.length; setAsk(k % 3 === 2 && missed[0] && missed[0][0] !== ask ? missed[0][0] : all[(k * 11 + (ask ?? 60) * 7 + 5) % 31]); setTold(null); setDown('') }
  const answer = () => { const right = notes.includes(ask) ; tries.add({ note: ask, right }); setTold(right) }
  const shown = ask === null ? notes : told === false ? [ask] : [ask], g = n ? 13 : 20, W = n ? 362 : 640, H = g * 17, base = H - g * 5
  const Valve = ({ v }) => { const on = down.includes(v), s = n ? 100 : 128; return <Draw w={s} h={s * 1.9} onPress={() => flip(v)} cursor="pointer" label={`Valve ${v}${on ? ', pressed' : ''}`}>
    <Rect x={s * 0.1} y={s * 0.92} w={s * 0.8} h={s * 0.98} r={8} fill={{ from: '#f5d489', to: '#a8741f' }} /><Rect x={s * 0.04} y={s * 0.84} w={s * 0.92} h={s * 0.17} r={7} fill="#e9bd62" stroke="#8c5e14" strokeW={1.5} />
    <Rect x={s * 0.43} y={on ? s * 0.62 : s * 0.34} w={s * 0.14} h={on ? s * 0.22 : s * 0.5} fill="#cfd5d3" /><Rect x={s * 0.2} y={on ? s * 0.54 : s * 0.2} w={s * 0.6} h={s * 0.14} r={8} fill="#c9963b" /><Rect x={s * 0.24} y={on ? s * 0.49 : s * 0.15} w={s * 0.52} h={s * 0.1} r={8} fill={on ? '#f0bf58' : '#fdf8ea'} />
    <Label x={s / 2} y={s * 1.48} anchor="center" base="middle" size={s * 0.3} weight={600} color="#4a300a">{v}</Label></Draw> }
  return (
    <Box w="fill" minH={screen.height} gap={n ? 14 : 60} pad={n ? [14, 18] : [64, 40]} align="center" justify="center">
      <Col w={n ? 'fill' : W} gap={n ? 8 : 18}>
        <Text size={n ? 34 : 60} weight={600} leading={1.1}>{ask === null ? down ? `${[...down].join(' and ')} down` : 'All open' : told === null ? `Play ${say(ask)}` : told ? `${say(ask)}, right` : `${say(ask)} is ${best(ask) ? [...best(ask)].join(' and ') : 'open'}`}</Text>
        <Text color={ask !== null && told === false ? 'bad' : 'muted'} size={n ? 'md' : 'lg'}>{ask !== null ? told === null ? 'Press the valves, then answer' : told && down !== best(ask) ? `It sounds, though ${best(ask) || 'open'} is the usual way` : TIPS[best(ask)] ?? 'Keep the air moving' : TIPS[down === '3' ? '12' : down] ?? `${notes.length} notes, by lip alone`}</Text>
        <Draw w={W} h={H} label="Written notes">
          {[0, 1, 2, 3, 4].map(i => <Line key={i} x1={0} x2={W} y1={base - (i + 1) * g + g} y2={base - i * g} stroke="muted" strokeW={1.2} />)}
          {shown.map((m, i) => { const x = shown.length > 1 ? W * (0.09 + i * 0.165) : W / 2, st = step(m) - 2, y = base - st * g / 2, sign = SIGN[m % 12], hot = told !== null || ask === null; return <Fragment key={m}>
            {Array.from({ length: 6 }, (_, k) => -2 - 2 * k).filter(k => k >= st).concat([10, 12].filter(k => k <= st)).map(k => <Line key={k} x1={x - g * 1.1} x2={x + g * 1.1} y1={base - k * g / 2} y2={base - k * g / 2} stroke="muted" strokeW={1.4} />)}
            <Path d={`M${x - g * 0.66} ${y + g * 0.1}C${x - g * 0.6} ${y - g * 0.5} ${x + g * 0.5} ${y - g * 0.7} ${x + g * 0.66} ${y - g * 0.1}C${x + g * 0.6} ${y + g * 0.5} ${x - g * 0.5} ${y + g * 0.7} ${x - g * 0.66} ${y + g * 0.1}Z`} fill={hot ? 'accent' : 'text'} strokeW={0} /><Line x1={x + (st < 4 ? 1 : -1) * g * 0.62} x2={x + (st < 4 ? 1 : -1) * g * 0.62} y1={y} y2={y + (st < 4 ? -3.2 : 3.2) * g} stroke={hot ? 'accent' : 'text'} strokeW={2} />
            {sign > 0 && <>{[-1.35, -1.05].map(q => <Line key={q} x1={x + q * g} x2={x + q * g} y1={y - g * 0.75} y2={y + g * 0.8} stroke="text" strokeW={1.6} />)}{[-0.28, 0.3].map(q => <Line key={q} x1={x - g * 1.55} x2={x - g * 0.85} y1={y + q * g + g * 0.09} y2={y + q * g - g * 0.09} stroke="text" strokeW={3} />)}</>}
            {sign < 0 && <Path d={`M${x - g * 1.4} ${y - g * 1.5}V${y + g * 0.6}C${x - g * 0.6} ${y + g * 0.1} ${x - g * 0.7} ${y - g * 0.65} ${x - g * 1.4} ${y - g * 0.1}`} stroke="text" strokeW={2} />}
            {(ask === null || told !== null) && <Label x={x} y={H - 6} anchor="center" size={n ? 14 : 20} weight={600} color="text">{say(m)}</Label>}</Fragment> })}
        </Draw>
      </Col>
      <Col gap={n ? 14 : 26} align="center" w={n ? 'fill' : undefined}>
        <Row w="hug" gap={n ? 8 : 12}><Valve v="1" /><Valve v="2" /><Valve v="3" /></Row>
        <Row w="hug" gap={10}>{ask === null ? <Button size="lg" kind="primary" onPress={next}>Ask me a note</Button> : <>{told === null ? <Button size="lg" kind="primary" onPress={answer}>That is it</Button> : <Button size="lg" kind="primary" onPress={next}>Next note</Button>}<Button size="lg" onPress={() => { setAsk(null); setTold(null) }}>Stop</Button></>}</Row>
        <Text color="muted" align="center">{tries.length ? `${tries.filter(t => t.right).length} of ${tries.length} right${missed.length ? `. Look again at ${missed.slice(0, 3).map(([m]) => say(m)).join(', ')}.` : '.'}` : 'No answers yet'}</Text>
        {!!tries.length && <Button size="sm" kind="quiet" icon="undo" onPress={() => tries.forEach(t => tries.remove(t.id))}>Start the count again</Button>}
      </Col>
    </Box>
  )
}
