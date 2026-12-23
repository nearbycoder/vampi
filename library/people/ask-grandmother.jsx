export const page = { title: 'Ask your grandmother', icon: 'mic', about: 'Questions for one long life, and where the answers fall in it', style: {
  dark: false, colors: { bg: '#d9d2e4', surface: '#f4f0f8', raised: '#c8bed8', line: '#a89bbd', text: '#2c1b3d', muted: '#5f4f73', accent: '#2c1b3d', onAccent: '#f4f0f8', bad: '#a02a3c' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 22, card: 12 }, sizes: { md: 17, sm: 15 } } }
const ASK = ['What could you see from your bedroom window?', 'Who cooked, and what was it on Sundays?', 'Which song did your mother sing while she worked?', 'What were you punished for?', 'Who was your first friend, and what became of them?', 'How did you get to school in winter?', 'What did you want to be when you were ten?', 'What was the first thing you bought with your own money?', 'Where did you go dancing?', 'How did you and Grandfather meet?', 'What did your wedding day smell of?', 'What did you carry with you when you left?', 'Which day would you live again?', 'What did you believe then that you do not now?', 'Who helped you when nobody else did?', 'What was hard that you never told us?', 'Which recipe must not be lost?', 'What did your hands do all day?', 'What makes you laugh, still?', 'What should we remember about you?']
export const samples = { './answers': [[0, 'The coal yard, and past it the river. In spring the river was in the coal yard.', 1944], [2, 'She hummed. She said words were for church.', 1947], [5, 'On the back of the milk cart, if Joren was driving. If it was his brother we walked.', 1949], [8, 'The Astoria, above the shoe shop. The floor moved. We all knew it and nobody said.', 1957], [9, 'He asked me the time. He was wearing a watch.', 1958], [11, 'Two coats, one on top of the other, and the sewing machine head wrapped in a pillowcase.', 1963]].map(([q, words, year]) => ({ id: 'q' + q, q, words, year })) }

export default function Ask() {
  const answers = useRecords('./answers'), small = screen.narrow
  const [name, setName] = useSaved('name', 'Grandmother Wilhelmina')
  const [born, setBorn] = useSaved('born', 1938)
  const [own, setOwn] = useSaved('own', [])
  const [q, setQ] = useSaved('q', 9)
  const [adding, setAdding] = useState('')
  const [read, setRead] = useState(false)
  const all = [...ASK, ...own], i = Math.min(q, all.length - 1), a = answers.get('q' + i), end = Number(today().slice(0, 4)), told = answers.filter(x => x.words.trim())
  const set = f => answers.put('q' + i, { q: i, words: a?.words ?? '', year: a?.year ?? null, ...f })
  const step = d => setQ((i + d + all.length) % all.length), another = () => { const open = all.map((_, k) => k).filter(k => k !== i && !answers.get('q' + k)?.words.trim()); setQ(open.length ? open[Math.floor(Math.random() * open.length)] : (i + 1) % all.length) }
  const add = () => { if (adding.trim()) { setOwn([...own, adding.trim()]); setQ(all.length) } setAdding('') }
  const W = screen.width - (small ? 32 : 112), X = y => 8 + (y - born) / Math.max(1, end - born) * (W - 16), H = small ? 96 : 104
  const pick = e => { const y = Math.round(born + (e.x - 8) / (W - 16) * (end - born)); set({ year: Math.max(born, Math.min(end, y)) }) }
  const life = (
    <Draw w={W} h={H} label="Her life: press the year this answer belongs to" onPress={pick} onDrag={pick} cursor="pointer">
      <Line x1={8} x2={W - 8} y1={58} y2={58} stroke="text" strokeW={2} />
      {Array.from({ length: Math.floor((end - Math.ceil(born / 10) * 10) / 10) + 1 }, (_, k) => Math.ceil(born / 10) * 10 + k * 10).map((y, k) => <Fragment key={y}><Line x1={X(y)} x2={X(y)} y1={58} y2={66} stroke="text" strokeW={1.5} />{(!small || k % 2 === 0) && X(y) < W - 24 && <Label x={Math.max(X(y), 18)} y={84} anchor="center" size={14} color="muted">{y}</Label>}</Fragment>)}
      {told.filter(x => x.year && x.q !== i).map((x, k) => <Circle key={x.id} cx={X(x.year)} cy={58} r={6} fill="bg" stroke="text" strokeW={2.5} />)}
      {a?.year ? <><Line x1={X(a.year)} x2={X(a.year)} y1={30} y2={58} stroke="text" strokeW={2} /><Circle cx={X(a.year)} cy={58} r={9} fill="text" motion="smooth" /><Label x={Math.max(60, Math.min(W - 60, X(a.year)))} y={20} anchor="center" size={17} weight={600}>{`${a.year}, aged ${a.year - born}`}</Label></> : <Label x={8} y={24} size={15} italic color="muted">When was this? Press the line.</Label>}
    </Draw>)
  const book = (
    <Layer dim place={small ? 'bottom' : 'center'} onClose={() => setRead(false)}><Scroll w={small ? screen.width : 640} maxH={screen.height - 60} bg="surface" radius={small ? [16, 16, 0, 0] : 6} pad={small ? 24 : 54} gap={26}>
      <Row w="fill"><Text grow size={30} weight={600} leading={1.1}>{name}, in her own words</Text><Button kind="quiet" icon="close" label="Close" onPress={() => setRead(false)} /></Row>
      {[...told].sort((x, y) => (x.year ?? 9999) - (y.year ?? 9999)).map(x => <Col key={x.id} w="fill" gap={4} onPress={() => { setQ(x.q); setRead(false) }}><Text italic color="muted">{x.year ? `${x.year}. ` : ''}{all[x.q]}</Text><Text size={19} leading={1.5}>{x.words}</Text></Col>)}
      <Button kind="outline" icon="copy" onPress={() => { app.copy(told.map(x => `${all[x.q]}\n${x.words}`).join('\n\n')); app.notify('Copied, ready for a letter') }}>Copy all of it</Button></Scroll></Layer>)
  return (
    <Col w="fill" minH={screen.height} gap={small ? 22 : 30} pad={small ? [16, 22] : [56, 40]}>
      <Row w="fill" gap={12}><Entry grow value={name} onChange={setName} label="Her name" size={small ? 17 : 20} weight={600} />{!small && <Row gap={8}><Text color="muted">born</Text><Entry w={64} type="number" value={String(born)} onChange={v => Number(v) > 1850 && Number(v) < end && setBorn(Number(v))} label="Year of birth" weight={600} /></Row>}<Button kind="outline" icon="book" off={!told.length} onPress={() => setRead(true)}>{small ? `${told.length}` : `Read all ${told.length}`}</Button></Row>
      <Col w="fill" gap={12} minH={small ? 170 : 240} justify="center"><Text color="muted" italic>{i + 1} of {all.length}</Text><Text size={small ? 34 : 64} weight={600} leading={1.06} track={small ? -.4 : -1.4} maxW={980}>{all[i]}</Text></Col>
      <Col w="fill" gap={0} border="text" borders="t" borderW={2}><Entry w="fill" lines={small ? 6 : 4} pad={[0, 14]} value={a?.words ?? ''} onChange={words => set({ words })} placeholder="Write it the way it was said" label="Answer" size={small ? 19 : 23} /></Col>
      {life}
      <Row w="fill" gap={10} wrap={small}><Button size="lg" kind="primary" onPress={another}>Ask something else</Button><Button size="lg" kind="quiet" icon="arrow-left" label="The one before" onPress={() => step(-1)} /><Button size="lg" kind="quiet" icon="arrow-right" label="The next one" onPress={() => step(1)} />{!small && <Space />}<Input w={small ? '100%' : 330} h={44} placeholder="A question of your own" value={adding} onChange={setAdding} onEnter={add} /></Row>
      {read && book}
    </Col>)
}
