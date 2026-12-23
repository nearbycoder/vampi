export const page = { title: 'Tide window', icon: 'wave', about: 'When there is water enough to get in', style: {
  dark: true, colors: { bg: '#06262e', surface: '#0b343e', raised: '#12454f', line: '#1f5f6b', text: '#e6f6f1', muted: '#8fb9ba', accent: '#5fe3c0', onAccent: '#03221d', bad: '#ff8d72', warn: '#f0c36a' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 4, card: 6 } } }
export const samples = { './tides': [{ t: 218, h: 1.1 }, { t: 586, h: 5.4 }, { t: 961, h: 0.9 }, { t: 1332, h: 5.1 }], './places': [{ name: 'Harbour bar', sill: 0.4 }, { name: 'Inner basin', sill: 2.1 }, { name: 'Fuel pontoon', sill: -0.6 }] }
const hm = m => `${String(Math.floor(((m % 1440) + 1440) % 1440 / 60)).padStart(2, '0')}:${String(Math.floor(((m % 60) + 60) % 60)).padStart(2, '0')}`
const mins = s => { const m = String(s).match(/^(\d{1,2}):?(\d\d)$/); return m && +m[1] < 24 && +m[2] < 60 ? +m[1] * 60 + +m[2] : null }

export default function Tide() {
  const tides = useRecords('./tides', { sort: 't' }), places = useRecords('./places'), small = screen.narrow
  const [draft, setDraft] = useSaved('draft', 1.8)
  const [spare, setSpare] = useSaved('spare', 0.5)
  const [where, setWhere] = useSaved('where', 's1')
  const [at, setAt] = useState(null)
  const [edit, setEdit] = useState(null)
  const clock = new Date(useNow(30000)), t = at ?? clock.getHours() * 60 + clock.getMinutes(), place = places.get(where) ?? places[0], sill = place?.sill ?? 0, need = draft + spare + sill
  // Between two turns the sea follows half a cosine; beyond the ends the nearest swing goes on.
  const turns = tides.length > 1 ? [{ t: tides[0].t - 370, h: tides[1].h }, ...tides, { t: tides.at(-1).t + 370, h: tides.at(-2).h }] : []
  const level = m => { const i = Math.max(0, Math.min(turns.length - 2, turns.findLastIndex(a => a.t <= m))), a = turns[i], b = turns[i + 1]; return a ? (a.h + b.h) / 2 + (a.h - b.h) / 2 * Math.cos(Math.PI * Math.max(0, Math.min(1, (m - a.t) / (b.t - a.t || 1)))) : 0 }
  const wins = []; for (let m = 0; m <= 1440 && turns.length; m += 2) if (level(m) >= need) { const w = wins.at(-1); if (w && w[1] >= m - 2) w[1] = m; else wins.push([m, m]) }
  const W = screen.width, H = small ? 330 : Math.max(320, screen.height - 400), top = Math.max(6, need + .5, ...tides.map(x => x.h + .4)), low = Math.min(0, ...tides.map(x => x.h - .3), sill - .3), y = h => 20 + (H - 50) * (1 - (h - low) / (top - low)), x = m => m / 1440 * W
  const line = Array.from({ length: 97 }, (_, i) => `${i ? 'L' : 'M'}${x(i * 15).toFixed(1)} ${y(level(i * 15)).toFixed(1)}`).join(''), open = wins.find(w => t >= w[0] && t <= w[1]), next = wins.find(w => w[0] > t), h = level(t), under = h - sill - draft
  const slide = e => setAt(Math.round(Math.max(0, Math.min(1, e.x / e.w)) * 288) * 5)
  const save = () => { if (edit.what === 'tide') { const m = mins(edit.t), v = Number(edit.h); if (m === null || isNaN(v)) { app.notify('Write the time as 09:46 and the height in metres'); return } tides.put(edit.id ?? `t${now()}`, { t: m, h: v }) } else { if (!edit.name.trim()) return; places.put(edit.id ?? `p${now()}`, { name: edit.name.trim(), sill: Number(edit.sill) || 0 }) } setEdit(null) }
  const knob = (name, v, set, max) => <Col gap={4} w={small ? 'fill' : 230}><Row w="fill"><Text grow color="muted">{name}</Text>
    <Text weight={600}>{v.toFixed(1)} m</Text></Row><Slider label={name} value={v} max={max} step={0.1} onChange={set} /></Col>
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={small ? [18, 20] : [44, 34]} wrap={small} gap={small ? 14 : 40} align="end">
        <Col grow gap={0} minW={small ? 340 : 0}><Text color="muted" size="lg">{hm(t)} at {place?.name ?? 'the harbour'}</Text>
          <Text size={small ? 46 : 76} weight={600} leading={1} color={open ? 'accent' : 'text'}>{!turns.length ? 'Add two tides' : open ? `Go, until ${hm(open[1])}` : next ? `Wait for ${hm(next[0])}` : 'No water left today'}</Text></Col>
        <Col w="hug" align={small ? 'start' : 'end'} gap={0}><Text size={small ? 34 : 52} weight={600} leading={1} color={under < 0 ? 'bad' : under < spare ? 'warn' : 'text'}>{under < 0 ? `${(-under).toFixed(1)} m short` : `${under.toFixed(1)} m`}</Text>
          <Text color="muted" size="lg">{under < 0 ? 'you would be aground' : 'under the keel'}</Text></Col>
      </Row>
      <Draw w={W} h={H} onDrag={slide} onPress={slide} label="Tide through the day" cursor="ew-resize">
        {wins.map(([a, b]) => <Rect key={a} x={x(a)} y={0} w={Math.max(2, x(b) - x(a))} h={H} fill="accent/12" />)}
        {turns.length > 0 && <Path d={`${line}L${W} ${H}L0 ${H}Z`} fill={{ from: '#1f8f93', to: '#0a3d49' }} />}{turns.length > 0 && <Path d={line} stroke="accent" strokeW={3} />}
        <Rect x={0} y={y(sill)} w={W} h={H} fill="#c9a66b" opacity={0.28} />
        <Line x1={0} x2={W} y1={y(need)} y2={y(need)} stroke="warn" strokeW={1.5} dash={[7, 6]} />
          <Label x={W - 14} y={y(need) - 8} anchor="end" size={15} color="warn">{need.toFixed(1)} m needed</Label>
        {[3, 6, 9, 12, 15, 18, 21].map(k => <Label key={k} x={x(k * 60)} y={H - 10} anchor="center" size={15} color="text">{k}</Label>)}
        {tides.map(d => <Fragment key={d.id}><Circle cx={x(d.t)} cy={y(d.h)} r={5} fill="text" />
          <Label x={Math.max(26, Math.min(W - 40, x(d.t)))} y={y(d.h) + (d.h > 3 ? -14 : 26)} anchor="center" size={16} weight={600}>{hm(d.t)}</Label></Fragment>)}
        <Line x1={x(t)} x2={x(t)} y1={0} y2={H} stroke="text" strokeW={2} />
          <Circle cx={x(t)} cy={y(h)} r={9} fill="text" stroke="bg" strokeW={3} />
      </Draw>
      <Row w="fill" pad={small ? 20 : [44, 28]} gap={small ? 22 : 48} wrap={small} align="start">
        {knob('Your draught', draft, setDraft, 4)}{knob('To spare', spare, setSpare, 2)}
        <Col grow gap={10} minW={small ? 340 : 0}><Row gap={8} wrap>{places.map(p => <Button key={p.id} kind={p === place ? 'primary' : 'outline'} onPress={() => p === place ? setEdit({ ...p, what: 'place' }) : setWhere(p.id)}>{p.name}</Button>)}
          <Button kind="quiet" icon="plus" label="Add a place" onPress={() => setEdit({ what: 'place', name: '', sill: 0 })} /></Row>
          <Row gap={8} wrap>{tides.map(d => <Row key={d.id} h={34} gap={6} pad={[10, 0]} radius={4} bg="surface" onPress={() => setEdit({ ...d, t: hm(d.t), what: 'tide' })} label={`Tide at ${hm(d.t)}`}><Text weight={600}>{hm(d.t)}</Text>
            <Text color="muted">{d.h.toFixed(1)} m</Text></Row>)}<Button kind="quiet" icon="plus" onPress={() => setEdit({ what: 'tide', t: '', h: '' })}>Tide</Button>
              {at !== null && <Button kind="quiet" onPress={() => setAt(null)}>Back to now</Button>}</Row></Col>
      </Row>
      {edit && <Dialog title={edit.what === 'tide' ? 'High or low water' : 'A place and its depth'} onClose={() => setEdit(null)} actions={<>{edit.id && <Button kind="danger" onPress={() => { (edit.what === 'tide' ? tides : places).remove(edit.id); setEdit(null) }}>Remove</Button>}
        <Button kind="primary" onPress={save}>Save</Button></>}>
        {edit.what === 'tide' ? <Row w="fill" gap={12}><Field grow label="Time" value={edit.t} onChange={v => setEdit({ ...edit, t: v })} focus />
          <Field grow label="Height, m" type="number" value={String(edit.h)} onChange={v => setEdit({ ...edit, h: v })} /></Row>
          : <><Field label="Place" value={edit.name} onChange={v => setEdit({ ...edit, name: v })} focus />
            <Field label="Dries at, m above chart datum" help="Below datum: a minus, such as -0.6" value={String(edit.sill)} onChange={v => setEdit({ ...edit, sill: v })} /></>}</Dialog>}
    </Col>
  )
}
