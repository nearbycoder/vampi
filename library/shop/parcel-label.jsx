export const page = { title: 'Parcel Labels', icon: 'package', about: 'Weigh a parcel, choose a service, print its label', style: {
  dark: false, colors: { bg: '#c89f6d', surface: '#ffffff', raised: '#f0e4d0', line: '#8d6a40', text: '#1d140a', muted: '#4e3a20', bad: '#a3201a', accent: '#1d140a', onAccent: '#ffffff', tape: '#dcbb8e' },
  fonts: { body: 'sans', title: 'black' }, sizes: { sm: 13, md: 15 }, radius: { control: 2, card: 0 } } }
export const samples = { './parcels': [
  { to: 'Ines Carvalho', street: 'Rua das Flores 18', town: '4050-262 Porto', land: 'PT', kg: 1.4, l: 30, w: 22, h: 12, way: 'Tracked', no: 70418832, sent: false }, { to: 'Oskar Lind', street: 'Storgatan 41', town: '903 26 Umeå', land: 'SE', kg: 6.2, l: 48, w: 36, h: 30, way: 'Express', no: 70418833, sent: false },
  { to: 'Maeve Doyle', street: '7 Quay Street', town: 'H91 K2X4 Galway', land: 'IE', kg: 0.4, l: 24, w: 17, h: 4, way: 'Letterbox', no: 70418831, sent: true }] }
const WAYS = { Letterbox: { days: '4 to 6 days', base: 3.9, kg: 0, max: 2 }, Tracked: { days: '2 to 4 days', base: 6.8, kg: 0.95, max: 25 }, Express: { days: 'next day', base: 14.5, kg: 2.1, max: 30 } }
const bulk = p => p.l * p.w * p.h / 5000, charged = p => Math.max(p.kg, bulk(p)), fits = (p, way) => charged(p) <= WAYS[way].max && (way !== 'Letterbox' || p.h <= 5 && p.l <= 35)
const price = (p, way) => WAYS[way].base + Math.ceil(charged(p)) * WAYS[way].kg
const route = p => `${p.land}${String([...p.town].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7)).padStart(3, '0')}`
const code = p => `VP ${String(p.no).slice(0, 4)} ${String(p.no).slice(4)} ${p.land}`

// Bars after the digits: two of five wide, as on most parcel labels.
const TWO5 = ['00110', '10001', '01001', '11000', '00101', '10100', '01100', '00011', '10010', '01010']
function Bars({ digits, h }) {
  const d = (digits.length % 2 ? '0' : '') + digits, widths = [1, 1, 1, 1]
  for (let i = 0; i < d.length; i += 2) for (let k = 0; k < 5; k++) widths.push(TWO5[+d[i]][k] === '1' ? 3 : 1, TWO5[+d[i + 1]][k] === '1' ? 3 : 1)
  widths.push(3, 1, 1)
  const all = widths.reduce((a, b) => a + b, 0)
  return <Draw w="fill" h={h} label={`Barcode ${digits}`}>{({ w }) => { const u = w / all; let x = 0; return <Path fill="#000000" d={widths.map((n, i) => { const at = x; x += n * u; return i % 2 ? '' : `M${at.toFixed(2)} 0h${(n * u).toFixed(2)}v${h}h${(-n * u).toFixed(2)}z` }).join('')} /> }}</Draw>
}
function Label4x6({ p, w }) {
  const s = w / 400, line = { border: '#000000', borderW: 2, borders: 'b' }
  return (
    <Col w={w} gap={0} bg="#ffffff" border="#000000" borderW={2} shadow={{ y: 6, blur: 18, color: '#3a240a66' }}>
      <Row w="fill" gap={0} {...line} align="stretch">
        <Stack w={86 * s} h={86 * s} bg="#000000" align="center" justify="center"><Text font="black" size={56 * s} color="#ffffff" leading={1}>{p.way[0]}</Text></Stack>
        <Col grow pad={[12 * s, 14 * s]} gap={1} justify="center"><Text font="black" size={24 * s} color="#000000" leading={1.1}>{p.way}</Text><Text size={13 * s} color="#000000">{WAYS[p.way].days}</Text></Col>
        <Col pad={12 * s} gap={0} align="end" justify="center"><Text font="black" size={22 * s} color="#000000" leading={1.2}>{p.kg.toFixed(1)} kg</Text><Text size={13 * s} color="#000000">{p.l} × {p.w} × {p.h} cm</Text></Col>
      </Row>
      <Row w="fill" pad={[8 * s, 14 * s]} {...line}><Text size={12 * s} color="#000000">From Corner Goods, 12 Mill Lane, 1050 Harbourside</Text></Row>
      <Col w="fill" pad={[18 * s, 14 * s, 20 * s, 14 * s]} gap={2} {...line}>
        <Text size={12 * s} color="#000000">To</Text>
        <Text size={27 * s} weight={700} color="#000000" leading={1.2}>{p.to || 'Name'}</Text><Text size={20 * s} color="#000000">{p.street || 'Street'}</Text><Text size={20 * s} weight={700} color="#000000">{p.town || 'Postcode and town'}</Text>
      </Col>
      <Row w="fill" {...line} pad={[4 * s, 14 * s]}><Text font="black" size={72 * s} color="#000000" leading={1.15} grow>{route(p)}</Text><Icon name={p.kg > 10 ? 'dumbbell' : p.way === 'Express' ? 'bolt' : 'package'} size={46 * s} color="#000000" /></Row>
      <Col w="fill" pad={[16 * s, 18 * s]} gap={8} align="center"><Bars digits={String(p.no)} h={86 * s} /><Text mono size={15 * s} color="#000000" track={1}>{code(p)}</Text></Col>
    </Col>
  )
}

export default function ParcelLabels() {
  const parcels = useRecords('./parcels'), [at, setAt] = useSaved('at', null)
  const narrow = screen.narrow, wait = parcels.where({ sent: false }), gone = parcels.where({ sent: true }), p = parcels.get(at) ?? wait[0] ?? parcels[0]
  const put = f => { const q = { ...p, ...f }; parcels.put(p.id, { ...f, way: fits(q, q.way) ? q.way : 'Tracked' }) }
  const fresh = () => setAt(parcels.add({ to: '', street: '', town: '', land: 'NL', kg: 1, l: 30, w: 20, h: 10, way: 'Tracked', no: Math.max(70418830, ...parcels.map(q => q.no)) + 1, sent: false }))
  if (!p) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={16}><Text size={22} font="title">No parcels on the table</Text><Button kind="primary" icon="plus" onPress={fresh}>Start a parcel</Button></Col>
  const Line = ({ k, hint, ...r }) => <Entry w="fill" label={hint} placeholder={hint} value={p[k]} onChange={v => put({ [k]: v })} border="text" borderW={2} bg="surface" pad={[12, 11]} size={16} {...r} />
  const size = [['kg', 'Weight', 0.1, 30, 0.1, 'kg'], ['l', 'Length', 5, 120, 1, 'cm'], ['w', 'Width', 5, 60, 1, 'cm'], ['h', 'Height', 1, 60, 1, 'cm']]
  const form = (
    <Col grow={!narrow} w={narrow ? 'fill' : undefined} gap={narrow ? 22 : 26}>
      <Row w="fill"><Text font="title" size={narrow ? 26 : 34} grow>Parcels</Text><Button kind="primary" icon="plus" onPress={fresh}>New</Button></Row>
      <Row w="fill" gap={8} wrap>{[...wait, ...gone].map(q => <Row key={q.id} h={40} pad={[14, 0]} gap={8} bg={q.id === p.id ? 'text' : 'tape'} onPress={() => setAt(q.id)} label={q.to || 'New parcel'}><Text weight={600} color={q.id === p.id ? 'onAccent' : 'text'}>{q.to || 'New parcel'}</Text>{q.sent && <Icon name="check" size={15} color={q.id === p.id ? 'onAccent' : 'text'} />}</Row>)}</Row>
      <Col w="fill" gap={8}><Line k="to" hint="Name" /><Line k="street" hint="Street and number" /><Row w="fill" gap={8}><Line k="town" hint="Postcode and town" grow w={undefined} /><Line k="land" hint="Land" w={76} onChange={v => put({ land: v.toUpperCase().slice(0, 2) })} /></Row></Col>
      <Grid cols={narrow ? 1 : 2} gap={narrow ? [0, 8] : [30, 14]}>{size.map(([k, t, min, max, step, u]) => <Col key={k} gap={0}><Row w="fill"><Text grow>{t}</Text><Text weight={700}>{step < 1 ? p[k].toFixed(1) : p[k]} {u}</Text></Row><Slider label={t} value={p[k]} min={min} max={max} step={step} onChange={v => put({ [k]: v })} /></Col>)}</Grid>
      <Col w="fill" gap={0} border="text" borderW={2} borders="t">
        {Object.entries(WAYS).map(([way, o]) => { const ok = fits(p, way), on = p.way === way; return <Row key={way} w="fill" h={56} gap={14} border="text" borderW={2} borders="b" bg={on ? 'surface' : undefined} pad={[14, 0]} opacity={ok ? 1 : 0.55} onPress={ok ? () => put({ way }) : undefined} label={way}><Text font="title" size={18} w={narrow ? 110 : 140}>{way}</Text><Text grow color="muted">{ok ? o.days : 'too large'}</Text><Text size={19} weight={700}>€{price(p, way).toFixed(2)}</Text></Row> })}
      </Col>
      {bulk(p) > p.kg && <Text color="muted">It is light for its size, so the carrier charges {bulk(p).toFixed(1)} kg.</Text>}
    </Col>
  )
  const paper = <Col gap={18} align="center" w={narrow ? 'fill' : 460}><Label4x6 p={p} w={narrow ? 354 : 440} /><Row w="fill" gap={8}><Button kind="danger" icon="trash" label="Throw this label away" bg="tape" color="text" onPress={() => parcels.remove(p.id)} /><Button grow kind="primary" size="lg" icon={p.sent ? 'undo' : 'printer'} off={!p.sent && !(p.to && p.town)} onPress={() => parcels.put(p.id, { sent: !p.sent })}>{p.sent ? 'It is still here' : 'Print and hand over'}</Button></Row></Col>
  return <Stack w="fill"><Col w="fill" h={screen.height} justify="center" align={narrow ? 'end' : 'center'}><Col w="fill" h={narrow ? 0 : 96} bg="tape" opacity={0.5} /></Col>{narrow ? <Col w="fill" pad={18} gap={28}>{form}{paper}</Col> : <Row w="fill" minH={screen.height} pad={[60, 40]} gap={70}>{form}{paper}</Row>}</Stack>
}
