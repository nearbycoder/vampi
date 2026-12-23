export const page = { title: 'Fair poster', icon: 'flag', about: 'The bill of a village fair, and your own day at it', style: {
  dark: false, colors: { bg: '#f7e8c3', surface: '#fff5dc', raised: '#efdaa8', line: '#d9bf85', text: '#12403a', muted: '#4f6a5c', accent: '#d2352b', onAccent: '#fff5dc', bad: '#b3271f' },
  fonts: { body: 'slab', title: 'display' }, radius: { control: 0, card: 0 }, sizes: { sm: 14, md: 16 } } }
export const samples = { './acts': [['10:00', 20, 'Opening by the oldest villager', 'Pump', 1], ['10:30', 60, 'Dog show', 'Long meadow', 3], ['11:15', 45, 'Welly throwing', 'Lower field', 2], ['12:00', 90, 'Pie table', 'Church hall', 3], ['12:30', 30, 'Brass band of Hollin', 'Bandstand', 2], ['13:30', 45, 'Sack race, all ages', 'Long meadow', 2], ['14:00', 60, 'Giant marrow weigh-in', 'Tent', 3], ['15:00', 30, 'Tug of war', 'Lower field', 3], ['15:15', 45, 'Tea and fiddles', 'Vicarage lawn', 1], ['16:30', 30, 'Raffle drawn', 'Pump', 2], ['19:00', 180, 'Barn dance', 'Tithe barn', 3]].map(([at, long, what, where, loud]) => ({ at, long, what, where, loud, mine: [1, 3, 4, 6, 10].includes(['10:00', '10:30', '11:15', '12:00', '12:30', '13:30', '14:00', '15:00', '15:15', '16:30', '19:00'].indexOf(at)) })) }
const min = t => { const [h, m] = t.split(':').map(Number); return h * 60 + (m || 0) }, clock = m => `${Math.floor(m / 60) % 24}:${String(m % 60).padStart(2, '0')}`
const span = n => (n < 60 ? `${n} minutes` : n % 60 ? `${Math.floor(n / 60)} h ${n % 60}` : n === 60 ? 'an hour' : `${n / 60} hours`)

function Bunting({ w }) {
  const n = Math.round(w / 46), dip = x => 8 + Math.sin((x / w * 3 % 1) * Math.PI) * 22
  return <Draw w={w} h={74}><Path d={'M0 8' + Array.from({ length: 61 }, (_, i) => `L${(i * w / 60).toFixed(1)} ${dip(i * w / 60 - .01 * w / 60).toFixed(1)}`).join('')} stroke="text" strokeW={2} />
    {Array.from({ length: n }, (_, i) => { const x = i * w / n + 5, e = w / n - 10; return <Poly key={i} closed points={[[x, dip(x)], [x + e, dip(x + e)], [x + e / 2, dip(x + e / 2) + 32]]} fill={['accent', 'text', '#e9a52b'][i % 3]} /> })}</Draw>
}

export default function Poster() {
  const acts = useRecords('./acts', { sort: 'at' }), small = screen.narrow, Frame = small ? Col : Row
  const [name, setName] = useSaved('name', 'Hollin Green')
  const [when, setWhen] = useSaved('when', 'Saturday the 19th of June')
  const [draft, setDraft] = useState(null)
  const W = small ? screen.width : Math.min(720, screen.width - 440), mine = acts.filter(a => a.mine)
  const size = Math.min(small ? 78 : 138, (W - 40) / Math.max(4, name.length) * 2.15)
  const clash = a => mine.find(b => b !== a && min(b.at) < min(a.at) + a.long && min(a.at) < min(b.at) + b.long)
  const save = () => { if (!draft.what.trim() || !/^\d{1,2}:\d\d$/.test(draft.at)) { app.notify('It needs a name and a time, as 14:30'); return } const { id, ...f } = draft, all = { ...f, at: f.at.padStart(5, '0') }; id ? acts.put(id, all) : acts.add(all); setDraft(null) }
  // Loud acts fill the line, quiet ones stand small between them, as on an old playbill.
  const bill = (a, i) => { const big = a.loud === 3, mid = a.loud === 2, ink = i % 3 === 0 && !a.mine ? 'accent' : 'text', s = big ? Math.min(small ? 42 : 66, (W - 60) / a.what.length * 2.25) : mid ? (small ? 25 : 32) : small ? 19 : 22
    return (
      <Col key={a.id} w="fill" align="center" gap={2} pad={[12, big ? 10 : 6]} bg={a.mine ? '#e9a52b' : undefined} hover={{ bg: a.mine ? '#e9a52b' : 'raised' }} onPress={() => acts.put(a.id, { mine: !a.mine })} label={`${a.what}, ${a.at}${a.mine ? ', on your list' : ''}`} motion="smooth">
        <Text font={big ? 'display' : mid ? 'slab' : 'serif'} weight={mid ? 700 : 400} italic={a.loud === 1} upper={big} size={s} leading={1.08} align="center" color={ink}>{a.what}</Text>
        <Row w="hug" gap={10}><Col w={small ? 18 : 44} h={2} bg="text" /><Text weight={600} align="center">{clock(min(a.at))} at the {a.where}</Text><Col w={small ? 18 : 44} h={2} bg="text" /></Row>
      </Col>) }
  const day = (
    <Col w={small ? 'fill' : 360} gap={18} pad={small ? [24, 18] : [40, 32]} bg="text" minH={small ? undefined : screen.height}>
      <Text font="title" size={44} leading={1} color="bg">{mine.length ? `Your ${mine.length} stops` : 'Your day'}</Text>
      {!mine.length && <Text color="bg">Press anything on the poster and it is kept here, in the order it happens.</Text>}
      <Col w="fill" gap={0}>
        {mine.map((a, i) => { const c = clash(a), next = mine[i + 1], gap = next ? min(next.at) - min(a.at) - a.long : 0; return (
          <Fragment key={a.id}>
            <Row w="fill" gap={14} align="start" pad={[0, 10]}><Text font="title" size={24} leading={1.05} w={58} color="#f2b13c">{clock(min(a.at))}</Text>
              <Col grow gap={0} onPress={() => setDraft(a)} label={`Change ${a.what}`}><Text weight={700} size={18} color="bg" leading={1.2}>{a.what}</Text><Text color="bg" opacity={0.8}>{a.where}, {span(a.long)}</Text>{c && <Text color="#ffb4a8">At the same time as {c.what}</Text>}</Col>
              <Icon name="close" size={18} color="bg" label={`Leave out ${a.what}`} onPress={() => acts.put(a.id, { mine: false })} /></Row>
            {next && gap > 0 && <Row w="fill" gap={14}><Col w={58} align="center"><Col w={2} h={Math.min(46, 10 + gap / 4)} bg="#f2b13c" /></Col><Text italic color="bg" opacity={0.75}>{span(gap)} free</Text></Row>}
          </Fragment>) })}
      </Col>
      <Button kind="outline" color="bg" border="bg" hover={{ opacity: 0.7 }} icon="plus" onPress={() => setDraft({ at: '', long: 30, what: '', where: '', loud: 2, mine: false })}>Add to the bill</Button>
    </Col>)
  return (
    <Frame w="fill" align="stretch" gap={0}>
      <Col w={small ? 'fill' : undefined} grow={!small} align="center" gap={0}>
        <Bunting w={small ? screen.width : screen.width - 360} />
        <Col w={W} align="center" gap={0} pad={[small ? 4 : 10, 14, 40, 14]}>
          <Entry value={when} onChange={setWhen} label="Day of the fair" align="center" w="fill" size={small ? 17 : 21} weight={600} />
          <Entry value={name} onChange={v => setName(v.slice(0, 22))} label="Name of the village" align="center" w="fill" h={size * 1.2} size={size} font="display" color="accent" />
          <Row w="fill" gap={14} pad={[4, 0, 14, 0]}><Col grow h={4} bg="text" /><Text font="title" size={small ? 24 : 36} leading={1}>FAIR AND SPORTS</Text><Col grow h={4} bg="text" /></Row>
          {acts.map(bill)}
          {!acts.length && <Text italic size={22}>Nothing is on the bill yet</Text>}
          <Col w="fill" h={4} bg="text" /><Text size={small ? 15 : 17} weight={600} align="center">{acts.length} turn{acts.length === 1 ? '' : 's'}, {new Set(acts.map(a => a.where)).size} {new Set(acts.map(a => a.where)).size === 1 ? 'place' : 'places'}. Come whatever the weather.</Text>
        </Col>
      </Col>
      {day}
      {draft && <Dialog title={draft.id ? 'Change this turn' : 'A new turn'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { acts.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Print it</Button></>}>
        <Field label="What" value={draft.what} onChange={what => setDraft({ ...draft, what })} focus /><Row w="fill" gap={12}><Field w={110} label="Starts" placeholder="14:30" value={draft.at} onChange={at => setDraft({ ...draft, at })} /><Field grow label="Where" value={draft.where} onChange={where => setDraft({ ...draft, where })} /></Row>
        <Row w="fill" gap={16} align="end" wrap><Field w={150} label="Minutes"><Stepper value={draft.long} min={5} step={5} max={480} onChange={long => setDraft({ ...draft, long })} /></Field><Field w={190} label="On the poster"><Choice options={[{ value: 1, label: 'Quiet' }, { value: 2, label: 'Bold' }, { value: 3, label: 'Loud' }]} value={draft.loud} onChange={loud => setDraft({ ...draft, loud })} /></Field></Row>
      </Dialog>}
    </Frame>)
}
