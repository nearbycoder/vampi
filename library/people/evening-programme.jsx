export const page = { title: 'Evening programme', icon: 'book', about: 'A printed programme that keeps its own time', style: {
  dark: false, colors: { bg: '#f3c9c6', surface: '#fdf6f1', raised: '#f3e2da', line: '#d7b3a9', text: '#1d1416', muted: '#77595a', accent: '#1d1416', onAccent: '#fdf6f1', bad: '#a32a2a' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 }, sizes: { md: 16, sm: 15 } } }
export const samples = { './items': [['Welcome', 'Mariam Osei, chair', 5], ['Three songs from the north', 'The Lantern Choir', 14], ['Reading, “The Ferryman”', 'Anselm Brook', 10], ['Cello suite, two movements', 'Yuna Park', 16], ['Interval', 'Wine and apple juice in the hall', 20], ['Young strings', 'Pupils of the Saturday school', 12], ['Talk: how the mill was saved', 'Lars Eriksen', 15], ['Everyone sings', 'Words on the back page', 6]].map(([what, who, long], i) => ({ what, who, long, at: i })) }
const clock = m => `${Math.floor(m / 60) % 24}:${String(Math.round(m) % 60).padStart(2, '0')}`

export default function Programme() {
  const items = useRecords('./items', { sort: 'at' }), small = screen.narrow
  const [title, setTitle] = useSaved('title', 'An Evening at the Mill')
  const [begin, setBegin] = useSaved('begin', 19 * 60 + 30)
  const [gap, setGap] = useSaved('gap', 2)
  const [now1, setNow1] = useSaved('live', null) // { id, at }: what is on stage, and the minute it began
  const [draft, setDraft] = useState(null)
  // Times follow from the start. Once the evening runs, what is still to come follows from what is on.
  const plan = []; let t = begin; for (const i of items) { plan.push(t); t += i.long + gap }
  const end = t - (items.length ? gap : 0), k = now1 ? items.findIndex(i => i.id === now1.id) : -1, off = k >= 0 ? now1.at - plan[k] : 0
  const d = new Date(useNow(20000)), minute = d.getHours() * 60 + d.getMinutes()
  const go = by => { const i = items[k + by]; if (!i) { setNow1(null); return } const ran = k >= 0 ? now1.at + items[k].long + gap : begin; setNow1({ id: i.id, at: by > 0 && k >= 0 ? ran : by < 0 ? plan[k + by] : begin }) }
  const late = n => setNow1({ ...now1, at: now1.at + n })
  const move = (i, by) => { const j = items[items.indexOf(i) + by]; if (j) { items.put(i.id, { at: j.at }); items.put(j.id, { at: i.at }) } }
  const save = () => { if (!draft.what.trim()) { app.notify('What happens on stage?'); return } const { id, ...f } = draft; id ? items.put(id, f) : items.add({ ...f, at: (items.at(-1)?.at ?? 0) + 1 }); setDraft(null) }
  const W = small ? screen.width - 28 : 470, H = small ? undefined : Math.max(700, items.length * 68 + 120)
  const cover = (
    <Col w={W} h={H} bg="text" pad={small ? 26 : 44} gap={20}>
      <Draw w={small ? 120 : 190} h={small ? 120 : 190} view={[190, 190]}>
        {Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + .2, p = (r, b) => `${95 + Math.cos(a + b) * r} ${95 + Math.sin(a + b) * r}`; return <Fragment key={i}><Path d={`M${p(26, 0)}L${p(92, -.17)}L${p(92, .17)}Z`} fill="bg" /><Line x1={95} y1={95} x2={95 + Math.cos(a) * 80} y2={95 + Math.sin(a) * 80} stroke="bg" strokeW={3} /></Fragment> })}<Circle cx={95} cy={95} r={17} fill="text" stroke="bg" strokeW={4} />
      </Draw>
      <Entry lines={small ? 2 : 4} w="fill" value={title} onChange={setTitle} label="Title of the evening" font="title" size={small ? 40 : 60} weight={700} color="surface" />
      {!small && <Space />}
      {now1 && k >= 0 ? <Col w="fill" gap={12}>
        <Text color="bg" italic size={18}>On stage now</Text><Text font="title" size={30} weight={700} color="surface" leading={1.1}>{items[k].what}</Text>
        <Text color="bg">{off === 0 ? 'Running to time' : off > 0 ? `${off} minutes behind` : `${-off} minutes ahead`}, over at {clock(end + off)}</Text>
        <Row gap={8} wrap>{[['Next', () => go(1), 1], ['Back', () => go(-1)], ['+1 min', () => late(1)], ['−1 min', () => late(-1)]].map(([l, f, main]) => <Row key={l} h={44} pad={[16, 0]} bg={main ? 'bg' : undefined} border="bg" onPress={f} label={l}><Text weight={600} color={main ? 'text' : 'bg'}>{l}</Text></Row>)}</Row></Col>
        : <Col w="fill" gap={14}><Row w="fill" gap={26}><Col gap={0}><Text color="bg" italic>Doors close</Text><Text font="title" size={34} weight={700} color="surface">{clock(begin)}</Text></Col><Col gap={0}><Text color="bg" italic>Home by</Text><Text font="title" size={34} weight={700} color="surface">{clock(end)}</Text></Col></Row>
          <Row gap={8} wrap><Row h={44} pad={[18, 0]} bg="bg" onPress={items.length ? () => go(1) : undefined} label="Raise the curtain"><Text weight={600} color="text">Raise the curtain</Text></Row><Row h={44} gap={0} border="bg">{[-5, 5].map(n => <Row key={n} h={42} pad={[12, 0]} onPress={() => setBegin(Math.max(0, Math.min(1435, begin + n)))} label={`Start ${n} minutes`}><Text color="bg" weight={600}>{n > 0 ? '+5' : '−5'}</Text></Row>)}</Row></Row></Col>}
    </Col>)
  const inside = (
    <Col w={W} minH={H} bg="surface" pad={small ? 24 : [44, 40]} gap={0}>
      {items.map((i, n) => { const done = k >= 0 && n < k, on = n === k, pause = /interval|break|pause/i.test(i.what); return (
        <Row key={i.id} w="fill" gap={18} align="start" pad={[0, 10]} opacity={done ? 0.45 : 1} border="line" borders={pause ? 'tb' : ''} borderW={pause ? 1 : 0} bg={on ? 'raised' : undefined} onPress={() => setDraft(i)} label={`${i.what}, ${clock(plan[n] + (n >= k && k >= 0 ? off : 0))}`} hover={{ bg: 'raised' }}>
          <Text w={58} font="title" size={20} weight={700} leading={1.3} align="end">{clock(plan[n] + (k >= 0 && n >= k ? off : 0))}</Text>
          <Col grow gap={0}><Text font={pause ? 'body' : 'title'} italic={pause} size={20} weight={pause ? 400 : 700} leading={1.25}>{i.what}</Text><Text italic color="muted">{i.who}</Text></Col><Text color="muted" size="sm">{i.long}′</Text>
        </Row>) })}
      {!items.length && <Text italic>The page is blank. Add the first turn.</Text>}
      <Space /><Row w="fill" gap={12} pad={[0, 16, 0, 0]}><Button kind="primary" icon="plus" onPress={() => setDraft({ what: '', who: '', long: 10 })}>Add a turn</Button><Text grow align="end" color="muted" italic>Minutes between</Text><Stepper value={gap} max={15} onChange={setGap} /></Row>
      <Text size="sm" color="muted" italic>{minute >= begin && minute <= end && k < 0 ? 'By the clock, this should have begun.' : `${items.reduce((a, i) => a + i.long, 0)} minutes of programme`}</Text>
    </Col>)
  const Fold = small ? Col : Row, dn = draft && items.find(i => i.id === draft.id)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" pad={small ? 14 : 36}>
      <Fold w="hug" gap={0} align="stretch" shadow={{ y: 18, blur: 40, color: '#7a3a3a55' }}>{cover}{inside}</Fold>
      {draft && <Dialog title={draft.id ? 'Change this turn' : 'A new turn'} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { items.remove(draft.id); if (now1?.id === draft.id) setNow1(null); setDraft(null) }}>Cut</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="What" value={draft.what} onChange={what => setDraft({ ...draft, what })} focus /><Field label="Who" value={draft.who} onChange={who => setDraft({ ...draft, who })} />
        <Row w="fill" gap={12} align="end"><Field w={150} label="Minutes"><Stepper value={draft.long} min={1} max={180} onChange={long => setDraft({ ...draft, long })} /></Field>{dn && <><Button icon="arrow-up" label="Earlier" onPress={() => move(dn, -1)} /><Button icon="arrow-down" label="Later" onPress={() => move(dn, 1)} /></>}</Row></Dialog>}
    </Col>)
}
