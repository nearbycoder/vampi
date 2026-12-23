export const page = { title: 'Stay scatter', icon: 'bed', about: 'Places to sleep by price and distance' }
export const samples = { './stays': [['Attic on Kelter Street', 84, 9, 4], ['Harbour House', 146, 4, 5],
  ['Pension Orla', 62, 21, 4], ['Station rooms', 71, 14, 2], ['The Ropewalk', 118, 12, 4], ['Two beds, Old Exchange', 96, 6, 3],
  ['Campsite cabin', 38, 34, 3], ['Hotel Meridian', 172, 11, 4], ['Convent guest rooms', 58, 16, 5], ['Flat with a terrace', 131, 24, 5]].map(([name, price, walk, stars]) => ({ name, price, walk, stars, state: '' })) }

export default function Scatter() {
  const stays = useRecords('./stays'), small = screen.narrow
  const [nights, setNights] = useSaved('nights', 4)
  const [mostPrice, setMostPrice] = useSaved('price', 130)
  const [mostWalk, setMostWalk] = useSaved('walk', 25)
  const [on, setOn] = useState(null)
  const [draft, setDraft] = useState(null)
  const W = small ? screen.width : Math.min(screen.width - 96, 1160),
    H = small ? 440 : Math.min(500, screen.height - 270),
    L = small ? 38 : 52, B = 40, live = stays.filter(s => s.state !== 'out')
  const top = Math.ceil(Math.max(180, ...stays.map(s => s.price * 1.08)) / 20) * 20,
    far = Math.ceil(Math.max(35, ...stays.map(s => s.walk * 1.08)) / 5) * 5, x = v => L + v / far * (W - L - 24), y = p => H - B - p / top * (H - B - 20)
  // Worth a look: nothing else is both cheaper and nearer.
  const fine = live.filter(s => !live.some(o => o !== s && o.price <= s.price && o.walk <= s.walk && (o.price < s.price || o.walk < s.walk))).sort((a, b) => a.walk - b.walk),
    fits = s => s.price <= mostPrice && s.walk <= mostWalk
  const best = [...live].filter(fits).sort((a, b) => b.stars - a.stars || a.price * 1 + a.walk * 2 - b.price - b.walk * 2)[0], s = stays.get(on) ?? best
  const press = e => { const near = stays.map(q => [Math.hypot(x(q.walk) - e.x, y(q.price) - e.y), q]).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < 26) setOn(near[1].id); else if (e.x > L && e.y < H - B) setDraft({ name: '', price: Math.max(1, Math.round((H - B - e.y) / (H - B - 20) * top)), walk: Math.max(0, Math.round((e.x - L) / (W - L - 24) * far)), stars: 3, state: '' }) }
  const save = () => { if (!draft.name.trim() || !(Number(draft.price) > 0)) { app.notify('A name and a price for one night, please'); return } const { id, ...f } = draft, r = { ...f, price: Number(f.price),
    walk: Math.max(0, Number(f.walk) || 0) }; setOn(id ? (stays.put(id, r), id) : stays.add(r)); setDraft(null) }
  return (
    <Col w="fill" align="center" gap={small ? 18 : 22} pad={[0, small ? 20 : 36]}>
      <Row w={small ? W - 32 : W} align="end" gap={20} wrap={small}><Text font="title" size={small ? 28 : 38} weight={600} leading={1.12} grow minW={small ? W - 32 : 0}>{best ? `${best.name}, ${best.price} a night` : live.length ? 'Nothing within your limits' : 'Press the chart to put a place on it'}</Text>
        <Row gap={10}><Text color="muted">Nights</Text>
          <Stepper value={nights} min={1} max={60} onChange={setNights} /></Row></Row>
      <Draw w={W} h={H} onPress={press} label="Price by minutes on foot. Press an empty spot to add a place" cursor="crosshair">
        <Rect x={L} y={y(mostPrice)} w={x(mostWalk) - L} h={H - B - y(mostPrice)} fill="accent/10" motion="smooth" />
          <Path d={`M${L} ${y(mostPrice)}H${x(mostWalk)}V${H - B}`} stroke="accent" strokeW={1.5} dash={[4, 5]} motion="smooth" />
        {Array.from({ length: Math.floor(top / 40) + 1 }, (_, i) => i * 40).map(p => <Fragment key={p}><Line x1={L} x2={W - 10} y1={y(p)} y2={y(p)} stroke="line" strokeW={1} opacity={0.7} />
          <Label x={L - 9} y={y(p)} anchor="end" base="middle" size={12} color="muted">{p}</Label></Fragment>)}
        {Array.from({ length: Math.floor(far / 5) + 1 }, (_, i) => i * 5).filter(m => !small || m % 10 === 0).map(m => <Label key={m} x={x(m)} y={H - 18} anchor="center" size={12} color="muted">{m}</Label>)}
          <Label x={W - 14} y={H - 2} anchor="end" size={12} color="muted">minutes on foot</Label>
        {fine.length > 1 && <Path d={fine.map((f, i) => i ? `V${y(f.price)}H${x(f.walk)}`.replace(/^V(\S+)H(\S+)$/, (_, a, b) => `H${b}V${a}`) : `M${x(f.walk)} ${y(f.price)}`).join('')} stroke="text" strokeW={1.5} opacity={0.45} />}
        {stays.map(q => { const out = q.state === 'out', good = fits(q) && !out, r = 5 + q.stars * 1.5, me = q === s; return <Fragment key={q.id}>{me && <Circle cx={x(q.walk)} cy={y(q.price)} r={r + 6} stroke="text" strokeW={1.5} />}
          <Circle cx={x(q.walk)} cy={y(q.price)} r={r} fill={good ? 'accent' : 'raised'} stroke={good ? 'accent' : 'muted'} strokeW={1.5} opacity={out ? 0.4 : 1} motion="smooth" />
          {(!small || me || fine.includes(q)) && <Label x={x(q.walk) + (x(q.walk) > W - 170 ? -r - 9 : r + 9)} y={y(q.price) - 7} anchor={x(q.walk) > W - 170 ? 'end' : 'start'} size={13} weight={me ? 600 : 400} color={good || me ? 'text' : 'muted'}>{small && q.name.length > 16 ? q.name.slice(0, 15) + '…' : q.name}</Label>}</Fragment> })}
      </Draw>
      <Grid cols={small ? 1 : [300, 300, 'fill']} w={small ? W - 32 : W} gap={small ? 18 : 48} align="start">
        <Col gap={4}><Row w="fill"><Text grow color="muted">At most, a night</Text><Text weight={600}>{mostPrice}</Text></Row>
          <Slider label="Highest price" value={mostPrice} min={20} max={top} step={5} onChange={setMostPrice} /></Col>
        <Col gap={4}><Row w="fill"><Text grow color="muted">At most, minutes on foot</Text>
          <Text weight={600}>{mostWalk}</Text></Row>
          <Slider label="Longest walk" value={mostWalk} max={far} onChange={setMostWalk} /></Col>
        {s && <Row w="fill" gap={12} align="start"><Col grow gap={6}><Text weight={600} size="lg">{s.name}</Text>
          <Text color="muted">{s.price * nights} for {nights} {nights === 1 ? 'night' : 'nights'}, {s.walk} min away{fine.includes(s) ? '. Nothing is both cheaper and nearer' : ''}</Text>
            <Stars value={s.stars} size={18} onChange={v => stays.put(s.id, { stars: v })} /></Col>
          <Button kind="outline" onPress={() => stays.put(s.id, { state: s.state === 'out' ? '' : 'out' })}>{s.state === 'out' ? 'Back in' : 'Rule out'}</Button>
            <Button kind="quiet" icon="edit" label={`Change ${s.name}`} onPress={() => setDraft(s)} /></Row>}
      </Grid>
      {draft && <Dialog title={draft.id ? 'Change place' : 'A place here'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { stays.remove(draft.id); setDraft(null) }}>Delete</Button>}
        <Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Name" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} focus />
          <Row w="fill" gap={12}><Field grow type="number" label="Price a night" value={String(draft.price)} onChange={v => setDraft({ ...draft, price: v })} />
          <Field grow type="number" label="Minutes on foot" value={String(draft.walk)} onChange={v => setDraft({ ...draft, walk: v })} /></Row></Dialog>}
    </Col>
  )
}
