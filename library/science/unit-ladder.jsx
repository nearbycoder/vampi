export const page = { title: 'Unit ladder', icon: 'ruler', about: 'Type in any unit and read all the others' }
export const samples = { './kept': [{ kind: 'Length', base: 42195, name: 'Marathon' }, { kind: 'Mass', base: 23, name: 'Hold luggage' }, { kind: 'Volume', base: 0.0002366, name: 'American cup' }, { kind: 'Heat', base: 453.15, name: 'Oven for bread' }] }

// Each unit: name, short name, and how many of the SI unit it is. Heat has its own way there and back.
const KINDS = {
  Length: [['Millimetre', 'mm', 0.001], ['Inch', 'in', 0.0254], ['Foot', 'ft', 0.3048], ['Yard', 'yd', 0.9144], ['Metre', 'm', 1], ['Kilometre', 'km', 1000], ['Mile', 'mi', 1609.344], ['Nautical mile', 'nmi', 1852]],
  Mass: [['Gram', 'g', 0.001], ['Ounce', 'oz', 0.028349523125], ['Pound', 'lb', 0.45359237], ['Kilogram', 'kg', 1], ['Stone', 'st', 6.35029318], ['Tonne', 't', 1000]],
  Volume: [['Millilitre', 'mL', 1e-6], ['Teaspoon, US', 'tsp', 4.92892159375e-6], ['Fluid ounce, US', 'fl oz', 2.95735295625e-5], ['Cup, US', 'cup', 2.365882365e-4], ['Pint, UK', 'pt', 5.6826125e-4], ['Litre', 'L', 0.001], ['Gallon, US', 'gal', 0.003785411784], ['Cubic metre', 'm³', 1]],
  Speed: [['Kilometres an hour', 'km/h', 1 / 3.6], ['Miles an hour', 'mph', 0.44704], ['Knot', 'kn', 1852 / 3600], ['Metres a second', 'm/s', 1]],
  Energy: [['Joule', 'J', 1], ['Kilojoule', 'kJ', 1000], ['Kilocalorie', 'kcal', 4184], ['Watt hour', 'Wh', 3600], ['Kilowatt hour', 'kWh', 3.6e6], ['Electronvolt', 'eV', 1.602176634e-19]],
  Pressure: [['Pascal', 'Pa', 1], ['Hectopascal', 'hPa', 100], ['Mercury, mm', 'mmHg', 133.322387415], ['Pound a square inch', 'psi', 6894.757293168], ['Bar', 'bar', 1e5], ['Atmosphere', 'atm', 101325]],
  Heat: [['Kelvin', 'K', k => k, v => v], ['Celsius', '°C', k => k - 273.15, v => v + 273.15], ['Fahrenheit', '°F', k => k * 1.8 - 459.67, v => (v + 459.67) / 1.8]],
}
// Things to compare with, in SI.
const LIKE = {
  Length: [[0.0018, 'the thickness of a coin'], [0.21, 'the width of an A4 sheet'], [1.7, 'the height of a person'], [12, 'the length of a city bus'], [105, 'the length of a football pitch'], [8849, 'the height of Everest'], [3.844e8, 'the way to the Moon']],
  Mass: [[0.005, 'a sheet of paper'], [0.06, 'an egg'], [1, 'a litre of water'], [70, 'a grown person'], [1500, 'a family car'], [6000, 'an elephant']], Volume: [[5e-6, 'a teaspoon'], [2.5e-4, 'a mug'], [0.01, 'a bucket'], [0.15, 'a bathtub'], [2500, 'an Olympic pool']],
  Speed: [[1.4, 'walking pace'], [5.5, 'an easy pace on a bicycle'], [12, 'the pace of the fastest sprinter'], [33, 'the pace of motorway traffic'], [250, 'the pace of an airliner'], [343, 'the speed of sound in air']],
  Energy: [[4184, 'what warms a litre of water by one degree'], [4e5, 'what a banana holds'], [8.4e6, 'what a person eats in a day'], [3.4e7, 'what a litre of petrol holds']], Pressure: [[1000, 'the weight of 10 cm of water'], [33000, 'the air on Everest'], [101325, 'the air at sea level'], [2.5e5, 'the air in a car tyre'], [1e7, 'the sea a kilometre down']],
  Heat: [[77, 'boiling nitrogen'], [273.15, 'melting ice'], [310, 'a human body'], [373.15, 'boiling water'], [505, 'burning paper'], [1811, 'melting iron']],
}
const START = { Length: 1, Mass: 1, Volume: 0.001, Speed: 100 / 3.6, Energy: 4184, Pressure: 101325, Heat: 293.15 }
const show = v => !isFinite(v) ? '' : v === 0 ? '0' : Math.abs(v) >= 1e12 || Math.abs(v) < 1e-6 ? powers(v) : group(+v.toPrecision(7))
const group = v => { const [a, b] = String(v).split('.'); return a.replace(/\B(?=(\d{3})+$)/g, ' ') + (b ? '.' + b : '') }
const powers = v => { const e = Math.floor(Math.log10(Math.abs(v))); return `${+(v / 10 ** e).toFixed(4)}e${e}` }

export default function UnitLadder() {
  const kept = useRecords('./kept')
  const [kind, setKind] = useSaved('kind', 'Length')
  const [bases, setBases] = useSaved('bases', { ...START, Length: 42195 })
  const [typing, setTyping] = useState(null)
  const [name, setName] = useState('')
  const n = screen.narrow, base = bases[kind], units = KINDS[kind], heat = kind === 'Heat'
  const value = u => heat ? u[2](base) : base / u[2], put = v => setBases({ ...bases, [kind]: v })
  const type = (u, words) => {
    setTyping({ unit: u[1], words })
    const v = Number(words.replace(/\s/g, '').replace(',', '.'))
    if (words.trim() && isFinite(v)) put(heat ? Math.max(0, u[3](v)) : Math.max(0, v * u[2]))
  }
  const near = LIKE[kind].reduce((a, b) => Math.abs(Math.log(b[0] / (base || 1e-9))) < Math.abs(Math.log(a[0] / (base || 1e-9))) ? b : a), times = base / near[0]
  const gap = Math.abs(base - near[0]), like = heat ? (gap < 1 ? `As hot as ${near[1]}.` : `${gap.toFixed(0)} degrees ${base > near[0] ? 'hotter' : 'colder'} than ${near[1]}.`) : `${times > 0.95 && times < 1.05 ? 'About' : `${+times.toPrecision(2)} times`} ${near[1]}.`
  const scale = v => Math.max(0, Math.min(1, (Math.log10(Math.max(1e-9, Math.abs(v))) + 6) / 14))
  const mine = kept.filter(k => k.kind === kind), keep = () => { if (name.trim()) kept.add({ kind, base, name: name.trim() }); setName('') }
  return (
    <Col w="fill" align="center" pad={n ? [16, 20] : [40, 44]}>
      <Col w={Math.min(980, screen.width - (n ? 32 : 80))} gap={n ? 20 : 30}>
        <Scroll dir="x" w="fill" gap={n ? 18 : 28}>{Object.keys(KINDS).map(k => <Text key={k} size={n ? 'xl' : 26} weight={600} color={k === kind ? 'text' : 'muted'} opacity={k === kind ? 1 : 0.6} onPress={() => { setKind(k); setTyping(null) }}>{k}</Text>)}</Scroll>
        <Col w="fill" gap={0} border="line" borders="t">
          {units.map(u => { const on = typing?.unit === u[1], v = value(u); return (
            <Row key={u[1]} w="fill" gap={n ? 10 : 20} minH={n ? 58 : 56} border="line" borders="b">
              <Col w={n ? 104 : 180}><Text color={on ? 'text' : 'muted'} lines={1}>{u[0]}</Text></Col>
              {!n && !heat && <Draw w={190} h={18} label="Size of the number">{({ w }) => <><Line x1={0} x2={w} y1={9} y2={9} stroke="line" strokeW={1} /><Line x1={w * 6 / 14} x2={w * 6 / 14} y1={4} y2={14} stroke="muted" strokeW={1} /><Circle cx={4 + scale(v) * (w - 8)} cy={9} r={4} fill={on ? 'accent' : 'text'} /></>}</Draw>}
              <Entry grow align="end" size={n ? 24 : 30} weight={500} color={on ? 'accent' : 'text'} label={u[0]} value={on ? typing.words : show(v)} onChange={w => type(u, w)} />
              <Text w={n ? 46 : 60} color="muted">{u[1]}</Text>
            </Row>) })}
        </Col>
        <Row w="fill" gap={20} align="start" wrap={n}>
          <Text grow minW={260} size={n ? "xl" : 26} weight={600} leading={1.25}>{like[0].toUpperCase() + like.slice(1)}</Text>
          <Col w={n ? '100%' : 400} gap={0}>
            {mine.map(k => <Row key={k.id} w="fill" gap={10} minH={n ? 44 : 38} pad={[4, 0]} border="line" borders="b" onPress={() => { put(k.base); setTyping(null) }} hover={{ bg: 'surface' }}><Text grow>{k.name}</Text><Text size="sm" color="muted">{show(heat ? units[1][2](k.base) : k.base)} {heat ? '°C' : units.find(u => u[2] === 1)?.[1]}</Text><Icon name="trash" size={14} color="muted" label="Remove" onPress={() => kept.remove(k.id)} /></Row>)}
            <Space h={10} />
            <Input placeholder={mine.length ? 'Keep this one as' : 'Nothing kept yet. Name this one'} value={name} onChange={setName} onEnter={keep} end={<Icon name="plus" size={16} label="Keep" onPress={keep} />} />
          </Col>
        </Row>
      </Col>
    </Col>
  )
}
