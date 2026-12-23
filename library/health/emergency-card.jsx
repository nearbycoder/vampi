export const page = { title: 'Emergency card', icon: 'alert', about: 'What a stranger should know about you', style: {
  dark: true, colors: { bg: '#d3122a', surface: '#b80d22', raised: '#c2263a', line: '#ee7583', text: '#ffffff', muted: '#ffd9dd', accent: '#ffffff', onAccent: '#b80d22', warn: '#ffe14d' },
  fonts: { body: 'sans', title: 'black' }, sizes: { sm: 14, md: 16, lg: 20 }, radius: { control: 6, card: 6 } } }

const CARD = { name: 'Helena Brandt', born: '14.03.1958', blood: 'A−', speaks: 'German, English' }
const PARTS = [['Allergy', 'Allergic to'], ['Condition', 'Has'], ['Medicine', 'Takes'], ['Implant', 'Carries']], BLOOD = ['A+', 'A−', 'B+', 'B−', 'AB+', 'AB−', 'O+', 'O−']
export const samples = {
  './facts': [{ part: 'Allergy', text: 'Penicillin' }, { part: 'Allergy', text: 'Latex' }, { part: 'Condition', text: 'Type 1 diabetes' }, { part: 'Medicine', text: 'Insulin, by pump' }, { part: 'Medicine', text: 'Apixaban 5 mg, twice a day' }, { part: 'Implant', text: 'Insulin pump, left side' }],
  './contacts': [{ name: 'Peter Brandt', who: 'Husband', phone: '+49 171 39200 42' }, { name: 'Dr. S. Yilmaz', who: 'Practice', phone: '+49 30 23125 190' }],
}

export default function EmergencyCard() {
  const facts = useRecords('./facts'), contacts = useRecords('./contacts')
  const [card, setCard] = useSaved('card', CARD)
  const [edit, setEdit] = useState(false)
  const [add, setAdd] = useState(null)
  const [call, setCall] = useState(null)
  const narrow = screen.narrow, Flow = narrow ? Col : Row, W = screen.width, side = narrow ? W : Math.round(W * 0.4)
  const saveFact = () => { if (add.text.trim()) { if (add.id) facts.put(add.id, { part: add.part, text: add.text.trim() }); else facts.add({ part: add.part, text: add.text.trim() }) } setAdd(null) }
  const saveCall = () => { if (call.name.trim() && call.phone.trim()) { const { id, ...f } = call; if (id) contacts.put(id, f); else contacts.add(f) } setCall(null) }
  const all = () => app.copy([`${card.name}, born ${card.born}, blood ${card.blood}`, ...PARTS.map(([p, t]) => `${t}: ${facts.where({ part: p }).map(f => f.text).join(', ') || 'nothing known'}`), ...contacts.map(c => `${c.name} (${c.who}) ${c.phone}`)].join('\n'))
  const line = (k, label, size) => edit
    ? <Col w="fill" gap={2} border="line" borders="b" borderW={2}><Text size="sm" color="muted">{label}</Text><Entry w="fill" size={20} label={label} value={card[k]} onChange={v => setCard({ ...card, [k]: v })} /></Col>
    : k === 'name' ? <Text font="title" size={size} leading={0.98} track={-1}>{card.name}</Text> : <Row gap={10} w="fill"><Text w={70} color="muted">{label}</Text><Text weight={700} size="lg">{card[k]}</Text></Row>
  return (
    <Flow w="fill" minH={screen.height} align="stretch">
      <Col w={side} pad={narrow ? [16, 18] : [44, 40]} gap={narrow ? 14 : 22}>
        <Row w="fill" gap={14} align="start">
          <Draw w={narrow ? 56 : 92} h={narrow ? 56 : 92} view={[92, 92]} label="Cross"><Rect x={0} y={0} w={92} h={92} r={8} fill="text" /><Path d="M46 16V76M16 46H76" stroke="bg" strokeW={24} cap="butt" /></Draw>
          <Col grow />
          <Button kind="outline" icon="copy" label="Copy the card" onPress={all} /><Button kind="outline" icon={edit ? 'check' : 'edit'} onPress={() => setEdit(!edit)}>{edit ? 'Done' : 'Change'}</Button>
        </Row>
        {!narrow && <Col grow />}
        {line('name', 'Name', narrow ? 44 : 66)}
        <Col w="fill" gap={edit ? 12 : 2}>{line('born', 'Born')}{line('speaks', 'Speaks')}</Col>
        {edit ? <Row w="fill" gap={6} wrap>{BLOOD.map(b => <Button key={b} kind={card.blood === b ? 'primary' : 'outline'} onPress={() => setCard({ ...card, blood: b })}>{b}</Button>)}</Row>
          : <Row gap={14} align="end"><Text font="title" size={narrow ? 88 : 150} leading={0.85} track={-4}>{card.blood}</Text><Text color="muted" weight={600}>blood group</Text></Row>}
      </Col>
      <Col grow={!narrow} w={narrow ? 'fill' : undefined} bg="#ffffff" pad={narrow ? [16, 20] : [48, 40]} gap={narrow ? 18 : 24} justify="between">
        {PARTS.map(([p, t]) => { const list = facts.where({ part: p }), hot = p === 'Allergy' && list.length > 0; return (
          <Col key={p} w="fill" gap={4} bg={hot ? 'warn' : undefined} pad={hot ? (narrow ? [12, 10] : [18, 14]) : 0} radius={4}>
            <Row w="fill"><Text grow weight={600} color={hot ? '#5b0913' : '#8d5b62'}>{t}</Text>{edit && <Button size="sm" bg="#ffffff" color="#b80d22" border="#b80d22" icon="plus" label={`Add under ${t}`} onPress={() => setAdd({ part: p, text: '' })} />}</Row>
            {list.map(f => <Row key={f.id} w="fill" gap={10} minH={edit ? 44 : 0}><Text grow size={narrow ? 22 : 30} weight={hot ? 800 : 600} leading={1.2} color="#1b0a0d">{f.text}</Text>{edit && <><Button size="sm" bg="#ffffff" color="#1b0a0d" border="#c9b3b6" icon="edit" label={`Change ${f.text}`} onPress={() => setAdd({ ...f })} /><Button size="sm" bg="#ffffff" color="#b80d22" border="#c9b3b6" icon="trash" label={`Remove ${f.text}`} onPress={() => facts.remove(f.id)} /></>}</Row>)}
            {!list.length && <Text size={narrow ? 18 : 22} color="#8d5b62">Nothing known</Text>}
          </Col>) })}
        <Col w="fill" gap={0} border="#1b0a0d" borders="t" borderW={3}>
          {contacts.map(c => (
            <Row key={c.id} w="fill" gap={12} minH={narrow ? 66 : 72} border="#e2d3d5" borders="b" onPress={() => (edit ? setCall({ ...c }) : app.link(`tel:${c.phone.replaceAll(' ', '')}`))} label={edit ? `Change ${c.name}` : `Call ${c.name}`}>
              <Col grow><Text size={narrow ? 17 : 20} weight={700} color="#1b0a0d">{c.name}</Text><Text size="sm" color="#8d5b62">{c.who}</Text></Col>
              <Text size={narrow ? 15 : 22} weight={700} color="#1b0a0d">{c.phone}</Text><Stack w={42} h={42} radius={21} bg="bg" align="center" justify="center"><Icon name={edit ? 'edit' : 'phone-call'} size={18} color="#ffffff" /></Stack>
            </Row>))}
          {edit && <Row pad={[0, 10]}><Button bg="#ffffff" color="#b80d22" border="#b80d22" icon="plus" onPress={() => setCall({ name: '', who: '', phone: '' })}>Add a contact</Button></Row>}
        </Col>
      </Col>
      {add && <Dialog title={PARTS.find(p => p[0] === add.part)[1]} onClose={() => setAdd(null)} actions={<Button kind="primary" onPress={saveFact}>Save</Button>}>
        <Input focus label="What" placeholder="In plain words" value={add.text} onChange={text => setAdd({ ...add, text })} onEnter={saveFact} />
      </Dialog>}
      {call && <Dialog title="Contact" onClose={() => setCall(null)} actions={<>{call.id && <Button kind="outline" onPress={() => { contacts.remove(call.id); setCall(null) }}>Remove</Button>}<Button kind="primary" onPress={saveCall}>Save</Button></>}>
        {[['name', 'Name'], ['who', 'Who they are to you'], ['phone', 'Telephone']].map(([k, n]) => <Field key={k} label={n} value={call[k]} onChange={v => setCall({ ...call, [k]: v })} />)}
      </Dialog>}
    </Flow>
  )
}
