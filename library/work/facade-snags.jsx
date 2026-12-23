export const page = { title: 'Facade Snags', icon: 'building', about: 'Tap the building where something is not right', style: {
  dark: false, colors: { bg: '#e9edf0', surface: '#ffffff', raised: '#d8dfe4', line: '#a9b6bf', text: '#1f2d37', muted: '#5d707d', accent: '#e8442c', onAccent: '#ffffff', good: '#3f8f6b', bad: '#9c1c1c' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 21 }, radius: { control: 4, card: 6 }, control: { h: 38, touch: 46, pad: 16 } } }
export const samples = { './snags': [['Cracked pane', 0.27, 0.2, 'Glazier'], ['Gutter leaks at the joint', 0.78, 0.085, 'Roofer'], ['Paint flakes under the sill', 0.61, 0.47, 'Painter'], ['Door closer too hard', 0.5, 0.9, 'Joiner'], ['Lamp does not light', 0.36, 0.8, 'Electrician'], ['Brick missing', 0.09, 0.62, 'Mason']].map(([name, x, y, who], i) => ({ name, x, y, who, no: i + 1, at: today(-i * 2), fixed: i === 4 })) }
const FLOORS = ['Ground floor', 'First floor', 'Second floor', 'Third floor', 'Roof'], floor = y => y < 0.115 ? 4 : y < 0.33 ? 3 : y < 0.53 ? 2 : y < 0.73 ? 1 : 0

export default function FacadeSnags() {
  const snags = useRecords('./snags').by('no'), small = screen.narrow
  const [sel, setSel] = useState(null), [draft, setDraft] = useState(null), [all, setAll] = useSaved('all', true)
  const W = small ? screen.width - 24 : Math.min(720, screen.width - 460), H = small ? 420 : screen.height - 64, one = snags.get(sel), shown = snags.filter(s => all || !s.fixed), open = snags.filter(s => !s.fixed)
  const near = e => shown.find(s => Math.hypot(s.x * W - e.x, s.y * H - e.y) < 22)
  const press = e => { const s = near(e); if (s) { setSel(sel === s.id ? null : s.id); setDraft(null) } else { setSel(null); setDraft({ x: e.x / W, y: e.y / H, name: '', who: '' }) } }
  const add = () => { if (!draft?.name.trim()) return; setSel(snags.add({ ...draft, name: draft.name.trim(), no: (snags.at(-1)?.no ?? 0) + 1, at: today(), fixed: false })); setDraft(null) }
  const x = f => f * W, y = f => f * H, cols = [0.13, 0.27, 0.5, 0.73, 0.87]
  const Window = ({ cx, top, h, w = 0.085 }) => <>
    <Rect x={x(cx - w / 2)} y={y(top)} w={x(w)} h={y(h)} fill="#c3d6e0" stroke="text" strokeW={1.6} /><Line x1={x(cx)} x2={x(cx)} y1={y(top)} y2={y(top + h)} stroke="text" strokeW={1.3} /><Line x1={x(cx - w / 2)} x2={x(cx + w / 2)} y1={y(top + h * 0.36)} y2={y(top + h * 0.36)} stroke="text" strokeW={1.3} />
    <Rect x={x(cx - w / 2) - 5} y={y(top + h)} w={x(w) + 10} h={5} fill="surface" stroke="text" strokeW={1.3} /><Path d={`M${x(cx - w / 2) - 4} ${y(top) - 3}L${x(cx - w / 2) + 3} ${y(top) - 14}H${x(cx + w / 2) - 3}L${x(cx + w / 2) + 4} ${y(top) - 3}Z`} fill="surface" stroke="text" strokeW={1.3} />
  </>
  const Building = (
    <Draw w={W} h={H} onPress={press} cursor="crosshair" label="Front of the building">
      <Path d={`M${x(0.05)} ${y(0.115)}L${x(0.1)} ${y(0.02)}H${x(0.9)}L${x(0.95)} ${y(0.115)}Z`} fill="#8b9aa5" stroke="text" strokeW={2} />
      {[0.27, 0.5, 0.73].map(c => <Path key={c} d={`M${x(c - 0.04)} ${y(0.105)}V${y(0.055)}L${x(c)} ${y(0.028)}L${x(c + 0.04)} ${y(0.055)}V${y(0.105)}Z`} fill="#c3d6e0" stroke="text" strokeW={1.6} />)}
      <Rect x={x(0.05)} y={y(0.115)} w={x(0.9)} h={y(0.855)} fill="#e2b9a0" stroke="text" strokeW={2} />
      {[0.33, 0.53, 0.73].map(f => <Rect key={f} x={x(0.05) - 4} y={y(f) - 4} w={x(0.9) + 8} h={8} fill="surface" stroke="text" strokeW={1.3} />)}<Rect x={x(0.035)} y={y(0.115) - 5} w={x(0.93)} h={11} fill="surface" stroke="text" strokeW={1.6} />
      {cols.map(c => [0.17, 0.375, 0.575].map(t => <Window key={c + '-' + t} cx={c} top={t} h={0.11} />))}
      <Rect x={x(0.05)} y={y(0.734)} w={x(0.9)} h={y(0.236)} fill="#cfd8dd" stroke="text" strokeW={2} />
      {[0.2, 0.8].map(c => <Fragment key={c}><Rect x={x(c - 0.115)} y={y(0.785)} w={x(0.23)} h={y(0.145)} fill="#c3d6e0" stroke="text" strokeW={1.8} /><Line x1={x(c)} x2={x(c)} y1={y(0.785)} y2={y(0.93)} stroke="text" strokeW={1.3} /><Path d={`M${x(c - 0.125)} ${y(0.782)}h${x(0.25)}l8 ${y(0.028)}h${-x(0.25) - 16}Z`} fill="accent" opacity={0.85} /></Fragment>)}
      <Rect x={x(0.42)} y={y(0.77)} w={x(0.16)} h={y(0.2)} fill="#33505f" stroke="text" strokeW={2} /><Line x1={x(0.5)} x2={x(0.5)} y1={y(0.77)} y2={y(0.97)} stroke="#c3d6e0" strokeW={1.3} /><Rect x={x(0.44)} y={y(0.79)} w={x(0.045)} h={y(0.08)} fill="#c3d6e0" /><Rect x={x(0.515)} y={y(0.79)} w={x(0.045)} h={y(0.08)} fill="#c3d6e0" />
      <Line x1={0} x2={W} y1={y(0.97)} y2={y(0.97)} stroke="text" strokeW={3} />
      {shown.map(s => <Fragment key={s.id}><Circle cx={x(s.x)} cy={y(s.y)} r={sel === s.id ? 18 : 14} fill={s.fixed ? 'good' : 'accent'} stroke="surface" strokeW={3} motion="spring" /><Label x={x(s.x)} y={y(s.y)} anchor="center" base="middle" size={16} weight={700} color="#ffffff">{s.no}</Label></Fragment>)}
      {draft && <Circle cx={x(draft.x)} cy={y(draft.y)} r={14} stroke="accent" strokeW={4} />}
    </Draw>
  )
  return (
    <Grid w="fill" minH={screen.height} cols={small ? 1 : [W, 'fill']} gap={small ? 18 : 52} align="start" pad={small ? [12, 16] : [40, 32]}>
      {Building}
      <Col gap={16} pad={small ? 0 : [0, 14, 0, 0]}>
        <Row w="fill" align="end"><Text grow size={small ? 34 : 44} weight={600} leading={1}>{open.length} to put right</Text><Text size={17} color="muted" onPress={() => setAll(!all)}>{all ? 'Hide the fixed' : 'Show the fixed'}</Text></Row>
        {draft && <Col bg="surface" radius={6} pad={16} gap={10} enter="fade"><Text size={17} color="muted">{FLOORS[floor(draft.y)]}</Text><Input focus placeholder="What is wrong" value={draft.name} onChange={name => setDraft({ ...draft, name })} onEnter={add} /><Input placeholder="Who puts it right" value={draft.who} onChange={who => setDraft({ ...draft, who })} onEnter={add} /><Row gap={8}><Button kind="primary" onPress={add}>Pin it</Button><Button kind="quiet" onPress={() => setDraft(null)}>Cancel</Button></Row></Col>}
        {[4, 3, 2, 1, 0].map(f => { const l = shown.filter(s => floor(s.y) === f); return l.length > 0 && (
          <Col key={f} w="fill" gap={0}>
            <Text size={16} color="muted">{FLOORS[f]}</Text>
            {l.map(s => (
              <Col key={s.id} w="fill" border="line" borders="b" gap={8} pad={[0, 7]}>
                <Row w="fill" gap={12} minH={32} onPress={() => setSel(sel === s.id ? null : s.id)} label={s.name}><Text w={22} size={20} weight={700} color={s.fixed ? 'good' : 'accent'}>{s.no}</Text><Text grow size={19} weight={500} lines={1} strike={s.fixed} color={s.fixed ? 'muted' : 'text'}>{s.name}</Text><Text size={16} color="muted">{s.who}</Text></Row>
                {one?.id === s.id && <Row gap={8} enter="fade"><Button kind={s.fixed ? 'plain' : 'primary'} icon={s.fixed ? 'undo' : 'check'} onPress={() => snags.put(s.id, { fixed: !s.fixed })}>{s.fixed ? 'Not fixed' : 'Fixed'}</Button><Button kind="danger" icon="trash" label="Remove" onPress={() => { snags.remove(s.id); setSel(null) }} /><Text size={16} color="muted">since {+s.at.slice(8)}.{s.at.slice(5, 7)}.</Text></Row>}
              </Col>
            ))}
          </Col>
        ) })}
        <Text size={17} color="muted">{snags.length ? 'Tap the building to pin another.' : 'Nothing is pinned. Tap the building where something is wrong.'}</Text>
      </Col>
    </Grid>
  )
}
