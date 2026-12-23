export const page = { title: 'Finish line', icon: 'flag', about: 'Call the bib, keep the time', style: {
  dark: false, colors: { bg: '#ff6a2b', surface: '#ffffff', raised: '#ffe3d3', line: '#d94c11', text: '#1a0f0a', muted: '#6b2508', accent: '#1a0f0a', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'display' }, sizes: { xs: 13, sm: 15, md: 17, lg: 21 }, radius: { control: 4, card: 4 } } }
export const samples = { './runners': [
  [101, 'Ines Carvalho', 'Riverside Harriers', 1122], [104, 'Tom Whitlock', 'Unattached', 1163], [107, 'Amara Diallo', 'City Tri', 1204], [112, 'Jonas Berg', 'Riverside Harriers', 1251], [118, 'Priya Nair', 'Hill Road AC', 1290],
  [121, 'Luca Ferretti', 'City Tri'], [126, 'Ruth Adler', 'Hill Road AC'], [133, 'Sam Obi', 'Unattached'], [140, 'Mei Tanaka', 'Riverside Harriers'], [152, 'Callum Hart', 'Hill Road AC'], [158, 'Zofia Wrona', 'City Tri'], [164, 'Dan Pereira', 'Unattached'],
].map(([no, name, club, time]) => ({ id: 'b' + no, no, name, club, time: time ?? null })) }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

function Bib({ r, w, place, onPress, on }) {
  const k = w / 420
  return (
    <Col w={w} h={w * 0.72} bg="#ffffff" radius={6 * k} clip shadow={{ y: 6 * k, blur: 18 * k, color: '#7a260055' }} onPress={onPress} label={onPress && `Bib ${r.no}, ${r.name}`} motion={onPress && 'smooth'} opacity={onPress && r.time !== null && !on ? 0.5 : 1}>
      <Stack w="fill" h={w * 0.15} bg="#1a0f0a" align="center" justify="center">
        <Text color="#ffffff" size={Math.max(11, 26 * k)} weight={600} upper track={k > 0.6 ? 3 : 0} lines={1}>{k > 0.6 ? 'Harbour 5 km' : place ? clock(r.time) : '5 km'}</Text>
        {k > 0.6 && [18, w - 30].map(x => <Col key={x} x={x} y={w * 0.15 / 2 - 6} w={12} h={12} radius={6} bg="bg" />)}
      </Stack>
      <Stack w="fill" grow align="center" justify="center"><Text font="display" size={k > 0.6 ? 172 * k : 200 * k} leading={1} color="#1a0f0a">{r.no}</Text></Stack>
      {k > 0.6 && <Row w="fill" pad={[0, 22, 14, 22]} gap={10}><Text grow size={24} weight={600} lines={1} color="#1a0f0a">{r.name}</Text><Text size={18} color="#6b2508" lines={1}>{r.club}</Text></Row>}
    </Col>
  )
}

export default function FinishLine() {
  const runners = useRecords('./runners', { sort: 'no' })
  const [gun, setGun] = useSaved('gun', null)
  const [picked, setPicked] = useState('b121')
  const [typed, setTyped] = useState('')
  const [name, setName] = useState('')
  useNow(gun ? 500 : 60000)
  const time = gun ? Math.floor((now() - gun) / 1000) : 1322
  const done = runners.filter(r => r.time !== null).sort((a, b) => a.time - b.time), out = runners.filter(r => r.time === null), r = runners.get(picked) ?? out[0] ?? runners[0]
  const place = r && done.findIndex(d => d.id === r.id) + 1
  const finish = x => { runners.put(x.id, { time }); setPicked(out.find(o => o.id !== x.id)?.id ?? x.id); setTyped('') }
  const call = () => { const x = runners.find(o => String(o.no) === typed.trim()); if (!x) return app.notify(`There is no bib ${typed}`); if (x.time === null) finish(x); else { setPicked(x.id); setTyped('') } }
  const add = () => { if (!name.trim()) return; const no = Math.max(100, ...runners.map(o => o.no)) + 1; runners.put('b' + no, { no, name: name.trim(), club: 'Unattached', time: null }); setPicked('b' + no); setName('') }
  const small = screen.narrow, W = small ? screen.width - 32 : 480
  const main = (
    <Col w={W} gap={18}>
      <Row w="fill" align="end" gap={12}>
        <Text font="display" size={small ? 58 : 76} leading={1} grow>{clock(time)}</Text>
        <Button kind="outline" onPress={() => { runners.forEach(o => runners.put(o.id, { time: null })); setGun(now()) }}>{gun ? 'Restart race' : 'Fire the gun'}</Button>
      </Row>
      {r ? <Bib r={r} w={W} place={place} /> : <Empty icon="flag" title="No runners yet">Add the first one below.</Empty>}
      {r && (r.time === null
        ? <Button wide size="lg" kind="primary" icon="flag" onPress={() => finish(r)}>{`${r.no} crosses the line`}</Button>
        : <Row w="fill" gap={12}><Text grow size={24} weight={600}>{`${place}. in ${clock(r.time)}`}</Text><Button kind="outline" icon="undo" onPress={() => runners.put(r.id, { time: null })}>Still running</Button><Button kind="quiet" icon="trash" label={`Remove ${r.name}`} onPress={() => runners.remove(r.id)} /></Row>)}
      <Row w="fill" gap={8}><Input grow placeholder="Type a bib" value={typed} onChange={setTyped} onEnter={call} type="number" /><Button size="lg" onPress={call}>Call</Button></Row>
    </Col>
  )
  const wall = (
    <Col grow={!small} gap={22}>
      <Row w="fill" gap={10}><Text size={30} weight={700} grow>{out.length ? `${out.length} still out` : 'Everyone is home'}</Text></Row>
      <Grid minCol={small ? 80 : 104} gap={10}>{[...out, ...done].map(o => <Bib key={o.id} r={o} w={small ? 82 : 104} on={o.id === r?.id} place={o.time !== null} onPress={() => setPicked(o.id)} />)}</Grid>
      <Col gap={0}>{done.slice(0, 5).map((d, i) => <Row key={d.id} w="fill" h={36} gap={14} border="line" borders="t"><Text w={20} weight={700}>{i + 1}</Text><Text grow lines={1}>{d.name}</Text><Text color="muted">{i ? `+${clock(d.time - done[0].time)}` : ''}</Text><Text weight={700} w={52} align="end">{clock(d.time)}</Text></Row>)}</Col>
      <Row w="fill" gap={8}><Input grow placeholder="Enter a late runner" value={name} onChange={setName} onEnter={add} /><Button icon="plus" label="Add runner" onPress={add} /></Row>
    </Col>
  )
  return small ? <Col gap={30} pad={16}>{main}{wall}</Col> : <Row w="fill" minH={screen.height} align="center" gap={64} pad={[56, 44]}>{main}{wall}</Row>
}
