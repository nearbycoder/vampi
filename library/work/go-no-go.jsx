export const page = { title: 'Go No Go', icon: 'rocket', about: 'Ask the room, then count down together', style: {
  dark: true, colors: { bg: '#0c0f10', surface: '#15191b', raised: '#1f2528', line: '#2e363a', text: '#e9efe9', muted: '#8c999c', accent: '#b8f24a', onAccent: '#10160a', bad: '#ff4b3a', warn: '#ffb938' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 15, md: 17, lg: 20 }, radius: { control: 3, card: 3 }, control: { h: 42, touch: 48, pad: 18 } } }
export const samples = { './desks': [['Payments', 'Ruben', 'go'], ['Shop front', 'Leila', 'go'], ['Database', 'Theo', 'go'], ['Support', 'Mina', 'go'], ['Warehouse', 'Rania', null], ['Law', 'Hedda', 'go'], ['Press', 'Elena', null], ['Night watch', 'Dana', 'no']].map(([name, who, says], order) => ({ name, who, says, order })) }
const NEXT = { go: 'no', no: null }, two = n => String(n).padStart(2, '0')

export default function GoNoGo() {
  const desks = useRecords('./desks').by('order'), small = screen.narrow, t = useNow(250)
  // `ends` while it runs, `rest` while it is held.
  const [clock, setClock] = useSaved('clock', { ends: null, rest: 600000 }), [adding, setAdding] = useState(false), [name, setName] = useState(''), [who, setWho] = useState('')
  const left = clock.ends ? clock.ends - t : clock.rest, run = !!clock.ends, s = Math.floor(Math.abs(left) / 1000), no = desks.filter(d => d.says === 'no'), open = desks.filter(d => !d.says), ready = desks.length > 0 && !no.length && !open.length
  const hold = () => setClock({ ends: null, rest: left })
  const say = d => { const says = d.says in NEXT ? NEXT[d.says] : 'go'; desks.put(d.id, { says }); if (says === 'no' && run && left > 0) hold() }
  const add = () => { if (!name.trim() || desks.some(d => d.name === name.trim())) return; desks.add({ name: name.trim(), who: who.trim(), says: null, order: (desks.at(-1)?.order ?? 0) + 1 }); setName(''); setWho(''); setAdding(false) }
  const cols = small ? 2 : desks.length > 9 ? 5 : 4, rows = Math.max(1, Math.ceil(desks.length / cols)), high = small ? 128 : Math.max(150, (screen.height - 330) / rows - 6)
  return (
    <Col w="fill" minH={screen.height} pad={small ? [14, 16] : [36, 26]} gap={small ? 16 : 22}>
      <Row w="fill" align="end" gap={small ? 10 : 30} wrap={small}>
        <Col grow gap={0} minW={small ? screen.width - 28 : 400}>
          <Text size={small ? 88 : 196} weight={600} leading={0.86} track={small ? -2 : -5} color={left < 0 ? 'accent' : run ? 'text' : 'warn'}>{left < 0 ? '+' : '-'}{two(Math.floor(s / 60))}:{two(s % 60)}</Text>
        </Col>
        <Col gap={10} w={small ? 'fill' : 330}>
          <Text size={small ? 22 : 27} weight={600} leading={1.1} color={no.length ? 'bad' : ready ? 'accent' : 'text'}>{left < 0 && run ? 'We are live' : no.length ? `${no.map(d => d.name).join(' and ')} ${no.length > 1 ? 'say' : 'says'} no` : open.length ? `Waiting for ${open.map(d => d.name).join(', ')}` : ready ? 'All say go' : 'Nobody at the desks'}</Text>
          <Row gap={8} wrap>
            {run ? <Button size="lg" onPress={hold}>Hold</Button> : <Button size="lg" kind="primary" off={!ready} onPress={() => setClock({ ends: t + Math.max(0, clock.rest), rest: clock.rest })}>{ready ? 'Count down' : 'Count is held'}</Button>}
            {!run && [5, 10, 30].map(m => <Button key={m} size="lg" kind="outline" onPress={() => setClock({ ends: null, rest: m * 6e4 })}>{m}</Button>)}
          </Row>
        </Col>
      </Row>
      <Grid w="fill" cols={cols} gap={6}>
        {desks.map(d => {
          const go = d.says === 'go', nope = d.says === 'no'
          return (
            <Col key={d.id} w="fill" h={high} pad={small ? 12 : 18} bg={go ? 'accent' : nope ? 'bad' : 'surface'} border={go ? 'accent' : nope ? 'bad' : 'line'} motion="smooth" onPress={() => say(d)} label={`${d.name} says ${d.says ?? 'nothing yet'}`}>
              <Row w="fill" align="start"><Text grow size={small ? 19 : 23} weight={600} leading={1.05} color={d.says ? 'onAccent' : 'text'}>{d.name}</Text><Icon name="close" size={15} color={d.says ? 'onAccent' : 'muted'} opacity={0.6} label={`Remove ${d.name}`} onPress={() => desks.remove(d.id)} /></Row>
              <Text size={16} color={d.says ? 'onAccent' : 'muted'}>{d.who}</Text>
              <Space />
              <Text size={small ? 42 : 66} weight={700} leading={0.8} color={d.says ? 'onAccent' : '#5d696d'}>{go ? 'GO' : nope ? 'NO GO' : 'ASKED'}</Text>
            </Col>
          )
        })}
      </Grid>
      <Row w="fill" gap={10}><Button kind="outline" icon="plus" onPress={() => setAdding(true)}>Desk</Button><Button kind="quiet" onPress={() => { desks.forEach(d => desks.put(d.id, { says: null })); if (run) hold() }}>Ask everyone again</Button>{!small && <><Space /><Text color="muted">Press a desk: go, no go, ask again. A no holds the count.</Text></>}</Row>
      {adding && <Dialog title="A new desk" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Add</Button>}><Field label="Desk" value={name} onChange={setName} /><Field label="Who sits there" value={who} onChange={setWho} onEnter={add} /></Dialog>}
    </Col>
  )
}
