export const page = { title: 'Spool queue', icon: 'layers', about: 'Prints waiting, and whether the filament will last', style: {
  dark: false, colors: { bg: '#fbfbfa', surface: '#ffffff', raised: '#efefec', line: '#dcdcd6', text: '#17181a', muted: '#6a6c70', accent: '#ff5a1f', onAccent: '#210a00', bad: '#c7301a' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 10, card: 14 } } }
const RHO = { PLA: 1.24, PETG: 1.27, ABS: 1.04, TPU: 1.21 }
// Metres of 1.75 mm filament in so many grams.
const metres = (g, k) => g / (RHO[k] ?? 1.24) / (Math.PI * .0875 ** 2) / 100
export const samples = {
  './spools': [{ name: 'Orange', kind: 'PLA', ink: '#ff5a1f', left: 640 }, { name: 'Graphite', kind: 'PETG', ink: '#3b3f45', left: 185 }, { name: 'Bone', kind: 'PLA', ink: '#e2d6b8', left: 920 }, { name: 'Sea', kind: 'TPU', ink: '#1f8a94', left: 310 }],
  './prints': [{ name: 'Hose bracket, 4 off', g: 96, h: 5.5, spool: 's2', no: 1 }, { name: 'Lamp shade', g: 212, h: 14, spool: 's3', no: 2 }, { name: 'Drawer runners', g: 118, h: 7, spool: 's2', no: 3 }, { name: 'Bike bell gasket', g: 14, h: 1.2, spool: 's4', no: 4 }, { name: 'Fan duct', g: 74, h: 4.5, spool: 's1', no: 5 }],
}
function Spool({ s, need, size }) {
  const c = size / 2, R = c - 4, hub = R * .36,
    r = g => Math.sqrt(hub * hub + (R * R * .86 - hub * hub) * Math.min(1, Math.max(0, g) / 1000)),
    full = r(s.left), rest = r(s.left - need)
  return (
    <Draw w={size} h={size} label={`${s.name}, ${s.left} grams left`}>
      <Circle cx={c} cy={c} r={R} fill="#e9e9e5" stroke="#d2d2cb" strokeW={1.5} /><Circle cx={c} cy={c} r={full} fill={s.ink} />
      {need > 0 && <Circle cx={c} cy={c} r={(full + rest) / 2} stroke="#ffffff" strokeW={Math.max(1, full - rest)} opacity={.55} />}
      {Array.from({ length: Math.floor((full - hub) / 7) }, (_, i) => <Circle key={i} cx={c} cy={c} r={hub + 5 + i * 7} stroke="#000000" strokeW={1} opacity={.12} />)}
      <Circle cx={c} cy={c} r={hub} fill="#fbfbfa" stroke="#d2d2cb" strokeW={1.5} /><Circle cx={c} cy={c} r={hub * .45} fill="#d2d2cb" />
      {[0, 60, 120, 180, 240, 300].map(a => <Circle key={a} cx={c + Math.cos(a / 57.3) * R * .94} cy={c + Math.sin(a / 57.3) * R * .94} r={2.5} fill="#bdbdb5" />)}
    </Draw>
  )
}
const KINDS = Object.keys(RHO),
  INKS = ['#2f6fd0', '#c9302c', '#2e9b5b', '#8a5bc7', '#f0b429', '#1b1c1e']
const clock = (ms, day) => { const d = new Date(ms), t = d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' }); return day ? `${d.toLocaleDateString('en-GB', { weekday: 'short' })} ${t}` : t }

export default function SpoolQueue() {
  const spools = useRecords('./spools'), stored = useRecords('./prints'),
    prints = [...stored].sort((a, b) => a.no - b.no), n = screen.narrow,
    time = useNow(60000), [draft, setDraft] = useState(null)
  let t = time; const used = {}, plan = prints.map(p => { const s = spools.get(p.spool), before = used[p.spool] ?? 0; used[p.spool] = before + p.g; const from = t; t += p.h * 3600000; return { ...p, s, from, to: t, short: s ? Math.max(0, before + p.g - s.left) : p.g } })
  const total = prints.reduce((s, p) => s + p.h, 0), first = plan.find(p => p.short > 0),
    size = n ? (screen.width - 48) / 2 : Math.min(258, (screen.width - 96 - 72) / 4)
  const done = p => { const s = spools.get(p.spool); if (s) spools.put(s.id, { left: Math.max(0, s.left - p.g) }); stored.remove(p.id) }
  const up = p => { const i = plan.findIndex(x => x.id === p.id), o = plan[i - 1]; if (o) { stored.put(p.id, { no: o.no }); stored.put(o.id, { no: p.no }) } }
  const save = () => { const g = Number(draft.g) || 0, h = Number(draft.h) || 0; if (!draft.name.trim() || !g) return; stored.add({ name: draft.name.trim(), g, h: h || 1, spool: draft.spool, no: (prints.at(-1)?.no ?? 0) + 1 }); setDraft(null) }
  return (
    <Col w="fill" minH={screen.height} pad={n ? [16, 20] : [48, 34]} gap={n ? 20 : 28}>
      <Row w="fill" wrap={n} gap={14}><Col grow minW={260} gap={0}><Text size={n ? 34 : 52} weight={800} leading={1.05} track={-1}>{!prints.length ? 'Nothing waiting' : first ? `${first.s?.name ?? 'A spool'} runs out` : 'Enough on every spool'}</Text>
        <Text color="muted" size={16}>{!prints.length ? 'Add a print and the bed gets to work.' : first ? `${first.name} is ${Math.round(first.short)} g short. ` : `${prints.length} prints, ${Math.round(total)} hours. `}{prints.length ? `The last one is off the bed ${clock(t, true)}.` : ''}</Text></Col>
        <Row gap={8}><Button size="lg" onPress={() => spools.add({ name: 'New spool', kind: 'PLA', ink: INKS[spools.length % 6], left: 1000 })}>Add a spool</Button>
          <Button kind="primary" size="lg" icon="plus" onPress={() => setDraft({ name: '', g: '', h: '', spool: spools[0]?.id })}>Add a print</Button></Row></Row>
      <Row w="fill" wrap gap={n ? 16 : 24} align="start">{spools.map(s => <Col key={s.id} w={size} gap={4} align="center"><Spool s={s} need={used[s.id] ?? 0} size={size} />
        <Row w="fill" gap={4}><Entry grow label="Name of the spool" align="center" weight={800} size={17} value={s.name} onChange={name => spools.put(s.id, { name })} />
          <Icon name="close" size={14} color="muted" label={`Remove ${s.name}`} onPress={() => spools.remove(s.id)} /></Row>
          <Text size={14} color={(used[s.id] ?? 0) > s.left ? 'bad' : 'muted'} align="center" label="Change the material" onPress={() => spools.put(s.id, { kind: KINDS[(KINDS.indexOf(s.kind) + 1) % 4] })}>{s.kind}, {s.left} g, {Math.round(metres(s.left, s.kind))} m</Text>
        <Row gap={6}><Button size="sm" kind="quiet" icon="minus" label={`${s.name}: 10 grams less`} onPress={() => spools.put(s.id, { left: Math.max(0, s.left - 10) })} />
          <Button size="sm" kind="quiet" onPress={() => spools.put(s.id, { left: 1000 })}>New spool</Button>
          <Button size="sm" kind="quiet" icon="plus" label={`${s.name}: 10 grams more`} onPress={() => spools.put(s.id, { left: Math.min(1000, s.left + 10) })} /></Row></Col>)}</Row>
      {total > 0 && <Draw w="fill" h={58} label="When each print runs">{({ w }) => { const X = v => (v - time) / 3600000 / total * w; return <>
        {Array.from({ length: Math.ceil(total / 6) + 1 }, (_, i) => { const d = new Date(time); d.setMinutes(0, 0, 0); const h = d.getTime() + ((6 - d.getHours() % 6) + i * 6) * 3600000, x = X(h); return x < w - 30 && x > 4 && <Fragment key={i}><Line x1={x} y1={0} x2={x} y2={42} stroke="line" strokeW={1.5} />
          <Label x={x + 4} y={55} size={12} color="muted">{clock(h)}</Label></Fragment> })}
        {plan.map(p => <Rect key={p.id} x={X(p.from) + 1.5} y={8} w={Math.max(4, X(p.to) - X(p.from) - 3)} h={28} r={7} fill={p.s?.ink ?? '#999999'} stroke={p.short ? 'bad' : undefined} strokeW={3} />)}</> }}</Draw>}
      <Col gap={0}>{plan.map((p, i) => <Row key={p.id} w="fill" minH={54} gap={n ? 10 : 18} border="line" borders="t">
        <Col w={16} h={16} radius={8} bg={p.s?.ink ?? 'line'} />
          <Col grow gap={0}><Text weight={700} size={16}>{p.name}</Text>{n && <Text size="sm" color={p.short ? 'bad' : 'muted'}>{p.g} g, {p.h} h, ready {clock(p.to, true)}</Text>}</Col>
        {!n && <><Text w={150} color={p.short ? 'bad' : 'muted'}>{p.short ? `${Math.round(p.short)} g short` : `${p.g} g, ${metres(p.g, p.s?.kind).toFixed(0)} m`}</Text>
          <Text w={60} color="muted">{p.h} h</Text><Text w={130}>ready {clock(p.to, true)}</Text></>}
        <Button size="sm" kind="quiet" icon="arrow-up" label={`${p.name}: earlier`} off={!i} onPress={() => up(p)} /><Button size="sm" icon="check" label={`${p.name}: done`} onPress={() => done(p)} />
          <Icon name="close" size={16} color="muted" label={`Remove ${p.name}`} onPress={() => stored.remove(p.id)} /></Row>)}</Col>
      {draft && <Dialog title="Add a print" onClose={() => setDraft(null)} actions={<Button kind="primary" off={!draft.name.trim() || !Number(draft.g)} onPress={save}>Add it to the queue</Button>}>
        <Field label="Print" focus value={draft.name} onChange={name => setDraft({ ...draft, name })} />
          <Row w="fill" gap={12}><Field grow label="Grams" type="number" value={draft.g} onChange={g => setDraft({ ...draft, g })} />
          <Field grow label="Hours" type="number" value={draft.h} onChange={h => setDraft({ ...draft, h })} /></Row>
        <Row w="fill" wrap gap={8}>{spools.map(s => <Row key={s.id} h={40} pad={[12, 0]} gap={8} radius={20} border={draft.spool === s.id ? 'text' : 'line'} borderW={2} onPress={() => setDraft({ ...draft, spool: s.id })} label={s.name}><Col w={14} h={14} radius={7} bg={s.ink} />
          <Text>{s.name}</Text></Row>)}</Row></Dialog>}
    </Col>
  )
}
