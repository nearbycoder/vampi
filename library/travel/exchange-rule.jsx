export const page = { title: 'Exchange rule', icon: 'ruler', about: 'A slide rule for foreign prices', style: {
  dark: true, colors: { bg: '#123c33', surface: '#0d2e27', raised: '#1b5044', line: '#2f6a5b', text: '#f6eed6', muted: '#a6c3b6', accent: '#e8543a', onAccent: '#fff6ea', bad: '#ff9a86' },
  fonts: { body: 'grotesk', title: 'slab' }, radius: { control: 6, card: 8 } } }
export const samples = { './money': [{ id: 'JPY', name: 'Japanese yen', rate: 163.2 }, { id: 'TRY', name: 'Turkish lira', rate: 41.6 }, { id: 'GBP', name: 'Pound sterling', rate: 0.86 }, { id: 'MAD', name: 'Moroccan dirham', rate: 10.7 }, { id: 'CZK', name: 'Czech koruna', rate: 24.9 }], './marks': [{ money: 'JPY', what: 'Bowl of ramen', price: 1100 }, { money: 'JPY', what: 'Day pass, metro', price: 800 }, { money: 'JPY', what: 'Night in an inn', price: 14500 }] }
const IVORY = '#f3ead0', BLACK = '#2a2417'
const show = n => n >= 1000 ? Math.round(n).toLocaleString('en-US') : n >= 100 ? String(Math.round(n)) : n >= 10 ? n.toFixed(1) : n.toFixed(2)

// Marks of one scale: every decade from 1 to 10, finer where there is room.
function Scale({ mid, w, y, up, per, name }) {
  const out = [], from = Math.floor(mid - w / 2 / per) - 1, x = v => w / 2 + (Math.log10(v) - mid) * per
  for (let d = from; d <= from + w / per + 3; d++) for (let i = 10; i < 100; i++) {
    if (i >= 50 && i % 5 || i >= 20 && i < 50 && i % 2) continue
    const v = i * 10 ** (d - 1), at = x(v), big = i % 10 === 0, half = i % 5 === 0
    if (at < -20 || at > w + 20) continue
    const h = big ? 34 : half ? 24 : 14
    out.push(<Line key={d + '-' + i} x1={at} x2={at} y1={y} y2={up ? y - h : y + h} stroke={BLACK} strokeW={big ? 1.8 : 1} cap="butt" />)
    if ((big && (i < 60 || i === 80) || i === 15) && at > 14 && at < w - 14) out.push(<Label key={'l' + d + '-' + i} x={at} y={up ? y - h - 8 : y + h + 19} size={i === 10 ? 18 : 14} weight={i === 10 ? 700 : 500} anchor="center" color={BLACK}>{v >= 1000 ? `${+(v / 1000).toPrecision(2)}k` : String(+v.toPrecision(2))}</Label>)
  }
  return <>{out}<Rect x={0} y={up ? y - 88 : y + 60} w={70} h={28} fill={IVORY} /><Label x={16} y={up ? y - 69 : y + 80} size={13} weight={700} color="#a2391f">{name}</Label></>
}

export default function Rule() {
  const money = useRecords('./money'), marks = useRecords('./marks'), small = screen.narrow
  const [id, setId] = useSaved('money', 'JPY')
  const [home, setHome] = useSaved('home', 'EUR')
  const [log, setLog] = useSaved('at', 1)
  const [grab, setGrab] = useState(0)
  const [what, setWhat] = useState('')
  const [draft, setDraft] = useState(null)
  const m = money.get(id) ?? money[0], W = screen.width, per = small ? 330 : 520, mine = 10 ** log, theirs = m ? mine * m.rate : 0
  const slide = e => { if (e.phase === 'start') setGrab(log); else setLog(Math.max(-1, Math.min(6, grab - e.dx / per))) }
  const typed = v => { const n = Number(String(v).replace(',', '.')); if (n > 0 && m) setLog(Math.max(-1, Math.min(6, Math.log10(n / m.rate)))) }
  const save = () => { const rate = Number(String(draft.rate).replace(',', '.')), code = draft.id.toUpperCase().slice(0, 3); if (code.length < 3 || !(rate > 0)) { app.notify('A currency needs three letters and a rate'); return } money.put(code, { name: draft.name, rate }); setId(code); setDraft(null) }
  if (!m) return <Page title="Exchange rule"><Empty icon="coins" title="No currencies" action={<Button kind="primary" onPress={() => money.put('JPY', { name: 'Japanese yen', rate: 163.2 })}>Start with yen</Button>} /></Page>
  const list = marks.where({ money: m.id }).by('price')
  return (
    <Col w="fill" minH={screen.height} justify={small ? 'start' : 'center'} gap={small ? 26 : 40} pad={[0, 28]}>
      <Row w="fill" pad={[small ? 16 : 56, 0]} gap={8}>
        <Scroll dir="x" grow gap={8}>{money.map(c => <Row key={c.id} h={40} pad={[14, 0]} radius={6} bg={c.id === m.id ? IVORY : undefined} border={c.id === m.id ? IVORY : 'line'} onPress={() => setId(c.id)} label={c.name}><Text weight={600} color={c.id === m.id ? BLACK : 'text'}>{c.id}</Text></Row>)}</Scroll>
        <Button h={40} kind="quiet" icon="edit" label="Change the rate" onPress={() => setDraft(m)} /><Button h={40} kind="quiet" icon="plus" label="Add a currency" onPress={() => setDraft({ id: '', name: '', rate: '' })} />
      </Row>
      <Row w="fill" justify="center" align="end" gap={small ? 18 : 48} pad={[16, 0]}>
        <Col w={small ? 160 : 380} align="end" gap={0}><Text font="title" size={small ? 44 : 92} weight={600} leading={1} lines={1}>{show(theirs)}</Text><Text color="muted" size={16}>{m.name}</Text></Col>
        <Text font="title" size={small ? 26 : 48} color="accent" leading={1.6}>is</Text>
        <Col w={small ? 130 : 380} gap={0}><Text font="title" size={small ? 44 : 92} weight={600} leading={1} lines={1}>{show(mine)}</Text><Text color="muted" size={16}>{home}, yours</Text></Col>
      </Row>
      <Draw w={W} h={226} onDrag={slide} label="Slide rule. Drag it sideways" cursor="grab">
        <Rect x={0} y={8} w={W} h={104} fill={IVORY} /><Rect x={0} y={114} w={W} h={104} fill={{ from: '#efe4c3', to: '#e2d4ab' }} /><Line x1={0} x2={W} y1={113} y2={113} stroke="#8d7c4d" strokeW={2} />
        <Scale mid={log + Math.log10(m.rate)} w={W} y={112} up per={per} name={m.id} /><Scale mid={log} w={W} y={114} per={per} name={home} />
        <Rect x={W / 2 - 34} y={0} w={68} h={226} r={6} fill="#ffffff" opacity={0.22} /><Rect x={W / 2 - 34} y={0} w={68} h={226} r={6} stroke="#0a231d" strokeW={2} opacity={0.6} /><Line x1={W / 2} x2={W / 2} y1={0} y2={226} stroke="accent" strokeW={2} />
      </Draw>
      <Grid cols={small ? 1 : ['fill', 320]} gap={small ? 24 : 60} pad={[small ? 16 : 56, 0]}>
        <Col gap={0}>
          {list.map(k => <Row key={k.id} w="fill" minH={44} gap={12} border="line" borders="b" onPress={() => typed(k.price)} label={`Set the rule to ${k.what}`} hover={{ bg: 'raised' }}><Text grow lines={1}>{k.what}</Text><Text color="muted">{show(k.price)}</Text><Text w={64} align="end" weight={600}>{show(k.price / m.rate)}</Text><Icon name="close" size={15} color="muted" label={`Remove ${k.what}`} onPress={() => marks.remove(k.id)} /></Row>)}
          {!list.length && <Text color="muted">Prices you keep in {m.name} stand here, so you learn what is dear.</Text>}
        </Col>
        <Col gap={10}><Input label="A price there" placeholder={`A price in ${m.id}, then Enter`} type="number" onEnter={v => typed(v)} /><Row w="fill" gap={8}><Input grow placeholder={`What costs ${show(theirs)}?`} value={what} onChange={setWhat} onEnter={() => { if (what.trim()) marks.add({ money: m.id, what: what.trim(), price: +theirs.toPrecision(3) }); setWhat('') }} /></Row></Col>
      </Grid>
      {draft && <Dialog title={draft.name || 'A currency'} onClose={() => setDraft(null)} actions={<>{money.get(draft.id) && <Button kind="danger" onPress={() => { money.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Row w="fill" gap={12}><Field w={110} label="Letters" value={draft.id} onChange={v => setDraft({ ...draft, id: v })} /><Field grow label="Name" value={draft.name} onChange={v => setDraft({ ...draft, name: v })} /></Row><Field label={`For one ${home} you get`} type="number" value={String(draft.rate)} onChange={v => setDraft({ ...draft, rate: v })} /><Field label="Your own currency" value={home} onChange={v => setHome(v.toUpperCase().slice(0, 3))} /></Dialog>}
    </Col>
  )
}
