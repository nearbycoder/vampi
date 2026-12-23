export const page = { title: 'Still Waiting', icon: 'hourglass', about: 'What others owe you, louder every day', style: {
  dark: false, colors: { bg: '#cfe3f7', surface: '#ffffff', raised: '#b6d3ef', line: '#8fb6dc', text: '#0a2036', muted: '#45627f', accent: '#0a2036', onAccent: '#cfe3f7', bad: '#c21f2f' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 22, card: 14 } } }
export const samples = { './waits': [
  { who: 'Henrik', what: 'the signed lease', since: today(-19), nudged: today(-6) }, { who: 'City office', what: 'a date for the inspection', since: today(-11) }, { who: 'Mireille', what: 'logo in black', since: today(-6) }, { who: 'Printer', what: 'a price for 400 copies', since: today(-4), nudged: today(-1) }, { who: 'Tomoko', what: 'her address', since: today(-2) }, { who: 'Bank', what: 'the new cards', since: today(-1) }, { who: 'Eva', what: 'notes from Monday', since: today() } ] }
const days = d => Math.max(0, Math.round((Date.parse(today()) - Date.parse(d)) / 864e5)), ago = n => n === 0 ? 'today' : n === 1 ? 'yesterday' : `${n} days ago`

export default function StillWaiting() {
  const waits = useRecords('./waits').by('since'), small = screen.narrow
  const [sel, setSel] = useState(null), [who, setWho] = useState(''), [what, setWhat] = useState(''), [got, setGot] = useSaved('got', { n: 0, days: 0 })
  // Two weeks of waiting is as loud as it gets.
  const size = n => Math.round((small ? 17 : 19) + Math.min(1, n / 14) * (small ? 25 : 59))
  const add = () => { if (!who.trim() || !what.trim()) return; if (!waits.some(w => w.who === who.trim() && w.what === what.trim())) waits.add({ who: who.trim(), what: what.trim(), since: today() }); setWho(''); setWhat('') }
  const arrived = w => { setGot({ n: got.n + 1, days: got.days + days(w.since) }); waits.remove(w.id); setSel(null) }
  const nudge = w => { app.copy(`Hello ${w.who}, I am still waiting for ${w.what}, since ${ago(days(w.since))}. When can I expect it?`); app.notify('The words are copied'); waits.put(w.id, { nudged: today() }) }
  return (
    <Col w="fill" minH={screen.height} pad={small ? [16, 20] : [64, 40]} gap={small ? 24 : 34}>
      <Row w="fill" gap={8} wrap={small} pad={small ? 0 : [22, 0]} radius={26} bg={small ? undefined : 'surface'} h={small ? undefined : 56}>
        <Text size={18} color="muted">From</Text><Entry w={small ? screen.width - 90 : 190} size={18} weight={600} placeholder="somebody" label="Who" value={who} onChange={setWho} />
        <Text size={18} color="muted">I need</Text><Entry grow={!small} w={small ? screen.width - 100 : undefined} size={18} weight={600} placeholder="something" label="What" value={what} onChange={setWhat} onEnter={add} />
        <Button kind="primary" onPress={add}>Start waiting</Button>
      </Row>
      <Col w="fill" gap={small ? 10 : 6}>
        {waits.map(w => {
          const n = days(w.since), s = size(n), on = sel === w.id, late = n > 9
          return (
            <Col key={w.id} w="fill" gap={8} pad={on ? [0, 8] : [0, small ? 3 : 2]} motion="smooth">
              <Row w="fill" gap={small ? 10 : 20} align="end" onPress={() => setSel(on ? null : w.id)} label={`${w.who}, ${w.what}`}>
                <Text grow size={s} weight={n > 5 ? 700 : 500} leading={1.06} track={-s * 0.022} color={late ? 'bad' : 'text'}>{w.who}<Text weight={400}>{`, ${w.what}`}</Text></Text>
                <Text size={small ? 15 : 17} color={late ? 'bad' : 'muted'}>{n || 'new'}</Text>
              </Row>
              {on && <Row gap={8} wrap enter="fade"><Button kind="primary" icon="check" onPress={() => arrived(w)}>It came</Button><Button kind="outline" icon="copy" onPress={() => nudge(w)}>Copy a reminder</Button><Button kind="quiet" onPress={() => { waits.remove(w.id); setSel(null) }}>Give up</Button><Text size={15} color="muted">{w.nudged ? `Reminded ${ago(days(w.nudged))}.` : 'Never reminded.'}</Text></Row>}
            </Col>
          )
        })}
        {!waits.length && <Text size={small ? 34 : 64} weight={700} leading={1.05}>Nobody owes you anything.</Text>}
      </Col>
      <Space />
      <Text size={15} color="muted">{got.n ? `${got.n} came, after ${Math.round(got.days / got.n)} days on average.` : 'The number is days of waiting. Press a line to act on it.'}</Text>
    </Col>
  )
}
