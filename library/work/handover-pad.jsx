export const page = { title: 'Handover Pad', icon: 'clipboard', about: 'A page for the next shift, with a carbon copy kept', style: {
  dark: true, colors: { bg: '#5a2e22', surface: '#fffefa', raised: '#f1ece0', line: '#b9c7c9', text: '#fdf3e6', muted: '#dcb9a6', accent: '#1c4f8f', onAccent: '#ffffff' },
  fonts: { body: 'slab', title: 'slab' }, sizes: { sm: 15, md: 16, lg: 19 }, radius: { control: 3, card: 2 } } }
const INK = '#24292d', SOFT = '#687176'
export const samples = {
  './points': [['run', 'Oven 2 is on 180, batch out at 23:10', false], ['run', 'Dough for the morning rests in the cold room', false], ['watch', 'Mixer rattles above speed 4', true], ['watch', 'Flour delivery comes before six, gate code is new', false], ['do', 'Wipe the slicer', false], ['do', 'Ring Hamid about Friday', true]].map(([part, text, old]) => ({ part, text, old })),
  './sheets': [{ no: 212, from: 'Sanne', to: 'Yusuf', at: now() - 82e6, lines: ['Running: Oven 1 cooling', 'Watch: Mixer rattles above speed 4', 'To do: Ring Hamid about Friday'] }, { no: 211, from: 'Yusuf', to: 'Sanne', at: now() - 125e6, lines: ['Running: Rye until 05:40', 'To do: Order parchment'] }],
}
const PARTS = [['run', 'Running', 'What is on and until when'], ['watch', 'Watch', 'What may go wrong tonight'], ['do', 'To do', 'What could not be finished']], DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], two = n => String(n).padStart(2, '0')
const when = ms => { const d = new Date(ms); return `${DAYS[d.getDay()]} ${two(d.getHours())}:${two(d.getMinutes())}` }

export default function HandoverPad() {
  const points = useRecords('./points'), sheets = useRecords('./sheets').by('-no'), small = screen.narrow
  const [from, setFrom] = useSaved('from', 'Yusuf'), [to, setTo] = useSaved('to', 'Sanne'), [draft, setDraft] = useState({}), [open, setOpen] = useState(null)
  const no = (sheets[0]?.no ?? 0) + 1, one = sheets.get(open)
  const add = part => { const text = (draft[part] ?? '').trim(); if (text && !points.some(p => p.text === text)) points.add({ part, text, old: false }); setDraft({ ...draft, [part]: '' }) }
  // Signing keeps a copy, turns the names round and leaves what is still open on the new page.
  const sign = () => {
    sheets.add({ no, from, to, at: now(), lines: PARTS.flatMap(([k, l]) => points.where({ part: k }).map(p => `${l}: ${p.text}`)) })
    points.forEach(p => p.part === 'run' ? points.remove(p.id) : points.put(p.id, { old: true })); setFrom(to); setTo(from)
  }
  const W = small ? screen.width - 24 : 640, Both = small ? Col : Row
  return (
    <Both w="fill" minH={screen.height} justify={small ? 'start' : 'center'} align={small ? 'center' : 'start'} gap={small ? 26 : 56} pad={small ? [12, 18] : [40, 40]}>
      <Stack w={W}>
        <Col x={8} y={10} w={W - 4} h={300} bg="#f3dc7c" radius={2} /><Col x={4} y={5} w={W - 2} h={300} bg="#f7b9b4" radius={2} />
        <Styled with={{ colors: { text: INK, muted: SOFT } }}>
          <Col w={W - 10} bg="surface" color={INK} pad={small ? [18, 18, 22, 18] : [40, 26, 34, 40]} gap={small ? 18 : 22} shadow={{ y: 10, blur: 26, color: '#2a0f0866' }}>
            <Row w="fill" gap={8} justify="center">{Array.from({ length: small ? 12 : 20 }, (_, i) => <Col key={i} w={9} h={9} radius={5} bg="bg" />)}</Row>
            <Row w="fill" align="end" gap={14}><Text grow size={small ? 27 : 36} weight={600} leading={1}>Handover</Text><Text size={small ? 20 : 24} color="#b3282d" weight={600}>{no}</Text></Row>
            <Row w="fill" gap={12}>
              {[['From', from, setFrom], ['To', to, setTo]].map(([l, v, set]) => <Row key={l} grow gap={8} border="line" borders="b" h={36}><Text color="muted" size={15}>{l}</Text><Entry grow size={18} weight={600} label={l} value={v} onChange={set} /></Row>)}
            </Row>
            {PARTS.map(([k, name, hint]) => (
              <Col key={k} w="fill" gap={0}>
                <Text size={15} weight={700} color="accent">{name}</Text>
                {points.where({ part: k }).map(p => (
                  <Row key={p.id} w="fill" minH={42} gap={10} border="line" borders="b">
                    <Text grow size={17} leading={1.25}>{p.text}</Text>{p.old && <Text size={13} italic color="muted">again</Text>}
                    <Icon name="check" size={18} color="accent" label={`Settled: ${p.text}`} onPress={() => points.remove(p.id)} />
                  </Row>
                ))}
                <Row w="fill" h={42} border="line" borders="b"><Entry grow size={17} label={name} placeholder={hint} value={draft[k] ?? ''} onChange={v => setDraft({ ...draft, [k]: v })} onEnter={() => add(k)} /></Row>
              </Col>
            ))}
            <Row w="fill" gap={12} wrap={small}><Text grow minW={small ? W - 60 : 100} size={15} color="muted">{points.length} point{points.length === 1 ? '' : 's'}. Tick what is settled before you sign.</Text><Button kind="primary" size="lg" off={!points.length || !to.trim()} onPress={sign}>Sign over to {to.trim() || '…'}</Button></Row>
          </Col>
        </Styled>
      </Stack>
      <Col w={small ? 'fill' : 320} gap={14} pad={small ? 0 : [0, 24, 0, 0]}>
        <Text size={22} weight={600}>Copies</Text>
        {sheets.slice(0, 12).map(s => (
          <Col key={s.id} w="fill" bg="#f3dc7c" radius={2} pad={[16, 12]} gap={6} onPress={() => setOpen(open === s.id ? null : s.id)} label={`Copy ${s.no}`} motion="smooth">
            <Row w="fill" gap={10}><Text size={17} weight={700} color={INK}>{s.no}</Text><Text grow lines={1} size={16} color={INK}>{s.from} to {s.to}</Text><Text size={14} color="#665a25">{when(s.at)}</Text></Row>
            {one?.id === s.id && <Col gap={5} w="fill" pad={[0, 6, 0, 0]}>{s.lines.map((l, i) => <Text key={i} size={15} leading={1.3} color={INK}>{l}</Text>)}{!s.lines.length && <Text size={15} color={INK}>Nothing was open.</Text>}<Text size={14} underline color="#665a25" onPress={() => sheets.remove(s.id)}>Tear up this copy</Text></Col>}
          </Col>
        ))}
        {!sheets.length && <Text color="muted">Every page you sign leaves a copy here.</Text>}
      </Col>
    </Both>
  )
}
