export const page = { title: 'Field rotation', icon: 'map', about: 'Eight fields, eight years, and what may follow what', style: {
  dark: false, colors: { bg: '#dfe3c8', surface: '#f4f5e8', raised: '#c9d0a9', line: '#a3ad7f', text: '#24301b', muted: '#5b6746', accent: '#24301b', onAccent: '#f4f5e8', bad: '#a8321a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 6, card: 8 } } }
// Each crop: its family, the years to wait before the family may return, what it leaves or takes in kg of nitrogen, colour, row spacing in the drawing.
const CROPS = { 'Winter wheat': ['cereal', 0, -180, '#d9b550', 5], 'Barley': ['cereal', 0, -130, '#e6cf86', 5], 'Oats': ['cereal', 0, -110, '#cdbd84', 6], 'Rapeseed': ['cabbage', 3, -190, '#f0d62e', 0], 'Field beans': ['legume', 4, 60, '#6f9a55', 9], 'Peas': ['legume', 4, 45, '#98bd69', 7], 'Potatoes': ['potato', 4, -170, '#7a5a3c', 11], 'Sugar beet': ['beet', 3, -120, '#4e7a43', 10], 'Clover ley': ['clover', 1, 120, '#4f9a5a', 0], 'Fallow': ['rest', 0, 0, '#c2a883', 0] }
const Y0 = 2022, YEARS = Array.from({ length: 8 }, (_, i) => Y0 + i)
const F = (name, ha, p, crops, at) => ({ name, ha, p, crops, at })
export const samples = { './fields': [
  F('Long Acre', 11.2, [[2, 3], [34, 2], [32, 30], [3, 27]], ['Winter wheat', 'Rapeseed', 'Winter wheat', 'Field beans', 'Winter wheat', 'Barley', 'Rapeseed', 'Winter wheat']), F('Church Piece', 7.4, [[37, 2], [62, 3], [60, 24], [35, 30]], ['Potatoes', 'Winter wheat', 'Barley', 'Sugar beet', 'Barley', 'Potatoes', 'Winter wheat', 'Peas']),
  F('Mill Bottom', 9.8, [[70, 3], [98, 2], [98, 32], [76, 36], [68, 22]], ['Clover ley', 'Clover ley', 'Winter wheat', 'Oats', 'Peas', 'Winter wheat', 'Barley', 'Clover ley']), F('The Slang', 3.1, [[3, 31], [32, 34], [31, 43], [2, 41]], ['Barley', 'Peas', 'Winter wheat', 'Barley', 'Clover ley', 'Winter wheat', 'Winter wheat', 'Peas']),
  F('Far Hill', 14.5, [[2, 46], [31, 47], [36, 78], [3, 78]], ['Rapeseed', 'Winter wheat', 'Barley', 'Rapeseed', 'Winter wheat', 'Field beans', 'Winter wheat', 'Barley']), F('Home Field', 6.3, [[35, 34], [60, 28], [63, 50], [36, 53]], ['Winter wheat', 'Sugar beet', 'Barley', 'Peas', 'Winter wheat', 'Rapeseed', 'Winter wheat', 'Oats']),
  F('Withy Bed', 8.9, [[69, 38], [98, 36], [98, 62], [72, 64]], ['Barley', 'Clover ley', 'Winter wheat', 'Potatoes', 'Barley', 'Barley', 'Rapeseed', 'Winter wheat']), F('Top Common', 12, [[37, 57], [64, 54], [68, 67], [98, 66], [98, 78], [40, 78]], ['Field beans', 'Winter wheat', 'Oats', 'Clover ley', 'Winter wheat', 'Rapeseed', 'Barley', 'Field beans'], [54, 68])] }
const inside = (x, y, p) => p.reduce((c, [a, b], i) => { const [q, r] = p[(i + p.length - 1) % p.length]; return (b > y) !== (r > y) && x < (q - a) * (y - b) / (r - b) + a ? !c : c }, false)
// What is wrong with a crop here: too soon after its own kind, or a third cereal in a row.
const wrong = (f, i) => {
  const c = CROPS[f.crops[i]]; if (!c) return ''
  for (let k = 1; k <= c[1]; k++) if (CROPS[f.crops[i - k]]?.[0] === c[0] && c[0] !== 'clover') return `${f.crops[i - k]} was here ${k === 1 ? 'last year' : `${k} years before`}; give it ${c[1]} years between`
  return c[0] === 'cereal' && [1, 2].every(k => CROPS[f.crops[i - k]]?.[0] === 'cereal') ? 'third cereal in a row; expect take-all' : ''
}
export default function FieldRotation() {
  const n = screen.narrow, fields = useRecords('./fields'),
    [year, setYear] = useSaved('year', 2027),
    [on, setOn] = useState('s1'),
    i = Math.max(0, Math.min(7, year - Y0)), f = fields.get(on), W = n ? screen.width : screen.width - 400, H = n ? 340 : screen.height,
    k = Math.min(W / 100, (H - (n ? 10 : 100)) / 80), sx = W / 100, sy = n ? H / 80 : (H - 96) / 80
  const trouble = fields.filter(x => wrong(x, i)),
    sums = {}; fields.forEach(x => { sums[x.crops[i]] = (sums[x.crops[i]] ?? 0) + x.ha })
  const rows = (p, gap) => { if (!gap) return ''; const ys = p.map(q => q[1]), out = []; for (let y = Math.min(...ys) + .8; y < Math.max(...ys); y += gap / 7) { const xs = p.flatMap(([a, b], j) => { const [q, r] = p[(j + 1) % p.length]; return (b > y) !== (r > y) ? [a + (q - a) * (y - b) / (r - b)] : [] }).sort((a, b) => a - b); for (let j = 0; j + 1 < xs.length; j += 2) out.push(`M${(xs[j] + .5) * sx} ${y * sy}H${(xs[j + 1] - .5) * sx}`) } return out.join('') }
  const mid = p => { let a = 0, x = 0, y = 0; p.forEach(([q, r], j) => { const [s, t] = p[(j + 1) % p.length], c = q * t - s * r; a += c; x += (q + s) * c; y += (r + t) * c }); return [x / a / 3 * sx, y / a / 3 * sy] }
  const years = <Row w={n ? 'fill' : W} h={n ? 52 : 96} gap={0} bg="text">{YEARS.map(y => <Col key={y} grow h="fill" justify="center" align="center" gap={2} bg={y === year ? 'bg' : undefined} onPress={() => setYear(y)} label={`Year ${y}`}><Text size={n ? 14 : 22} weight={600} color={y === year ? 'text' : '#dfe3c8'}>{n ? `’${String(y).slice(2)}` : y}</Text>{!n && <Text size={12} color={y === year ? 'bad' : '#e9a48f'}>{fields.filter(x => wrong(x, y - Y0)).length ? `${fields.filter(x => wrong(x, y - Y0)).length} too soon` : ' '}</Text>}</Col>)}</Row>
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Col w={n ? 'fill' : W} minW={n ? W : 0} gap={0}>
        <Draw w={W} h={n ? H : H - 96} bg="#8b9a62" label="The farm. Tap a field" cursor="pointer" onPress={e => setOn(fields.find(x => inside(e.x / sx, e.y / sy, x.p))?.id ?? on)}>
          <Path d={`M${66 * sx} 0Q${62 * sx} ${30 * sy} ${66 * sx} ${52 * sy}T${100 * sx} ${64.6 * sy}`} stroke="#6fa3b5" strokeW={n ? 5 : 11} />
          {fields.map(x => { const c = CROPS[x.crops[i]] ?? CROPS.Fallow, [mx, my] = x.at ? [x.at[0] * sx, x.at[1] * sy] : mid(x.p), bad = wrong(x, i), dark = ['potato', 'beet', 'clover'].includes(c[0]); return <Fragment key={x.id}>
            <Poly closed points={x.p.map(([a, b]) => [a * sx, b * sy])} fill={c[3]} stroke={x.id === on ? '#ffffff' : '#4b5a30'} strokeW={x.id === on ? 5 : 2.5} />
              <Path d={rows(x.p, c[4])} stroke="#24301b" strokeW={1.3} opacity={.22} />
            <Label x={mx} y={my - 3} anchor="center" size={n ? 12 : 17} weight={600} color={dark ? '#ffffff' : 'text'}>{x.name}</Label>
              <Label x={mx} y={my + (n ? 12 : 17)} anchor="center" size={n ? 11 : 14} color={dark ? '#ffffff' : 'text'}>{x.crops[i]}</Label>
            {bad && <Circle cx={mx} cy={my - (n ? 24 : 38)} r={n ? 6 : 9} fill="bad" stroke="#ffffff" strokeW={2.5} />}</Fragment> })}
        </Draw>
        {years}
      </Col>
      <Col grow minW={n ? screen.width : 0} pad={n ? [18, 20] : [30, 34]} gap={20}>
        {f && <><Col gap={2}><Entry label="Name of the field" value={f.name} onChange={name => fields.put(f.id, { name })} size={34} weight={600} h={44} />
          <Text color="muted" size={16}>{f.ha} ha in {year}</Text></Col>
          <Row w="fill" gap={3}>{f.crops.map((c, j) => <Col key={j} grow gap={5} align="center" onPress={() => setYear(Y0 + j)} label={`${Y0 + j}: ${c}`}><Col w="fill" h={38} bg={(CROPS[c] ?? CROPS.Fallow)[3]} border={j === i ? 'text' : undefined} borderW={3} />
            <Text size={12} color={wrong(f, j) ? 'bad' : 'muted'} weight={wrong(f, j) || j === i ? 700 : 400}>’{String(Y0 + j).slice(2)}</Text></Col>)}</Row>
          <Text size={16} leading={1.45} color={wrong(f, i) ? 'bad' : 'text'}>{f.crops[i]}: {wrong(f, i) || `nothing against it. ${CROPS[f.crops[i]]?.[2] > 0 ? `Leaves about ${CROPS[f.crops[i]][2]} kg of nitrogen a hectare.` : i && CROPS[f.crops[i - 1]]?.[2] > 0 ? `It can live partly on what the ${f.crops[i - 1].toLowerCase()} left.` : ''}`}</Text>
          <Grid cols={2} gap={6}>{Object.entries(CROPS).map(([c, v]) => { const t = wrong({ ...f, crops: f.crops.with(i, c) }, i); return <Row key={c} w="fill" h={38} pad={[8, 0]} gap={8} radius={5} bg={f.crops[i] === c ? 'surface' : undefined} border={f.crops[i] === c ? 'text' : 'line'} onPress={() => fields.put(f.id, { crops: f.crops.with(i, c) })} label={`Sow ${c}`}><Col w={14} h={14} radius={3} bg={v[3]} />
            <Text grow size={14} lines={1} color={t ? 'muted' : 'text'} strike={!!t}>{c}</Text></Row> })}</Grid></>}
        <Col gap={0}><Text weight={600}>{year} on the whole farm</Text>{Object.entries(sums).sort((a, b) => b[1] - a[1]).map(([c, ha]) => <Row key={c} w="fill" h={30} gap={10}><Text w={104} size={14}>{c}</Text>
          <Draw grow h={10}>{({ w }) => <Rect x={0} y={0} w={w * ha / 40} h={10} fill={(CROPS[c] ?? CROPS.Fallow)[3]} />}</Draw>
            <Text w={50} align="end" size={14}>{ha.toFixed(1)} ha</Text></Row>)}</Col>
        <Text size="sm" color="muted" leading={1.45}>{trouble.length ? `Too soon this year: ${trouble.map(x => x.name).join(', ')}. ` : 'Nothing comes back too soon this year. '}Waits are the usual rules of thumb.</Text>
      </Col>
    </Row>
  )
}
