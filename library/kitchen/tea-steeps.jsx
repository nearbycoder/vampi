export const page = { title: 'Steeps', icon: 'cup', about: 'One pot of leaves, many small cups', style: {
  dark: false, colors: { bg: '#c9d8ce', surface: '#dbe6dd', raised: '#bccec2', line: '#9ab3a3', text: '#1b2b26', muted: '#4c6259', accent: '#1b2b26', onAccent: '#dbe6dd' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 999, card: 0 }, sizes: { md: 16, sm: 14 } } }
const TEAS = {
  Sencha: { heat: 70, first: 60, add: [-30, 15, 30, 60], leaf: 5, ink: '#c6cf5a', cups: 4, how: 'Cool the water in the cup first.' },
  'White peony': { heat: 85, first: 30, add: [10, 10, 15, 20, 30, 45, 60], leaf: 5, ink: '#e6cf7a', cups: 7, how: 'Slow to open. The third is the best.' },
  'Tie Guan Yin': { heat: 95, first: 20, add: [5, 5, 10, 10, 15, 20, 30], leaf: 7, ink: '#dfb53f', cups: 8, how: 'Rinse for five seconds and pour away.' },
  'Red Dian Hong': { heat: 92, first: 15, add: [5, 5, 10, 15, 20, 30], leaf: 5, ink: '#b4541e', cups: 7, how: 'Pour high for malt, low for sweetness.' },
  'Ripe pu-erh': { heat: 99, first: 10, add: [0, 5, 5, 10, 10, 20, 30, 60, 120], leaf: 7, ink: '#451a10', cups: 10, how: 'Rinse twice. It keeps going all afternoon.' },
}
const NUM = ['First', 'Second', 'Third', 'Fourth', 'Fifth', 'Sixth', 'Seventh', 'Eighth', 'Ninth', 'Tenth']
const secs = (t, n) => Math.max(10, t.first + t.add.slice(0, n).reduce((a, x) => a + x, 0)), say = s => s >= 60 ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : `${s}`
const pale = (n, all) => Math.round(92 - n / all * 68)

// Looking straight down into a cup.
function Cup({ size, ink, strong, fill = 1, rim }) {
  const c = size / 2
  return <><Circle cx={c} cy={c + size * 0.025} r={c * 0.95} fill="#1b2b26" opacity={0.14} /><Circle cx={c} cy={c} r={c * 0.94} fill={{ from: '#ffffff', to: '#e3ebe4', angle: 140 }} /><Circle cx={c} cy={c} r={c * 0.84} fill="#f4f7f2" />
    {fill > 0 && <Circle cx={c} cy={c} r={c * 0.8 * Math.sqrt(fill)} fill={`${ink}/${strong}`} motion="smooth" />}
    {fill > 0.9 && <Arc cx={c} cy={c} r={c * 0.68} from={205} to={250} stroke="#ffffff" strokeW={size * 0.018} opacity={0.55} />}
    {rim > 0 && <Arc cx={c} cy={c} r={c * 0.94} from={-90} to={-90 + 359.9 * rim} stroke="text" strokeW={2.5} />}</>
}
export default function Steeps() {
  const [tea, setTea] = useSaved('tea', 'Tie Guan Yin')
  const [n, setN] = useSaved('n', 0)
  const [pot, setPot] = useSaved('pot', 120)
  const [off, setOff] = useSaved('off', 0)
  const [ends, setEnds] = useState(null)
  const time = useNow(ends ? 100 : 60000), small = screen.narrow, t = TEAS[tea] ?? TEAS.Sencha, spent = n >= t.cups
  const long = Math.max(5, secs(t, n) + off), left = ends ? (ends - time) / 1000 : long, ready = ends && left <= 0, size = small ? 290 : Math.min(460, screen.height - 320)
  const press = () => { if (spent) { setN(0); setOff(0) } else if (!ends) setEnds(now() + long * 1000); else { if (ready || left < long - 4) setN(n + 1); setEnds(null) } }
  useKey('space', press)
  const pick = k => { setTea(k); setN(0); setOff(0); setEnds(null) }
  const little = small ? 34 : 58
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={small ? 18 : 20} pad={small ? [18, 22] : [56, 40]}>
      <Row w="fill" gap={small ? 16 : 34} justify="center" wrap={small}>{Object.keys(TEAS).map(k => <Row key={k} minH={34} onPress={() => pick(k)}><Text size={small ? 16 : 18} italic={k === tea} weight={k === tea ? 600 : 400} color={k === tea ? 'text' : 'muted'}>{k}</Text></Row>)}</Row>
      <Grid cols={small ? 1 : ['fill', size, 'fill']} gap={small ? 14 : 60} w="fill" maxW={1080} align="center">
        {!small && <Col align="end" gap={4}><Text size={44} weight={300} leading={1}>{t.heat} °C</Text><Text color="muted">{(pot * t.leaf / 100).toFixed(1)} g of leaf in {pot} ml</Text><Row w="hug" gap={2}><Button kind="quiet" size="sm" icon="minus" label="Smaller pot" off={pot <= 60} onPress={() => setPot(pot - 20)} /><Button kind="quiet" size="sm" icon="plus" label="Larger pot" off={pot >= 600} onPress={() => setPot(pot + 20)} /></Row></Col>}
        <Row w="fill" justify="center">
          <Stack w={size} h={size} align="center" justify="center" onPress={press} label={spent ? 'Fresh leaves' : ends ? 'Pour' : 'Steep'}>
            <Draw x={0} y={0} w={size} h={size}><Cup size={size} ink={t.ink} strong={ready ? pale(n, t.cups) : Math.max(9, pale(n, t.cups) * (1 - Math.max(0, left) / long))} fill={spent ? 0 : 1} rim={ends && !ready ? 1 - left / long : 0} /></Draw>
            <Col w="hug" align="center" gap={2}>
              <Text size={spent || ready ? size * 0.13 : size * 0.26} weight={300} leading={1} color={ends && t.ink === '#451a10' && pale(n, t.cups) > 40 && left < long * 0.4 ? '#ffffff' : 'text'}>{spent ? 'Fresh leaves' : ready ? 'Pour' : say(Math.ceil(left))}</Text>
              {!ends && !spent && <Text color="muted" italic>touch to steep</Text>}
            </Col>
          </Stack>
        </Row>
        <Col align={small ? 'center' : 'start'} gap={4}>
          <Text size={small ? 32 : 44} weight={300} leading={1}>{spent ? 'The leaves are done' : `${NUM[n]} cup`}</Text>
          <Text color="muted" align={small ? 'center' : 'start'} maxW={260} leading={1.45}>{small ? `${t.heat} °C, ${(pot * t.leaf / 100).toFixed(1)} g in ${pot} ml. ` : ''}{t.how}</Text>
          {!spent && !ends && <Row w="hug" gap={2}><Button kind="quiet" size="sm" icon="minus" label="Shorter from now on" onPress={() => setOff(Math.max(-60, off - 5))} /><Text size="sm" color="muted">{off ? `${off > 0 ? '+' : ''}${off} s to taste` : 'to taste'}</Text><Button kind="quiet" size="sm" icon="plus" label="Longer from now on" onPress={() => setOff(off + 5)} /></Row>}
        </Col>
      </Grid>
      <Row w="fill" gap={small ? 6 : 18} justify="center" wrap={small}>
        {Array.from({ length: t.cups }, (_, i) => (
          <Col key={i} align="center" gap={6} w="hug" onPress={() => { setN(i); setEnds(null) }} label={`${NUM[i]} cup`}>
            <Draw w={little} h={little}><Cup size={little} ink={t.ink} strong={pale(i, t.cups)} fill={i < n ? 0.12 : 1} rim={i === n ? 1 : 0} /></Draw>
            {!small && <Text size="sm" color={i === n ? 'text' : 'muted'}>{say(Math.max(5, secs(t, i) + off))}</Text>}
          </Col>))}
      </Row>
    </Col>
  )
}
