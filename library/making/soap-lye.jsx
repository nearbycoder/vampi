export const page = { title: 'Soap and lye', icon: 'drop', about: 'The lye and water for any mix of oils', style: {
  dark: false, colors: { bg: '#f8d9dc', surface: '#fff4f3', raised: '#f0c3c9', line: '#dca3ac', text: '#4a1426', muted: '#8a4a5c', accent: '#4a1426', onAccent: '#fff4f3', bad: '#b01637' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 24, card: 24 } } }
// Grams of sodium hydroxide that turn one gram of each oil to soap; and what it brings: hardness, cleaning, care, from 0 to 100.
const OILS = { 'Olive': [.1353, '#c9cc7a', 17, 0, 82], 'Coconut': [.183, '#fff8ea', 79, 67, 10], 'Palm': [.142, '#f2b066', 50, 1, 49], 'Shea butter': [.1283, '#efe0b9', 45, 0, 54], 'Castor': [.1286, '#e6e2c4', 0, 0, 98], 'Sunflower': [.1358, '#f3d768', 11, 0, 87], 'Rapeseed': [.1328, '#e9cb52', 6, 0, 91], 'Cocoa butter': [.1378, '#d9b98a', 61, 0, 38], 'Sweet almond': [.1391, '#eed9a8', 7, 0, 89], 'Lard': [.141, '#f7efe6', 42, 1, 52] }
export const samples = { './mix': [{ oil: 'Olive', g: 400 }, { oil: 'Coconut', g: 250 }, { oil: 'Shea butter', g: 100 }, { oil: 'Castor', g: 50 }] }
function Num({ value, onChange, label }) {
  const [t, setT] = useState('')
  return <Entry label={label} type="number" w={72} h={40} align="end" size={18} weight={700} value={t !== '' && Number(t) === value ? t : value ? String(value) : ''} onChange={v => { setT(v); onChange(Math.max(0, Math.min(20000, Number(v) || 0))) }} />
}
export default function SoapLye() {
  const n = screen.narrow, mix = useRecords('./mix'), [fat, setFat] = useSaved('superfat', 5),
    [strong, setStrong] = useSaved('lye', 33),
    [liquid, setLiquid] = useSaved('liquid', false), [adding, setAdding] = useState(false)
  const oils = mix.reduce((s, m) => s + m.g, 0),
    pure = mix.reduce((s, m) => s + m.g * (OILS[m.oil] ?? OILS.Olive)[0], 0) * (1 - fat / 100),
    lye = pure * (liquid ? 1.403 / .9 : 1), water = lye * (100 - strong) / strong, all = oils + lye + water,
    mean = i => (oils ? mix.reduce((s, m) => s + m.g * (OILS[m.oil] ?? OILS.Olive)[i], 0) / oils : 0)
  const bars = Math.floor(all / 110), W = n ? screen.width - 32 : 420,
    H = n ? 270 : screen.height - 90
  const layers = [['Water', water, '#bfe0ea'], [liquid ? 'Potash lye' : 'Lye', lye, '#4a1426'], ...mix.filter(m => m.g).map(m => [m.oil, m.g, (OILS[m.oil] ?? OILS.Olive)[1]])]
  const words = [['Hard bar', mean(2), 29, 54], ['Cleans', mean(3), 12, 22], ['Kind to skin', mean(4), 44, 69]]
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="center" justify="center" gap={n ? 20 : 64} pad={n ? [16, 18] : [48, 36]}>
      <Draw w={W} h={H} label="The jug, layer upon layer">
        {({ w, h }) => { const x = 22, bw = w - (n ? 140 : 160), top = 30, tall = h - top - 16; let y = h - 16; return <>
          <Path d={`M${x + bw} ${top + tall * .2}q${n ? 40 : 58} 0 ${n ? 40 : 58} ${tall * .22}t-${n ? 40 : 58} ${tall * .3}`} stroke="surface" strokeW={n ? 13 : 18} />
          <Path d={`M${x - 16} ${top - 14}L${x} ${top + 6}V${h - 30}q0 22 22 22h${bw - 44}q22 0 22 -22V${top - 14}Z`} fill="surface" />
          {layers.map(([l, v, c], i) => { const q = v / Math.max(1, all) * tall * .94; y -= q; return <Fragment key={l + i}><Path d={i ? `M${x + 8} ${y}h${bw - 16}v${q + .6}h${16 - bw}Z` : `M${x + 8} ${y}h${bw - 16}v${Math.max(0, q - 16)}q0 16 -16 16h${48 - bw}q-16 0 -16 -16Z`} fill={c} />{q > 17 && <><Label x={x + 24} y={y + q / 2} base="middle" size={n ? 14 : 17} weight={800} color={c === '#4a1426' ? '#fff4f3' : '#4a1426'}>{l}</Label>
            <Label x={x + bw - 22} y={y + q / 2} base="middle" anchor="end" size={n ? 14 : 17} weight={600} color={c === '#4a1426' ? '#fff4f3' : '#4a1426'}>{`${Math.round(v)}`}</Label></>}</Fragment> })}
        </> }}
      </Draw>
      <Col w={n ? 'fill' : 520} minW={280} gap={n ? 18 : 24}>
        <Row w="fill" gap={n ? 24 : 44} align="end"><Col gap={0} w="hug"><Text size={n ? 58 : 92} weight={800} leading={.95} track={-2}>{lye.toFixed(1)}</Text>
          <Text size={17} weight={700}>g of {liquid ? 'potash, 90%' : 'lye'}</Text></Col>
            <Col gap={0} w="hug"><Text size={n ? 34 : 50} weight={800} leading={1} color="muted">{Math.round(water)}</Text>
          <Text size={17} color="muted">g of water</Text></Col></Row>
        <Col w="fill" pad={[18, 14]} radius={18} bg="accent" color="onAccent"><Text weight={600} leading={1.45} size={15}>Always the lye into the water, never water into lye. Goggles, gloves, an open window. Weigh to the gram. The lye each oil takes is an average, so run any new recipe through a second calculator.</Text></Col>
        <Col gap={0}>{mix.map(m => <Row key={m.id} w="fill" h={48} gap={10} border="line" borders="b"><Col w={18} h={18} radius={9} bg={(OILS[m.oil] ?? OILS.Olive)[1]} border="line" />
          <Text grow weight={700} size={17}>{m.oil}</Text><Text color="muted">{oils ? Math.round(m.g / oils * 100) : 0}%</Text>
            <Num label={`${m.oil}, grams`} value={m.g} onChange={g => mix.put(m.id, { g })} />
          <Text>g</Text><Icon name="close" size={15} color="muted" label={`Remove ${m.oil}`} onPress={() => mix.remove(m.id)} /></Row>)}
          {adding ? <Row w="fill" wrap gap={6} pad={[0, 12]}>{Object.entries(OILS).filter(([o]) => !mix.some(m => m.oil === o)).map(([o, v]) => <Row key={o} h={38} pad={[13, 0]} gap={7} radius={19} bg="surface" onPress={() => { mix.add({ oil: o, g: 100 }); setAdding(false) }} label={`Add ${o}`}><Col w={12} h={12} radius={6} bg={v[1]} border="line" />
            <Text weight={600}>{o}</Text></Row>)}</Row> : <Row pad={[0, 12]}><Button icon="plus" onPress={() => setAdding(true)}>Add an oil</Button></Row>}</Col>
        <Grid cols={n ? 1 : 2} gap={[32, 12]}>
          <Row w="fill"><Text grow>Fat left over, %</Text><Stepper value={fat} min={0} max={15} onChange={setFat} /></Row>
            <Row w="fill"><Text grow>Lye strength, %</Text>
            <Stepper value={strong} min={25} max={40} onChange={setStrong} /></Row>
          <Row w="fill"><Text grow>Liquid soap, with potash</Text>
            <Switch checked={liquid} onChange={setLiquid} label="Liquid soap, with potash" /></Row><Row w="fill"><Text grow>Makes</Text>
            <Text weight={800}>{Math.round(all)} g{liquid ? ' of paste' : `, ${bars} bar${bars === 1 ? '' : 's'}`}</Text></Row>
        </Grid>
        <Row w="fill" gap={n ? 14 : 24}>{words.map(([l, v, a, b]) => <Col key={l} grow gap={5}><Text size={14} weight={600}>{l}</Text>
          <Draw w="fill" h={12}>{({ w }) => <><Rect x={0} y={4} w={w} h={4} r={2} fill="surface" />
            <Rect x={w * a / 100} y={4} w={w * (b - a) / 100} h={4} fill="line" />
          <Circle cx={6 + (w - 12) * v / 100} cy={6} r={6} fill="text" /></>}</Draw>
            <Text size={13} color="muted">{v < a ? 'little' : v > b ? 'a lot' : 'as it should'}</Text></Col>)}</Row>
      </Col>
    </Row>
  )
}
