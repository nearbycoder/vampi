export const page = { title: 'Shadow board', icon: 'hammer', about: 'The street’s shared tools; an empty outline is a tool at work', style: {
  dark: true, colors: { bg: '#1f5a5c', surface: '#184a4c', raised: '#2a6b6d', line: '#4a8587', text: '#fbf5e4', muted: '#b5d0cb', accent: '#ffc53d', onAccent: '#1c2b2b', bad: '#ffb09a' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 4, card: 6 }, sizes: { xs: 14, sm: 16, md: 18, lg: 20 } } }
// Outlines on a square of 100, hung from the top.
const SHAPES = {
  Hammer: 'M28 10H66Q76 11 80 24H66V30H56V94H44V30H36L22 20Q22 11 28 10Z', Spade: 'M34 4H66V11H54V50H70V74Q68 90 50 97Q32 90 30 74V50H46V11H34Z', Drill: 'M12 22H60V30H72V35H92V39H72V44H60V50H42L48 86H24L20 50H12Z', Ladder: 'M26 3H35V14H65V3H74V97H65V88H35V97H26ZM35 23V36H65V23ZM35 45V58H65V45ZM35 67V79H65V67Z',
  Saw: 'M40 6H64V30Q64 34 60 36L56 96L50 92L48 96L46 88L44 92L42 82L40 86L38 36Q36 32 40 6ZM47 13V26H57V13Z', Shears: 'M46 4L52 40L58 4L62 6L58 48L62 56Q76 62 74 78Q70 94 60 90Q52 84 54 62L52 58L50 62Q52 84 44 90Q34 94 30 78Q28 62 42 56L46 48L42 6ZM61 66Q58 76 62 82Q68 80 66 70ZM43 66Q46 76 42 82Q36 80 38 70Z', Level: 'M6 38H94V62H6ZM40 44V56H60V44ZM14 46V54H24V46ZM76 46V54H86V46Z',
  Wrench: 'M36 6L44 12V24L50 28L56 24V12L64 6Q76 18 66 34L58 40V94Q50 100 42 94V40L34 34Q24 18 36 6Z', Hose: 'M50 8A40 40 0 1 1 49.9 8ZM50 32A16 16 0 1 0 50.1 32ZM74 74L92 92L86 97L68 80Z', Barrow: 'M4 26H12L20 34H88L74 66H60L68 88H60L50 66H38A12 12 0 1 1 28 60L22 44L4 30Z', Tent: 'M50 10L94 88H60L50 60L40 88H6Z', Broom: 'M46 3H54V58H64L76 96H24L36 58H46Z' }
const TOP = { Drill: 19, Level: 35, Barrow: 27, Hammer: 7, Tent: 8 } // where the nail is
export const samples = { './tools': [['Hammer', 'Hammer', 'No 4', 'Lwazi', 2], ['Long ladder', 'Ladder', 'the street', 'Oksana', -1], ['Hedge shears', 'Shears', 'No 11', '', 0], ['Cordless drill', 'Drill', 'No 7', 'Benedikt', 1], ['Spade', 'Spade', 'No 2', '', 0], ['Panel saw', 'Saw', 'No 7', '', 0], ['Spirit level', 'Level', 'No 19', '', 0], ['Pipe wrench', 'Wrench', 'No 4', 'Paloma', 5], ['Garden hose', 'Hose', 'the street', '', 0], ['Wheelbarrow', 'Barrow', 'No 11', 'Idris', 0], ['Party tent', 'Tent', 'the street', '', 0], ['Yard broom', 'Broom', 'No 2', '', 0]].map(([name, shape, owner, who, days]) => ({ name, shape, owner, who, until: who ? today(days) : '', next: name === 'Long ladder' ? 'Farouk' : '', lent: name.length % 9 + 2 })) }
const left = d => Math.round((Date.parse(d) - Date.parse(today())) / 864e5), due = n => (n < 0 ? `${-n} ${n === -1 ? 'day' : 'days'} late` : n === 0 ? 'back tonight' : n === 1 ? 'back tomorrow' : `back in ${n} days`)

export default function Board() {
  const tools = useRecords('./tools'), small = screen.narrow
  const [on, setOn] = useState('s2')
  const [who, setWho] = useState('')
  const [days, setDays] = useState(3)
  const [draft, setDraft] = useState(null)
  const t = tools.get(on), cols = small ? 3 : 4, W = small ? screen.width - 24 : Math.min(800, screen.width - 440), cw = Math.floor((W - 16) / cols), s = small ? 74 : Math.min(118, (screen.height - 80) / Math.max(3, Math.ceil(tools.length / cols)) - 70)
  const rows = Math.max(3, Math.ceil(tools.length / cols)), ch = s + (small ? 62 : 68), H = rows * ch + 24, away = tools.filter(x => x.who)
  const lend = () => { if (!who.trim()) { app.notify('Who takes it?'); return } tools.put(t.id, { who: who.trim(), until: today(days), next: t.next === who.trim() ? '' : t.next, lent: t.lent + 1 }); setWho('') }
  const home = () => { tools.put(t.id, { who: '', until: '' }); if (t.next) { setWho(t.next); app.notify(`${t.next} is waiting for it`) } }
  const save = () => { if (!draft.name.trim()) { app.notify('What is it called?'); return } const { id, ...f } = draft; setOn(id ? (tools.put(id, f), id) : tools.add(f)); setDraft(null) }
  const board = (
    <Stack w={W} h={H} radius={6} bg="#d9b98a" shadow={{ y: 10, blur: 24, color: '#00000055' }}>
      <Draw x={0} y={0} w={W} h={H}><Path d={Array.from({ length: Math.floor(H / 26) }, (_, r) => Array.from({ length: Math.floor(W / 26) }, (_, c) => `M${13 + c * 26} ${13 + r * 26}h.1`).join('')).join('')} stroke="#a98757" strokeW={5} /></Draw>
      {tools.map((x, i) => { const l = x.who ? left(x.until) : 0; return (
        <Col key={x.id} x={8 + i % cols * cw} y={14 + Math.floor(i / cols) * ch} w={cw} h={ch} align="center" gap={2} onPress={() => setOn(x.id)} label={`${x.name}${x.who ? `, with ${x.who}` : ', on the board'}`}>
          <Draw w={s} h={s} view={[100, 100]}><Path d={SHAPES[x.shape]} fill={x.who ? '#f3dfbb' : '#1f5a5c'} stroke={x.who ? (l < 0 ? '#b3361f' : '#7b5a2c') : '#1f5a5c'} strokeW={x.who ? 2 : 1} dash={x.who ? [3, 4] : undefined} motion="smooth" />{!x.who && <Path d={`M45 ${(TOP[x.shape] ?? 0) + 5}q5 -8 10 0`} stroke="#5b3d1a" strokeW={3} />}</Draw>
          <Col w="hug" maxW={cw - 6} pad={[8, 1]} radius={3} bg={x.id === on ? '#ffc53d' : '#f3dfbb'} align="center" gap={0}><Text size={small ? 15 : 18} weight={600} color="#2b2415" leading={1.15} lines={1}>{x.name}</Text><Text size={small ? 14 : 15} color={l < 0 ? '#a02c17' : '#5b4522'} leading={1.15} lines={1}>{x.who || 'free'}</Text></Col>
        </Col>) })}
    </Stack>)
  const card = (
    <Col w={small ? 'fill' : 340} gap={small ? 18 : 26}>
      <Col gap={0}><Text size={small ? 30 : 38} weight={700} leading={1}>{away.length ? `${away.length} of ${tools.length} are out` : 'Everything hangs in place'}</Text>{away.filter(x => left(x.until) < 0).map(x => <Text key={x.id} color="bad">{x.who} is late with the {x.name.toLowerCase()}</Text>)}</Col>
      {t && <Col w="fill" gap={14} pad={[0, 18]} border="line" borders="tb">
        <Row w="fill" align="start"><Col grow gap={0}><Text size={28} weight={700} leading={1.05}>{t.name}</Text><Text color="muted">Belongs to {t.owner || 'someone'}, lent {t.lent} times</Text></Col><Button kind="quiet" icon="edit" label="Change tool" onPress={() => setDraft(t)} /></Row>
        {t.who ? <><Text size={22} leading={1.15}>With <Text weight={700}>{t.who}</Text>, <Text color={left(t.until) < 0 ? 'bad' : 'text'}>{due(left(t.until))}</Text>.{t.next ? ` ${t.next} is next.` : ''}</Text>
          <Button wide size="lg" kind="primary" icon="check" onPress={home}>Hang it back</Button><Row w="fill" gap={8}><Button grow onPress={() => tools.put(t.id, { until: today(Math.max(0, left(t.until)) + 3) })}>Three more days</Button>{t.next && <Button grow onPress={() => tools.put(t.id, { next: '' })}>Drop {t.next}</Button>}</Row>
          {!t.next && <Input placeholder="Who is next?" value={who} onChange={setWho} onEnter={() => { if (who.trim()) tools.put(t.id, { next: who.trim() }); setWho('') }} />}</>
          : <><Input placeholder="Who takes it?" value={who} onChange={setWho} onEnter={lend} /><Row w="fill"><Text grow>For how many days</Text><Stepper value={days} min={1} max={30} onChange={setDays} /></Row><Button wide size="lg" kind="primary" onPress={lend}>Take it off the hook</Button></>}
      </Col>}
      <Button kind="outline" icon="plus" onPress={() => setDraft({ name: '', shape: 'Hammer', owner: '', who: '', until: '', next: '', lent: 0 })}>Share another tool</Button>
    </Col>)
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" align={small ? 'start' : 'center'} gap={small ? 22 : 56} pad={small ? [12, 14] : 32}>{board}{card}
      {draft && <Dialog title={draft.id ? 'Change this tool' : 'A tool for the street'} w={500} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { tools.remove(draft.id); setDraft(null) }}>Take off the board</Button>}<Button kind="primary" onPress={save}>Paint its outline</Button></>}>
        <Row w="fill" gap={12}><Field grow label="Name" value={draft.name} onChange={name => setDraft({ ...draft, name })} focus /><Field w={130} label="Belongs to" value={draft.owner} onChange={owner => setDraft({ ...draft, owner })} /></Row>
        <Grid cols={6} gap={6}>{Object.entries(SHAPES).map(([k, d]) => <Col key={k} align="center" pad={6} radius={4} bg={draft.shape === k ? 'accent' : 'raised'} onPress={() => setDraft({ ...draft, shape: k })} label={k}><Draw w={38} h={38} view={[100, 100]}><Path d={d} fill={draft.shape === k ? 'onAccent' : 'text'} /></Draw></Col>)}</Grid></Dialog>}
    </Row>)
}
