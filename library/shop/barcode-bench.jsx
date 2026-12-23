export const page = { title: 'Barcode Bench', icon: 'hash', about: 'Twelve digits in, a thirteenth worked out, bars to print', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f0f0', line: '#d0d0d0', text: '#000000', muted: '#666666', accent: '#ff3b00', onAccent: '#ffffff' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { sm: 13, md: 15, lg: 18 }, radius: { control: 0, card: 0 }, control: { h: 42, touch: 50, pad: 18 } } }
export const samples = { './codes': [{ name: 'Honey, 340 g', digits: '871234500017', n: 24 }, { name: 'Honey, 1 kg', digits: '871234500024', n: 12 }, { name: 'Beeswax balm', digits: '871234500031', n: 48 }] }
const L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], PARITY = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']
const R = L.map(c => [...c].map(b => b === '1' ? '0' : '1').join('')), G = R.map(c => [...c].reverse().join(''))
const check = d => (10 - [...d].reduce((a, c, i) => a + +c * (i % 2 ? 3 : 1), 0) % 10) % 10
const bits = d => { const p = PARITY[+d[0]]; return '101' + [...d.slice(1, 7)].map((c, i) => (p[i] === 'L' ? L : G)[+c]).join('') + '01010' + [...d.slice(7)].map(c => R[+c]).join('') + '101' }

function Bars({ d, h, on, w = 'fill' }) {
  const b = bits(d), guard = i => i < 3 || i > 91 || (i > 44 && i < 50)
  return (
    <Draw w={w} h={h} label={`Barcode ${d}`}>
      {({ w: W }) => { const u = W / 107, x = i => (i + 11) * u, size = Math.max(8, u * 9.5), long = h - size * 0.55, short = h - size * 1.35, k = on === null || on === undefined ? -1 : on
        const from = k > 0 ? k < 7 ? 3 + (k - 1) * 7 : 50 + (k - 7) * 7 : -1
        return <>
          {from >= 0 && <Rect x={x(from)} y={0} w={u * 7} h={h} fill="accent" opacity={0.18} />}
          <Path fill="#000000" d={[...b].map((v, i) => v === '1' ? `M${x(i).toFixed(2)} 0h${(u * 1.01).toFixed(2)}V${guard(i) ? long : short}h${(-u * 1.01).toFixed(2)}z` : '').join('')} />
          {[...d].map((c, i) => <Label key={i} x={i === 0 ? u * 5 : i < 7 ? x(3 + (i - 1) * 7 + 3.5) : x(50 + (i - 7) * 7 + 3.5)} y={h - 1} anchor="center" size={size} weight={600} font="mono" color={i === k ? 'accent' : '#000000'}>{c}</Label>)}
        </> }}
    </Draw>
  )
}

export default function BarcodeBench() {
  const codes = useRecords('./codes')
  const [at, setAt] = useSaved('at', null)
  const [k, setK] = useState(12)
  const narrow = screen.narrow, c = codes.get(at) ?? codes[0], fresh = () => { const top = codes.reduce((a, x) => Math.max(a, +x.digits), 871234500000 - 1); setAt(codes.add({ name: 'New article', digits: String(Math.min(999999999999, top + 7)).padStart(12, '0'), n: 12 })); setK(12) }
  if (!c) return <Col w="fill" minH={screen.height} align="center" justify="center"><Button kind="primary" size="lg" icon="plus" onPress={fresh}>Make a code</Button></Col>
  const put = f => codes.put(c.id, f), end = check(c.digits), d = c.digits + end, odd = [...c.digits].filter((_, i) => i % 2 === 0).reduce((a, x) => a + +x, 0), even = [...c.digits].filter((_, i) => i % 2).reduce((a, x) => a + +x, 0)
  const type = n => { if (k > 11) return; put({ digits: c.digits.slice(0, k) + n + c.digits.slice(k + 1) }); setK(Math.min(12, k + 1)) }
  useKey('*', q => { if (/^\d$/.test(q)) type(q) }); useKey('left', () => setK(Math.max(0, k - 1))); useKey('right', () => setK(Math.min(12, k + 1)))
  const twin = codes.find(x => x.id !== c.id && x.digits === c.digits)
  const wide = Math.floor((screen.width - 120 - 330 - 64 - 96) / 13), cell = (i, w) => <Stack key={i} w={w} h={narrow ? 38 : 62} align="center" justify="center" bg={i === k ? (i === 12 ? 'accent' : 'text') : undefined} border={i === 12 ? 'accent' : 'text'} borders="b" borderW={3} onPress={() => setK(i)} label={i === 12 ? 'Check digit' : `Digit ${i + 1}`}><Text size={narrow ? 21 : 36} weight={600} color={i === k ? 'onAccent' : i === 12 ? 'accent' : 'text'}>{d[i]}</Text></Stack>
  const work = (
    <Col w="fill" gap={narrow ? 14 : 18}>
      <Row w="fill" gap={narrow ? 2 : 8}>{Array.from({ length: 13 }, (_, i) => cell(i, narrow ? 25 : wide))}</Row>
      {k < 12 ? <Row w="fill" gap={narrow ? 4 : 8} wrap>{Array.from({ length: 10 }, (_, n) => <Stack key={n} w={narrow ? 65 : wide} h={44} bg="raised" align="center" justify="center" onPress={() => type(String(n))} label={`Type ${n}`}><Text size={18} weight={600}>{n}</Text></Stack>)}</Row>
        : <Text size={narrow ? 14 : 16} leading={1.6}>Odd places add up to {odd}. Even places make {even}, times three is {even * 3}. Together {odd + even * 3}, so <Text color="accent" weight={700}>{end}</Text> more reaches {odd + even * 3 + end}.</Text>}
      {twin && <Text color="accent" weight={600}>{twin.name} has this code already.</Text>}
    </Col>
  )
  const sheet = (
    <Col w={narrow ? 'fill' : 330} gap={16}>
      <Row w="fill"><Text weight={600} grow>Labels on the sheet</Text><Stepper value={c.n} min={1} max={96} step={c.n < 12 ? 1 : 12} onChange={v => put({ n: v })} /></Row>
      <Grid cols={4} gap={4}>{Array.from({ length: Math.min(c.n, narrow ? 12 : 24) }, (_, i) => <Col key={i} border="line" pad={5} gap={0}><Draw w="fill" h={24} view={[95, 24]}><Path fill="#000000" d={[...bits(d)].map((v, j) => v === '1' ? `M${j} 0h1.02V24h-1.02z` : '').join('')} /></Draw></Col>)}</Grid>
      <Text size="sm" color="muted">{Math.ceil(c.n / 24)} {c.n > 24 ? 'sheets' : 'sheet'} of 24, each 48 by 25 mm</Text>
    </Col>
  )
  const list = <Col w="fill" gap={0}>{codes.map(x => <Row key={x.id} w="fill" h={46} gap={14} border="text" borders="t" onPress={() => { setAt(x.id); setK(12) }} label={x.name}><Text grow weight={x.id === c.id ? 700 : 400} lines={1}>{x.name}</Text>{!narrow && <Text color="muted">{x.digits}{check(x.digits)}</Text>}<Text w={34} align="right">{x.n}</Text><Icon name="close" size={16} color="muted" label={`Remove ${x.name}`} onPress={() => codes.remove(x.id)} /></Row>)}<Row w="fill" pad={[0, 10]} border="text" borders="t" gap={10}><Button kind="primary" icon="plus" onPress={fresh}>New code</Button><Button kind="quiet" icon="copy" onPress={() => app.copy(d)}>Copy {narrow ? '' : d}</Button></Row></Col>
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [14, 18] : [60, 40]} gap={narrow ? 22 : 34}>
      <Entry w="fill" size={narrow ? 26 : 34} weight={700} h={narrow ? 40 : 50} label="Article" value={c.name} onChange={v => put({ name: v })} />
      <Bars d={d} h={narrow ? 190 : 270} on={k} />
      {narrow ? <>{work}{sheet}{list}</> : <Row w="fill" gap={64} align="start"><Col grow gap={34}>{work}{list}</Col>{sheet}</Row>}
    </Col>
  )
}
