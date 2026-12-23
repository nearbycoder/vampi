export const page = { title: 'Socket check', icon: 'plug', about: 'Which adapter to pack, drawn as the wall', style: {
  dark: false, colors: { bg: '#d9dcdb', surface: '#fbfbf9', raised: '#c8cccb', line: '#aeb4b3', text: '#1b1e1f', muted: '#555c5d', accent: '#c94a08', onAccent: '#ffffff', good: '#1c6e46', warn: '#8a4b00' },
  fonts: { body: 'sans', title: 'geo' }, radius: { control: 10, card: 26 } } }
export const samples = { './stops': [['Portugal', 0], ['Switzerland', 1],
  ['Ireland', 2], ['Japan', 3],
    ['South Africa', 4]].map(([id, n]) => ({ id, n })) }
const LAND = Object.fromEntries('Argentina CI 220|Australia I 230|Austria CF 230|Belgium CE 230|Brazil CN 220|Canada AB 120|Chile CL 220|China ACI 220|Colombia AB 120|Costa Rica AB 120|Croatia CF 230|Czechia CE 230|Denmark CEFK 230|Egypt CF 220|Finland CF 230|France CE 230|Germany CF 230|Greece CF 230|Hungary CF 230|Iceland CF 230|India CDM 230|Indonesia CF 230|Ireland G 230|Israel CH 230|Italy CFL 230|Japan AB 100|Kenya G 240|Malaysia G 240|Mexico AB 127|Morocco CE 220|Netherlands CF 230|New Zealand I 230|Norway CF 230|Peru ABC 220|Poland CE 230|Portugal CF 230|Singapore G 230|South Africa CDMN 230|South Korea CF 220|Spain CF 230|Sweden CF 230|Switzerland CJ 230|Thailand ABC 230|Turkey CF 230|United Arab Emirates G 230|United Kingdom G 230|United States AB 120|Vietnam ABC 220'.split('|').map(s => { const m = s.match(/^(.*) ([A-N]+) (\d+)$/); return [m[1],
  { types: [...m[2]], volts: +m[3] }] }))
// Which sockets each plug goes into without force.
const FITS = { A: 'AB', B: 'B', C: 'CEFHJKLN', D: 'D', E: 'EF', F: 'EF', G: 'G', H: 'H', I: 'I', J: 'J', K: 'K', L: 'L', M: 'M', N: 'N' }
const fits = (plug, land) => land.types.filter(t => FITS[plug].includes(t)),
  main = l => [...'GJNMLKFEHIBDAC'].find(t => l.types.includes(t))

function Plate({ type, s }) {
  const u = v => v / 100 * s, hole = (x, y, r = 4.6) => <Circle cx={u(x)} cy={u(y)} r={u(r)} fill="text" />,
    slot = (x, y, w, h) => <Rect x={u(x - w / 2)} y={u(y - h / 2)} w={u(w)} h={u(h)} r={u(1)} fill="text" />
  const lean = (x, y, a) => { const c = Math.cos(a), n = Math.sin(a); return <Poly closed fill="text" points={[[-2.6, -9], [2.6, -9], [2.6, 9], [-2.6, 9]].map(([p, q]) => [u(x + p * c - q * n), u(y + p * n + q * c)])} /> }
  const round = 'CEFK'.includes(type), six = 'JN'.includes(type)
  return <Draw w={s} h={s} label={`Socket type ${type}`}><Rect x={1} y={1} w={s - 2} h={s - 2} r={u(11)} fill="surface" stroke="line" strokeW={1.5} />
    <Rect x={u(9)} y={u(9)} w={u(82)} h={u(82)} r={u(7)} stroke="bg" strokeW={2} />
    {round && <Circle cx={u(50)} cy={u(50)} r={u(32)} fill="bg" stroke="line" strokeW={1.5} />}{six && <Poly closed points={[[22, 50], [34, 32], [66, 32], [78, 50], [66, 68], [34, 68]].map(p => p.map(u))} fill="bg" stroke="line" strokeW={1.5} />}
    {round && <>{hole(37, 50)}{hole(63, 50)}</>}{type === 'E' && <><Circle cx={u(50)} cy={u(29)} r={u(4)} fill="muted" /></>}{type === 'F' && <>{[17, 77].map(y => <Rect key={y} x={u(45)} y={u(y)} w={u(10)} h={u(7)} fill="muted" />)}</>}{type === 'K' && <Path d={`M${u(43)} ${u(66)}h${u(14)}a${u(7)} ${u(7)} 0 0 1 ${u(-14)} 0Z`} fill="text" />}
    {'AB'.includes(type) && <>{slot(39, 43, 4.5, 18)}{slot(61, 43, 4.5, 18)}</>}{type === 'B' && hole(50, 64, 5.5)}{type === 'G' && <>{slot(50, 31, 8, 17)}{slot(31, 62, 16, 7)}{slot(69, 62, 16, 7)}</>}
    {type === 'I' && <>{lean(35, 42, .52)}{lean(65, 42, -.52)}{slot(50, 66, 5.2, 18)}</>}{'DM'.includes(type) && <>{hole(50, 30, type === 'M' ? 8 : 6.5)}{hole(32, 62, type === 'M' ? 6.6 : 5)}{hole(68, 62, type === 'M' ? 6.6 : 5)}</>}{type === 'H' && <>{hole(36, 41)}{hole(64, 41)}{hole(50, 65)}</>}
    {type === 'L' && <>{hole(28, 50)}{hole(50, 50)}{hole(72, 50)}</>}{type === 'J' && <>{hole(36, 48)}{hole(64, 48)}{hole(50, 57)}</>}{type === 'N' && <>{hole(36, 52)}{hole(64, 52)}{hole(50, 45)}</>}
  </Draw>
}

export default function Sockets() {
  const stops = useRecords('./stops', { sort: 'n' }), small = screen.narrow
  const [home, setHome] = useSaved('home', 'Germany')
  const [three, setThree] = useSaved('three', false)
  const from = LAND[home] ?? LAND.Germany,
    plug = three ? main(from) : from.types.includes('C') ? 'C' : from.types.includes('A') ? 'A' : from.types[0],
      list = stops.filter(s => LAND[s.id])
  // Fewest adapters: take the plug that opens the most of what is left, again and again.
  const pack = []; let shut = list.filter(s => !fits(plug, LAND[s.id]).length); while (shut.length) { const count = t => shut.filter(s => fits(t, LAND[s.id]).length).length, best = [...(three ? 'GJNMLKFHIBD' : 'GIACJNMLHBD')].sort((a, b) => count(b) - count(a))[0]; if (!count(best)) break; pack.push(best); shut = shut.filter(s => !fits(best, LAND[s.id]).length) }
  const names = Object.keys(LAND),
    cols = small ? 2 : list.length > 4 ? Math.min(5, list.length) : Math.max(3, list.length),
    W = screen.width - (small ? 40 : 112),
      gap = small ? 16 : 28, s = Math.min(small ? 200 : 260, (W - gap * (cols - 1)) / cols)
  return (
    <Col w="fill" minH={screen.height} pad={small ? [20, 24] : [56, 48]} gap={small ? 28 : 48} justify="between">
      <Row w="fill" wrap={small} align="start" gap={small ? 20 : 48}>
        <Col grow gap={8} minW={small ? W : 0}><Text font="title" weight={600} size={small ? 40 : 68} leading={1.02} track={-2}>{!list.length ? 'Where are you going?' : !pack.length ? 'Leave the adapters at home' : <>Pack {pack.length === 1 ? 'one adapter' : `${pack.length} adapters`}: <Text color="accent">{pack.join(', ')}</Text></>}</Text>
          <Text size={18} color="muted">Your plug is type {plug}. {three ? 'With earth, for a laptop or a kettle.' : 'Two pins, for a phone charger.'}</Text></Col>
        <Col gap={10} w={small ? 'fill' : 280}><Select w="fill" label="Home" options={names} value={home} onChange={setHome} />
          <Choice wide label="Your plug" value={three} options={[{ value: false, label: 'Two pins' }, { value: true, label: 'With earth' }]} onChange={setThree} /></Col>
      </Row>
      <Row wrap w="fill" gap={gap} align="start">{list.map(q => { const l = LAND[q.id], direct = fits(plug, l), use = pack.find(t => fits(t, l).length), type = direct.length ? direct.includes(main(l)) ? main(l) : direct.at(-1) : use ? fits(use, l)[0] : main(l), low = from.volts < 150, risk = low !== l.volts < 150; return (
        <Col key={q.id} w={s} gap={10} enter="fade"><Plate type={type} s={s} />
          <Row w="fill" gap={6}><Text grow size={small ? 17 : 20} weight={600} lines={1}>{q.id}</Text>
            <Icon name="close" size={15} color="muted" label={`Remove ${q.id}`} onPress={() => stops.remove(q.id)} /></Row>
          <Text weight={600} color={direct.length ? 'good' : 'accent'}>{direct.length ? 'Fits as it is' : `Needs type ${use ?? type}`}</Text>
            <Text color={risk ? 'warn' : 'muted'} size={14}>{l.volts} V, {l.types.join(' ')}{risk ? '. Read the label on your charger first' : ''}</Text></Col>) })}
        {!list.length && <Text size={18} color="muted">Add a country and its wall appears here.</Text>}</Row>
      <Row gap={14} wrap><Select w={small ? W : 280} label="Add a country" placeholder="Add a country" options={names.filter(n => !stops.get(n) && n !== home)} value={null} onChange={v => stops.put(v, { n: (stops.at(-1)?.n ?? 0) + 1 })} />
        <Text color="muted" size={14}>Old houses may differ from the standard. Ask where you stay.</Text></Row>
    </Col>
  )
}
