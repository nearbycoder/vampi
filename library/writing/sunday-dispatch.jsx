export const page = { title: 'Dispatch', icon: 'send', about: 'A newsletter, written beside the phone it will be read on', style: {
  dark: false, colors: { bg: '#ff7aa2', surface: '#ffffff', raised: '#ffa3bf', line: '#17131a', text: '#17131a', muted: '#5a2438', accent: '#17131a', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 10, card: 14 }, line: 1.5 } }
const KINDS = { head: ['Heading', 'flag'], text: ['Words', 'edit'], quote: ['Quote', 'quote'], link: ['Link', 'link'], line: ['Break', 'minus'] }
const LETTER = { subject: 'The bakery that opens at four', preview: 'And who is queuing at that hour', sent: '', blocks: [
  { k: 'text', t: 'Good morning from a very dark kitchen.' }, { k: 'head', t: 'Four o’clock bread' }, { k: 'text', t: 'On Tuesday I set an alarm for half past three and walked to the bakery on Canal Street. There were nine people ahead of me: three nurses, a taxi driver, and five who would not say.' },
  { k: 'quote', t: 'If I opened at seven I’d only meet people who’ve slept.' }, { k: 'link', t: 'Where to find it, and what to order' }, { k: 'line', t: '' }, { k: 'text', t: 'Next Sunday: the last typewriter repairer in town.' } ] }
export const samples = { './letters': [{ ...LETTER, no: 14 }, { no: 13, subject: 'Everything I got wrong in November', preview: 'A short list', sent: today(-7), blocks: [{ k: 'head', t: 'Corrections' }, { k: 'text', t: 'The bridge is older than I said, and the man on it was not a ferryman.' }] }] }

function Preview({ l }) {
  return (
    <Col w={screen.narrow ? 'fill' : 346} h={screen.narrow ? undefined : 690} bg="#17131a" radius={screen.narrow ? 22 : 46} pad={screen.narrow ? 6 : 11} shadow={{ y: 24, blur: 50, color: '#5a243877' }}>
      <Scroll w="fill" h={screen.narrow ? undefined : 'fill'} bg="#ffffff" radius={screen.narrow ? 17 : 36} pad={[24, 34]} gap={13}>
        <Row w="fill" gap={10} border="#e8e4e8" borders="b" pad={[0, 0, 14, 0]}><Col w={38} h={38} radius={19} bg="bg" align="center" justify="center"><Text weight={700} size={16}>D</Text></Col><Col grow gap={0}><Text size={14} weight={700}>Dispatch no. {l.no}</Text><Text size={13} color="#6c666e" lines={1}>{l.preview || 'No preview line'}</Text></Col></Row>
        <Text size={25} weight={700} leading={1.12}>{l.subject || 'No subject'}</Text>
        {l.blocks.map((b, i) => b.k === 'head' ? <Text key={i} size={19} weight={700} leading={1.2}>{b.t}</Text> : b.k === 'quote' ? <Row key={i} w="fill" gap={12} align="stretch"><Col w={4} bg="bg" /><Text grow size={18} font="serif" italic leading={1.4}>{b.t}</Text></Row>
          : b.k === 'link' ? <Row key={i} w="fill" pad={[14, 11]} bg="#17131a" radius={8} gap={8}><Text grow color="#ffffff" size={15} weight={600}>{b.t || 'Link'}</Text><Icon name="arrow-right" size={16} color="#ffffff" /></Row> : b.k === 'line' ? <Row key={i} w="fill" justify="center" gap={8} h={24}>{[0, 1, 2].map(k => <Col key={k} w={5} h={5} radius={3} bg="#17131a" />)}</Row>
          : <Text key={i} size={16} font="serif" leading={1.55}>{b.t}</Text>)}
      </Scroll>
    </Col>
  )
}
export default function Dispatch() {
  const letters = useRecords('./letters').by('-no')
  const [open, setOpen] = useState(null)
  const l = letters.get(open) ?? letters[0], Side = screen.narrow ? Col : Row, blocks = l?.blocks ?? []
  const set = f => letters.put(l.id, f), put = b => set({ blocks: b }), words = blocks.reduce((n, b) => n + b.t.split(/\s+/).filter(Boolean).length, 0), over = (l?.subject.length ?? 0) - 45
  const swap = (i, j) => j >= 0 && j < blocks.length && put(blocks.with(i, blocks[j]).with(j, blocks[i]))
  const fresh = () => setOpen(letters.add({ no: (letters[0]?.no ?? 0) + 1, subject: '', preview: '', sent: '', blocks: [{ k: 'text', t: '' }] }))
  if (!l) return <Col w="fill" h={screen.height} align="center" justify="center" gap={18}><Text size={34} weight={700}>Nobody has heard from you yet</Text><Button kind="primary" size="lg" onPress={fresh}>Write number one</Button></Col>
  return (
    <Side w="fill" minH={screen.height} align="start" justify="center" pad={screen.narrow ? [16, 18] : [56, 44]} gap={screen.narrow ? 26 : 70}>
      <Col grow={!screen.narrow} w={screen.narrow ? 'fill' : undefined} gap={18}>
        <Row w="fill" gap={8} wrap>
          {letters.slice(0, 4).map(x => <Row key={x.id} h={36} pad={[14, 0]} radius={18} bg={x.id === l.id ? 'text' : undefined} border="line" borderW={1.5} onPress={() => setOpen(x.id)}><Text size={15} weight={600} color={x.id === l.id ? 'onAccent' : 'text'}>No. {x.no}</Text></Row>)}
          <Button kind="quiet" color="text" icon="plus" label="New letter" onPress={fresh} />
        </Row>
        <Col w="fill" gap={4}>
          <Entry size={screen.narrow ? 29 : 46} weight={700} lines={l.subject.length > (screen.narrow ? 23 : 28) ? 2 : 1} value={l.subject} onChange={subject => set({ subject })} label="Subject" placeholder="Subject" />
          <Entry size={18} value={l.preview} onChange={preview => set({ preview })} label="Preview line" placeholder="The line they see before opening" />
          <Row w="fill" gap={10} h={26}><Draw w={180} h={8}><Rect x={0} y={1} w={180} h={6} r={3} fill="raised" /><Rect x={0} y={1} w={Math.min(180, l.subject.length * 4)} h={6} r={3} fill={over > 0 ? '#b3001e' : 'text'} motion="smooth" /></Draw><Text size={14}>{over > 0 ? `${over} letters will be cut on a phone` : 'The subject fits a phone'}</Text></Row>
        </Col>
        <Col w="fill" gap={8}>
          {blocks.map((b, i) => (
            <Row key={i} w="fill" bg="surface" radius={12} pad={[14, 8]} gap={10} align="start">
              <Row h={36}><Icon name={KINDS[b.k][1]} size={17} label={KINDS[b.k][0]} color="#7b7380" /></Row>
              {b.k === 'line' ? <Row grow h={36}><Text size={15} color="#6c666e">A pause</Text></Row> : <Entry grow lines={b.k === 'text' || b.k === 'quote' ? Math.max(1, Math.ceil(b.t.length / (screen.narrow ? 24 : 56))) : undefined} pad={[0, 7]} size={16} weight={b.k === 'head' ? 700 : 400} value={b.t} onChange={t => put(blocks.with(i, { ...b, t }))} label={KINDS[b.k][0]} placeholder={KINDS[b.k][0]} />}
              <Menu items={[i > 0 && { label: 'Move up', icon: 'arrow-up', onPress: () => swap(i, i - 1) }, i < blocks.length - 1 && { label: 'Move down', icon: 'arrow-down', onPress: () => swap(i, i + 1) }, { label: 'Remove', icon: 'trash', danger: true, onPress: () => put(blocks.toSpliced(i, 1)) }]} />
            </Row>))}
        </Col>
        <Row w="fill" gap={6} wrap>{Object.entries(KINDS).map(([k, [name, icon]]) => <Button key={k} kind="outline" icon={icon} onPress={() => put([...blocks, { k, t: '' }])}>{name}</Button>)}</Row>
        <Row w="fill" gap={10} wrap><Button size="lg" kind="primary" icon={l.sent ? 'check' : 'send'} off={!l.subject || !words} onPress={() => set({ sent: l.sent ? '' : today() })}>{l.sent ? `Sent ${l.sent}` : 'Mark as sent'}</Button><Text size={15} grow>{words} words, {Math.max(1, Math.round(words / 230))} min to read</Text><Button kind="quiet" color="text" icon="copy" label="Copy text" onPress={() => app.copy([l.subject, ...blocks.map(b => b.t || '* * *')].join('\n\n'))} /><Button kind="quiet" color="text" icon="trash" label="Remove letter" onPress={() => { letters.remove(l.id); setOpen(null) }} /></Row>
      </Col>
      <Preview l={l} />
    </Side>
  )
}
