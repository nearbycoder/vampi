export const page = { title: 'Incident Line', icon: 'alert', about: 'What happened when, with the silences to scale', style: {
  dark: true, colors: { bg: '#0b0d0c', surface: '#141816', raised: '#1c221f', line: '#2b3330', text: '#dfe8e1', muted: '#82918a', accent: '#ff5340', onAccent: '#1a0604', good: '#58d28b', warn: '#f0c04a', bad: '#ff5340' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { sm: 12, md: 13, lg: 16 }, radius: { control: 0, card: 0 } } }
const m = n => now() - n * 6e4
export const samples = {
  './incidents': [{ id: 'one', title: 'Payments time out', level: 1, began: m(74), ended: null }],
  './lines': [[74, 'seen', 'Alarm: 12% of payments fail'], [71, 'did', 'Dana takes the lead, Ruben writes'], [66, 'seen', 'Only cards, not transfers'], [48, 'seen', 'Card service answers after 30 s, normally 0.4'], [44, 'told', 'Status page: payments are slow'], [21, 'did', 'Turned off the new fraud check'], [17, 'seen', 'Failures down to 3%'], [15, 'told', 'Support has words to send']].map(([ago, kind, text]) => ({ of: 'one', at: m(ago), kind, text })),
}
const KIND = { seen: ['Seen', 'warn'], did: ['Done', 'good'], told: ['Told', '#7fb4ff'] }, two = n => String(n).padStart(2, '0'), hm = ms => { const d = new Date(ms); return `${two(d.getHours())}:${two(d.getMinutes())}` }
const span = ms => { const s = Math.max(0, Math.floor(ms / 1000)); return `${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` }

export default function IncidentLine() {
  const incidents = useRecords('./incidents').by('-began'), lines = useRecords('./lines'), small = screen.narrow, t = useNow(1000)
  const [at, setAt] = useState(null), [kind, setKind] = useState('seen'), [text, setText] = useState(''), [title, setTitle] = useState('')
  const one = incidents.get(at) ?? incidents[0], own = one ? lines.where({ of: one.id }).by('at') : [], end = one?.ended ?? t, quiet = own.length ? end - own.at(-1).at : 0
  const write = () => { if (text.trim() && one && own.at(-1)?.text !== text.trim()) lines.add({ of: one.id, at: now(), kind, text: text.trim() }); setText('') }
  const begin = () => { if (!title.trim()) return; const id = incidents.add({ title: title.trim(), level: 2, began: now(), ended: null }); setAt(id); setTitle('') }
  const close = () => { incidents.put(one.id, { ended: now() }); lines.add({ of: one.id, at: now(), kind: 'did', text: 'Over' }) }
  const report = () => app.copy([`${one.title}. ${hm(one.began)} to ${one.ended ? hm(one.ended) : 'now'}, ${span(end - one.began)}.`, ...own.map(l => `${hm(l.at)}  ${KIND[l.kind][0]}: ${l.text}`)].join('\n'))
  const told = own.findLast(l => l.kind === 'told'), Both = small ? Col : Row
  if (!one) return <Col w="fill" minH={screen.height} align="center" justify="center" gap={16} pad={24}><Text size={22}>Nothing is wrong.</Text><Row w="fill" maxW={460} gap={8}><Input grow placeholder="What is happening" value={title} onChange={setTitle} onEnter={begin} /><Button kind="primary" onPress={begin}>Open</Button></Row></Col>
  return (
    <Both w="fill" minH={screen.height} align="stretch">
      <Col w={small ? 'fill' : 420} pad={small ? [16, 18] : [36, 40]} gap={small ? 14 : 22} border="line" borders={small ? 'b' : 'r'}>
        <Row gap={10}><Dot tone={one.ended ? 'good' : 'accent'} size={10} /><Text size={14} color={one.ended ? 'good' : 'accent'}>{one.ended ? `Over since ${hm(one.ended)}` : `Level ${one.level}, open`}</Text></Row>
        <Entry w="fill" lines={small ? 1 : 2} size={small ? 20 : 26} weight={700} label="Title" value={one.title} onChange={title => incidents.put(one.id, { title })} />
        <Text size={small ? 58 : 70} weight={700} leading={1} track={-3} color={one.ended ? 'text' : 'accent'}>{span(end - one.began)}</Text>
        <Col gap={4}>
          <Text color="muted">{one.ended ? `${own.length} lines` : quiet > 9e5 ? <Text color="warn">{Math.floor(quiet / 6e4)} min without a word</Text> : `Last line ${Math.floor(quiet / 6e4)} min ago`}</Text>
          <Text color="muted">{told ? `People were told ${Math.floor((end - told.at) / 6e4)} min ago` : 'Nobody outside has been told'}</Text>
        </Col>
        <Row gap={8} wrap>
          {!one.ended && [1, 2, 3].map(n => <Button key={n} size="sm" kind={one.level === n ? 'primary' : 'outline'} onPress={() => incidents.put(one.id, { level: n })}>{n}</Button>)}
          {one.ended ? <Button size="sm" kind="outline" onPress={() => incidents.put(one.id, { ended: null })}>Open again</Button> : <Button size="sm" kind="outline" icon="check" onPress={close}>It is over</Button>}
          <Button size="sm" kind="outline" icon="copy" onPress={report}>Copy</Button>
        </Row>
        {!small && <Space />}
        {!small && <Col w="fill" gap={0}>
          {incidents.slice(0, 5).map(i => <Row key={i.id} w="fill" h={36} gap={10} border="line" borders="t" onPress={() => setAt(i.id)} label={i.title}><Text grow lines={1} color={i.id === one.id ? 'text' : 'muted'}>{i.title}</Text><Text color="muted">{span((i.ended ?? t) - i.began).slice(0, 5)}</Text>{i.ended && <Icon name="close" size={14} color="muted" label="Delete" onPress={() => { lines.where({ of: i.id }).forEach(l => lines.remove(l.id)); incidents.remove(i.id) }} />}</Row>)}
          <Row w="fill" h={42} border="line" borders="t" gap={8}><Text color="accent">+</Text><Entry grow placeholder="Open another" value={title} onChange={setTitle} onEnter={begin} /></Row>
        </Col>}
      </Col>
      <Col grow={!small} w={small ? 'fill' : undefined} h={small ? undefined : screen.height}>
        <Scroll grow={!small} w="fill" stick="end" pad={small ? [16, 16] : [40, 36]}>
          {own.map((l, i) => {
            // A minute of silence is five points high, up to a limit.
            const wait = i ? (l.at - own[i - 1].at) / 6e4 : 0, gap = Math.min(120, wait * 5)
            return (
              <Col key={l.id} w="fill" enter="rise">
                {i > 0 && <Row w="fill" h={gap + 6} gap={small ? 12 : 22} pad={[0, 0, 0, small ? 46 : 58]}><Col w={2} h="fill" bg="line" />{wait >= 9 && <Text size={12} color="muted">{Math.round(wait)} min</Text>}</Row>}
                <Row w="fill" gap={small ? 10 : 18} align="start">
                  <Text w={small ? 38 : 46} color="muted" size={small ? 12 : 14}>{hm(l.at)}</Text>
                  <Col pad={[0, 5, 0, 0]}><Dot tone={KIND[l.kind][1]} size={10} /></Col>
                  <Text grow size={small ? 14 : 16} leading={1.35}>{l.text}</Text>
                  {!small && <Text size={12} color={KIND[l.kind][1]}>{KIND[l.kind][0]}</Text>}
                  <Icon name="close" size={14} color="muted" opacity={0.6} label="Delete line" onPress={() => lines.remove(l.id)} />
                </Row>
              </Col>
            )
          })}
        </Scroll>
        {!one.ended && <Both w="fill" gap={10} pad={small ? 16 : [40, 18]} border="line" borders="t" bg="surface" align={small ? 'start' : 'center'}>
          <Choice value={kind} options={Object.keys(KIND).map(value => ({ value, label: KIND[value][0] }))} onChange={setKind} />
          <Row grow={!small} w={small ? 'fill' : undefined} gap={8}><Entry grow size={16} placeholder="Write what just happened" value={text} onChange={setText} onEnter={write} /><Button kind="primary" icon="arrow-up" label="Write" onPress={write} /></Row>
        </Both>}
      </Col>
    </Both>
  )
}
