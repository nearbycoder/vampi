export const page = { title: 'Wall layers', icon: 'thermometer', about: 'Build a wall in section and see the warmth leave it', style: {
  dark: false, colors: { bg: '#ffffff', surface: '#ffffff', raised: '#f0f1f3', line: '#c9ccd2', text: '#101318', muted: '#5f6670', accent: '#e0342c', onAccent: '#ffffff', good: '#1f7a4d', bad: '#c02a1d' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 } } }
// How well a metre of each lets heat through, in W/mK, and its colour and hatch in a drawing.
const STUFF = { 'Brick': [.77, '#cf8d74', 'line'], 'Dense block': [1.13, '#b9bcc0', 'dots'], 'Light block': [.15, '#d5d8dc', 'dots'], 'Air gap': [0, '#f4f8fb', ''], 'Mineral wool': [.037, '#f3e29a', 'wave'], 'Rigid foam': [.022, '#f0c4cf', 'cross'], 'Wood fibre': [.04, '#dcbf8d', 'wave'], 'Timber': [.13, '#d9a766', 'grain'], 'Plasterboard': [.21, '#e9e7e2', ''], 'Lime render': [.8, '#e3dccb', 'dots'], 'Stone': [1.7, '#a9a69c', 'line'] }
const L = (what, mm, no) => ({ what, mm, no })
export const samples = { './layers': [L('Brick', 102, 1), L('Air gap', 50, 2), L('Rigid foam', 90, 3), L('Light block', 100, 4), L('Plasterboard', 13, 5)] }
const resist = l => (l.what === 'Air gap' ? .18 : l.mm / 1000 / (STUFF[l.what] ?? STUFF.Brick)[0])
const hatch = (kind, x, w, h) => {
  if (kind === 'line') return Array.from({ length: Math.ceil((w + h) / 16) }, (_, i) => { const c = i * 16; return `M${x + Math.max(0, c - h)} ${Math.min(h, c)}L${x + Math.min(w, c)} ${Math.max(0, c - w)}` }).join('')
  if (kind === 'cross') return Array.from({ length: Math.ceil((w + h) / 26) }, (_, i) => { const c = i * 26, a = Math.max(0, c - h), b = Math.min(w, c); return `M${x + a} ${c - a}L${x + b} ${c - b}M${x + w - a} ${c - a}L${x + w - b} ${c - b}` }).join('')
  if (kind === 'wave') return Array.from({ length: Math.ceil(h / 26) }, (_, i) => `M${x} ${i * 26 + 4}q${w / 4} 26 ${w / 2} 11t${w / 2} 11`).join('')
  if (kind === 'grain') return Array.from({ length: Math.max(1, Math.floor(w / 7)) }, (_, i) => `M${x + (i + .5) * 7} 0V${h}`).join('')
  if (kind === 'dots') return Array.from({ length: Math.floor(h / 18) }, (_, i) => Array.from({ length: Math.max(1, Math.floor(w / 18)) }, (_, j) => `M${x + 6 + j * 18 + (i % 2) * 7} ${i * 18 + 8}h.1`).join('')).join('')
  return ''
}
export default function WallLayers() {
  const saved = useRecords('./layers', { sort: 'no' }), layers = [...saved].sort((a, b) => a.no - b.no), n = screen.narrow,
    [on, setOn] = useState('s3'), [inside, setInside] = useSaved('inside', 20), [out, setOut] = useSaved('outside', -4),
    [damp, setDamp] = useSaved('damp', 50)
  const rs = layers.map(resist), R = rs.reduce((a, b) => a + b, 0) + .17, U = 1 / R, flow = (inside - out) / R,
    thick = layers.reduce((s, l) => s + l.mm, 0), g = Math.log(damp / 100) + 17.62 * inside / (243.12 + inside), dew = 243.12 * g / (17.62 - g)
  const temps = [out + flow * .04]; rs.forEach(r => temps.push(temps.at(-1) + flow * r)); const skin = temps.at(-1),
    it = layers.find(l => l.id === on)
  const word = U <= .18 ? 'A warm wall' : U <= .3 ? 'A decent wall' : U <= .7 ? 'A cool wall' : 'A cold wall', H = n ? 330 : 400
  const swap = d => { const i = layers.indexOf(it), o = layers[i + d]; if (o) { saved.put(it.id, { no: o.no }); saved.put(o.id, { no: it.no }) } }
  const add = what => setOn(saved.add(L(what, { Brick: 102, 'Air gap': 50, Plasterboard: 13, 'Lime render': 18 }[what] ?? 100, (layers.at(-1)?.no ?? 0) + 1)))
  return (
    <Col w="fill" minH={screen.height} gap={n ? 18 : 26}>
      <Row w="fill" wrap={n} align="end" gap={n ? 4 : 28} pad={n ? [18, 18, 0, 18] : [48, 36, 0, 48]}>
        <Text size={n ? 74 : 112} weight={700} leading={.88} track={-4}>{U.toFixed(2)}</Text>
        <Col gap={2} grow minW={260}><Text size={20} weight={600}>{word}</Text><Text color="muted" size={15}>watts through each m² for every degree. About {Math.round(U * 60)} kWh a year for a m² in a mild climate.</Text></Col>
        <Row wrap={n} gap={n ? 20 : 24} minW={n ? screen.width - 40 : 0} pad={[0, n ? 8 : 0]}>{[['Outside', out, setOut, -20, 15], ['Inside', inside, setInside, 12, 25], ['Damp, %', damp, setDamp, 30, 80]].map(([l, v, set, a, b]) => <Col key={l} gap={4} w="hug"><Text size="sm" color="muted">{l}</Text><Stepper value={v} min={a} max={b} step={l[0] === 'D' ? 5 : 1} onChange={set} /></Col>)}</Row>
      </Row>
      <Draw w="fill" h={H} label="The wall in section, outside on the left. Tap a layer" onPress={e => { const u = e.w * (n ? .72 : .6) / Math.max(1, thick), x = (e.x - e.w * (n ? .14 : .2)) / u; let s = 0; for (const l of layers) { if (x >= s && x < s + l.mm) { setOn(l.id); return } s += l.mm } }}>
        {({ w }) => {
          const x0 = w * (n ? .14 : .2), u = w * (n ? .72 : .6) / Math.max(1, thick), base = H - 34,
            Y = t => 30 + (inside + 1 - t) / Math.max(1, inside - out + 2) * (base - 60),
            xs = [x0]; layers.forEach(l => xs.push(xs.at(-1) + l.mm * u)); const x1 = xs.at(-1)
          const pts = [[0, Y(out)], [x0 - 14, Y(out)], ...temps.map((t, i) => [xs[i], Y(t)]), [x1 + 14, Y(inside)], [w, Y(inside)]]
          return <>
            <Rect x={0} y={0} w={x0} h={base} fill={{ from: '#bcd6f0', to: '#e4eefa', angle: 90 }} /><Rect x={x1} y={0} w={Math.max(0, w - x1)} h={base} fill={{ from: '#fdeae2', to: '#f9cdbb', angle: 90 }} />
            {layers.map((l, i) => { const m = STUFF[l.what] ?? STUFF.Brick, lw = l.mm * u; return <Fragment key={l.id}><Rect x={xs[i]} y={0} w={lw} h={base} fill={m[1]} /><Path d={hatch(m[2], xs[i], lw, base)} stroke="#101318" strokeW={m[2] === 'dots' ? 2.4 : .8} opacity={.32} />{l.id === on && <Rect x={xs[i]} y={base} w={lw} h={6} fill="text" />}{lw > 24 && <Label x={xs[i] + lw / 2} y={H - 8} anchor="center" size={13} weight={l.id === on ? 700 : 400}>{l.mm}</Label>}</Fragment> })}
            <Path d={xs.map(x => `M${x} 0V${base}`).join('')} stroke="text" strokeW={1.6} />
            {dew > out && <><Line x1={0} y1={Y(dew)} x2={w} y2={Y(dew)} stroke="#1c5fa8" strokeW={1.4} dash={[3, 6]} /><Label x={w - 10} y={Y(dew) + 17} anchor="end" size={13} color="#1c5fa8">{n ? `${dew.toFixed(0)}°` : `Dew point ${dew.toFixed(1)}°`}</Label></>}
            <Poly points={pts} stroke="#ffffff" strokeW={8} /><Poly points={pts} stroke="accent" strokeW={3.5} />{temps.map((t, i) => <Circle key={i} cx={xs[i]} cy={Y(t)} r={4.5} fill="#fff" stroke="accent" strokeW={2.5} />)}
            <Label x={12} y={Y(out) - 12} size={n ? 17 : 24} weight={700}>{`${out}°`}</Label><Label x={w - 12} y={Y(inside) - 10} anchor="end" size={n ? 17 : 24} weight={700}>{`${inside}°`}</Label>
          </>
        }}
      </Draw>
      <Row w="fill" wrap={n} align="start" gap={n ? 22 : 56} pad={n ? [0, 18, 24, 18] : [0, 48, 36, 48]}>
        <Col grow minW={280} gap={12}>
          {it ? <><Row w="fill" gap={6}><Text size={22} weight={700} grow>{it.what}</Text><Button icon="arrow-left" label="Move outwards" onPress={() => swap(-1)} /><Button icon="arrow-right" label="Move inwards" onPress={() => swap(1)} /><Button icon="trash" label="Take out" onPress={() => saved.remove(it.id)} /></Row>
            <Row w="fill" gap={12}><Slider label="Thickness" value={it.mm} min={5} max={400} step={1} onChange={mm => saved.put(it.id, { mm })} /><Text weight={600} w={60} align="end">{it.mm} mm</Text></Row><Text color="muted">It does {Math.round(resist(it) / R * 100)}% of the insulating.</Text></> : <Text color="muted">Tap a layer to change it.</Text>}
        </Col>
        <Col w={n ? 'fill' : 330} minW={280} gap={10}><Text weight={600}>Add on the inside</Text><Row wrap gap={14} w="fill">{Object.entries(STUFF).map(([k, v]) => <Row key={k} gap={6} h={30} onPress={() => add(k)} label={`Add ${k.toLowerCase()}`}><Col w={14} h={14} bg={v[1]} border="text" borderW={1} /><Text>{k}</Text></Row>)}</Row></Col>
        <Col w={n ? 'fill' : 250} minW={240} gap={6}><Text weight={600} color={skin < dew + 3 ? 'bad' : 'good'}>{skin < dew ? 'Water will run down it' : skin < dew + 3 ? 'Mould could grow here' : 'The room side stays dry'}</Text><Text color="muted" leading={1.5}>The inner face is at {skin.toFixed(1)}°. Where the red line dips under the blue one, damp from the room can turn to water: keep it out with a vapour layer on the warm side. {thick} mm in all.</Text></Col>
      </Row>
    </Col>
  )
}
