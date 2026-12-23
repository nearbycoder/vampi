export const page = { title: 'Snag tape', icon: 'tag', about: 'A strip of tape on every fault, until the wall is bare', style: {
  dark: false, colors: { bg: '#eceae5', surface: '#f7f6f2', raised: '#dedbd3', line: '#cfcbc1', text: '#20242b', muted: '#686860', accent: '#2766b1', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'hand' }, radius: { control: 3, card: 3 } } }
const S = (room, what, trade, bad) => ({ room, what, trade, bad: !!bad, done: false })
export const samples = { './snags': [S('Kitchen', 'Chip in worktop by the hob', 'Joiner', 1), S('Kitchen', 'Socket plate not level', 'Electrician'), S('Kitchen', 'Paint on window seal', 'Painter'), S('Hall', 'Door 3 catches on the floor', 'Joiner', 1), S('Hall', 'Roller marks left of the stair', 'Painter'), S('Hall', 'Thermostat loose', 'Electrician'), S('Bathroom', 'Slow leak under basin', 'Plumber', 1), S('Bathroom', 'Grout missing, two joints', 'Tiler'), S('Bathroom', 'Fan runs on for ever', 'Electrician'), S('Bedroom', 'Skirting gap at the window', 'Joiner'), S('Bedroom', 'Radiator does not heat at the top', 'Plumber'), { ...S('Bedroom', 'Scuffed ceiling', 'Painter'), done: true }, { ...S('Hall', 'Missing door stop', 'Joiner'), done: true }] }
const TAPE = { Joiner: ['#3f86cf', '#0d2440'], Painter: ['#f2cf3b', '#352b00'], Electrician: ['#e8683c', '#3a1002'], Plumber: ['#57ad82', '#062a18'], Tiler: ['#b99ad8', '#2a1246'] }
// Each strip is torn, and stuck on a little out of true: how much comes from its words.
const seed = s => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 997, 7)
function Strip({ s, w, onDone, onOpen }) {
  const k = seed(s.what), [bg, ink] = TAPE[s.trade] ?? TAPE.Joiner, h = 52,
    cut = screen.narrow ? 23 : Math.floor((w - 60) / 10.4),
    long = s.what.length > cut, tilt = (k % 7 - 3) * .9, size = long ? 20 : 25
  const jag = (x, dir) => Array.from({ length: 6 }, (_, i) => `L${x + dir * ((k >> i) % 5)} ${dir > 0 ? h - 4 - i * 8.6 : 5 + i * 8.6}`).join('')
  return (
    <Draw w={w} h={h + 10} label={`${s.what}, ${s.trade}. Tap to change, tap the right end when it is mended`} onPress={e => (e.x > e.w - 52 ? onDone() : onOpen())} cursor="pointer">
      <Path d={`M4 ${5 + tilt}L${w - 6} ${5 - tilt}${jag(w - 6, -1)}L4 ${h + tilt}${jag(4, 1)}Z`} fill="#000000" opacity={.13} />
      <Path d={`M4 ${2 + tilt}L${w - 8} ${2 - tilt}${jag(w - 8, -1)}L4 ${h - 3 + tilt}${jag(4, 1)}Z`} fill={bg} />
      <Path d={`M6 ${h * .3 + tilt}L${w - 12} ${h * .3 - tilt}M6 ${h * .72 + tilt}L${w - 12} ${h * .72 - tilt}`} stroke="#ffffff" strokeW={3} opacity={.12} />
      <Label x={18} y={h / 2 + 1 + tilt * .5} base="middle" font="hand" weight={700} size={size} color={ink}>{s.what.length > cut * 1.25 ? s.what.slice(0, Math.floor(cut * 1.25)) + '…' : s.what}</Label>
      {s.bad && <Circle cx={w - 58} cy={h / 2} r={5} fill={ink} />}
      <Circle cx={w - 32} cy={h / 2} r={11} stroke={ink} strokeW={2} fill={bg} />
    </Draw>
  )
}
export default function SnagTape() {
  const snags = useRecords('./snags'), n = screen.narrow, [trade, setTrade] = useState(''),
    [draft, setDraft] = useState(null),
    [due, setDue] = useSaved('due', today(9))
  const open = snags.filter(s => !s.done),
    shown = open.filter(s => !trade || s.trade === trade),
    rooms = [...new Set(snags.map(s => s.room))],
    left = Math.round((Date.parse(due) - Date.parse(today())) / 864e5)
  const cols = n ? 1 : 3, w = n ? screen.width - 32 : Math.floor((screen.width - 96 - 64) / 3)
  const save = () => { const f = { ...draft, what: draft.what.trim(), room: draft.room.trim() || 'Hall' }; if (!f.what) return; delete_(f); setDraft(null) }
  const delete_ = f => (f.id ? snags.put(f.id, f) : snags.add(f))
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 20] : [48, 36]} gap={n ? 20 : 30}>
      <Row w="fill" wrap={n} gap={n ? 12 : 32} align="end">
        <Text font="hand" weight={700} size={n ? 52 : 80} leading={.85} grow minW={260}>{open.length ? `${open.length} still on the wall` : 'The wall is bare'}</Text>
        <Row gap={10} pad={[0, 4]}><Col gap={0} w="hug"><Text size="sm" color="muted">Handover</Text>
          <Entry type="date" label="Handover" value={due} onChange={v => /^\d{4}-\d\d-\d\d$/.test(v) && setDue(v)} w={128} size={15} weight={600} /></Col>
          <Text size={15} color={left < 4 ? '#a8321a' : 'muted'} weight={500}>{left < 0 ? `${-left} days late` : left === 0 ? 'today' : `${left} days`}</Text></Row>
        <Button kind="primary" icon="plus" onPress={() => setDraft({ ...S(rooms[0] ?? 'Hall', '', trade || 'Joiner') })}>Stick one on</Button>
      </Row>
      <Row w="fill" wrap gap={8}>{Object.entries(TAPE).map(([t, [bg, ink]]) => { const c = open.filter(s => s.trade === t).length, off = trade && trade !== t; return <Row key={t} h={36} pad={[14, 0]} gap={8} bg={bg} opacity={off ? .4 : 1} onPress={() => setTrade(trade === t ? '' : t)} label={`Only the ${t.toLowerCase()}`}><Text weight={600} color={ink}>{t}</Text>
        <Text color={ink}>{c}</Text></Row> })}
        {trade && <Button kind="quiet" icon="copy" onPress={() => app.copy(shown.map(s => `${s.room}: ${s.what}${s.bad ? ' (first)' : ''}`).join('\n'))}>Copy the {trade.toLowerCase()}’s list</Button>}</Row>
      <Grid cols={cols} gap={[32, n ? 18 : 34]} align="start">
        {rooms.map(r => { const l = shown.filter(s => s.room === r).sort((a, b) => b.bad - a.bad), all = snags.filter(s => s.room === r), mended = all.filter(s => s.done).length
          return <Col key={r} gap={4}><Row w="fill" gap={8} pad={[0, 0, 6, 0]} border="line" borders="b"><Text size={17} weight={600} grow>{r}</Text>
            <Text color="muted" size="sm">{mended} of {all.length} mended</Text></Row>
            {l.map(s => <Strip key={s.id} s={s} w={w} onDone={() => snags.put(s.id, { done: true })} onOpen={() => setDraft({ ...s })} />)}
            {!l.length && <Row h={62}><Text color="muted">{trade ? `Nothing here for the ${trade.toLowerCase()}.` : 'Clear.'}</Text></Row>}</Col> })}
      </Grid>
      {snags.some(s => s.done) && <Row w="fill" wrap gap={16} pad={[0, 10]}><Text color="muted">Peeled off</Text>{snags.filter(s => s.done).slice(-6).map(s => <Text key={s.id} color="muted" strike onPress={() => snags.put(s.id, { done: false })} label={`Put back: ${s.what}`}>{s.what}</Text>)}</Row>}
      {draft && <Dialog title={draft.id ? 'Change this one' : 'What is wrong'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { snags.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>{draft.id ? 'Save' : 'Stick it on'}</Button></>}>
        <Field label="Fault" focus value={draft.what} onChange={what => setDraft({ ...draft, what })} onEnter={save} />
          <Field label="Room" value={draft.room} onChange={room => setDraft({ ...draft, room })} />
        <Row wrap gap={6} w="fill">{Object.entries(TAPE).map(([t, [bg, ink]]) => <Row key={t} h={36} pad={[12, 0]} bg={bg} border={draft.trade === t ? 'text' : bg} borderW={2} onPress={() => setDraft({ ...draft, trade: t })} label={t}><Text color={ink} weight={600}>{t}</Text></Row>)}</Row>
        <Check checked={draft.bad} onChange={bad => setDraft({ ...draft, bad })}>Mend this first</Check></Dialog>}
    </Col>
  )
}
