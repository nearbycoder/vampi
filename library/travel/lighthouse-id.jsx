export const page = { title: 'Lighthouse finder', icon: 'lamp', about: 'Tap the flashes you see, learn which light it is', style: {
  dark: true, colors: { bg: '#05070a', surface: '#0d1218', raised: '#17202a', line: '#26323f', text: '#e8edf2', muted: '#8996a3', accent: '#ffd37a', onAccent: '#1d1400', good: '#58d68d', bad: '#ff6b5b' },
  fonts: { body: 'mono', title: 'mono' }, radius: { control: 2, card: 2 } } }
const HUE = { W: '#fff2cf', R: '#ff5340', G: '#3fe08c' }
// How often it flashes in a group, its colour, and the seconds until the group starts again.
export const samples = { './lights': [{ name: 'Kestrel Head', n: 3, hue: 'W', every: 15, high: 42, miles: 21, x: .16 }, { name: 'Skerry Rock', n: 1, hue: 'R', every: 5, high: 18, miles: 9, x: .34 }, { name: 'Avel mole, north', n: 1, hue: 'G', every: 3, high: 9, miles: 5, x: .52 }, { name: 'Avel mole, south', n: 2, hue: 'R', every: 6, high: 9, miles: 5, x: .6 }, { name: 'Old Harbour', n: 2, hue: 'W', every: 10, high: 31, miles: 16, x: .8 }, { name: 'The Needle', n: 4, hue: 'W', every: 20, high: 55, miles: 24, x: .93 }] }
const code = l => `Fl${l.n > 1 ? `(${l.n})` : ''} ${l.hue === 'W' ? '' : l.hue + ' '}${l.every}s ${l.high}m ${l.miles}M`
const lit = (l, t) => { const s = (t / 1000) % l.every, step = Math.min(2, l.every / (l.n + 1)), i = Math.floor(s / step); return i < l.n && s - i * step < .55 }
// What a row of taps says: gaps much longer than the shortest are the dark between groups.
const readTaps = taps => { const gaps = taps.slice(1).map((t, i) => (t - taps[i]) / 1000); if (gaps.length < 2) return null
  const low = Math.min(...gaps), cut = low * 1.7, even = gaps.every(g => g < cut); if (even) return { n: 1, every: gaps.reduce((a, b) => a + b, 0) / gaps.length }
  const starts = [0, ...gaps.map((g, i) => g >= cut ? i + 1 : -1).filter(i => i > 0)]; if (starts.length < 2) return null
  const sizes = starts.slice(1).map((s, i) => s - starts[i]), n = Math.max(...sizes); return starts.length > 2 || sizes[0] ? { n, every: (taps[starts.at(-1)] - taps[starts[0]]) / 1000 / (starts.length - 1) } : null }

export default function Lights() {
  const lights = useRecords('./lights', { sort: 'x' }), small = screen.narrow, t = useNow(150)
  const [taps, setTaps] = useState([])
  const [hue, setHue] = useState('')
  const [on, setOn] = useState(null)
  const [draft, setDraft] = useState(null)
  const W = screen.width, H = small ? 300 : Math.max(300, screen.height - 440), sea = H * .72, seen = readTaps(taps), fresh = taps.length && t - taps.at(-1) < 25000
  const fit = l => seen ? Math.abs(seen.every - l.every) / l.every + Math.abs(seen.n - l.n) * .5 + (hue && hue !== l.hue ? 1 : 0) : hue && hue !== l.hue ? 1 : 0, order = [...lights].sort((a, b) => fit(a) - fit(b)), hit = seen && order[0] && fit(order[0]) < .3 ? order[0] : null
  const tap = () => { setTaps(fresh ? [...taps, now()].slice(-14) : [now()]) }
  useKey('space', tap)
  const save = () => { const f = { name: draft.name.trim(), n: draft.n, hue: draft.hue, every: Math.max(1, Number(draft.every) || 10), high: Number(draft.high) || 0, miles: Number(draft.miles) || 0, x: draft.x }; if (f.name) lights.put(draft.id ?? `l${now()}`, f); setDraft(null) }
  const strip = (l, w) => { const px = w / 24, step = Math.min(2, l.every / (l.n + 1)), out = []; for (let s = -((t / 1000) % l.every); s < 24; s += l.every) for (let i = 0; i < l.n; i++) { const a = s + i * step; if (a > -.5 && a < 24) out.push(<Rect key={`${Math.round(a * 10)}`} x={a * px} y={6} w={Math.max(3, .55 * px)} h={12} fill={HUE[l.hue]} />) } return out }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Draw w={W} h={H} label="The coast at night">
        <Rect x={0} y={0} w={W} h={H} fill={{ from: '#05070a', to: '#101a26' }} /><Rect x={0} y={sea} w={W} h={H - sea} fill={{ from: '#0b141d', to: '#05070a' }} />
        <Path d={`M0 ${sea}` + Array.from({ length: 25 }, (_, i) => `L${W * i / 24} ${sea - 6 - Math.abs(Math.sin(i * 2.1) * Math.cos(i * .6)) * (small ? 24 : 40)}`).join('') + `L${W} ${sea}Z`} fill="#0a0f14" stroke="line" strokeW={1} />
        {lights.map(l => { const x = 16 + l.x * (W - 32), y = sea - 22 - l.high * (small ? 1 : 1.7), yes = lit(l, t), c = HUE[l.hue], me = l.id === on || l === hit; return <Fragment key={l.id}>
          <Poly closed points={[[x - 3, y], [x + 3, y], [x + 6, sea - 8], [x - 6, sea - 8]]} fill="raised" />{yes && <><Circle cx={x} cy={y} r={small ? 26 : 42} fill={c} opacity={0.13} />
            <Circle cx={x} cy={y} r={small ? 13 : 20} fill={c} opacity={0.3} /><Path d={`M${x} ${sea + 6}V${H - 14}`} stroke={c} strokeW={5} dash={[3, 11]} opacity={0.35} /></>}
          <Circle cx={x} cy={y} r={yes ? 6 : 2.5} fill={yes ? c : 'line'} />{me && <><Circle cx={x} cy={y} r={small ? 20 : 28} stroke="accent" strokeW={1.5} />
            <Label x={Math.max(70, Math.min(W - 70, x))} y={y - 38} anchor="center" size={14} weight={600} color="accent">{l.name}</Label></>}</Fragment> })}
      </Draw>
      <Grid cols={small ? 1 : [360, 'fill']} gap={small ? 26 : 64} pad={small ? 20 : [56, 32]}>
        <Col gap={16}>
          <Col w="fill" h={small ? 116 : 150} bg="raised" border={fresh ? 'accent' : 'line'} borderW={2} align="center" justify="center" gap={4} onPress={tap} press={{ bg: 'line' }} label="Tap once for every flash"><Text size={22} weight={700}>Tap each flash</Text>
            <Text color="muted">{taps.length ? `${taps.length} so far` : 'or press space'}</Text></Col>
          <Row gap={8} w="fill">{Object.entries({ W: 'White', R: 'Red', G: 'Green' }).map(([k, name]) => <Row key={k} grow h={40} gap={8} justify="center" border={hue === k ? HUE[k] : 'line'} borderW={hue === k ? 2 : 1} onPress={() => setHue(hue === k ? '' : k)} label={name}><Col w={10} h={10} radius={5} bg={HUE[k]} /><Text>{name}</Text></Row>)}</Row>
          <Text size={16} leading={1.5}>{hit ? `${hit.name}. You are within ${hit.miles} miles of it.` : seen ? `${seen.n === 1 ? 'Single flashes' : `Groups of ${seen.n}`}, about ${seen.every.toFixed(1)} s apart. No light in your list does that.` : 'Go on for two whole groups. The count and the dark between them name the light.'}</Text>
          {taps.length > 0 && <Button kind="quiet" icon="undo" onPress={() => { setTaps([]); setHue('') }}>Start again</Button>}
        </Col>
        <Col gap={0}>
          {order.map((l, i) => <Row key={l.id} w="fill" minH={52} gap={16} border="line" borders="b" onPress={() => setOn(on === l.id ? null : l.id)} label={l.name} opacity={seen && fit(l) > .6 ? 0.45 : 1} motion="smooth">
            <Col w={small ? 170 : 210} gap={0}><Text weight={600} color={l === hit ? 'accent' : 'text'} lines={1}>{l.name}</Text><Text size={12} color="muted">{code(l)}</Text></Col>
              <Draw grow h={24}>{({ w }) => <><Line x1={0} x2={w} y1={12} y2={12} stroke="line" strokeW={1} />{strip(l, w)}</>}</Draw>
                <Icon name="edit" size={15} color="muted" label={`Change ${l.name}`} onPress={() => setDraft(l)} /></Row>)}
          <Row pad={[0, 14]}><Button icon="plus" onPress={() => setDraft({ name: '', n: 1, hue: 'W', every: 10, high: 20, miles: 10, x: .45 })}>Add a light</Button></Row>
        </Col>
      </Grid>
      {draft && <Dialog title={draft.id ? 'Change light' : 'New light'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { lights.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Name" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} focus />
          <Row w="fill"><Text grow>Flashes in a group</Text><Stepper value={draft.n} min={1} max={6} onChange={v => setDraft({ ...draft, n: v })} /></Row>
        <Choice wide value={draft.hue} options={[{ value: 'W', label: 'White' }, { value: 'R', label: 'Red' }, { value: 'G', label: 'Green' }]} onChange={v => setDraft({ ...draft, hue: v })} />
        <Row w="fill" gap={12}>{[['every', 'Seconds'], ['high', 'Height, m'], ['miles', 'Range, M']].map(([k, l]) => <Field key={k} grow type="number" label={l} value={String(draft[k])} onChange={v => setDraft({ ...draft, [k]: v })} />)}</Row>
          <Field label="Where along the coast"><Slider value={draft.x} max={1} step={0.01} onChange={v => setDraft({ ...draft, x: v })} /></Field></Dialog>}
    </Col>
  )
}
