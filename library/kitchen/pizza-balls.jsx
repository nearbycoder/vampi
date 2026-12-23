export const page = { title: 'Pizza dough', icon: 'pizza', about: 'Count the balls, get the flour', style: {
  dark: true, colors: { bg: '#cf2417', surface: '#b81c10', raised: '#e2412f', line: '#ee7d6e', text: '#ffffff', muted: '#ffd6cd', accent: '#ffffff', onAccent: '#b81c10' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 0, card: 0 }, sizes: { md: 18, sm: 16, xs: 14 } } }

const KINDS = {
  Naples: { ball: 260, wet: 62, salt: 2.8, oil: 0, hours: 24, bake: 'As hot as it goes, on a stone, 2 to 6 minutes' },
  'New York': { ball: 340, wet: 64, salt: 2.4, oil: 2.5, hours: 48, bake: '275 °C on a hot steel, 9 minutes' },
  Roman: { ball: 180, wet: 57, salt: 2.5, oil: 4, hours: 24, bake: '280 °C, rolled thin, 7 minutes' },
  Tray: { ball: 620, wet: 76, salt: 2.5, oil: 3, hours: 24, bake: '250 °C in an oiled tin, 18 minutes' },
}
const WAIT = [4, 8, 24, 48, 72]
// Dry yeast as a share of flour. A day or more is spent in the fridge, where it works slower.
const yeast = h => h <= 8 ? 2.2 / Math.pow(h, 1.1) : { 24: 0.12, 48: 0.08, 72: 0.05 }[h]
const g = n => n >= 1000 ? `${(n / 1000).toFixed(2)} kg` : n >= 10 ? `${Math.round(n)} g` : `${n.toFixed(1)} g`

function Tray({ n, ball, w, h, onSet }) {
  const cols = w > h ? 4 : 3, rows = 12 / cols, cw = w / cols, ch = h / rows, r = Math.min(cw, ch) * 0.46 * Math.pow(Math.min(1, ball / 480), 0.33)
  return (
    <Draw w={w} h={h} label={`${n} balls. Tap to choose how many`} cursor="pointer" onPress={e => onSet(Math.min(12, Math.floor(e.y / ch) * cols + Math.floor(e.x / cw) + 1))}>
      {Array.from({ length: 12 }, (_, i) => { const x = (i % cols + 0.5) * cw, y = (Math.floor(i / cols) + 0.5) * ch, on = i < n
        return <Fragment key={i}>{on ? <><Circle cx={x} cy={y + r * 0.09} r={r} fill="#7f1009" opacity={0.5} motion="smooth" /><Circle cx={x} cy={y} r={r} fill={{ from: '#fffdf6', to: '#ecdcc0', angle: 160 }} motion="spring" /><Arc cx={x} cy={y} r={r * 0.74} from={205} to={250} stroke="#ffffff" strokeW={r * 0.09} /></> : <Circle cx={x} cy={y} r={r * 0.86} stroke="line" strokeW={1.5} dash={[3, 7]} />}</Fragment> })}
    </Draw>
  )
}
export default function Pizza() {
  const [n, setN] = useSaved('n', 4)
  const [kind, setKind] = useSaved('kind', 'Naples')
  const [own, setOwn] = useSaved('own', {})
  const small = screen.narrow, d = { ...KINDS[kind], ...own[kind] }, set = (k, v) => setOwn({ ...own, [kind]: { ...own[kind], [k]: v } })
  const flour = n * d.ball / (1 + (d.wet + d.salt + d.oil + yeast(d.hours)) / 100)
  const parts = [['Strong flour', flour, '100%'], ['Water', flour * d.wet / 100, `${d.wet}%`], ['Fine salt', flour * d.salt / 100, `${d.salt}%`], ['Dry yeast', flour * yeast(d.hours) / 100, `${yeast(d.hours).toFixed(2)}%`], d.oil && ['Olive oil', flour * d.oil / 100, `${d.oil}%`]].filter(Boolean)
  const Flow = small ? Col : Row, plan = d.hours <= 8 ? `Rise ${d.hours - 2} h, ball, then 2 h more` : `2 h out, ${d.hours - 6} h cold, ball, 4 h out`
  useKey('left', () => setN(Math.max(1, n - 1))); useKey('right', () => setN(Math.min(12, n + 1)))
  return (
    <Flow w="fill" minH={screen.height} align="stretch" gap={0}>
      <Col grow={!small} pad={small ? [16, 20, 0, 16] : [44, 36, 40, 56]} gap={small ? 12 : 20} justify="between">
        <Row w="fill" align="end" gap={16}><Text size={small ? 76 : 132} font="title" leading={0.95} upper>{n} {n === 1 ? 'ball' : 'balls'}</Text><Space />{!small && <Text size={20} color="muted" w={190} align="end">{n * d.ball} g of dough in all</Text>}</Row>
        <Tray n={n} ball={d.ball} w={small ? 358 : screen.width - 460 - 92} h={small ? 340 : 470} onSet={setN} />
        <Row w="fill" gap={0} border="text" borders="t" borderW={3}>{Object.keys(KINDS).map(k => <Row key={k} grow h={small ? 46 : 54} onPress={() => setKind(k)} justify="center" bg={k === kind ? 'text' : undefined}><Text size={small ? 18 : 22} weight={600} upper color={k === kind ? 'surface' : 'text'}>{k}</Text></Row>)}</Row>
      </Col>
      <Col w={small ? 'fill' : 460} bg="#ffffff" color="#231410" pad={small ? [22, 18, 30, 18] : [44, 44, 36, 44]} gap={small ? 16 : 22} justify="between">
        <Col gap={0}>{parts.map(([name, v, pc], i) => <Row key={name} w="fill" align="end" gap={12} pad={[0, i ? 7 : 4]} border="#e6d6cf" borders="b"><Col grow gap={0}><Text size={i ? 22 : 24} weight={500} color="#231410">{name}</Text></Col><Text size={16} color="#85675d">{pc}</Text><Text size={i ? 34 : 68} font="title" leading={1.05} color={i ? '#231410' : '#cf2417'} w={i ? 118 : undefined} align="end">{g(v)}</Text></Row>)}</Col>
        <Styled with={{ colors: { text: '#231410', line: '#e6d6cf', accent: '#cf2417', muted: '#85675d', raised: '#f6ece7', surface: '#ffffff' } }}>
          <Col gap={12}>
            {[['Each ball', 'ball', 120, 900, 10, ' g'], ['Water', 'wet', 54, 85, 1, '%'], ['Salt', 'salt', 1.5, 3.5, 0.1, '%']].map(([name, k, lo, hi, by, u]) => <Row key={k} w="fill" gap={14}><Text w={110} color="text">{name} {d[k]}{u}</Text><Col grow><Slider value={d[k]} min={lo} max={hi} step={by} label={name} onChange={v => set(k, v)} /></Col></Row>)}
          </Col>
          <Col gap={10}>
            <Row w="fill" gap={6}>{WAIT.map(h => <Row key={h} grow h={44} justify="center" bg={h === d.hours ? 'text' : 'raised'} onPress={() => set('hours', h)}><Text size={19} weight={600} color={h === d.hours ? 'surface' : 'text'}>{h} h</Text></Row>)}</Row>
            <Text size={18} color="text" leading={1.35}>{plan}. {d.bake}.</Text>
            {own[kind] && <Row onPress={() => setOwn({ ...own, [kind]: undefined })}><Text underline color="muted">Back to the usual {kind}</Text></Row>}
          </Col>
        </Styled>
      </Col>
    </Flow>
  )
}
