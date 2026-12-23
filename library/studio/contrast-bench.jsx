export const page = { title: 'Contrast bench', icon: 'eye', about: 'Can these two colours carry words?', style: {
  dark: false, colors: { bg: '#f4f4f2', surface: '#ffffff', raised: '#e8e8e5', line: '#d3d3cf', text: '#161616', muted: '#5f5f5b', accent: '#161616', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 6, card: 10 } } }

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16))
const lum = hex => { const [r, g, b] = rgb(hex).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4) }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)]; return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const toHsl = hex => {
  const [r, g, b] = rgb(hex).map(v => v / 255), top = Math.max(r, g, b), low = Math.min(r, g, b), d = top - low, l = (top + low) / 2
  if (!d) return [0, 0, l * 100]
  const h = top === r ? ((g - b) / d + 6) % 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h * 60, d / (1 - Math.abs(2 * l - 1)) * 100, l * 100]
}
const toHex = ([h, s, l]) => { const a = s / 100 * Math.min(l / 100, 1 - l / 100); return '#' + [0, 8, 4].map(n => { const k = (n + h / 30) % 12; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }).join('') }
// The smallest change in lightness that passes, looking both ways.
const mend = (ink, paper, goal) => {
  const [h, s, l] = toHsl(ink)
  for (let d = 0; d <= 100; d += 0.5) for (const v of [l - d, l + d]) if (v >= 0 && v <= 100 && ratio(toHex([h, s, v]), paper) >= goal) return toHex([h, s, v])
  return null
}
export const samples = { './pairs': [{ ink: '#0f3d3e', paper: '#e2dcc8' }, { ink: '#f7c5a8', paper: '#5b2333' }, { ink: '#8d99ae', paper: '#edf2f4' }, { ink: '#ffffff', paper: '#e85d04' }, { ink: '#1d3557', paper: '#a8dadc' }] }

const GOALS = [[3, 'Large words', '24 and up'], [4.5, 'Body text', 'AA'], [7, 'Small print', 'AAA']]

function Mix({ name, value, onChange, ink }) {
  const hsl = toHsl(value), [text, setText] = useState(null)
  const set = (i, v) => { const q = [...hsl]; q[i] = v; onChange(toHex(q)) }
  const type = t => { setText(t); const s = t.startsWith('#') ? t : '#' + t; if (/^#[0-9a-fA-F]{6}$/.test(s)) { onChange(s.toLowerCase()); setText(null) } }
  return (
    <Col grow gap={8} w="fill">
      <Row w="fill" gap={10}><Text size="sm" color={ink} grow>{name}</Text><Entry w={92} align="end" size={14} weight={600} color={ink} value={text ?? value} label={`${name} code`} onChange={type} onEnter={() => setText(null)} font="mono" /></Row>
      <Styled with={{ colors: { line: ink + '55', text: ink } }}>{['Hue', 'Strength', 'Light'].map((n, i) => <Row key={n} w="fill" gap={12}><Text size="sm" color={ink} w={64}>{n}</Text><Col grow><Slider label={`${name} ${n}`} max={i ? 100 : 359} value={hsl[i]} color={ink} onChange={v => set(i, v)} /></Col></Row>)}</Styled>
    </Col>
  )
}

export default function ContrastBench() {
  const pairs = useRecords('./pairs')
  const [ink, setInk] = useSaved('ink', '#c8553d')
  const [paper, setPaper] = useSaved('paper', '#f7e3d0')
  const slim = screen.narrow, r = ratio(ink, paper), tone = lum(paper) > 0.3 ? '#161616' : '#ffffff', fixed = r < 4.5 ? mend(ink, paper, 4.5) : r < 7 ? mend(ink, paper, 7) : null
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Col w="fill" grow bg={paper} pad={slim ? [18, 20] : [48, 36]} gap={slim ? 16 : 20} motion="smooth">
        <Row w="fill" align="start">
          <Stack grow align="start"><Text size={slim ? 104 : 216} weight={700} color={ink} leading={0.95} track={slim ? -5 : -11}>{r.toFixed(2)}</Text></Stack>
          {!slim && <Col w={330} gap={10} pad={[0, 14, 0, 0]}>
            <Text size={28} weight={600} color={ink} leading={1.15}>The ferry leaves at ten past six</Text>
            <Text size={15} color={ink}>Tickets are sold on the pier until five minutes before. Bicycles travel free on weekdays.</Text><Text size={11} color={ink}>In strong wind the last crossing may be cancelled.</Text>
          </Col>}
        </Row>
        {slim && <Text size={15} color={ink}>Tickets are sold on the pier until five minutes before. Bicycles travel free on weekdays.</Text>}
        <Row w="fill" gap={slim ? 14 : 36} wrap={slim}>
          {GOALS.map(([goal, name, note]) => <Row key={goal} gap={10}><Stack w={26} h={26} radius={13} bg={r >= goal ? tone : paper} border={tone} borderW={2} align="center" justify="center"><Icon name={r >= goal ? 'check' : 'minus'} size={15} color={r >= goal ? paper : tone} /></Stack><Col gap={0}><Text size="sm" weight={600} color={tone}>{name}</Text><Text size="xs" color={tone}>{`${note}, ${goal}:1`}</Text></Col></Row>)}
          {!slim && <Space />}
          {fixed && <Row h={42} gap={10} pad={[14, 0]} radius={21} bg={fixed} label="Use the nearest colour that passes" onPress={() => setInk(fixed)}><Text size="sm" weight={600} color={paper}>{`Nearest that passes ${r < 4.5 ? 'body text' : 'small print'}: ${fixed}`}</Text></Row>}
        </Row>
        <Col w="fill" h={1} bg={tone + '33'} />
        <Row w="fill" gap={slim ? 22 : 56} align="start" wrap={slim}><Mix name="Words" value={ink} onChange={setInk} ink={tone} />{!slim && <Button kind="quiet" icon="repeat" label="Swap the two" color={tone} onPress={() => { setInk(paper); setPaper(ink) }} />}<Mix name="Paper" value={paper} onChange={setPaper} ink={tone} /></Row>
      </Col>
      <Row w="fill" gap={0} align="stretch" wrap={slim}>
        <Col w={slim ? '33.33%' : 110} h={slim ? 92 : 124} align="center" justify="center" gap={6} label="Keep this pair" onPress={() => pairs.add({ ink, paper })}><Icon name="plus" size={22} /><Text size="sm">Keep pair</Text></Col>
        {pairs.slice(slim ? -5 : -8).map(p => (
          <Stack key={p.id} w={slim ? '33.33%' : undefined} grow={!slim} h={slim ? 92 : 124} bg={p.paper} align="end">
            <Col w="fill" h="fill" pad={14} justify="between" label={`Use pair ${p.ink} on ${p.paper}`} onPress={() => { setInk(p.ink); setPaper(p.paper) }}><Text size={slim ? 24 : 32} weight={700} color={p.ink} leading={1}>Aa</Text><Text size="sm" weight={600} color={lum(p.paper) > 0.3 ? '#161616' : '#ffffff'}>{ratio(p.ink, p.paper).toFixed(1)}</Text></Col>
            <Row pad={8} label="Remove pair" onPress={() => pairs.remove(p.id)}><Icon name="close" size={14} color={lum(p.paper) > 0.3 ? '#161616' : '#ffffff'} /></Row>
          </Stack>
        ))}
      </Row>
    </Col>
  )
}
