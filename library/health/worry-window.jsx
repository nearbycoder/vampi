export const page = { title: 'Worry window', icon: 'hourglass', about: 'Park a worry until its quarter of an hour', style: {
  dark: true, colors: { bg: '#2f3b52', surface: '#3a4864', raised: '#465573', line: '#5b6b8c', text: '#f2ead9', muted: '#b3bfd6', accent: '#ffcf70', onAccent: '#2b2413' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { sm: 14, md: 16, lg: 18 }, radius: { control: 6, card: 6 } } }

export const samples = { './worries': [
  { text: 'The boiler makes that noise again', at: today(), state: 'parked' }, { text: 'Did I sound short with Lena on the phone?', at: today(), state: 'parked' }, { text: 'Presentation on Tuesday', at: today(-1), state: 'parked' },
  { text: 'Letter from the tax office', at: today(-1), state: 'step', step: 'Ring them Monday at nine' }, { text: 'Missing the last train home', at: today(-2), state: 'gone' }, { text: 'What people thought of the speech', at: today(-3), state: 'gone' }, { text: 'Car service is overdue', at: today(-4), state: 'step', step: 'Booked for the 6th' }] }
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`

// Shutters swing by getting narrower. Behind them it is evening and the lamp is on.
function Window({ w, h, open, count }) {
  const x = 60, y = 26, W = w - 120, H = h - 70, leaf = W / 2 * (open ? 0.24 : 1), slats = 13
  const shutter = side => { const left = side < 0 ? (open ? x - leaf : x) : (open ? x + W : x + W / 2); return <Fragment key={side}>
    <Rect x={left} y={y} w={leaf} h={H} fill="#54749a" stroke="#22304a" strokeW={2} motion="smooth" />
    {Array.from({ length: slats }, (_, i) => <Rect key={i} x={left + leaf * 0.1} y={y + 14 + i * (H - 28) / slats} w={leaf * 0.8} h={(H - 28) / slats - 6} fill={i % 2 ? '#48668b' : '#4d6c92'} motion="smooth" />)}
    {!open && <Circle cx={side < 0 ? x + W / 2 - 14 : x + W / 2 + 14} cy={y + H / 2} r={5} fill="accent" />}</Fragment> }
  return <>
    <Rect x={x - 10} y={y - 10} w={W + 20} h={H + 20} fill="#e9dfca" />
    <Rect x={x} y={y} w={W} h={H} fill={{ from: '#ffe3a1', to: '#f29a4a', angle: 180 }} />
    {open && Array.from({ length: Math.min(6, count) }, (_, i) => <Rect key={i} x={x + W * 0.2 + (i % 3) * W * 0.21} y={y + H * (i > 2 ? 0.58 : 0.18) + (i % 2) * 14} w={W * 0.17} h={W * 0.15} fill="#fffaf0" stroke="#c98540" strokeW={1} />)}
    <Rect x={x + W / 2 - 5} y={y} w={10} h={H} fill="#e9dfca" /><Rect x={x} y={y + H * 0.48} w={W} h={9} fill="#e9dfca" />
    {[-1, 1].map(shutter)}
    <Rect x={x - 26} y={y + H + 10} w={W + 52} h={16} fill="#f6eedd" /><Rect x={x - 18} y={y + H + 26} w={W + 36} h={6} fill="#22304a" opacity={0.4} />
  </>
}

export default function WorryWindow() {
  const worries = useRecords('./worries')
  const [start, setStart] = useSaved('start', 1110)
  const [text, setText] = useState('')
  const [step, setStep] = useState('')
  const [until, setUntil] = useState(null)
  const t = useNow(1000), d = new Date(t), minute = d.getUTCHours() * 60 + d.getUTCMinutes(), narrow = screen.narrow
  const parked = worries.where({ state: 'parked' }), done = worries.by('-at').filter(w => w.state !== 'parked')
  const inTime = minute >= start && minute < start + 15, open = inTime || (until !== null && t < until), first = parked[0]
  const left = inTime ? (start + 15) * 60 - (minute * 60 + d.getUTCSeconds()) : until ? Math.max(0, Math.round((until - t) / 1000)) : 0
  const park = () => { if (text.trim()) { worries.add({ text: text.trim(), at: today(), state: 'parked' }); setText('') } }
  const settle = f => { worries.put(first.id, f); setStep('') }
  const w = narrow ? screen.width - 32 : Math.min(560, screen.width / 2 - 60), h = narrow ? 260 : 500, Flow = narrow ? Col : Row
  const wait = (start - minute + 1440) % 1440
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={narrow ? 18 : 60} pad={narrow ? [16, 22] : [40, 40]}>
      <Col w={w} gap={10} align="center">
        <Draw w={w} h={h} label={open ? 'An open window' : 'A closed window'}><Window w={w} h={h} open={open} count={parked.length} /></Draw>
        <Row w="hug" gap={10}><Text color="muted">Opens every day at</Text>
          <Button size="sm" kind="quiet" icon="minus" label="Earlier" onPress={() => setStart(Math.max(360, start - 15))} /><Text size="xl" weight={600}>{clock(start)}</Text><Button size="sm" kind="quiet" icon="plus" label="Later" onPress={() => setStart(Math.min(1410, start + 15))} /></Row>
      </Col>
      <Col w={narrow ? 'fill' : 470} gap={narrow ? 18 : 26}>
        <Col gap={4}>
          <Text size={narrow ? 28 : 40} leading={1.12}>{open ? (first ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')} to think about these` : 'Nothing left to think about') : `${parked.length || 'No'} ${parked.length === 1 ? 'worry waits' : 'worries wait'} behind the shutters`}</Text>
          {!open && <Text color="muted">They have their time in {Math.floor(wait / 60)} h {wait % 60} min. Until then you can leave them there.</Text>}
        </Col>
        {open && first ? (
          <Col w="fill" gap={14} pad={22} bg="#fffaf0" radius={3} shadow={{ y: 12, blur: 26, color: '#141c2c88' }}>
            <Text font="hand" size={32} weight={600} color="#2b2413" leading={1.15}>{first.text}</Text>
            <Row w="fill" border="#c9b98f" borders="b" minH={40}><Entry grow color="#2b2413" placeholder="One small next step" label="One small next step" value={step} onChange={setStep} /></Row>
            <Row gap={8} wrap><Button bg="#2f3b52" color="#fffaf0" border="#2f3b52" off={!step.trim()} onPress={() => settle({ state: 'step', step: step.trim() })}>Keep the step</Button><Button bg="#fffaf0" color="#2b2413" border="#8d7d55" onPress={() => settle({ state: 'gone' })}>Let it go</Button></Row>
          </Col>
        ) : !open && (
          <Col w="fill" gap={10}>
            <Input lines={2} label="A worry" placeholder="Write it down and shut it away" value={text} onChange={setText} />
            <Row gap={8}><Button kind="primary" onPress={park}>Park it</Button>{parked.length > 0 && <Button kind="quiet" onPress={() => setUntil(now() + 9e5)}>Open now, for 15 minutes</Button>}</Row>
          </Col>)}
        {open && !inTime && <Button kind="outline" onPress={() => setUntil(null)}>Close the shutters</Button>}
        <Col w="fill" gap={0}>
          <Row w="fill" pad={[0, 0, 6, 0]} gap={16}><Text grow color="muted">Settled</Text><Text size="sm" color="muted">{worries.where({ state: 'step' }).length} became a step, {worries.where({ state: 'gone' }).length} went by</Text></Row>
          {done.slice(0, 4).map(x => <Row key={x.id} w="fill" gap={12} minH={44} border="line" borders="t"><Col grow><Text lines={1} color={x.state === 'gone' ? 'muted' : 'text'}>{x.text}</Text>{x.step && <Text size="sm" color="accent" lines={1}>{x.step}</Text>}</Col><Button kind="quiet" size="sm" icon="trash" label="Remove" onPress={() => worries.remove(x.id)} /></Row>)}
        </Col>
      </Col>
    </Flow>
  )
}
