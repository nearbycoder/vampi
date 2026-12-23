export const page = { title: 'Passport drawer', icon: 'shield', about: 'Passports, visas and cards before they run out' }
export const samples = { './papers': [
  { name: 'Passport', who: 'Ines', kind: 'Passport', no: 'XK 402 118', from: today(-3145), to: today(507), ink: 0 }, { name: 'Passport', who: 'Tomas', kind: 'Passport', no: 'XK 771 902', from: today(-3552), to: today(99), ink: 0 },
  { name: 'Visa, Karamia', who: 'Ines', kind: 'Visa', no: 'V 88120', from: today(-33), to: today(57), ink: 1 }, { name: 'Driving permit abroad', who: 'Tomas', kind: 'Permit', no: '0077-31', from: today(-297), to: today(67), ink: 2 },
  { name: 'Health card', who: 'Ada', kind: 'Card', no: '80 440 12', from: today(-843), to: today(982), ink: 3 }, { name: 'Yellow fever proof', who: 'Ines', kind: 'Card', no: 'Page 4', from: today(-4365), to: '2099-12-31', ink: 4 }] }
const INKS = [['#6d1f2f', '#e9c98a'], ['#1d3b5c', '#d5dfec'], ['#4b4f3a', '#e6e2c0'], ['#2c6a66', '#d9f0ea'], ['#c9962e', '#2f2103'], ['#3a3350', '#ddd3f3']], KINDS = ['Passport', 'Visa', 'Permit', 'Card'], DAY = 864e5
const days = d => Math.round((Date.parse(d) - Date.parse(today())) / DAY), good = d => /^\d{4}-\d\d-\d\d$/.test(d) && !isNaN(Date.parse(d))
const say = n => n < 0 ? 'Ran out' : n > 9000 ? 'For life' : n < 60 ? `${n} ${n === 1 ? 'day' : 'days'}` : n < 730 ? `${Math.round(n / 30.4)} months` : `${Math.floor(n / 365)} years`

function Cover({ p, w, on, onPress }) {
  const [bg, ink] = INKS[p.ink % 6], h = w * 1.4, left = days(p.to), low = left < (p.kind === 'Passport' ? 213 : 60)
  return (
    <Stack w={w} h={h} bg={bg} radius={[4, 14, 14, 4]} onPress={onPress} label={`${p.name}, ${p.who}, ${say(left)}`} opacity={left < 0 ? 0.55 : 1} border={on ? 'text' : bg} borderW={3} motion="spring">
      <Draw x={0} y={0} w={w - 6} h={h - 6}>
        <Line x1={12} x2={12} y1={0} y2={h} stroke="#000000" opacity={0.25} strokeW={2} />
        {p.kind === 'Passport' && <><Circle cx={w / 2} cy={h * .45} r={w * .19} stroke={ink} strokeW={1.6} /><Circle cx={w / 2} cy={h * .45} r={w * .08} stroke={ink} strokeW={1.6} />{[0, 30, 60, 90, 120, 150].map(a => { const c = Math.cos(a * Math.PI / 180) * w * .19, s = Math.sin(a * Math.PI / 180) * w * .19; return <Line key={a} x1={w / 2 - c} y1={h * .45 - s} x2={w / 2 + c} y2={h * .45 + s} stroke={ink} strokeW={1} opacity={0.7} /> })}</>}
        {p.kind === 'Visa' && Array.from({ length: 9 }, (_, i) => <Path key={i} d={`M20 ${h * .33 + i * 7}` + Array.from({ length: 6 }, () => `q${(w - 46) / 12} ${i % 2 ? 9 : -9} ${(w - 46) / 6} 0`).join('')} stroke={ink} strokeW={1} opacity={0.6} />)}
        {p.kind === 'Permit' && <Rect x={w * .3} y={h * .33} w={w * .38} h={h * .27} stroke={ink} strokeW={1.6} r={3} />}
        {p.kind === 'Card' && <Path d={`M${w / 2 - 6} ${h * .34}h12v14h14v12h-14v14h-12v-14h-14v-12h14Z`} stroke={ink} strokeW={1.6} />}
      </Draw>
      <Col w="fill" h={h - 6} pad={[22, 16, 14, 26]} gap={0} align="start"><Text weight={600} size={15} leading={1.25} color={ink}>{p.name}</Text><Space />
        <Text color={ink} size={13}>{p.who}</Text><Text color={ink} weight={600} size={19} leading={1.2}>{say(left)}</Text>{low && left >= 0 && <Text size={12} color={ink}>Renew now</Text>}</Col>
    </Stack>
  )
}

export default function Drawer() {
  const papers = useRecords('./papers', { sort: 'to' }), small = screen.narrow
  const [on, setOn] = useState(null)
  const [trip, setTrip] = useSaved('trip', today(75))
  const [draft, setDraft] = useState(null)
  const p = papers.get(on) ?? papers[0], first = Date.parse(today()) - 200 * DAY, span = 1500 * DAY, x = d => Math.max(0, Math.min(1, (Date.parse(d) - first) / span))
  // Many countries want six more months in a passport on the day you arrive.
  const bad = good(trip) ? papers.filter(q => q.kind === 'Passport' ? Date.parse(q.to) - Date.parse(trip) < 183 * DAY : Date.parse(q.to) < Date.parse(trip)) : []
  const save = () => { if (!draft.name.trim() || !good(draft.to)) { app.notify('Give it a name and the day it ends, as 2028-05-13'); return } const { id, ...f } = draft; setOn(id ? (papers.put(id, f), id) : papers.add(f)); setDraft(null) }
  const set = k => v => setDraft({ ...draft, [k]: v }), years = [0, 1, 2, 3, 4].map(i => `${Number(today().slice(0, 4)) + i}-01-01`)
  return (
    <Col w="fill" gap={small ? 24 : 36} pad={[0, small ? 22 : 44]}>
      <Row pad={[small ? 20 : 56, 0]} w="fill" gap={12} align="end" wrap={small}><Text size={small ? 28 : 40} weight={600} font="title" leading={1.1} grow minW={small ? 340 : 0}>{bad.length ? `${bad.length} of ${papers.length} will not do for that trip` : papers.length ? 'Everything is good for that trip' : 'The drawer is empty'}</Text>
        <Field label="Day you arrive" w={150} value={trip} onChange={setTrip} /><Button kind="primary" h={small ? 44 : 36} icon="plus" onPress={() => setDraft({ name: '', who: '', kind: 'Passport', no: '', from: today(), to: '', ink: papers.length % 6 })}>Add</Button></Row>
      <Scroll dir="x" gap={small ? 14 : 22} pad={[small ? 20 : 56, 4]} h={small ? 238 : 266}>{papers.map(q => <Cover key={q.id} p={q} w={small ? 160 : 180} on={q === p} onPress={() => q === p ? setDraft(q) : setOn(q.id)} />)}{!papers.length && <Text color="muted">Add a passport and it stands here, soonest to run out first.</Text>}</Scroll>
      <Col pad={[small ? 20 : 56, 0]} gap={0}>
        <Draw w="fill" h={24}>{({ w }) => years.map(y => <Label key={y} x={x(y) * w + 5} y={14} size={13} color="muted">{y.slice(0, 4)}</Label>)}</Draw>
        {papers.map(q => { const less = bad.includes(q), ink = INKS[q.ink % 6][0]; return (
          <Stack key={q.id} w="fill" h={50} onPress={() => setOn(q.id)} label={`${q.name}, ends ${q.to}`}>
            <Draw w="fill" h={50}>{({ w }) => <>{years.map(y => <Line key={y} x1={x(y) * w} x2={x(y) * w} y1={0} y2={60} stroke="line" strokeW={1} />)}<Rect x={x(q.from) * w} y={25} w={Math.max(4, (x(q.to) - x(q.from)) * w)} h={q === p ? 16 : 10} r={5} fill={ink} motion="smooth" />
              {q.kind === 'Passport' && <Rect x={x(new Date(Date.parse(q.to) - 183 * DAY).toISOString().slice(0, 10)) * w} y={25} w={x(q.to) < 1 ? 183 * DAY / span * w : 0} h={q === p ? 16 : 10} r={5} fill="bad" />}
              {good(trip) && <Line x1={x(trip) * w} x2={x(trip) * w} y1={0} y2={60} stroke={less ? 'bad' : 'text'} strokeW={2} />}</>}</Draw>
            <Text w={300} lines={1} weight={q === p ? 600 : 400} color={less ? 'bad' : 'text'}>{q.name}, {q.who}</Text>
          </Stack>) })}
        {p && <Row w="fill" pad={[0, 18]} gap={small ? 14 : 34} wrap><Text>{p.name}, {p.who}</Text><Text color="muted">No. <Text weight={600} color="text">{p.no || '–'}</Text></Text>
          <Text color="muted">Ends <Text weight={600} color="text">{p.to > '2090' ? 'never' : p.to}</Text></Text>
            <Text color="muted">The red stretch is the last half year of a passport, which many borders refuse.</Text></Row>}
      </Col>
      {draft && <Sheet title={draft.id ? 'Change paper' : 'New paper'} onClose={() => setDraft(null)}>
        <Choice wide options={KINDS} value={draft.kind} onChange={set('kind')} /><Field label="What it is" value={draft.name} onChange={set('name')} focus /><Row w="fill" gap={12}><Field grow label="Whose" value={draft.who} onChange={set('who')} />
          <Field grow label="Number" value={draft.no} onChange={set('no')} /></Row><Row w="fill" gap={12}><Field grow label="From" value={draft.from} onChange={set('from')} /><Field grow label="Until" value={draft.to} onChange={set('to')} placeholder="2028-05-13" /></Row>
        <Row gap={8}>{INKS.map(([c], i) => <Col key={c} w={34} h={34} radius={17} bg={c} border={draft.ink === i ? 'text' : c} borderW={3} onPress={() => set('ink')(i)} label={`Cover ${i + 1}`} />)}</Row>
        <Row w="fill" gap={8}><Button grow kind="primary" size="lg" onPress={save}>Save</Button>{draft.id && <Button kind="danger" size="lg" icon="trash" label="Delete paper" onPress={() => { papers.remove(draft.id); setDraft(null) }} />}</Row></Sheet>}
    </Col>
  )
}
