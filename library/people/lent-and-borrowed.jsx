export const page = { title: 'Lent and borrowed', icon: 'repeat', about: 'Things that crossed the line between you and your friends', style: {
  dark: false, colors: { bg: '#f4f1ea', surface: '#fbfaf6', raised: '#e6e1d4', line: '#c9c2b1', text: '#1f2421', muted: '#5f665f', accent: '#1f2421', onAccent: '#f4f1ea', bad: '#a33420' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 20, card: 14 }, sizes: { md: 15, sm: 14 } } }
export const samples = { './things': [['Tall ladder', 'Mustafa', 'out', 64, 30], ['The Leopard, hardback', 'Celeste', 'out', 212, 60], ['Sleeping bag', 'Ragnhild', 'out', 18, 30], ['Cake tin with the fish', 'Aunt Dolores', 'out', 9, 14], ['Drill and bits', 'Kwame', 'in', 27, 21], ['Two folding chairs', 'Number 12', 'in', 5, 14], ['Snow boots, size 40', 'Yuki', 'in', 320, 90], ['Accordion', 'Bohdan', 'in', 75, 120]].map(([what, who, way, ago, long]) => ({ what, who, way, since: today(-ago), long })) }
const past = d => Math.max(0, Math.round((Date.parse(today()) - Date.parse(d)) / 864e5)), said = n => (n === 0 ? 'today' : n < 14 ? `${n} days` : n < 61 ? `${Math.round(n / 7)} weeks` : n < 720 ? `${Math.round(n / 30.4)} months` : `${Math.round(n / 365)} years`)

export default function Lent() {
  const things = useRecords('./things', { sort: '-since' }), small = screen.narrow
  const [on, setOn] = useState(null)
  const [draft, setDraft] = useState(null)
  const out = things.filter(t => t.way === 'out'), mine = things.filter(t => t.way === 'in'), late = t => past(t.since) > t.long
  // The further from the middle, the longer it has been away. The scale bends, so that a week and a year both fit.
  const reach = n => Math.min(1, Math.log(1 + n) / Math.log(400))
  const save = () => { if (!draft.what.trim() || !draft.who.trim()) { app.notify('Say what it is and who has it'); return } const { id, ...f } = draft; id ? things.put(id, f) : things.add(f); setDraft(null) }
  const back = t => { things.remove(t.id); setOn(null); app.notify(`${t.what} is home again`) }
  const nudge = t => { app.copy(t.way === 'out' ? `Hello ${t.who}, are you done with the ${t.what.toLowerCase()}? No rush, but I could use it.` : `Hello ${t.who}, I still have your ${t.what.toLowerCase()}. When shall I bring it round?`); app.notify('A kind message is copied') }
  const W = screen.width, half = W / 2, H = small ? 74 : Math.max(58, Math.min(76, (screen.height - 270) / Math.max(out.length, mine.length, 1)))
  const lane = (t, dark) => {
    const n = past(t.since), ink = dark ? '#f4f1ea' : '#1f2421', soft = dark ? '#b9beb6' : '#5f665f', red = dark ? '#ff9b7d' : '#a33420', far = small ? 0 : (half - 310) * reach(n), due = small ? 0 : (half - 310) * reach(t.long), open = on === t.id, edge = Math.max(far, due)
    const words = <Col gap={0} w={small ? 'fill' : 230} align={dark && !small ? 'end' : 'start'}><Text size={small ? 18 : 17} weight={600} color={ink} lines={1}>{t.what}</Text><Text color={late(t) ? red : soft} lines={1}>{t.who}, {said(n)}{late(t) ? ', overdue' : ''}</Text></Col>
    return (
      <Col key={t.id} w="fill" gap={0} onPress={() => setOn(open ? null : t.id)} label={`${t.what}, ${t.who}, ${said(n)}`}>
        {small ? <Row w="fill" minH={H} gap={14}>{words}<Draw w={76} h={10}><Line x1={2} x2={74} y1={5} y2={5} stroke={soft} strokeW={1} /><Line x1={2} x2={2 + 72 * reach(n)} y1={5} y2={5} stroke={late(t) ? red : ink} strokeW={5} /></Draw></Row>
          : <Stack w={half} h={H}><Draw x={0} y={0} w={half} h={H}>{(() => { const x = v => (dark ? half - v : v), y = H / 2; return <><Line x1={x(0)} x2={x(far + 14)} y1={y} y2={y} stroke={late(t) ? red : ink} strokeW={2} motion="smooth" />{due > far && <Line x1={x(far + 30)} x2={x(due + 20)} y1={y} y2={y} stroke={soft} strokeW={1.5} dash={[1, 5]} />}<Line x1={x(due + 20)} x2={x(due + 20)} y1={y - 8} y2={y + 8} stroke={soft} strokeW={1.5} /><Circle cx={x(far + 20)} cy={y} r={7} fill={late(t) ? red : ink} motion="smooth" /></> })()}</Draw>
            <Col x={dark ? half - edge - 270 : edge + 40} y={H / 2 - 23} w={230} motion="smooth">{words}</Col></Stack>}
        {open && <Row w="fill" gap={8} pad={small ? [0, 0, 14, 0] : [0, 0, 14, 0]} justify={small ? 'start' : dark ? 'end' : 'start'}>{!small && !dark && <Col w={34} />}{[['Home', 'check', () => back(t)], [dark ? 'Remind' : 'Offer it', 'copy', () => nudge(t)], ['Change', 'edit', () => setDraft(t)]].map(([l, i, f]) => <Row key={l} h={small ? 42 : 34} pad={[14, 0]} gap={7} radius="control" border={ink} onPress={f} label={l}><Icon name={i} size={15} color={ink} /><Text size="sm" weight={600} color={ink}>{l}</Text></Row>)}{!small && dark && <Col w={34} />}</Row>}
      </Col>) }
  const head = (list, dark) => <Col w="fill" gap={2} align={dark && !small ? 'end' : 'start'} pad={small ? 0 : [40, 0]}><Text font="title" size={small ? 38 : 58} weight={700} leading={1} color={dark ? '#f4f1ea' : '#1f2421'}>{dark ? 'Out there' : 'Not mine'}</Text><Text size={16} color={dark ? '#b9beb6' : '#5f665f'}>{list.length ? `${list.length} ${list.length === 1 ? 'thing' : 'things'}${list.filter(late).length ? `, ${list.filter(late).length} late` : ', none late'}` : dark ? 'Everything is at home' : 'You owe nobody a thing'}</Text></Col>
  const add = (way, dark) => <Row w="hug" h={44} pad={[20, 0]} gap={8} radius={22} bg={dark ? '#f4f1ea' : '#1f2421'} onPress={() => setDraft({ what: '', who: '', way, since: today(), long: 30 })}><Icon name="plus" size={16} color={dark ? '#1f2421' : '#f4f1ea'} /><Text weight={600} color={dark ? '#1f2421' : '#f4f1ea'}>{dark ? 'I lent something' : 'I borrowed something'}</Text></Row>
  const part = (list, dark) => (
    <Col w={small ? 'fill' : half} minH={small ? undefined : screen.height} bg={dark ? '#1f2421' : 'bg'} gap={small ? 16 : 36} pad={small ? [18, 26] : [0, 48]} align={dark && !small ? 'end' : 'start'}>
      {head(list, dark)}<Col w="fill" gap={0}>{list.map(t => lane(t, dark))}</Col><Col pad={small ? 0 : [40, 0]}>{add(dark ? 'out' : 'in', dark)}</Col>
    </Col>)
  const Frame = small ? Col : Row
  return (
    <Frame w="fill" gap={0} align="stretch">{part(out, true)}{part(mine, false)}
      {draft && <Dialog title={draft.way === 'out' ? 'Lent to a friend' : 'Borrowed from a friend'} onClose={() => setDraft(null)} actions={<Button kind="primary" onPress={save}>Write it down</Button>}>
        <Field label="What" value={draft.what} onChange={what => setDraft({ ...draft, what })} focus /><Field label={draft.way === 'out' ? 'Who has it' : 'Whose it is'} value={draft.who} onChange={who => setDraft({ ...draft, who })} />
        <Field label="Meant to be back after"><Row wrap gap={6}>{[7, 14, 30, 60, 120].map(d => <Button key={d} kind={draft.long === d ? 'primary' : 'outline'} onPress={() => setDraft({ ...draft, long: d })}>{said(d)}</Button>)}</Row></Field></Dialog>}
    </Frame>)
}
