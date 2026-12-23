export const page = { title: 'Support Fuse', icon: 'flame', about: 'Answer the one whose time runs out first', style: {
  dark: true, colors: { bg: '#1d1a17', surface: '#282420', raised: '#35302a', line: '#473f36', text: '#f5eee4', muted: '#a99c8b', accent: '#ff8a1f', onAccent: '#1d1206', bad: '#ff5a3c', good: '#9cc48a' },
  fonts: { body: 'sans', title: 'grotesk' }, radius: { control: 6, card: 6 } } }
const m = n => now() - n * 6e4
export const samples = { './tickets': [
  { who: 'Ama Boateng', subject: 'Charged twice for order 5521', body: 'I see two payments of 84 on the same day. The second one is not in my account with you. Can you send it back before the weekend?', at: m(96), within: 120, state: 'open' },
  { who: 'Lars Eide', subject: 'The parcel says delivered but is not here', body: 'My neighbour has not seen it either. It was meant to be a birthday present for Saturday.', at: m(52), within: 120, state: 'open' },
  { who: 'Carmen Vidal', subject: 'Which size for wide feet?', body: 'I wear 39 in most shoes. Should I take the 40 or the wide 39?', at: m(140), within: 480, state: 'open' },
  { who: 'Piotr Maj', subject: 'Invoice with the VAT number', body: 'Please add PL 526 104 0828 to the invoice of 3 December.', at: m(210), within: 480, state: 'open' },
  { who: 'Dilan Kaya', subject: 'Cannot sign in on my phone', body: 'It says the code has expired although I type it at once.', at: m(8), within: 120, state: 'open' }, { who: 'Joan Price', subject: 'A thank you', body: 'The repair is perfect.', at: m(300), within: 480, state: 'done', took: 41 },
] }
const span = min => { const a = Math.abs(Math.round(min)); return a < 60 ? `${a} min` : `${Math.floor(a / 60)} h ${a % 60 ? a % 60 + ' min' : ''}`.trim() }

export default function SupportFuse() {
  const all = useRecords('./tickets'), small = screen.narrow, t = useNow(5000), left = k => k.within - (t - k.at) / 6e4
  const [at, setAt] = useState(null), [reply, setReply] = useState({}), [adding, setAdding] = useState(false), [f, setF] = useState({ who: '', subject: '', within: 120 })
  const open = all.where({ state: 'open' }).sort((a, b) => left(a) - left(b)), wait = all.where({ state: 'wait' }), done = all.where({ state: 'done' }), one = open.find(k => k.id === at) ?? open[0], l = one ? left(one) : 0
  const finish = state => { if (!one) return; all.put(one.id, { state, reply: reply[one.id] ?? one.reply ?? '', took: Math.round((t - one.at) / 6e4) }); setAt(null) }
  const add = () => { if (!f.subject.trim()) return; setAt(all.add({ who: f.who.trim() || 'Unknown', subject: f.subject.trim(), body: '', at: now(), within: f.within, state: 'open' })); setF({ who: '', subject: '', within: 120 }); setAdding(false) }
  const kept = done.filter(k => k.took <= k.within).length
  const Fuse = ({ k, h = 22, big }) => {
    const r = Math.max(0, Math.min(1, left(k) / k.within)), hot = left(k) < 30
    return (
      <Draw w="fill" h={h}>{({ w }) => { const x = 2 + (w - 16) * r, y = h / 2; return <>
        <Line x1={x} x2={w - 4} y1={y} y2={y} stroke="line" strokeW={1.5} dash={[1, 6]} />
        <Path d={`M2 ${y}` + Array.from({ length: 12 }, (_, i) => `Q${2 + (x - 2) * (i + 0.5) / 12} ${y + (i % 2 ? -1 : 1) * (big ? 4 : 2)} ${2 + (x - 2) * (i + 1) / 12} ${y}`).join('')} stroke={hot ? 'bad' : '#d9c3a3'} strokeW={big ? 6 : 3} />
        <Circle cx={x} cy={y} r={big ? 13 : 7} fill={hot ? 'bad' : 'accent'} opacity={0.28} /><Circle cx={x} cy={y} r={big ? 6 : 3.5} fill={hot ? 'bad' : 'accent'} />
      </> }}</Draw>
    )
  }
  return (
    <Grid w="fill" minH={screen.height} cols={small ? 1 : ['fill', 400]} gap={0}>
      <Col w="fill" pad={small ? [18, 20] : [56, 44]} gap={small ? 18 : 26}>
        {one ? <>
          <Col w="fill" gap={8}><Text font="grotesk" size={small ? 26 : 40} weight={600} color={l < 0 ? 'bad' : l < 30 ? 'accent' : 'text'} leading={1.05}>{l < 0 ? `${span(l)} late` : `${span(l)} left`}</Text><Fuse k={one} h={34} big /></Col>
          <Col gap={6} w="fill"><Text size={small ? 21 : 26} weight={600} leading={1.2}>{one.subject}</Text><Text color="muted" size={15}>{one.who}, {span((t - one.at) / 6e4)} ago, promised within {span(one.within)}</Text></Col>
          <Text size={small ? 16 : 18} leading={1.6} maxW={640}>{one.body || 'No words with this one.'}</Text>
          <Entry w="fill" lines={small ? 5 : 7} size={17} bg="surface" radius={6} pad={16} label="Answer" placeholder={`Dear ${one.who.split(' ')[0]}`} value={reply[one.id] ?? one.reply ?? ''} onChange={v => setReply({ ...reply, [one.id]: v })} />
          <Row gap={8} wrap><Button kind="primary" size="lg" icon="send" onPress={() => finish('done')}>Answered</Button><Button size="lg" onPress={() => finish('wait')}>Waiting for them</Button><Button size="lg" kind="quiet" icon="copy" onPress={() => app.copy(reply[one.id] ?? one.reply ?? '')}>Copy</Button></Row>
        </> : <Col grow justify="center" minH={small ? 260 : 400} gap={6}><Text font="grotesk" size={small ? 30 : 46} weight={600}>Nobody is waiting.</Text><Text color="muted" size={16}>{done.length} answered{done.length ? `, ${Math.round(kept / done.length * 100)}% in time` : ''}.</Text></Col>}
      </Col>
      <Col w="fill" bg="surface" pad={small ? [18, 20] : [28, 44]} gap={0} minH={small ? undefined : screen.height}>
        <Row w="fill" pad={[0, 0, 12, 0]}><Text grow size={15} color="muted">{open.length} wait for us</Text><Button size="sm" icon="plus" onPress={() => setAdding(true)}>Add</Button></Row>
        {open.map(k => (
          <Col key={k.id} w="fill" gap={4} pad={[0, 12]} border="line" borders="t" onPress={() => setAt(k.id)} label={k.subject}>
            <Row w="fill" gap={10}><Text grow lines={1} weight={k.id === one?.id ? 700 : 400} color={k.id === one?.id ? 'text' : '#d8cdbd'} size={15}>{k.subject}</Text><Text size={13} color={left(k) < 30 ? 'bad' : 'muted'}>{left(k) < 0 ? 'late' : span(left(k))}</Text></Row>
            <Fuse k={k} />
          </Col>
        ))}
        {[[wait, 'We wait for them'], [done.slice(-4), `${done.length} answered${done.length ? `, ${kept} in time` : ''}`]].map(([list, title]) => list.length > 0 && (
          <Col key={title} w="fill" gap={0} pad={[0, 20, 0, 0]}>
            <Text size={14} color="muted">{title}</Text>
            {list.map(k => <Row key={k.id} w="fill" minH={42} gap={10} border="line" borders="b"><Text grow lines={1} size={14} color="muted">{k.subject}</Text><Icon name="undo" size={16} color="muted" label={`Open ${k.subject} again`} onPress={() => { all.put(k.id, { state: 'open', at: now(), took: undefined }); setAt(k.id) }} /><Icon name="close" size={16} color="muted" label="Delete" onPress={() => all.remove(k.id)} /></Row>)}
          </Col>
        ))}
      </Col>
      {adding && <Dialog title="Someone asks" onClose={() => setAdding(false)} actions={<Button kind="primary" onPress={add}>Light the fuse</Button>}><Field label="About" value={f.subject} onChange={subject => setF({ ...f, subject })} onEnter={add} /><Field label="From" value={f.who} onChange={who => setF({ ...f, who })} /><Choice wide value={f.within} options={[{ value: 60, label: '1 h' }, { value: 120, label: '2 h' }, { value: 480, label: '8 h' }, { value: 1440, label: 'A day' }]} onChange={within => setF({ ...f, within })} /></Dialog>}
    </Grid>
  )
}
