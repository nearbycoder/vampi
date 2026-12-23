export const page = { title: 'Potluck table', icon: 'utensils', about: 'Who brings what, laid out on one long cloth', style: {
  dark: false, colors: { bg: '#f7f4ee', surface: '#ffffff', raised: '#ece7db', line: '#c9c1b0', text: '#1c2a4a', muted: '#5c6479', accent: '#23408e', onAccent: '#ffffff', bad: '#b8321f' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 18, card: 18 }, sizes: { md: 15, sm: 14 } } }
export const samples = { './dishes': [['Flatbreads, two kinds', 'Bread', 'Shirin', 10, 1], ['Beetroot and dill', 'Salad', 'Pavel', 8, 4], ['Papaya salad', 'Salad', 'Malee', 6, 3], ['Bean stew', 'Main', 'Thandiwe', 12, 0], ['Pierogi', 'Main', 'Agnieszka', 8, 1], ['Baked aubergines', 'Main', 'Elif', 6, 5], ['Plum cake', 'Sweet', 'Jörg', 12, 5], ['Mint tea', 'Drink', 'Youssef', 10, 2]].map(([name, course, who, feeds, tint]) => ({ name, course, who, feeds, tint })) }
// How much of a course one person takes: people try half portions of several things.
const COURSES = [['Bread', .7], ['Salad', .9], ['Main', 1.3], ['Sweet', .9], ['Drink', 1]], TINTS = ['#a4472a', '#e3b563', '#5d8a56', '#c9d27a', '#a22a55', '#6b3f63', '#f0e2c2', '#dd7f3a']

function Plate({ d, r, w, onPress }) {
  const tint = TINTS[d.tint % 8], seed = d.name.length
  return (
    <Col w={w} align="center" gap={6} onPress={onPress} label={`${d.name}, from ${d.who || 'nobody yet'}`} enter="pop">
      <Draw w={r * 2 + 8} h={r * 2 + 10}>
        <Circle cx={r + 4} cy={r + 7} r={r} fill="#1c2a4a" opacity={0.22} /><Circle cx={r + 4} cy={r + 3} r={r} fill={d.who ? '#ffffff' : '#ffffffaa'} stroke={d.who ? '#dfe4ee' : 'bad'} strokeW={d.who ? 1 : 2} dash={d.who ? undefined : [5, 6]} />
        <Circle cx={r + 4} cy={r + 3} r={r * .73} stroke="#dfe4ee" strokeW={1.2} />
        {d.who && (d.course === 'Drink' ? <><Circle cx={r + 4} cy={r + 3} r={r * .56} fill={tint} /><Arc cx={r + 4} cy={r + 3} r={r * .42} from={200} to={270} stroke="#ffffff" strokeW={3} opacity={0.6} /></>
          : d.course === 'Sweet' ? [0, 1, 2, 3, 4].map(i => { const a = i * 60 - 80, k = Math.PI / 180, R = r * .62; return <Path key={i} d={`M${r + 4 + Math.cos((a + 30) * k) * 3} ${r + 3 + Math.sin((a + 30) * k) * 3}L${r + 4 + Math.cos((a + 3) * k) * R} ${r + 3 + Math.sin((a + 3) * k) * R}A${R} ${R} 0 0 1 ${r + 4 + Math.cos((a + 57) * k) * R} ${r + 3 + Math.sin((a + 57) * k) * R}Z`} fill={tint} /> })
          : Array.from({ length: d.course === 'Bread' ? 4 : 13 }, (_, i) => { const a = i * 2.4 + seed, q = d.course === 'Bread' ? r * .3 : r * .13 * Math.sqrt(i + .4); return <Circle key={i} cx={r + 4 + Math.cos(a) * q} cy={r + 3 + Math.sin(a) * q} r={d.course === 'Bread' ? r * .3 : r * .17} fill={d.course === 'Salad' && i % 3 === 0 ? '#5d8a56' : tint} stroke="#ffffff" strokeW={1} opacity={0.95} /> }))}
      </Draw>
      <Col w="hug" maxW={w} pad={[9, 4]} radius={6} bg="surface" align="center" gap={0}><Text weight={800} size={small() ? 13 : 14} leading={1.2} align="center">{d.name}</Text><Text size={13} leading={1.25} color={d.who ? 'muted' : 'bad'} weight={d.who ? 400 : 700}>{d.who || 'Who brings it?'}</Text></Col>
    </Col>)
}
const small = () => screen.narrow

export default function Potluck() {
  const dishes = useRecords('./dishes'), tight = screen.narrow
  const [heads, setHeads] = useSaved('heads', 14)
  const [title, setTitle] = useSaved('title', 'Supper in the yard, Friday at seven')
  const [draft, setDraft] = useState(null)
  const need = share => Math.ceil(heads * share), feeds = c => dishes.filter(d => d.course === c && d.who).reduce((a, d) => a + d.feeds, 0)
  const short = COURSES.filter(([c, s]) => feeds(c) < need(s)), cooks = new Set(dishes.map(d => d.who).filter(Boolean)).size
  const save = () => { if (!draft.name.trim()) { app.notify('What is the dish?'); return } const { id, ...f } = draft; id ? dishes.put(id, f) : dishes.add(f); setDraft(null) }
  const fresh = course => setDraft({ name: '', course, who: '', feeds: 8, tint: dishes.length % 8 })
  const cloth = (w, h) => <Draw x={0} y={0} w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill="#dfe7f7" /><Path d={Array.from({ length: Math.ceil(w / 36) }, (_, i) => `M${i * 36} 0V${h}`).join('')} stroke="#2f56b8" strokeW={18} cap="butt" opacity={0.28} /><Path d={Array.from({ length: Math.ceil(h / 36) }, (_, i) => `M0 ${i * 36}H${w}`).join('')} stroke="#2f56b8" strokeW={18} cap="butt" opacity={0.28} /></Draw>
  const W = screen.width, col = Math.floor((W - 60) / 5), most = Math.max(2, ...COURSES.map(([c]) => dishes.filter(d => d.course === c).length)), high = Math.max(screen.height - 238, most * 178 + 90)
  const tally = ([c, s]) => { const f = feeds(c), n = need(s), ok = f >= n; return <Col key={c} gap={3} w={tight ? 'fill' : col} pad={tight ? 0 : [10, 0]}><Row w="fill"><Text grow size={18} weight={800}>{c}</Text><Icon name={ok ? 'check' : 'alert'} size={17} color={ok ? 'accent' : 'bad'} /></Row><Text color={ok ? 'muted' : 'bad'}>{ok ? `Enough for ${f}` : `${n - f} ${n - f === 1 ? 'portion' : 'portions'} short`}</Text></Col> }
  return (
    <Col w="fill" minH={screen.height} gap={tight ? 18 : 24} pad={[tight ? 20 : 30, 0, 0, 0]}>
      <Row w="fill" gap={20} wrap={tight} align="center" pad={[tight ? 16 : 40, 0]}>
        <Col grow gap={0} minW={tight ? 340 : 0}><Entry w="fill" value={title} onChange={setTitle} label="What it is" size={tight ? 21 : 30} weight={800} /><Text color="muted">{cooks} {cooks === 1 ? 'person brings' : 'people bring'} something. {short.length ? `Short of ${short.map(([c]) => c.toLowerCase()).join(', ')}.` : 'There is enough of everything.'}</Text></Col>
        <Row gap={10}><Text weight={700}>At the table</Text><Stepper value={heads} min={1} max={200} onChange={setHeads} /></Row>
      </Row>
      {tight ? COURSES.map(c => { const l = dishes.filter(d => d.course === c[0]), h = Math.ceil((l.length + 1) / 2) * 176 + 20; return (
        <Col key={c[0]} w="fill" gap={8}><Col w="fill" pad={[16, 0]}>{tally(c)}</Col><Stack w={W} h={h}>{cloth(W, h)}<Row w="fill" wrap gap={10} pad={[12, 14]} align="start">{l.map(d => <Plate key={d.id} d={d} r={48} w={Math.floor((W - 34) / 2)} onPress={() => setDraft(d)} />)}<Col w={Math.floor((W - 34) / 2)} h={120} align="center" justify="center"><Button kind="primary" icon="plus" onPress={() => fresh(c[0])}>Bring one</Button></Col></Row></Stack></Col>) })
        : <><Row pad={[30, 0]} gap={0} w="fill">{COURSES.map(tally)}</Row>
          <Stack w={W} h={high}>{cloth(W, high)}<Row w="fill" pad={[30, 20]} gap={0} align="start">{COURSES.map(([c]) => <Col key={c} w={col} align="center" gap={16}>{dishes.filter(d => d.course === c).map(d => <Plate key={d.id} d={d} r={52} w={col - 14} onPress={() => setDraft(d)} />)}<Button kind="primary" icon="plus" onPress={() => fresh(c)}>Bring {c === 'Drink' ? 'a drink' : c.toLowerCase()}</Button></Col>)}</Row></Stack></>}
      {draft && <Dialog title={draft.id ? 'Change this dish' : `Something for ${draft.course.toLowerCase()}`} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { dishes.remove(draft.id); setDraft(null) }}>Clear the plate</Button>}<Button kind="primary" onPress={save}>Set it down</Button></>}>
        <Field label="Dish" value={draft.name} onChange={name => setDraft({ ...draft, name })} focus /><Field label="Who brings it" help="Leave empty to ask for it" value={draft.who} onChange={who => setDraft({ ...draft, who })} />
        <Row w="fill" gap={20}><Field w={130} label="Feeds"><Stepper value={draft.feeds} min={1} max={60} onChange={feeds => setDraft({ ...draft, feeds })} /></Field><Field grow label="Colour"><Row gap={6} wrap>{TINTS.map((c, i) => <Col key={c} w={24} h={24} radius={12} bg={c} border={draft.tint === i ? 'text' : c} borderW={3} onPress={() => setDraft({ ...draft, tint: i })} label={`Colour ${i + 1}`} />)}</Row></Field></Row></Dialog>}
    </Col>)
}
