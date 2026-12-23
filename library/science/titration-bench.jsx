export const page = { title: 'Titration bench', icon: 'flask', about: 'Find the strength of an acid, drop by drop', style: {
  dark: false, colors: { bg: '#f2f4f8', surface: '#ffffff', raised: '#e4e8f0', line: '#c5ccd9', text: '#161b2b', muted: '#5a6379', accent: '#c2187a', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 6, card: 4 } } }
export const samples = { './runs': [{ acid: 'Vinegar', ml: 21.35, found: 0.0854, real: 0.085 }] }

const SOUR = { Hydrochloric: null, Vinegar: 1.75e-5 } // the second is acetic acid and its Ka
const DYES = {
  Phenolphthalein: [8.2, 10, [205, 219, 236, 0.5], [214, 22, 130, 0.75]], 'Bromothymol blue': [6, 7.6, [240, 196, 40, 0.7], [28, 92, 196, 0.7]], 'Methyl orange': [3.1, 4.4, [222, 50, 40, 0.75], [246, 178, 50, 0.7]],
}
const BASE = 0.1, FLASK = 25, FULL = 50 // mol/L of sodium hydroxide, mL of acid, mL in the burette
// The charges in the flask must cancel: H + Na = OH + the acid's own ion. Halve the range of pH until they do.
function pHof(ml, strength, ka) {
  const V = FLASK + ml, na = BASE * ml / V, c = strength * FLASK / V
  let low = 0, high = 14
  for (let i = 0; i < 40; i++) { const p = (low + high) / 2, h = 10 ** -p; if (h + na - 1e-14 / h - (ka ? c * ka / (ka + h) : c) > 0) low = p; else high = p }
  return (low + high) / 2
}
const tint = (dye, pH) => { const [a, b, from, to] = DYES[dye], t = Math.max(0, Math.min(1, (pH - a) / (b - a))), m = from.map((v, i) => v + (to[i] - v) * t); return { fill: '#' + m.slice(0, 3).map(v => Math.round(v).toString(16).padStart(2, '0')).join(''), opacity: m[3] } }
const unknown = () => Math.round(60 + Math.random() * 80) / 1000

function Glass({ ml, look, drip, high, onDrop }) {
  return (
    <Draw w="fill" h={high} label="Burette: press for one drop" cursor="pointer" onPress={onDrop}>
      {({ w, h }) => {
        const cx = w / 2, top = 14, tube = h * 0.52, mark = v => top + 8 + (tube - 24) * v / FULL, tap = top + tube, neck = tap + 46, foot = h - 16, half = Math.min(92, w * 0.32), level = foot - 58 - ml * 0.55, at = y => 13 + (half - 13) * Math.max(0, (y - neck - 30) / (foot - neck - 30))
        return (
          <>
            <Path d={`M${cx - half - 30} ${foot + 6}H${cx + half + 30}`} stroke="text" strokeW={4} />
            <Rect x={cx - 11} y={mark(ml)} w={22} h={Math.max(0, tap - 8 - mark(ml))} fill="#9fc3ea" opacity={0.65} />
            <Path d={`M${cx - 11} ${top}V${tap - 8}L${cx - 4} ${tap}V${tap + 24}L${cx} ${tap + 34}L${cx + 4} ${tap + 24}V${tap}L${cx + 11} ${tap - 8}V${top}`} stroke="text" strokeW={2} />
            <Path d={Array.from({ length: 51 }, (_, i) => `M${cx + 11} ${mark(i).toFixed(1)}h${i % 5 ? -6 : -12}`).join('')} stroke="text" strokeW={0.9} />
            {[0, 10, 20, 30, 40, 50].map(v => <Label key={v} x={cx + 20} y={mark(v)} base="middle" size={12} color="muted">{v}</Label>)}
            <Line x1={cx - 46} x2={cx - 14} y1={mark(ml)} y2={mark(ml)} stroke="accent" strokeW={2} /><Label x={cx - 52} y={mark(ml)} anchor="end" base="middle" size={15} weight={700} color="accent">{ml.toFixed(2)}</Label>
            <Rect x={cx - 15} y={tap + 4} w={30} h={8} r={3} fill="text" />
            {drip > 0 && <Circle cx={cx} cy={tap + 38 + (1 - drip) * (level - tap - 42)} r={3.4} fill="#6fa5de" />}
            <Path d={`M${cx - at(level)} ${level}H${cx + at(level)}L${cx + half} ${foot}H${cx - half}Z`} {...look} />
            <Path d={`M${cx - 13} ${neck}V${neck + 30}L${cx - half} ${foot}Q${cx - half} ${foot + 4} ${cx - half + 8} ${foot + 4}H${cx + half - 8}Q${cx + half} ${foot + 4} ${cx + half} ${foot}L${cx + 13} ${neck + 30}V${neck}M${cx - 18} ${neck}H${cx - 11}M${cx + 11} ${neck}H${cx + 18}`} stroke="text" strokeW={2} />
          </>
        )
      }}
    </Draw>
  )
}

export default function TitrationBench() {
  const n = screen.narrow, runs = useRecords('./runs')
  const [acid, setAcid] = useSaved('acid', 'Hydrochloric')
  const [dye, setDye] = useSaved('dye', 'Phenolphthalein')
  const [real, setReal] = useSaved('real', 0.094)
  const [track, setTrack] = useSaved('track', [0, 5, 10, 15, 20, 22, 23, 23.3])
  const [drip, setDrip] = useState(0)
  const [flow, setFlow] = useState(false)
  const [answer, setAnswer] = useState('')
  const [told, setTold] = useState(null)
  const ml = track.at(-1), ka = SOUR[acid], pH = pHof(ml, real, ka), look = tint(dye, pH)
  const add = v => { setTrack([...track.slice(-399), Math.min(FULL, +(ml + v).toFixed(2))]); setDrip(1) }
  useInterval(() => { setDrip(d => Math.max(0, d - 0.2)); if (flow && ml < FULL) add(0.1) }, drip > 0 || flow ? 40 : null)
  const fresh = to => { setAcid(to); setReal(unknown()); setTrack([0]); setTold(null); setAnswer(''); setFlow(false) }
  const check = () => { const v = Number(answer.replace(',', '.')); if (!v) return; setTold(Math.abs(v - real) / real); runs.add({ acid, ml, found: v, real }) }
  const plot = ({ w, h }) => {
    const X = v => 30 + v / FULL * (w - 38), Y = p => h - 24 - p / 14 * (h - 34), [a, b] = DYES[dye]
    return (
      <>
        <Rect x={30} y={Y(b)} w={w - 38} h={Y(a) - Y(b)} fill="accent" opacity={0.12} />
        {[0, 2, 4, 6, 8, 10, 12, 14].map(p => <Fragment key={p}><Line x1={30} x2={w - 8} y1={Y(p)} y2={Y(p)} stroke="line" strokeW={p === 0 ? 1.6 : 0.8} /><Label x={22} y={Y(p)} anchor="end" base="middle" size={12} color="muted">{p}</Label></Fragment>)}
        {[0, 10, 20, 30, 40, 50].map(v => <Label key={v} x={X(v)} y={h - 5} anchor="center" size={12} color="muted">{v}</Label>)}
        <Label x={w - 12} y={Y((a + b) / 2)} base="middle" anchor="end" size={12} color="accent">{dye} turns</Label>
        <Path d={track.map((v, i) => `${i ? 'L' : 'M'}${X(v).toFixed(1)} ${Y(pHof(v, real, ka)).toFixed(1)}`).join('')} stroke="text" strokeW={2.4} />
        {track.length < 60 && track.map((v, i) => <Circle key={i} cx={X(v)} cy={Y(pHof(v, real, ka))} r={3} fill="surface" stroke="text" strokeW={1.6} />)}
        <Circle cx={X(ml)} cy={Y(pH)} r={6} fill="accent" />
      </>
    )
  }
  return (
    <Row w="fill" minH={screen.height} gap={0} align="stretch" wrap={n}>
      <Col w={n ? '100%' : 390} bg="surface" pad={n ? 8 : [20, 20]} border="line" borders={n ? 'b' : 'r'}><Glass ml={ml} look={look} drip={drip} high={n ? 420 : screen.height - 40} onDrop={() => add(0.05)} /></Col>
      <Col grow={!n} w={n ? '100%' : undefined} pad={n ? 18 : [44, 34]} gap={n ? 18 : 24}>
        <Row w="fill" align="end" gap={20} wrap={n}>
          <Row align="baseline" gap={10} grow={!n} w={n ? '100%' : undefined}><Text size="xl" color="muted">pH</Text><Text size={n ? 68 : 88} weight={300} leading={0.9} track={-3}>{pH.toFixed(2)}</Text></Row>
          <Row gap={6}><Button size="lg" onPress={() => add(1)}>1 mL</Button><Button size="lg" kind="primary" icon="drop" onPress={() => add(0.05)}>One drop</Button><Button size="lg" kind="outline" onPress={() => setFlow(!flow)}>{flow ? 'Shut' : 'Open'}</Button></Row>
        </Row>
        <Draw w="fill" h={n ? 230 : 300} label="pH against volume added">{plot}</Draw>
        <Row w="fill" gap={12} wrap><Choice value={acid} options={Object.keys(SOUR)} onChange={fresh} /><Select value={dye} options={Object.keys(DYES)} onChange={setDye} label="Indicator" /><Button kind="quiet" icon="refresh" onPress={() => fresh(acid)}>New flask</Button></Row>
        <Row w="fill" gap={n ? 16 : 40} align="start" wrap={n}>
          <Col grow minW={270} gap={8}>
            <Text weight={600}>How strong was the acid?</Text>
            <Text size="sm" color="muted" leading={1.5}>The flask holds 25.00 mL. The burette holds 0.100 mol/L sodium hydroxide. Stop where the colour stays, then divide.</Text>
            <Row w="fill" gap={8}><Input grow placeholder="mol/L" label="Strength in mol per litre" value={answer} onChange={setAnswer} onEnter={check} /><Button onPress={check}>Check</Button></Row>
            {told !== null && <Text color={told < 0.01 ? '#1d7a4a' : 'accent'} weight={500}>{told < 0.01 ? `Within ${(told * 100).toFixed(1)} %. Good work.` : `Out by ${(told * 100).toFixed(1)} %. It was ${real.toFixed(3)}.`}</Text>}
          </Col>
          <Col grow minW={240} gap={0}>
            <Text weight={600}>Earlier runs</Text>
            {!runs.length && <Text size="sm" color="muted">None yet.</Text>}
            {runs.slice(-4).map(r => <Row key={r.id} w="fill" minH={34} gap={10} border="line" borders="b"><Text grow size="sm">{r.acid}</Text><Text size="sm" color="muted">{r.ml.toFixed(2)} mL</Text><Text size="sm" weight={600}>{r.found}</Text><Icon name="trash" size={14} color="muted" label="Remove" onPress={() => runs.remove(r.id)} /></Row>)}
          </Col>
        </Row>
      </Col>
    </Row>
  )
}
