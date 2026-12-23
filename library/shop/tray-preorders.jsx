export const page = { title: 'Tray of Pre-orders', icon: 'bread', about: 'Every loaf that is promised, on the tray until it is fetched', style: {
  dark: false, colors: { bg: '#fdf8ee', surface: '#ffffff', raised: '#f5e9d3', line: '#e2cfae', text: '#3b2314', muted: '#836650', bad: '#a3201a', accent: '#b4491f', onAccent: '#fffaf0', crust: '#c5813d', cut: '#f3d6a3', tray: '#3f3a37' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 6, card: 10 } } }
export const samples = { './orders': [
  { name: 'Birgit Falk', at: 8, loaves: { sour: 2, bun: 4 }, got: true }, { name: 'Anton Reiss', at: 8, loaves: { rye: 1 }, got: true }, { name: 'Café Linde', at: 9, loaves: { stick: 6, bun: 8 } }, { name: 'Farah Aziz', at: 9, loaves: { sour: 1, stick: 2 } },
  { name: 'Tom Heller', at: 10, loaves: { rye: 2, sour: 1 } }, { name: 'Ida Brun', at: 11, loaves: { bun: 6 } }, { name: 'School kitchen', at: 11, loaves: { sour: 4, rye: 3 } }, { name: 'Ravi Menon', at: 12, loaves: { stick: 3 } }],
  './extra': [{ id: 'sour', n: 4 }, { id: 'rye', n: 2 }, { id: 'stick', n: 6 }, { id: 'bun', n: 6 }] }
const LOAF = { sour: ['Sourdough', 5.8, 74, 50], rye: ['Rye tin', 4.9, 62, 42], stick: ['Baguette', 2.6, 26, 112], bun: ['Cardamom bun', 3.2, 40, 40] }

function Loaf({ kind, tone = 'ready', s = 1, onPress, label }) {
  const [, , w, h] = LOAF[kind], gone = tone === 'gone', fill = gone ? undefined : tone === 'spare' ? 'cut' : 'crust', ink = gone ? '#7b736e' : '#7a4518'
  return (
    <Draw w={w * s} h={h * s} view={[w, h]} onPress={onPress} label={label} opacity={gone ? 0.7 : 1}>
      {kind === 'sour' && <><Path d={`M2 ${h / 2}C2 8 18 2 37 2S72 8 72 ${h / 2}S56 48 37 48S2 42 2 ${h / 2}Z`} fill={fill} stroke={ink} strokeW={1.4} dash={gone ? [3, 4] : undefined} />{!gone && <Path d="M16 34Q36 10 60 20M14 24Q22 14 34 11M34 41Q50 38 62 30" stroke="#fdf0d8" strokeW={2.4} />}</>}
      {kind === 'rye' && <><Rect x={2} y={2} w={58} h={38} r={9} fill={gone ? undefined : tone === 'spare' ? 'cut' : '#8a5226'} stroke={ink} strokeW={1.4} dash={gone ? [3, 4] : undefined} />{!gone && [16, 31, 46].map(x => <Line key={x} x1={x} y1={9} x2={x} y2={33} stroke="#fdf0d8" strokeW={2} />)}</>}
      {kind === 'stick' && <><Path d="M13 2C22 4 24 20 24 56S22 108 13 110C4 108 2 92 2 56S4 4 13 2Z" fill={fill} stroke={ink} strokeW={1.4} dash={gone ? [3, 4] : undefined} />{!gone && [18, 36, 54, 72, 90].map(y => <Line key={y} x1={7} y1={y + 6} x2={19} y2={y - 4} stroke="#fdf0d8" strokeW={2.4} />)}</>}
      {kind === 'bun' && <><Circle cx={20} cy={20} r={18} fill={fill} stroke={ink} strokeW={1.4} dash={gone ? [3, 4] : undefined} />{!gone && <Path d="M20 20C22 16 27 18 26 23S16 29 12 23S14 9 22 9S34 16 32 25" stroke="#7a4518" strokeW={2} />}</>}
    </Draw>
  )
}

export default function TrayPreorders() {
  const orders = useRecords('./orders').by('at'), extra = useRecords('./extra')
  const [who, setWho] = useState(null)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, kinds = Object.keys(LOAF), of = (o, k) => o.loaves[k] ?? 0
  const wait = orders.filter(o => !o.got), owed = wait.reduce((a, o) => a + kinds.reduce((b, k) => b + of(o, k) * LOAF[k][1], 0), 0), s = narrow ? 0.62 : 0.84
  const save = () => { if (!form.name.trim() || !kinds.some(k => form.loaves[k] > 0)) return; if (form.id) orders.put(form.id, { name: form.name.trim(), at: form.at, loaves: form.loaves }); else orders.add({ name: form.name.trim(), at: form.at, loaves: form.loaves }); setForm(null) }
  const Tray = ({ k }) => {
    const all = orders.flatMap(o => Array.from({ length: of(o, k) }, () => o)), spare = extra.get(k)?.n ?? 0, sum = all.length + spare
    return (
      <Col w="fill" gap={8}>
        <Row w="fill" align="end" gap={10}><Text size={narrow ? 40 : 58} weight={700} leading={0.95}>{sum}</Text><Col grow gap={0}><Text weight={600} size="lg" leading={1.2}>{LOAF[k][0]}</Text><Text size="sm" color="muted">{all.filter(o => !o.got).length} still promised</Text></Col>
          <Button size="sm" kind="quiet" icon="minus" label={`Bake one ${LOAF[k][0]} less`} off={!spare} onPress={() => extra.put(k, { n: spare - 1 })} /><Text size="sm">{spare} for the shop</Text><Button size="sm" kind="quiet" icon="plus" label={`Bake one ${LOAF[k][0]} more`} onPress={() => extra.put(k, { n: spare + 1 })} /></Row>
        <Row w="fill" minH={narrow ? 92 : 128} wrap gap={narrow ? 6 : 8} pad={narrow ? 12 : 16} bg="tray" radius={12} border="#5b544f" borderW={3} align="center">
          {all.length > 200 && <Text size="sm" color="muted">200 of them drawn</Text>}{all.slice(0, 200).map((o, i) => <Col key={o.id + i} w="hug" opacity={who && who !== o.id ? 0.28 : 1} motion="smooth"><Loaf kind={k} s={s} tone={o.got ? 'gone' : 'ready'} label={`For ${o.name}`} onPress={() => setWho(who === o.id ? null : o.id)} /></Col>)}
          {Array.from({ length: spare }, (_, i) => <Col key={'x' + i} w="hug" opacity={who ? 0.28 : 1}><Loaf kind={k} s={s} tone="spare" label="For the shop" /></Col>)}
        </Row>
      </Col>
    )
  }
  const people = (
    <Col w={narrow ? 'fill' : 340} gap={0}>
      {orders.length > 120 && <Text color="muted">The first 120 of {orders.length}</Text>}{orders.slice(0, 120).map((o, i) => (
        <Fragment key={o.id}>
          {o.at !== orders[i - 1]?.at && <Row w="fill" pad={[i ? 16 : 0, 0, 4, 0]} border="text" borders="b"><Text weight={700} size="lg">{o.at} o’clock</Text></Row>}
          <Row w="fill" gap={10} minH={50} pad={[8, 6]} border="line" borders="b" bg={who === o.id ? 'raised' : undefined} onPress={() => setWho(who === o.id ? null : o.id)} label={o.name}>
            <Check round checked={!!o.got} label={`${o.name} has fetched it`} onChange={v => orders.put(o.id, { got: v })} />
            <Col grow gap={0}><Text weight={600} strike={!!o.got} color={o.got ? 'muted' : 'text'}>{o.name}</Text><Text size="sm" color="muted">{kinds.filter(k => of(o, k)).map(k => `${of(o, k)} ${LOAF[k][0].toLowerCase()}`).join(', ')}</Text></Col>
            <Button size="sm" kind="quiet" icon="edit" label={`Change the order of ${o.name}`} onPress={() => setForm({ ...o })} />
          </Row>
        </Fragment>
      ))}
      {!orders.length && <Text color="muted">Nobody has ordered ahead.</Text>}
    </Col>
  )
  return (
    <Col w="fill" pad={narrow ? [16, 20] : [48, 36]} gap={narrow ? 22 : 30}>
      <Row w="fill" gap={16} align="end">
        <Col grow gap={2}><Text size={narrow ? 30 : 42} weight={700} leading={1.05}>Tomorrow’s bake</Text><Text color="muted">{wait.length} people to come, €{owed.toFixed(2)} to pay at the counter</Text></Col>
        <Button kind="primary" size="lg" icon="plus" label="Take an order" onPress={() => setForm({ name: '', at: 9, loaves: { sour: 1 } })}>{narrow ? null : 'Take an order'}</Button>
      </Row>
      {narrow ? <>{people}{kinds.map(k => <Tray key={k} k={k} />)}</> : <Row w="fill" gap={52} align="start"><Col grow gap={22}>{kinds.map(k => <Tray key={k} k={k} />)}</Col>{people}</Row>}
      {form && (
        <Dialog title={form.id ? 'Change the order' : 'A new order'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { orders.remove(form.id); setForm(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Write it down</Button></>}>
          <Field label="Name" value={form.name} onChange={v => setForm({ ...form, name: v })} />
          <Row w="fill"><Text grow>Fetched at</Text><Choice value={form.at} options={[8, 9, 10, 11, 12]} onChange={v => setForm({ ...form, at: v })} /></Row>
          {kinds.map(k => <Row key={k} w="fill" gap={12}><Text grow>{LOAF[k][0]}</Text><Text color="muted">€{LOAF[k][1].toFixed(2)}</Text><Stepper value={form.loaves[k] ?? 0} max={24} onChange={v => setForm({ ...form, loaves: { ...form.loaves, [k]: v } })} /></Row>)}
        </Dialog>
      )}
    </Col>
  )
}
