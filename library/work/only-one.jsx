export const page = { title: 'Only One', icon: 'target', about: 'One task fills the screen; the others keep quiet', style: {
  dark: false, colors: { bg: '#ff6b35', surface: '#ffffff', raised: '#00000014', line: '#00000040', text: '#14110f', muted: '#4a2413', accent: '#14110f', onAccent: '#ffffff' },
  fonts: { body: 'black', title: 'black' }, weights: { label: 400, title: 400 }, radius: { control: 0, card: 0 }, control: { h: 56, touch: 60, pad: 26 } } }
export const samples = { './tasks': ['Write the opening paragraph', 'Ring the landlord', 'Choose the three photographs', 'Send March to the bookkeeper', 'Water the office plants'].map((name, order) => ({ name, order, done: null })) }
const FIELD = ['#ff6b35', '#f7c548', '#5fc9a4', '#8fb8ff', '#ff9fb2', '#d7d2c4']

// The longest word and the length of the whole decide how large the words can be.
const fit = (text, w, h) => { const long = Math.max(...text.split(' ').map(x => x.length), 1); let s = Math.min(230, w / (long * 0.68)); while (s > 26 && Math.ceil(text.length * s * 0.68 / w + 0.35) * s * 0.98 > h) s -= 4; return Math.floor(s) }

export default function OnlyOne() {
  const tasks = useRecords('./tasks').by('order'), small = screen.narrow
  const [text, setText] = useState(''), [list, setList] = useState(false), [began, setBegan] = useState(null), t = useNow(1000)
  const open = tasks.filter(k => !k.done), one = open[0], done = tasks.filter(k => k.done === today()).length, tone = one ? FIELD[(tasks.indexOf(one) + done) % FIELD.length] : '#14110f'
  const last = tasks.at(-1)?.order ?? 0, first = tasks[0]?.order ?? 0, W = screen.width - (small ? 40 : 112), room = screen.height - (small ? 330 : 290)
  const finish = () => { if (one) tasks.put(one.id, { done: today() }); setBegan(null) }
  const later = () => { if (open.length > 1) tasks.put(one.id, { order: last + 1 }); setBegan(null) }
  const add = () => { if (text.trim() && !open.some(k => k.name === text.trim())) tasks.add({ name: text.trim(), order: last + 1, done: null }); setText('') }
  useKey('enter', () => { if (!text && !list) finish() }); useKey('right', () => { if (!text && !list) later() })
  const s = began ? Math.floor((t - began) / 1000) : 0, ink = one ? '#14110f' : '#ffffff'
  return (
    <Col w="fill" minH={screen.height} bg={tone} motion="smooth" pad={small ? [20, 22] : [56, 40]} justify="between" gap={20}>
      <Row w="fill" gap={16}>
        <Row gap={7} grow label={`${open.length} left`}>{open.slice(0, small ? 12 : 30).map((k, i) => <Col key={k.id} w={i ? 12 : 34} h={12} bg={ink} opacity={i ? 0.35 : 1} motion="spring" />)}{done > 0 && <Text size={16} color={ink}>{done} done today</Text>}</Row>
        <Text size={16} color={ink} onPress={() => setList(!list)}>{list ? 'Back to one' : 'See all'}</Text>
      </Row>
      {list ? (
        <Col grow w="fill" gap={0}>
          {open.map((k, i) => (
            <Row key={k.id} w="fill" minH={60} gap={14} border={ink} borders="t" borderW={3}>
              <Text grow size={small ? 19 : 28} color={ink} leading={1.1} onPress={() => { tasks.put(k.id, { order: first - 1 }); setList(false); setBegan(null) }} label={`Do ${k.name} now`}>{k.name}</Text>
              {i > 0 && <Icon name="arrow-up" size={22} color={ink} label={`${k.name} earlier`} onPress={() => { const p = open[i - 1]; tasks.put(k.id, { order: p.order }); tasks.put(p.id, { order: k.order }) }} />}
              <Icon name="close" size={22} color={ink} label={`Remove ${k.name}`} onPress={() => tasks.remove(k.id)} />
            </Row>
          ))}
          {tasks.filter(k => k.done).slice(-6).map(k => <Row key={k.id} w="fill" minH={48} gap={14} border={ink} borders="t" borderW={1}><Text grow size={17} strike color={ink} opacity={0.65} lines={1}>{k.name}</Text><Icon name="undo" size={20} color={ink} label={`${k.name} is not done`} onPress={() => tasks.put(k.id, { done: null, order: first - 1 })} /></Row>)}
        </Col>
      ) : one ? (
        <Text key={one.id} w="fill" size={fit(one.name, W, room)} leading={0.98} track={small ? -1 : -4} color={ink}>{one.name}</Text>
      ) : (
        <Text w="fill" size={small ? 64 : 150} leading={0.95} track={-3} color="#ffffff">Go home.</Text>
      )}
      <Col w="fill" gap={small ? 14 : 20}>
        {one && !list && (
          <Row w="fill" gap={10} wrap>
            <Button kind="primary" onPress={finish}>Done</Button>
            <Button kind="outline" onPress={() => setBegan(began ? null : now())}>{began ? `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}` : 'Begin'}</Button>
            {open.length > 1 && <Button kind="outline" onPress={later}>Not now</Button>}
          </Row>
        )}
        <Row w="fill" h={60} border={ink} borders="t" borderW={3} gap={12}><Entry grow size={small ? 17 : 20} color={ink} placeholder="Something for later" value={text} onChange={setText} onEnter={add} />{text.trim() !== '' && <Icon name="plus" size={24} color={ink} label="Add" onPress={add} />}</Row>
      </Col>
    </Col>
  )
}
