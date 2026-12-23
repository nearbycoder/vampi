export const page = { title: 'Petition count', icon: 'pen', about: 'Signatures counted sheet by sheet, and whether they come in fast enough', style: {
  dark: true, colors: { bg: '#d8321f', surface: '#c02616', raised: '#a91f11', line: '#f08c7c', text: '#ffffff', muted: '#ffdcd5', accent: '#ffffff', onAccent: '#b32414', good: '#ffffff', warn: '#ffe08a', bad: '#ffe3dd' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 0, card: 0 }, sizes: { md: 16, sm: 14 } } }
const WHO = [['Nadia Haddad', 'Station steps'], ['Tove Lindahl', 'Saturday market'], ['Emeka Uche', 'School gate'], ['Rosa Pellegrini', 'Bakery counter'], ['Kenji Mori', 'Quay Street, doors']]
const COUNTS = [[32, 2], [48, 1], [19, 0], [50, 4], [41, 0], [27, 1], [50, 2], [36, 0], [44, 3], [23, 0], [50, 1], [38, 2], [47, 0], [31, 1], [50, 5], [42, 0], [29, 1]]
export const samples = { './sheets': COUNTS.map(([names, struck], i) => ({ no: i + 1, who: WHO[i % 5][0], place: WHO[(i * 3) % 5][1], names, struck, day: today(-24 + Math.floor(i * 1.45)) })) }
const day = d => Math.round(Date.parse(d) / 864e5), iso = n => new Date(n * 864e5).toISOString().slice(0, 10), M = 'January February March April May June July August September October November December'.split(' '), long = d => { const [, m, k] = d.split('-').map(Number); return `${k} ${M[m - 1] ?? ''}` }
const sum = (l, f) => l.reduce((n, x) => n + f(x), 0), valid = s => Math.max(0, s.names - s.struck)

export default function Petition() {
  const sheets = useRecords('./sheets', { sort: 'no' }), small = screen.narrow
  const [name, setName] = useSaved('name', 'Keep the night bus to Halvor Hill')
  const [goal, setGoal] = useSaved('goal', 1000)
  const [end, setEnd] = useSaved('end', today(18))
  const [draft, setDraft] = useState(null)
  const [plan, setPlan] = useState(false)
  const total = sum(sheets, valid), struck = sum(sheets, s => s.struck), T = day(today()), E = Math.max(T, day(/^\d{4}-\d\d-\d\d$/.test(end) ? end : today(18))), start = Math.min(T - 7, ...sheets.map(s => day(s.day))), rest = Math.max(0, goal - total)
  const week = sum(sheets.filter(s => day(s.day) > T - 7), valid) / 7, need = rest / Math.max(1, E - T), at = Math.round(total + week * (E - T))
  const verdict = !rest ? 'The goal is reached. Hand it in.' : E === T ? `The last day. ${rest} are missing.` : at >= goal ? `At this pace you are there on ${long(iso(T + Math.ceil(rest / Math.max(.1, week))))}.` : `At this pace you end at ${at}. You need ${Math.ceil(need)} a day, not ${Math.round(week)}.`
  const save = () => {
    const f = { no: Number(draft.no), who: draft.who.trim(), place: draft.place.trim(), names: Number(draft.names), struck: Number(draft.struck || 0) }
    const twin = sheets.find(s => s.no === f.no && s.id !== draft.id)
    if (!(f.no > 0) || !(f.names > 0) || f.no % 1 || f.names % 1) { app.notify('A sheet number and the names on it, in whole numbers'); return }
    if (twin) { app.notify(`Sheet ${f.no} is already counted, from ${twin.who || 'someone'}`); return }
    if (!(f.struck >= 0) || f.struck > f.names) { app.notify('More struck out than names on the sheet'); return }
    if (draft.id) sheets.put(draft.id, f); else sheets.add({ ...f, day: today() }); setDraft(null)
  }
  const blank = () => setDraft({ no: String(Math.max(0, ...sheets.map(s => s.no)) + 1), who: sheets.at(-1)?.who ?? '', place: '', names: '', struck: '' })
  const W = screen.width - (small ? 36 : 96), H = small ? 190 : 230, top = Math.max(goal, total, at) * 1.12, X = d => (d - start) / Math.max(1, E - start) * W, Y = n => H - 26 - n / top * (H - 40)
  let run = 0; const steps = [...sheets].sort((a, b) => day(a.day) - day(b.day)).map(s => { const a = run; run += valid(s); return `H${X(day(s.day)).toFixed(1)}V${Y(run).toFixed(1)}` }).join('')
  const size = small ? Math.min(190, W / Math.max(3, String(total).length) * 2.05) : 330
  return (
    <Col w="fill" minH={screen.height} pad={small ? [18, 18] : [48, 34]} gap={small ? 14 : 10}>
      <Row w="fill" gap={12}><Entry grow lines={small ? 2 : 1} value={name} onChange={setName} label="What it asks for" placeholder="What it asks for" size={small ? 20 : 26} weight={700} /><Button kind="plain" h={44} icon="flag" label="Goal and last day" onPress={() => setPlan(true)} /></Row>
      <Row w="fill" wrap={small} align="end" gap={small ? 10 : 48}>
        <Text font="title" weight={700} size={size} leading={.92} track={-size * .03}>{total}</Text>
        <Col w={small ? '100%' : undefined} grow={!small} gap={12} pad={small ? 0 : [0, 0, 30, 0]}><Text size={small ? 19 : 26} weight={600} leading={1.25}>{verdict}</Text><Text color="muted">{struck} struck out: signed twice, or no address. {sheets.length} sheet{sheets.length === 1 ? '' : 's'} counted.</Text><Button size="lg" kind="primary" icon="plus" onPress={blank}>Count a sheet</Button></Col></Row>
      <Draw w={W} h={H} label="Signatures day by day against the goal">
        <Line x1={0} y1={Y(goal)} x2={W} y2={Y(goal)} stroke="text" strokeW={2} dash={[3, 5]} /><Label x={0} y={Y(goal) - 8} size={14} color="text" weight={600}>Goal {goal}</Label>
        <Path d={`M0 ${Y(0)}${steps}H${X(T)}V${Y(0)}Z`} fill="raised" /><Path d={`M0 ${Y(0)}${steps}H${X(T)}`} stroke="text" strokeW={4} />
        {E > T && rest > 0 && <Line x1={X(T)} y1={Y(total)} x2={W} y2={Y(at)} stroke="text" strokeW={3} dash={[1, 7]} cap="round" />}
        <Line x1={0} y1={Y(0)} x2={W} y2={Y(0)} stroke="text" strokeW={2} /><Label x={0} y={H - 6} size={14} color="muted">{long(iso(start))}</Label>{X(T) > 130 && W - X(T) > 110 && <Label x={X(T)} y={H - 6} size={14} anchor="center" color="text" weight={600}>today</Label>}<Label x={W} y={H - 6} size={14} anchor="end" color="muted">{long(iso(E))}</Label>
      </Draw>
      <Row w="fill" gap={small ? 6 : 8} wrap>{sheets.map(s => <Col key={s.id} w={small ? 52 : 56} h={small ? 58 : 62} gap={0} pad={[7, 5]} bg="#ffffff" justify="between" onPress={() => setDraft({ ...s, no: String(s.no), names: String(s.names), struck: String(s.struck) })} label={`Sheet ${s.no}, ${s.who}, ${valid(s)} names`}><Text size={12} color="#8a3a30">{s.no}</Text><Text font="title" size={24} weight={700} leading={1.1} color="#b32414">{valid(s)}</Text></Col>)}</Row>
      {draft && <Dialog title={draft.id ? `Sheet ${draft.no}` : 'Count a sheet'} w={440} onClose={() => setDraft(null)} actions={<>{draft.id && <Button kind="danger" onPress={() => { sheets.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Col w="fill" gap={12}><Row w="fill" gap={10}>{[['no', 'Sheet'], ['names', 'Names'], ['struck', 'Struck out']].map(([k, l]) => <Col key={k} grow><Field label={l}><Input value={draft[k]} placeholder="0" onChange={v => setDraft({ ...draft, [k]: v })} /></Field></Col>)}</Row>
          <Input w="fill" label="Who collected" placeholder="Who collected" value={draft.who} onChange={v => setDraft({ ...draft, who: v })} /><Input w="fill" label="Where" placeholder="Where" value={draft.place} onChange={v => setDraft({ ...draft, place: v })} /></Col></Dialog>}
      {plan && <Dialog title="Goal and last day" w={400} onClose={() => setPlan(false)} actions={<Button kind="primary" onPress={() => setPlan(false)}>Done</Button>}><Col w="fill" gap={14}><Field label="Signatures needed"><Stepper value={goal} min={50} max={100000} step={50} onChange={setGoal} /></Field><Field label="Handed in on"><Input type="date" value={end} onChange={setEnd} /></Field></Col></Dialog>}
    </Col>)
}
