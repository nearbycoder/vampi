export const page = { title: 'Coat pegs', icon: 'school', about: 'A school class by its coats, with the parents behind each one', style: {
  dark: false, colors: { bg: '#fff4d6', surface: '#fffbef', raised: '#fbe6b4', line: '#e2c47e', text: '#2d2433', muted: '#6d5f62', accent: '#d7402b', onAccent: '#ffffff', bad: '#c0301d' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 14, card: 20 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './kids': [['Alma', '#d7402b', 'Rebeca Soto', '555 0110', 'Iker Soto', '555 0111', 'Nuts', 'Grandmother Pilar', true], ['Benno', '#2f6fb0', 'Katrin Vogel', '555 0112', '', '', '', 'Katrin only', true], ['Chiamaka', '#f0a92b', 'Ngozi Obi', '555 0114', 'Emeka Obi', '555 0115', '', 'Aunt Ada', true], ['Dilan', '#2e8a63', 'Zeynep Kaya', '555 0116', 'Murat Kaya', '555 0117', 'Milk', 'Either parent', false], ['Elsie', '#8a56a8', 'Joan Whitlock', '555 0118', '', '', '', 'Joan, or Mrs Reid at 14', true], ['Faisal', '#374a63', 'Huda Saleh', '555 0120', 'Omar Saleh', '555 0121', 'Bee stings', 'Either parent', true], ['Greta', '#e27a9a', 'Lena Holm', '555 0122', 'Ulf Holm', '555 0123', '', 'Walks with Benno', true], ['Hiro', '#3aa0a8', 'Aiko Mori', '555 0124', 'Dan Mori', '555 0125', 'Eggs', 'Either parent', false], ['Imani', '#b4552d', 'Asha Juma', '555 0126', '', '', '', 'Asha, or Uncle Said', true], ['Jakub', '#6b8f2f', 'Ewa Nowak', '555 0128', 'Piotr Nowak', '555 0129', '', 'Either parent', true]].map(([name, coat, p1, t1, p2, t2, care, home, here]) => ({ name, coat, p1, t1, p2, t2, care, home, here })) }
const COATS = ['#d7402b', '#f0a92b', '#6b8f2f', '#2e8a63', '#3aa0a8', '#2f6fb0', '#374a63', '#8a56a8', '#e27a9a', '#b4552d']

function Coat({ k, w, on }) {
  const cut = k.name.length % 3, dark = '#00000030'
  return (
    <Draw w={w} h={w * 1.28} view={[100, 128]}>
      <Circle cx={50} cy={7} r={5.5} fill="#8a5a2e" />
      {k.here ? <>
        <Path d={cut === 1 ? 'M50 12Q66 12 68 30L88 46L94 98L80 100L76 66L80 120H20L24 66L20 100L6 98L12 46L32 30Q34 12 50 12Z' : 'M42 14H58L64 24L86 36L95 92L81 95L74 58V112Q50 120 26 112V58L19 95L5 92L14 36L36 24Z'} fill={k.coat} />
        {cut === 1 ? <Path d="M36 30Q50 46 64 30Q62 17 50 17T36 30Z" fill={dark} /> : <Path d="M42 14L50 30L58 14Z" fill={dark} />}
        <Line x1={50} x2={50} y1={cut === 1 ? 40 : 30} y2={115} stroke={dark} strokeW={2} />{[46, 64, 82].map(y => <Circle key={y} cx={cut === 2 ? 56 : 50} cy={y} r={3} fill="#fffbef" />)}
        {cut !== 2 ? <Path d="M29 84H42V99H29ZM58 84H71V99H58Z" fill={dark} /> : <Path d="M27 66H73V76H27Z" fill="#fffbef" opacity={0.55} />}
      </> : <Path d="M50 12Q66 12 68 30L88 46L94 98L80 100L76 66L80 120H20L24 66L20 100L6 98L12 46L32 30Q34 12 50 12Z" stroke="line" strokeW={2} dash={[4, 5]} />}
      {on && <Path d="M8 126H92" stroke="text" strokeW={4} />}
    </Draw>)
}

export default function Pegs() {
  const kids = useRecords('./kids', { sort: 'name' }), small = screen.narrow
  const [on, setOn] = useState('s1')
  const [draft, setDraft] = useState(null)
  const [title, setTitle] = useSaved('title', 'Class 2b, Miss Farrow')
  const k = kids.get(on), away = kids.filter(x => !x.here), cols = small ? 3 : 5, W = small ? screen.width - 32 : Math.min(740, screen.width - 460), cw = Math.floor(W / cols), rows = Array.from({ length: Math.ceil(kids.length / cols) }, (_, i) => kids.slice(i * cols, i * cols + cols))
  const numbers = l => l.flatMap(x => [x.t1, x.t2]).filter(Boolean)
  const care = Object.entries(kids.reduce((o, x) => (x.care ? { ...o, [x.care]: [...(o[x.care] ?? []), x.name] } : o), {}))
  const save = () => { if (!draft.name.trim()) { app.notify('Whose coat is it?'); return } const { id, ...f } = draft; setOn(id ? (kids.put(id, f), id) : kids.add(f)); setDraft(null) }
  const call = (who, t) => t && <Row key={t} w="fill" gap={12} minH={54} pad={[16, 0]} radius="control" bg="raised" onPress={() => app.link('tel:' + t.replace(/\s/g, ''))} label={`Call ${who}`} hover={{ opacity: 0.8 }}><Col grow gap={0}><Text weight={700} leading={1.25}>{who}</Text><Text color="muted" size={15}>{t}</Text></Col><Icon name="phone-call" size={19} color="accent" /></Row>
  const field = (key, label) => <Field key={key} grow label={label} value={draft[key]} onChange={v => setDraft({ ...draft, [key]: v })} />
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 24 : 60} pad={small ? [16, 20] : 34}>
      <Col w={W} gap={small ? 14 : 20}>
        <Col w="fill" gap={0}><Entry w="fill" value={title} onChange={setTitle} label="Class" size={small ? 26 : 36} weight={800} /><Text color="muted">{away.length ? `${kids.length - away.length} in school. ${away.map(x => x.name).join(' and ')} at home today.` : `All ${kids.length} in school`}</Text></Col>
        {rows.map((r, i) => <Stack key={i} w={W}><Col x={0} y={cw * .035} w={W} h={small ? 9 : 13} radius={4} bg="#c99a5b" />
          <Row gap={0} align="start">{r.map(x => <Col key={x.id} w={cw} align="center" gap={2} pad={[0, 2]} onPress={() => setOn(x.id)} label={`${x.name}${x.here ? '' : ', at home'}`}><Coat k={x} w={Math.min(cw - 14, 128)} on={x.id === on} />
            <Row w="hug" gap={5}><Text weight={800} size={small ? 15 : 17} color={x.here ? 'text' : 'muted'}>{x.name}</Text>{x.care && <Col w={9} h={9} radius={5} bg="bad" label="Needs care" />}</Row></Col>)}</Row></Stack>)}
        {!kids.length && <Text>The pegs are empty.</Text>}
        <Row gap={8} wrap><Button icon="plus" onPress={() => setDraft({ name: '', coat: COATS[kids.length % 10], p1: '', t1: '', p2: '', t2: '', care: '', home: '', here: true })}>New child</Button><Button icon="copy" onPress={() => { app.copy(numbers(kids).join(', ')); app.notify(`${numbers(kids).length} numbers copied`) }}>Copy all numbers</Button></Row>
      </Col>
      <Col w={small ? 'fill' : 340} gap={18}>
        {k && <Col w="fill" gap={16} pad={small ? 20 : 26} radius="card" bg="surface" border={k.coat} borderW={4}>
          <Row w="fill"><Text grow size={34} weight={800} leading={1.05}>{k.name}</Text><Button kind="quiet" icon="edit" label={`Change ${k.name}`} onPress={() => setDraft(k)} /></Row>
          {k.care && <Row w="fill" gap={10} pad={[14, 10]} radius="control" bg="bad"><Icon name="alert" color="#ffffff" size={18} /><Text grow weight={800} color="#ffffff">{k.care}</Text></Row>}
          {call(k.p1, k.t1)}{call(k.p2, k.t2)}
          <Col gap={0}><Text color="muted" size="sm">May take {k.name} home</Text><Text weight={700}>{k.home || 'Ask at the office'}</Text></Col>
          <Button wide size="lg" kind={k.here ? 'plain' : 'primary'} onPress={() => kids.put(k.id, { here: !k.here })}>{k.here ? 'At home today' : 'Back in school'}</Button>
        </Col>}
        {care.length > 0 && <Col gap={4} pad={[small ? 0 : 8, 0]}><Text weight={800}>For the birthday cake</Text>{care.map(([c, l]) => <Text key={c}>{c}: <Text weight={700}>{l.join(', ')}</Text></Text>)}</Col>}
      </Col>
      {draft && <Dialog title={draft.id ? draft.name : 'A new coat'} w={480} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { kids.remove(draft.id); setDraft(null) }}>Left the class</Button>}<Button kind="primary" onPress={save}>Hang it up</Button></>}>
        <Row w="fill" gap={12}>{field('name', 'Child')}{field('care', 'Allergy or care')}</Row><Row w="fill" gap={12}>{field('p1', 'Parent')}{field('t1', 'Number')}</Row><Row w="fill" gap={12}>{field('p2', 'Other parent')}{field('t2', 'Number')}</Row>{field('home', 'Who may collect')}
        <Row gap={6} wrap>{COATS.map(c => <Col key={c} w={30} h={30} radius={15} bg={c} border={draft.coat === c ? 'text' : c} borderW={3} onPress={() => setDraft({ ...draft, coat: c })} label={`Coat ${c}`} />)}</Row></Dialog>}
    </Row>)
}
