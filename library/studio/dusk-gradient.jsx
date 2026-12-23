export const page = { title: 'Dusk', icon: 'sun', about: 'Skies built stop by stop', style: {
  dark: true, colors: { bg: '#141a33', surface: '#1b2140', raised: '#ffffff', line: '#3a4168', text: '#ffffff', muted: '#d9dcec', accent: '#ffffff', onAccent: '#141a33' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 999, card: 0 } } }

export const samples = { './skies': [
  { name: 'Late August', stops: [[0, '#1c2b5a'], [38, '#6b5b95'], [62, '#e08e79'], [80, '#f6c28b'], [100, '#fbe8c6']] },
  { name: 'North Sea, noon', stops: [[0, '#5b8fb0'], [55, '#b9d2da'], [70, '#e9e6d8'], [71, '#6f8f8b'], [100, '#2f5154']] },
  { name: 'Before snow', stops: [[0, '#8b93a3'], [60, '#c5c6cc'], [100, '#e9dfdc']] },
  { name: 'Desert, 5 am', stops: [[0, '#0b1026'], [45, '#3b2a55'], [72, '#b5475b'], [88, '#ee9a55'], [100, '#2b1524']] },
] }
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hex = v => '#' + v.map(n => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')).join('')
const sorted = l => [...l].sort((a, b) => a[0] - b[0])
const at = (stops, y) => {
  const l = sorted(stops), i = l.findIndex(s => s[0] >= y)
  if (i < 0) return l.at(-1)[1]
  if (i === 0) return l[0][1]
  const [a, b] = [l[i - 1], l[i]], t = (y - a[0]) / Math.max(0.001, b[0] - a[0]), [p, q] = [rgb(a[1]), rgb(b[1])]
  return hex(p.map((v, k) => v + (q[k] - v) * t))
}
const dark = h => { const [r, g, b] = rgb(h); return r * 0.3 + g * 0.59 + b * 0.11 < 150 }
function Sky({ stops, bands, w, h }) {
  if (bands) return Array.from({ length: bands }, (_, i) => <Rect key={i} x={0} y={i * h / bands} w={w} h={h / bands + 1} fill={at(stops, i / (bands - 1) * 100)} />)
  const l = [[0, at(stops, 0)], ...sorted(stops).filter(s => s[0] > 0 && s[0] < 100), [100, at(stops, 100)]]
  return l.slice(1).map((s, i) => <Rect key={i} x={0} y={l[i][0] / 100 * h} w={w} h={(s[0] - l[i][0]) / 100 * h + 1} fill={{ from: l[i][1], to: s[1], angle: 180 }} />)
}

export default function Dusk() {
  const skies = useRecords('./skies')
  const [openId, setOpenId] = useSaved('open', 's1')
  const [bands, setBands] = useSaved('bands', 0)
  const [pick, setPick] = useState(null)
  const slim = screen.narrow, sky = skies.get(openId) ?? skies[0], H = screen.height
  if (!sky) return <Col w="fill" h={H} justify="center"><Empty icon="sun" title="No skies kept" action={<Button kind="primary" onPress={() => setOpenId(skies.add({ name: 'New sky', stops: [[0, '#28407a'], [100, '#f3c9a5']] }))}>Begin with a new sky</Button>} /></Col>
  const stops = sky.stops, on = stops[pick], save = s => skies.put(sky.id, { stops: s })
  const inkAt = y => (dark(at(stops, y)) ? '#ffffff' : '#1b1b28')
  const setHex = (i, c) => save(stops.map((s, k) => (k === i ? [s[0], c] : s)))
  const drag = (i, e) => { setPick(i); if (e.phase !== 'start' || e.dy) save(stops.map((s, k) => (k === i ? [Math.round(Math.max(0, Math.min(100, s[0] + (e.y - e.h / 2) / H * 100))), s[1]] : s))) }
  const add = e => { const y = Math.round(e.y / e.h * 100); if (stops.length < 9) { save([...stops, [y, at(stops, y)]]); setPick(stops.length) } }
  const css = `linear-gradient(180deg, ${sorted(stops).map(s => `${s[1]} ${s[0]}%`).join(', ')})`
  const top = inkAt(8), foot = inkAt(94)
  return (
    <Stack w="fill" h={H}>
      <Draw x={0} y={0} w={screen.width} h={H} label="Sky. Press to add a colour here" cursor="crosshair" onPress={add}>{Sky({ stops, bands, w: screen.width, h: H })}</Draw>
      <Col x={slim ? 20 : 56} y={slim ? 24 : 44} w={slim ? 250 : 620} gap={slim ? 4 : 8}>
        <Entry value={sky.name} label="Name of this sky" size={slim ? 34 : 76} font="title" color={top} onChange={name => skies.put(sky.id, { name })} />
        <Text size="sm" color={top}>{slim ? 'Press the sky to add a colour' : 'Press the sky to add a colour. Drag a dot to raise or lower it.'}</Text>
      </Col>
      {stops.map((s, i) => { const y = Math.max(20, Math.min(H - (slim ? 132 : 120), s[0] / 100 * H)), ink = inkAt(y / H * 100); return (
        <Row key={i} x={screen.width - (slim ? 128 : 190)} y={y - 20} w={slim ? 116 : 150} h={40} gap={10} justify="end" cursor="grab" label={`Colour at ${s[0]} percent`} onPress={() => setPick(pick === i ? null : i)} onDrag={e => drag(i, e)}>
          <Text size="sm" weight={600} color={ink}>{slim ? `${s[0]}` : `${s[1]}  ${s[0]}`}</Text><Col w={26} h={26} radius={13} bg={s[1]} border={ink} borderW={pick === i ? 5 : 2} />
        </Row>) })}
      {on && (
        <Col x={slim ? 16 : 56} y={slim ? H - 372 : H - 344} w={slim ? 236 : 300} pad={18} gap={10} bg="#ffffff" radius={18} shadow="pop" enter="rise">
          <Styled with={{ colors: { text: '#1b1b28', muted: '#5c6078', line: '#d9dbe6', surface: '#ffffff', raised: '#f0f1f6', bg: '#ffffff' } }}>
            <Row w="fill" gap={10}><Col w={30} h={30} radius={15} bg={on[1]} border="line" /><Text color="text" weight={600} grow>{on[1]}</Text><Button kind="quiet" size="sm" icon="trash" label="Remove this colour" color="text" off={stops.length < 3} onPress={() => { save(stops.filter((_, k) => k !== pick)); setPick(null) }} /></Row>
            {['Red', 'Green', 'Blue'].map((n, k) => <Row key={n} w="fill" gap={10}><Text size="sm" color="muted" w={44}>{n}</Text><Col grow><Slider label={n} max={255} value={rgb(on[1])[k]} color={['#e0523f', '#3f9a5f', '#3d68d8'][k]} onChange={v => setHex(pick, hex(rgb(on[1]).map((c, j) => (j === k ? v : c))))} /></Col></Row>)}
          </Styled>
        </Col>
      )}
      <Row x={slim ? 16 : 56} y={H - (slim ? 104 : 92)} w={screen.width - (slim ? 32 : 112)} gap={slim ? 8 : 10} align="center">
        <Col w={slim ? 38 : 48} h={slim ? 56 : 64} border={foot} radius={4} align="center" justify="center" label="New sky" onPress={() => { setPick(null); setOpenId(skies.add({ name: 'New sky', stops: [[0, '#28407a'], [100, '#f3c9a5']] })) }}><Icon name="plus" color={foot} /></Col>
        {skies.slice(-6).map(s => <Draw key={s.id} w={slim ? 34 : 48} h={slim ? 56 : 64} radius={4} label={`Open ${s.name}`} onPress={() => { setOpenId(s.id); setPick(null) }}>{Sky({ stops: s.stops, bands: 0, w: slim ? 34 : 48, h: 64 })}<Rect x={1} y={1} w={slim ? 32 : 46} h={slim ? 54 : 62} r={3} stroke={foot} strokeW={s.id === sky.id ? 3 : 1} /></Draw>)}
        <Space />
        {[['Bands', 'rows', () => setBands(bands ? 0 : 12)], ['Copy', 'copy', () => { app.copy(css); app.notify('Copied as CSS') }], ['Remove', 'trash', () => { skies.remove(sky.id); setPick(null) }]].map(([n, icon, f]) => <Row key={n} h={40} minW={slim ? 38 : 0} pad={[slim ? 0 : 14, 0]} gap={8} justify="center" radius={20} border={foot} bg={n === 'Bands' && bands ? foot + '33' : undefined} label={n} onPress={f}><Icon name={icon} size={16} color={foot} />{!slim && <Text size="sm" weight={500} color={foot}>{n}</Text>}</Row>)}
      </Row>
    </Stack>
  )
}
