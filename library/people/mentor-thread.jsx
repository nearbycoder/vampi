export const page = { title: 'Mentor thread', icon: 'graduation', about: 'Talks with someone you help along, and what each promised' }
export const samples = { './talks': [
  [-98, 'First coffee', 2, 'Wants to move from the shop floor to planning, and has told nobody yet.', [['Send her the job profile', 'me', 1], ['Write down a week of tasks', 'her', 1]]],
  [-77, 'The week on paper', 3, 'Half her week is already planning. She was surprised.', [['Talk to Henrike about shadowing', 'me', 1], ['Tell her manager', 'her', 1]]],
  [-49, 'After the no', 1, 'The first application was turned down. We read the letter twice and it says less than it seemed to.', [['Find the course dates', 'me', 1], ['Ask for ten minutes of feedback', 'her', 1]]],
  [-28, 'Shadowing, day two', 4, 'She corrected a rota in front of everyone and it held.', [['Introduce her to Obinna', 'me', 0], ['Draft the spring plan', 'her', 1]]],
  [-6, 'The spring plan', 4, 'The draft is good. The second page needs a number in every line.', [['Read the second draft', 'me', 0], ['Costs for line 4 to 9', 'her', 0], ['Apply again in January', 'her', 0]]],
].map(([d, title, ease, words, promises]) => ({ day: today(d), title, ease, words, promises: promises.map(([what, by, done]) => ({ what, by, done: !!done })) })) }
const M = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), nice = d => `${Number(d.slice(8))} ${M[Number(d.slice(5, 7)) - 1]}`
const ago = d => { const n = Math.round((Date.parse(today()) - Date.parse(d)) / 864e5); return n < 1 ? 'today' : n < 14 ? `${n} ${n === 1 ? 'day' : 'days'} ago` : `${Math.round(n / 7)} weeks ago` }
const EASE = ['', 'Stuck', 'Unsure', 'Steady', 'Climbing', 'Flying']

export default function Mentor() {
  const talks = useRecords('./talks', { sort: 'day' }), small = screen.narrow
  const [name, setName] = useSaved('name', 'Thandeka')
  const [on, setOn] = useState(null)
  const [what, setWhat] = useState('')
  const [by, setBy] = useState('me')
  const t = talks.get(on) ?? talks.at(-1), k = talks.findIndex(x => x.id === t?.id), open = talks.flatMap(x => x.promises.filter(p => !p.done)), due = open.filter(p => p.by === 'me').length
  const set = f => talks.put(t.id, f), mark = (x, i) => talks.put(x.id, { promises: x.promises.map((p, n) => (n === i ? { ...p, done: !p.done } : p)) })
  const add = () => { if (what.trim() && t) set({ promises: [...t.promises, { what: what.trim(), by, done: false }] }); setWhat('') }
  const fresh = () => setOn(talks.add({ day: today(), title: 'Untitled talk', ease: 3, words: '', promises: [] }))
  const H = small ? 190 : 260, first = talks.length ? Date.parse(talks[0].day) : 0, span = Math.max(864e5 * 7, Date.parse(today()) - first)
  const at = (x, w) => [30 + (Date.parse(x.day) - first) / span * (w - 60 - (small ? 10 : 40)), H - 44 - (x.ease - 1) / 4 * (H - 96)]
  const line = w => talks.map((x, i) => { const [a, b] = at(x, w); if (!i) return `M${a} ${b}`; const [c, d] = at(talks[i - 1], w), m = (a + c) / 2; return `C${m} ${d} ${m} ${b} ${a} ${b}` }).join('')
  const side = who => { const l = t.promises.map((p, i) => ({ ...p, i })).filter(p => p.by === who); return (
    <Col grow w={small ? '100%' : undefined} gap={4}><Text weight={600} color="muted">{who === 'me' ? 'You will' : `${name} will`}</Text>
      {l.map(p => <Check key={p.i} round checked={p.done} onChange={() => mark(t, p.i)} label={p.what}><Text grow size={16} color={p.done ? 'muted' : 'text'} strike={p.done}>{p.what}</Text></Check>)}{!l.length && <Text color="muted" size="sm">Nothing this time</Text>}</Col>) }
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Col w="fill" bg="surface" pad={[small ? 22 : 36, 0, 0, 0]} gap={small ? 6 : 0}>
        <Row w="fill" pad={[small ? 18 : 48, 0]} align="end" wrap={small} gap={12}><Col grow gap={0} minW={small ? 300 : 0}><Entry w="fill" value={name} onChange={setName} label="Whom you mentor" size={small ? 32 : 44} weight={600} /><Text color="muted" size={16}>{talks.length} talks{talks.length ? `, the last ${ago(talks.at(-1).day)}` : ''}. {due ? `You owe ${due} ${due === 1 ? 'thing' : 'things'}.` : 'You owe nothing.'}</Text></Col><Button kind="primary" size="lg" icon="plus" onPress={fresh}>New talk</Button></Row>
        <Stack w="fill" h={H}>
          <Draw x={0} y={0} w={screen.width} h={H}>{(() => { const w = screen.width; return <>
            {[1, 3, 5].map(e => { const y = H - 44 - (e - 1) / 4 * (H - 96); return <Line key={e} x1={0} x2={w} y1={y} y2={y} stroke="line" strokeW={1} dash={[2, 6]} /> })}
            <Path d={line(w)} stroke="accent" strokeW={3} />{talks.map(x => { const [a, b] = at(x, w), left = x.promises.filter(p => !p.done).length, now = x.id === t?.id; return <Fragment key={x.id}><Line x1={a} x2={a} y1={b} y2={H} stroke={now ? 'accent' : 'line'} strokeW={now ? 2 : 1} /><Circle cx={a} cy={b} r={now ? 13 : 9} fill={left ? 'surface' : 'accent'} stroke="accent" strokeW={3} motion="smooth" />{left > 0 && <Label x={a} y={b} anchor="center" base="middle" size={now ? 14 : 11} weight={700}>{left}</Label>}</Fragment> })}
          </> })()}</Draw>
          {talks.map(x => { const [a, b] = at(x, screen.width); return <Col key={x.id} x={a - 24} y={b - 24} w={48} h={48} onPress={() => setOn(x.id)} label={`${x.title}, ${nice(x.day)}`} tip={x.title} /> })}
          {!small && <><Text x={14} y={42} size="sm" color="muted">Flying</Text><Text x={14} y={H - 64} size="sm" color="muted">Stuck</Text></>}
        </Stack>
      </Col>
      {t ? <Row w="fill" wrap={small} gap={small ? 24 : 72} align="start" pad={small ? [18, 24] : [48, 36]}>
        <Col w={small ? '100%' : 460} gap={12}>
          <Row w="fill" gap={4}><Text color="muted" grow>{nice(t.day)}, talk {k + 1} of {talks.length}</Text><Button kind="quiet" icon="chevron-left" label="The talk before" off={k < 1} onPress={() => setOn(talks[k - 1].id)} /><Button kind="quiet" icon="chevron-right" label="The next talk" off={k >= talks.length - 1} onPress={() => setOn(talks[k + 1].id)} /></Row>
          <Entry w="fill" value={t.title} onChange={title => set({ title })} label="Title of the talk" size={26} weight={600} />
          <Entry w="fill" lines={small ? 4 : 5} value={t.words} onChange={words => set({ words })} placeholder="What was said, and what was meant" size={17} />
          <Row gap={6} wrap>{[1, 2, 3, 4, 5].map(e => <Row key={e} h={small ? 42 : 34} pad={[12, 0]} radius="control" border={t.ease === e ? 'accent' : 'line'} bg={t.ease === e ? 'accent' : undefined} onPress={() => set({ ease: e })}><Text size="sm" weight={500} color={t.ease === e ? 'onAccent' : 'text'}>{EASE[e]}</Text></Row>)}</Row>
        </Col>
        <Col grow w={small ? '100%' : undefined} gap={24}><Row w="fill" gap={small ? 20 : 40} wrap={small} align="start">{side('me')}{side('her')}</Row>
          <Row w="fill" gap={8} wrap={small}><Input grow placeholder="A new promise" value={what} onChange={setWhat} onEnter={add} /><Choice options={[{ value: 'me', label: 'You' }, { value: 'her', label: name.slice(0, 10) || 'They' }]} value={by} onChange={setBy} /></Row>
          {open.length > t.promises.filter(p => !p.done).length && <Col w="fill" gap={4} pad={[0, 16, 0, 0]} border="line" borders="t"><Text weight={600} color="muted">Still open from before</Text>{talks.filter(x => x.id !== t.id).flatMap(x => x.promises.map((p, i) => !p.done && <Check key={x.id + i} round checked={false} onChange={() => mark(x, i)} label={p.what}><Text>{p.what} <Text color="muted">{p.by === 'me' ? 'you' : name}, {nice(x.day)}</Text></Text></Check>))}</Col>}
          <Button kind="quiet" icon="trash" onPress={() => { talks.remove(t.id); setOn(null) }}>Remove this talk</Button></Col>
      </Row> : <Empty icon="message" title="No talks yet">Begin with the first coffee.</Empty>}
    </Col>)
}
