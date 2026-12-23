export const page = { title: 'Pour over', icon: 'coffee', about: 'Follow the line with the kettle', style: {
  dark: false, colors: { bg: '#e8edf0', surface: '#f8fafb', raised: '#dbe3e7', line: '#bccad1', text: '#20160f', muted: '#5f6b70', accent: '#8a4b20', onAccent: '#ffffff' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 22, card: 20 } } }
export const samples = { './brews': [
  { day: today(-3), bean: 'Kochere, washed', dose: 18, ratio: 16, grind: 24, took: 196, taste: 'sharp' }, { day: today(-2), bean: 'Kochere, washed', dose: 18, ratio: 16, grind: 22, took: 214, taste: 'right' }, { day: today(-1), bean: 'Huila, honey', dose: 15, ratio: 15.5, grind: 22, took: 188, taste: 'right' }] }

const POURS = [[0, 10, 0.16, 'Bloom'], [45, 65, 0.44, 'Second pour'], [90, 110, 0.72, 'Third pour'], [130, 150, 1, 'Last pour']], DONE = 210
const NEXT = { sharp: g => `Sharp last time. Grind finer, about ${g - 1}.`, right: g => `Right last time. Stay at ${g}.`, bitter: g => `Bitter last time. Grind coarser, about ${g + 1}.` }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s) % 60).padStart(2, '0')}`
const target = t => { let was = 0; for (const [a, b, w] of POURS) { if (t < a) return was; if (t < b) return was + (w - was) * (t - a) / (b - a); was = w } return 1 }

function Curve({ t, water, h }) {
  return (
    <Draw w="fill" h={h}>{({ w }) => {
      const x = s => 6 + s / DONE * (w - 12), y = v => h - 34 - v * (h - 80), T = Math.min(DONE, t)
      const line = to => { const pts = [[0, 0]]; for (const [a, b] of POURS) for (const s of [a, b]) if (s < to) pts.push([s, target(s)]); pts.push([to, target(to)]); return pts.map(([s, v], i) => `${i ? 'L' : 'M'}${x(s).toFixed(1)} ${y(v).toFixed(1)}`).join('') }
      return <>
        {POURS.map(([a, , v, n], i) => <Fragment key={n}><Line x1={x(a)} x2={x(a)} y1={h - 34} y2={y(v) - 6} stroke="line" strokeW={1} dash={[2, 5]} /><Label x={x(POURS[i][1]) + (i === 3 ? -6 : 4)} y={y(v) - 12} size={15} weight={600} anchor={i === 3 ? 'center' : 'start'} color={T >= a ? 'text' : 'muted'}>{`${Math.round(water * v)} g`}</Label><Label x={x(a)} y={h - 10} size={12} color="muted">{clock(a)}</Label></Fragment>)}
        <Path d={line(DONE)} stroke="line" strokeW={5} />
        {T > 0 && <Path d={line(T) + `L${x(T)} ${h - 34}L${x(0)} ${h - 34}Z`} fill={{ from: '#8a4b2055', to: '#8a4b2008' }} />}
        {T > 0 && <Path d={line(T)} stroke="accent" strokeW={5} />}
        <Circle cx={x(T)} cy={y(target(T))} r={11} fill="accent" stroke="surface" strokeW={4} />
        <Label x={w - 4} y={h - 10} anchor="end" size={12} color="muted">{clock(DONE)}</Label>
      </>
    }}</Draw>
  )
}
export default function Pour() {
  const brews = useRecords('./brews')
  const [dose, setDose] = useSaved('dose', 18)
  const [ratio, setRatio] = useSaved('ratio', 16)
  const [grind, setGrind] = useSaved('grind', 22)
  const [bean, setBean] = useSaved('bean', 'Kochere, washed')
  const [from, setFrom] = useState(null)
  const [held, setHeld] = useState(0)
  const time = useNow(from ? 100 : 60000), small = screen.narrow
  const t = from ? (time - from) / 1000 : held, water = Math.round(dose * ratio), on = !!from
  const pour = POURS.findLast(p => t >= p[0]), pouring = t < pour[1], next = POURS.find(p => p[0] > t), over = t >= DONE
  const said = !t ? 'Rinse the paper, level the bed' : over ? 'Lift the dripper' : pouring ? `${pour[3]}: pour to` : next ? `Wait for ${clock(next[0])}` : 'Let it drain'
  const go = () => { if (on) { setHeld(t); setFrom(null) } else setFrom(now() - held * 1000) }
  useKey('space', go)
  const keep = taste => { brews.add({ day: today(), bean: bean.trim() || 'House beans', dose, ratio, grind, took: Math.round(t), taste }); setFrom(null); setHeld(0) }
  const Head = small ? Col : Row, last = brews.filter(b => b.bean === bean).at(-1)
  const dial = [['Coffee', dose, setDose, 8, 40, 1, 'g'], ['Ratio', ratio, setRatio, 13, 18, 0.5, ''], ['Grind', grind, setGrind, 1, 40, 1, '']]
  return (
    <Col w="fill" minH={screen.height} pad={small ? [18, 20] : [56, 40]} gap={small ? 18 : 22} justify="between">
      <Head w="fill" align="start" gap={20}>
        <Col grow={!small} gap={4}>
          <Text size={small ? 20 : 26} color="muted">{said}</Text>
          <Row gap={14} align="end"><Text size={small ? 104 : 168} weight={300} leading={0.88} track={-5}>{!t ? water : Math.round(water * (pouring ? pour[2] : target(t)))}</Text><Text size={small ? 26 : 38} weight={300} color="muted">{t ? 'g on the scale' : 'g of water'}</Text></Row>
        </Col>
        <Row gap={14} align="center"><Text size={small ? 40 : 52} weight={300} w={small ? 96 : 124}>{clock(t)}</Text>
          <Row w={64} h={64} radius={32} bg="accent" justify="center" onPress={go} label={on ? 'Hold' : 'Start pouring'} hover={{ opacity: 0.88 }}><Icon name={on ? 'pause' : 'play'} size={26} color="onAccent" /></Row>
          <Button kind="quiet" icon="refresh" label="From the start" off={!t} onPress={() => { setFrom(null); setHeld(0) }} /></Row>
      </Head>
      <Curve t={t} water={water} h={small ? 250 : 300} />
      {t > 150 ? (
        <Row w="fill" gap={10} wrap enter="rise"><Text size="lg" grow minW={180}>How does it taste?</Text>{['sharp', 'right', 'bitter'].map(k => <Button key={k} size="lg" onPress={() => keep(k)}>{k[0].toUpperCase() + k.slice(1)}</Button>)}</Row>
      ) : (
        <Grid cols={small ? 1 : [340, 'fill', 300]} gap={small ? 16 : 40}>
          <Row w="fill" gap={8} justify="between">{dial.map(([n, v, set, lo, hi, by, u]) => <Col key={n} w="hug" gap={2} align="center"><Text size="sm" color="muted">{n}</Text><Text size={28} weight={500}>{v}{u && ` ${u}`}</Text><Row gap={2}><Button size="sm" kind="quiet" icon="minus" label={`Less ${n}`} off={v <= lo} onPress={() => set(v - by)} /><Button size="sm" kind="quiet" icon="plus" label={`More ${n}`} off={v >= hi} onPress={() => set(v + by)} /></Row></Col>)}</Row>
          <Col gap={6}><Text size="sm" color="muted">Beans</Text><Entry value={bean} label="Beans" placeholder="Which beans" size={24} weight={500} onChange={setBean} /><Text color="accent">{last ? NEXT[last.taste](last.grind) : 'A first cup of these. Start in the middle.'}</Text></Col>
          <Col gap={0}>{[...brews].reverse().slice(0, 3).map(b => <Row key={b.id} w="fill" gap={10} h={34} border="line" borders="b" onPress={() => { setBean(b.bean); setDose(b.dose); setRatio(b.ratio); setGrind(b.grind) }} label={`Brew ${b.bean} again`}><Text grow lines={1} size="sm">{b.bean}</Text><Text size="sm" color="muted">{b.dose} g, {clock(b.took)}, {b.taste}</Text></Row>)}{!brews.length && <Text size="sm" color="muted">Cups you rate are kept here.</Text>}</Col>
        </Grid>)}
    </Col>
  )
}
