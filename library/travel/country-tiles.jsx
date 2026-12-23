export const page = { title: 'Country tiles', icon: 'flag', about: 'Europe as tiles: been, lived, or next', style: {
  dark: false, colors: { bg: '#fbf6ec', surface: '#ffffff', raised: '#ece4d3', line: '#d9cfb9', text: '#22241f', muted: '#6e6a5a', accent: '#e4572e', onAccent: '#ffffff', good: '#1d7a57', bad: '#b8321c' },
  fonts: { body: 'grotesk', title: 'grotesk' },
    radius: { control: 4, card: 4 } } }
// Column and row of each country on a grid of 12 by 11.
const MAP = `IS 0 0 Iceland|NO 5 0 Norway|SE 6 0 Sweden|FI 7 0 Finland|EE 8 1 Estonia|LV 8 2 Latvia|LT 8 3 Lithuania|RU 9 1 Russia|IE 1 3 Ireland|GB 2 3 United Kingdom|DK 5 2 Denmark|NL 4 3 Netherlands|BE 3 4 Belgium|LU 4 4 Luxembourg|DE 5 3 Germany|PL 6 3 Poland|BY 9 3 Belarus|UA 9 4 Ukraine|CZ 6 4 Czechia|SK 7 4 Slovakia|MD 9 5 Moldova|FR 3 5 France|CH 4 5 Switzerland|LI 5 4 Liechtenstein|AT 5 5 Austria|HU 7 5 Hungary|RO 8 5 Romania|PT 1 7 Portugal|ES 2 7 Spain|AD 3 6 Andorra|MC 4 6 Monaco|IT 5 6 Italy|SM 5 7 San Marino|VA 4 7 Vatican City|SI 6 5 Slovenia|HR 6 6 Croatia|BA 7 6 Bosnia and Herzegovina|RS 8 6 Serbia|BG 9 6 Bulgaria|ME 7 7 Montenegro|XK 8 7 Kosovo|MK 9 7 North Macedonia|AL 8 8 Albania|GR 9 8 Greece|TR 10 7 Türkiye|MT 5 9 Malta|CY 11 9 Cyprus|GE 11 5 Georgia|AM 11 6 Armenia|AZ 11 4 Azerbaijan`.split('|').map(s => { const [code, x, y, ...n] = s.split(' '); return { code, x: +x, y: +y, name: n.join(' ') } })
const PLACE = { been: ['Been', '#e4572e', '#ffffff'],
  lived: ['Lived', '#17301f', '#f3f0e2'],
    next: ['Next', '#f3c94b', '#2d2300'] }
export const samples = { './been': [['PT', 'been', '2019'],
  ['ES', 'been', '2016'],
  ['FR', 'been', '2023'],
  ['IT', 'been', '2024'], ['DE', 'lived', '2014'],
    ['AT', 'been', '2015'], ['CZ', 'been', '2014'], ['DK', 'been', '2022'],
  ['SE', 'lived', '2018'], ['NO', 'been', '2018'],
    ['GB', 'been', '2011'], ['SI', 'next', ''], ['GE', 'next', ''],
    ['IS', 'next', ''], ['PL', 'been', '2017'],
      ['GR', 'been', '2021']].map(([id, how, year]) => ({ id, how, year })) }

export default function Tiles() {
  const been = useRecords('./been'), small = screen.narrow
  const [on, setOn] = useState('GE')
  const T = small ? Math.floor((screen.width - 24) / 12) : Math.min(68, Math.floor((screen.height - 80) / 10)),
    c = MAP.find(m => m.code === on), mine = been.get(on)
  const count = k => been.filter(b => b.how === k).length, seen = count('been') + count('lived')
  const mark = how => mine?.how === how ? been.remove(on) : been.put(on, { how, year: mine?.year || (how === 'next' ? '' : today().slice(0, 4)) })
  const decades = Object.entries(been.filter(b => b.year && b.how !== 'next').reduce((o, b) => ({ ...o, [b.year]: [...(o[b.year] ?? []),
    b.id] }), {})).sort((a, b) => b[0] - a[0])
  const move = (dx, dy) => { const near = MAP.filter(m => (m.x - c.x) * dx + (m.y - c.y) * dy > 0).sort((a, b) => Math.abs(a.x - c.x) + Math.abs(a.y - c.y) + (dx ? Math.abs(a.y - c.y) : Math.abs(a.x - c.x)) * 2 - Math.abs(b.x - c.x) - Math.abs(b.y - c.y) - (dx ? Math.abs(b.y - c.y) : Math.abs(b.x - c.x)) * 2)[0]; if (near) setOn(near.code) }
  useKey('left', () => move(-1, 0)); useKey('right', () => move(1, 0));
  useKey('up', () => move(0, -1)); useKey('down', () => move(0, 1)); useKey('enter', () => mark('been'))
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 12 : 44} pad={small ? [12, 20] : 24}>
      <Stack w={12 * T} h={10 * T}>
        {MAP.map(m => { const b = been.get(m.code),
          [, bg, ink] = PLACE[b?.how] ?? [0, 'raised', '#6e6a5a'], sel = m.code === on
          return <Stack key={m.code} x={m.x * T} y={m.y * T} w={T - 3} h={T - 3} radius={3} bg={bg} border={sel ? 'text' : bg} borderW={sel ? 3 : 1} align="center" justify="center" onPress={() => setOn(m.code)} label={`${m.name}${b ? ', ' + PLACE[b.how][0] : ''}`} motion="smooth" hover={{ border: 'text' }}>
            <Text size={small ? 13 : 21} weight={600} color={ink}>{m.code}</Text></Stack> })}
        {!small && <Col x={0} y={T * 8.2} gap={0}><Row align="end" gap={10}><Text size={92} weight={600} leading={0.9} track={-5}>{seen}</Text>
          <Text size={18} leading={1.3} color="muted">of {MAP.length}{'\n'}countries</Text></Row></Col>}
      </Stack>
      <Col w={small ? 'fill' : 290} gap={26} pad={small ? 6 : 0}>
        {small && <Row align="end" gap={10}><Text size={84} weight={600} leading={0.9} track={-5}>{seen}</Text>
          <Text size={18} leading={1.3} color="muted">of {MAP.length}{'\n'}countries</Text></Row>}
        <Col gap={14}>
          <Text size={30} weight={600} leading={1.1}>{c.name}</Text>
          <Row gap={6} w="fill">{Object.entries(PLACE).map(([k, [name, bg, ink]]) => <Col key={k} grow h={48} align="center" justify="center" radius={4} bg={mine?.how === k ? bg : undefined} border={mine?.how === k ? bg : 'line'} borderW={2} onPress={() => mark(k)} label={name} motion="smooth"><Text weight={600} color={mine?.how === k ? ink : 'text'}>{name}</Text></Col>)}</Row>
          {mine && mine.how !== 'next' && <Row w="fill" gap={10}><Text grow color="muted">First year there</Text>
            <Stepper value={Number(mine.year) || 2020} min={1940} max={Number(today().slice(0, 4))} onChange={v => been.put(on, { year: String(v) })} /></Row>}
          {!mine && <Text color="muted">Mark it, and press again to take the mark away.</Text>}
        </Col>
        <Col gap={0}>
          {decades.slice(0, 9).map(([y, l]) => <Row key={y} w="fill" minH={34} gap={14} border="line" borders="t"><Text weight={600} w={44}>{y}</Text>
            <Text grow color="muted" lines={1}>{l.map(i => MAP.find(m => m.code === i)?.name).join(', ')}</Text></Row>)}
        </Col>
        {count('next') > 0 && <Text>Next: {been.where({ how: 'next' }).map(b => MAP.find(m => m.code === b.id)?.name).join(', ')}</Text>}
      </Col>
    </Row>
  )
}
