export const page = { title: 'Sitting rota', icon: 'users', about: 'Who is with her, morning to night', style: {
  dark: false, colors: { bg: '#fff6e0', surface: '#ffffff', raised: '#f3e6c4', line: '#17140f', text: '#17140f', muted: '#6e6552', accent: '#17140f', onAccent: '#fff6e0' },
  fonts: { body: 'grotesk', title: 'black' }, sizes: { sm: 13, md: 15 }, radius: { control: 0, card: 0 }, line: 2 } }

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], PARTS = [['Morning', '8 to 12'], ['Midday', '12 to 4'], ['Evening', '4 to 9'], ['Night', '9 to 8']]
const INKS = ['#ff6b3d', '#2f6fed', '#f2b705', '#17a673', '#e667a6', '#8c6a4a'], dark = c => ['#2f6fed', '#17a673', '#8c6a4a'].includes(c)
const PLAN = ['Ada', 'Ada', 'Ruth', 'Tom', 'Ada', 'Ruth', 'Ruth', 'Nurse', 'Tom', 'Nurse', '', 'Nurse', 'Tom', 'Ada', 'Ruth', 'Ruth', 'Tom', 'Ada', '', 'Tom', 'Tom', 'Tom', 'Tom', 'Ruth', 'Ruth', '', 'Ada', 'Ada']
const monday = n => { const back = (new Date(today() + 'T12:00:00Z').getUTCDay() + 6) % 7; return today(n * 7 - back) }
export const samples = {
  './people': [['Ada', '0171 39200 10'], ['Tom', '0171 39200 38'], ['Ruth', '0171 39200 14'], ['Nurse', '030 23125 120']].map(([name, phone], i) => ({ id: name, name, phone, ink: INKS[i] })),
  './shifts': PLAN.map((who, i) => ({ id: `${monday(0)}/${i % 7}/${Math.floor(i / 7)}`, who })).filter(s => s.who),
}

export default function SittingRota() {
  const people = useRecords('./people'), shifts = useRecords('./shifts')
  const [week, setWeek] = useState(0)
  const [who, setWho] = useState(null)
  const [form, setForm] = useState(null)
  const narrow = screen.narrow, base = monday(week), here = (new Date(today() + 'T12:00:00Z').getUTCDay() + 6) % 7, hour = new Date(now()).getHours(), part = hour < 8 || hour >= 21 ? 3 : hour < 12 ? 0 : hour < 16 ? 1 : 2
  const id = (d, p) => `${base}/${d}/${p}`, at = (d, p) => people.get(shifts.get(id(d, p))?.who), early = hour < 8 ? 1 : 0, turn = `${monday(early && !here ? -1 : 0)}/${(here + 7 - early) % 7}/${part}`, on = people.get(shifts.get(turn)?.who) // the small hours belong to the night before
  const gaps = DAYS.flatMap((_, d) => PARTS.map((_, p) => [d, p])).filter(([d, p]) => !at(d, p)), count = n => shifts.filter(s => s.id.startsWith(base) && s.who === n).length
  // With a name in hand a press puts it there; without one it goes round the names.
  const press = (d, p) => { const now1 = at(d, p)?.id, i = people.findIndex(x => x.id === now1), next = who ? (now1 === who ? null : who) : people[i + 1]?.id; if (next) shifts.put(id(d, p), { who: next }); else shifts.remove(id(d, p)) }
  const copyWeek = () => DAYS.forEach((_, d) => PARTS.forEach((_, p) => { const s = shifts.get(`${monday(week - 1)}/${d}/${p}`); if (s && !at(d, p)) shifts.put(id(d, p), { who: s.who }) }))
  const save = () => { const name = form.name.trim(); if (!name) return; const old = form.id ?? name; people.put(old, { name, phone: form.phone, ink: form.ink }); setForm(null) }
  const dayDate = d => { const [y, m, n] = base.split('-').map(Number); return new Date(Date.UTC(y, m - 1, n + d)).getUTCDate() }
  const block = (d, p, h) => { const x = at(d, p), now1 = id(d, p) === turn; return (
    <Col key={`${d}-${p}`} w="fill" h={h} bg={x ? x.ink : undefined} border={x ? undefined : 'line'} borderW={x ? 0 : 1.5} pad={narrow ? 4 : [10, 8]} justify="between" align={narrow ? 'center' : 'start'} onPress={() => press(d, p)} label={`${DAYS[d]} ${PARTS[p][0]}: ${x?.name ?? 'nobody'}`} motion="smooth">
      <Text size={narrow ? 11 : 20} weight={700} font={narrow ? undefined : 'title'} lines={1} color={x && dark(x.ink) ? '#ffffff' : 'text'}>{x ? x.name : narrow ? '' : '?'}</Text>
      {now1 && <Col w={narrow ? 8 : 12} h={narrow ? 8 : 12} radius={6} bg={x && dark(x.ink) ? '#ffffff' : 'text'} />}
    </Col>) }
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [12, 18] : [48, 34]} gap={narrow ? 16 : 22}>
      <Row w="fill" align="end" gap={12} wrap={narrow}>
        <Col grow minW={260} gap={2}><Text weight={500}>{on ? `Right now${on.phone ? `, ${on.phone}` : ''}` : 'Right now'}</Text><Text font="title" size={narrow ? 46 : 84} leading={0.95} track={-2}>{on ? on.name : 'Nobody'}</Text></Col>
        <Row w="hug" gap={8}>
          <Button kind="outline" icon="chevron-left" label="Week before" onPress={() => setWeek(week - 1)} /><Text weight={600} align="center" w={96}>{week === 0 ? 'This week' : week === 1 ? 'Next week' : `${dayDate(0)} to ${dayDate(6)}`}</Text><Button kind="outline" icon="chevron-right" label="Week after" onPress={() => setWeek(week + 1)} />
        </Row>
      </Row>
      <Row w="fill" gap={narrow ? 6 : 10} wrap>
        {people.map(p => <Row key={p.id} h={44} pad={[14, 0]} gap={10} bg={who === p.id ? p.ink : undefined} border="line" borderW={2} onPress={() => setWho(who === p.id ? null : p.id)} label={`Take ${p.name} in hand`}><Col w={14} h={14} bg={who === p.id ? 'text' : p.ink} /><Text weight={700} color={who === p.id && dark(p.ink) ? '#ffffff' : 'text'}>{p.name}</Text><Text size="sm" weight={600} color={who === p.id && dark(p.ink) ? '#ffffff' : 'muted'}>{count(p.id)}</Text></Row>)}
        {who ? <Button kind="outline" h={44} icon="edit" onPress={() => setForm({ ...people.get(who) })}>Change</Button> : <Button kind="outline" h={44} icon="plus" label="Add a person" onPress={() => setForm({ name: '', phone: '', ink: INKS[people.length % 6] })} />}
      </Row>
      {narrow ? <Col w="fill" gap={4}>
        <Grid cols={[44, 'fill', 'fill', 'fill', 'fill']} gap={4}><Text> </Text>{PARTS.map(([n]) => <Text key={n} size={12} weight={600} align="center" w="fill">{n}</Text>)}</Grid>
        {DAYS.map((n, d) => <Grid key={n} cols={[44, 'fill', 'fill', 'fill', 'fill']} gap={4} align="center"><Col><Text weight={700} underline={!week && d === here}>{n}</Text><Text size={12} color="muted">{dayDate(d)}</Text></Col>{PARTS.map((_, p) => block(d, p, 58))}</Grid>)}
      </Col> : <Col w="fill" gap={6}>
        <Grid cols={[92, 'fill', 'fill', 'fill', 'fill', 'fill', 'fill', 'fill']} gap={6}><Text> </Text>{DAYS.map((n, d) => <Row key={n} w="fill" gap={8} border="line" borders="b" borderW={!week && d === here ? 5 : 1} h={32}><Text weight={700}>{n}</Text><Text color="muted">{dayDate(d)}</Text></Row>)}</Grid>
        {PARTS.map(([n, t], p) => <Grid key={n} cols={[92, 'fill', 'fill', 'fill', 'fill', 'fill', 'fill', 'fill']} gap={6}><Col pad={[0, 8]}><Text weight={700}>{n}</Text><Text size="sm" color="muted">{t}</Text></Col>{DAYS.map((_, d) => block(d, p, 94))}</Grid>)}
      </Col>}
      <Row w="fill" gap={12} wrap>
        <Text grow minW={240} weight={600}>{gaps.length ? `${gaps.length} open: ${gaps.slice(0, 3).map(([d, p]) => `${DAYS[d]} ${PARTS[p][0].toLowerCase()}`).join(', ')}${gaps.length > 3 ? ' and more' : ''}` : 'Every part of the week is covered'}</Text>
        {gaps.length > 0 && week > 0 && <Button kind="outline" icon="copy" onPress={copyWeek}>Fill from the week before</Button>}
      </Row>
      {form && <Dialog title={form.id ? form.name : 'Someone new'} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="outline" onPress={() => { people.remove(form.id); setForm(null); setWho(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Name" value={form.name} onChange={name => setForm({ ...form, name })} /><Field label="Telephone" value={form.phone} onChange={phone => setForm({ ...form, phone })} />
        <Row gap={6}>{INKS.map(c => <Col key={c} w={40} h={40} bg={c} border={form.ink === c ? 'text' : c} borderW={4} label={`Colour ${c}`} onPress={() => setForm({ ...form, ink: c })} />)}</Row>
      </Dialog>}
    </Col>
  )
}
