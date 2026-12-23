export const page = { title: 'Song splits', icon: 'users', about: 'Agree who wrote what before anyone gets paid', style: {
  dark: false, colors: { bg: '#f4efe6', surface: '#fffdf8', raised: '#e6dfd2', line: '#cfc6b5', text: '#15130f', muted: '#6d6556', accent: '#15130f', onAccent: '#f4efe6', bad: '#c22a12' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { md: 15, sm: 13, lg: 18 }, radius: { control: 0, card: 0 } } }
const INKS = ['#ff5c39', '#ffc83d', '#2f9e78', '#7fb2ff', '#e59ad0', '#c9b79a']
export const samples = { './songs': [
  { name: 'Glasshouse', year: 2026, people: [['Ines Falk', 'Words, melody', 45, 1], ['Tom Reed', 'Music', 30, 1], ['Ada Okoro', 'Music', 15, 0], ['Halden', 'Production', 10, 0]] },
  { name: 'Old Weather', year: 2025, people: [['Ines Falk', 'Words', 50, 1], ['Tom Reed', 'Music', 50, 1]] }, { name: 'Second Shift', year: 2026, people: [['Ada Okoro', 'Words, music', 60, 1], ['Tom Reed', 'Music', 25, 1], ['Jon Marsh', 'Drum pattern', 15, 1]] } ].map(s => ({ ...s, people: s.people.map(([name, part, share, ok]) => ({ name, part, share, ok: !!ok })) })) }

export default function SongSplits() {
  const songs = useRecords('./songs'), n = screen.narrow
  const [open, setOpen] = useSaved('open', 's1')
  const [pick, setPick] = useState(0)
  const from = useRef(null)
  const s = songs.get(open) ?? songs[0], people = s?.people ?? [], one = people[pick], signed = people.length > 0 && people.every(p => p.ok)
  // Any change to a share takes back every signature: they agreed to other numbers.
  const save = (list, keep) => songs.put(s.id, { people: keep ? list : list.map(p => ({ ...p, ok: false })) })
  const slide = (i, to) => { const both = people[i].share + people[i + 1].share, a = Math.max(1, Math.min(both - 1, Math.round(to))); if (a !== people[i].share) save(people.map((p, j) => j === i ? { ...p, share: a } : j === i + 1 ? { ...p, share: both - a } : p)) }
  const equal = list => { const base = Math.floor(100 / list.length), more = 100 - base * list.length; return list.map((p, i) => ({ ...p, share: base + (i < more ? 1 : 0) })) }
  const edit = f => save(people.map((p, i) => i === pick ? { ...p, ...f } : p), true)
  const add = () => { if (people.length < 6) { const big = people.reduce((m, p, i) => p.share > people[m].share ? i : m, 0), take = people.length ? Math.max(1, Math.min(10, people[big].share - 1)) : 100; save([...people.map((p, i) => i === big ? { ...p, share: p.share - take } : p), { name: 'New writer', part: 'Music', share: take }]); setPick(people.length) } }
  const drop = () => { const rest = people.filter((_, i) => i !== pick); if (rest.length) { rest[Math.max(0, pick - 1)] = { ...rest[Math.max(0, pick - 1)], share: rest[Math.max(0, pick - 1)].share + one.share } } save(rest); setPick(0) }
  const text = () => `${s.name} (${s.year})\n${people.map(p => `${p.share}%  ${p.name}, ${p.part}${p.ok ? ', agreed' : ''}`).join('\n')}`
  let run = 0; const edges = people.map(p => (run += p.share))
  const long = n ? 430 : screen.width, H = n ? 430 : Math.max(420, screen.height - 330)
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" gap={n ? 10 : 20} pad={n ? [14, 14] : [40, 28]} align="end">
        {s ? <Entry grow label="Song" value={s.name} onChange={name => songs.put(s.id, { name })} size={n ? 34 : 68} weight={700} /> : <Text grow size={34} weight={700}>No songs yet</Text>}
        {s && <Text color={signed ? '#1f7558' : 'muted'} size={n ? 'sm' : 'lg'} weight={600}>{signed ? 'All agreed' : `${people.filter(p => p.ok).length} of ${people.length} agreed`}</Text>}
      </Row>
      <Stack w="fill" h={H}>
        <Draw x={0} y={0} w="fill" h={H} label="Shares" cursor="pointer"
          onPress={e => { const at = (n ? e.y / e.h : e.x / e.w) * 100, i = edges.findIndex(v => at <= v); if (i >= 0) setPick(i) }}
          onDrag={e => { const all = n ? e.h ?? H : e.w ?? long; if (e.phase === 'start') { const at = (n ? e.y : e.x) / all * 100, i = edges.slice(0, -1).map((v, j) => [Math.abs(v - at), j]).sort((a, b) => a[0] - b[0])[0]; from.current = i && i[0] < 5 ? { i: i[1], v: people[i[1]].share } : null } else if (from.current && e.phase === 'move') slide(from.current.i, from.current.v + (n ? e.dy : e.dx) / all * 100) }}>
          {({ w, h }) => people.map((p, i) => { const a = (edges[i] - p.share) / 100, z = p.share / 100, x = n ? 0 : a * w, y = n ? a * h : 0, W = n ? w : z * w, T = n ? z * h : h, big = Math.min(n ? T * 0.8 : W * 0.46, n ? 80 : 190, n ? 400 : 999), slim = !n && W < 150; return <Fragment key={i}>
            <Rect x={x} y={y} w={W} h={T} fill={INKS[i]} />{i === pick && <Rect x={x} y={n ? y : h - 10} w={n ? 10 : W} h={n ? T : 10} fill="text" />}
            <Label x={x + (n ? 22 : slim ? 10 : 22)} y={n ? y + T / 2 : 26 + big * 0.72} base={n ? 'middle' : undefined} size={Math.max(16, big)} weight={700} color="#15130f">{String(p.share)}</Label>
            {n ? T > 22 && <Label x={w - 16} y={y + T / 2} anchor="end" base="middle" size={17} weight={600} color="#15130f">{p.name}</Label> : slim ? p.name.split(' ').slice(0, 2).map((w, k, all) => <Label key={k} x={x + 10} y={h - 30 - (all.length - 1 - k) * 21} size={Math.min(18, (W - 14) / Math.max(4, w.length) * 1.7)} weight={700} color="#15130f">{w}</Label>) : <><Label x={x + 22} y={h - 54} size={24} weight={700} color="#15130f">{p.name}</Label><Label x={x + 22} y={h - 30} size={15} color="#15130f">{p.part}</Label></>}
          </Fragment> })}
        </Draw>
        {!people.length && <Empty icon="users" title="Nobody wrote it yet">Add the first writer below.</Empty>}
      </Stack>
      <Row w="fill" gap={n ? 8 : 12} pad={n ? [14, 14] : [40, 20]} wrap>
        {one && <><Input w={n ? 172 : 190} label="Writer" value={one.name} onChange={name => edit({ name })} /><Input w={n ? 172 : 190} label="What they wrote" value={one.part} onChange={part => edit({ part })} /><Stepper value={one.share} min={1} max={99} onChange={v => people[pick + 1] ? slide(pick, v) : pick > 0 && slide(pick - 1, people[pick - 1].share + one.share - v)} /><Button kind={one.ok ? 'primary' : 'plain'} icon={one.ok ? 'check' : undefined} onPress={() => edit({ ok: !one.ok })}>{one.ok ? 'Agreed' : 'Agree'}</Button><Button icon="trash" label="Remove writer" onPress={drop} /></>}{!n && <Space />}
        {s && <><Button icon="plus" onPress={add}>Writer</Button><Button onPress={() => people.length && save(equal(people))}>Split evenly</Button><Button kind="primary" icon="copy" onPress={() => { app.copy(text()); app.notify('Split sheet copied') }}>Copy sheet</Button></>}
      </Row>
      <Row w="fill" gap={n ? 14 : 26} pad={n ? [14, 10] : [40, 12]} wrap>{songs.map(x => <Text key={x.id} size="lg" weight={x.id === s?.id ? 700 : 400} color={x.id === s?.id ? 'text' : 'muted'} onPress={() => { setOpen(x.id); setPick(0) }}>{x.name || 'Untitled'}</Text>)}<Button size="sm" icon="plus" label="New song" onPress={() => { setOpen(songs.add({ name: 'New song', year: Number(today().slice(0, 4)), people: [{ name: 'New writer', part: 'Words, music', share: 100, ok: false }] })); setPick(0) }} />{s && <Button size="sm" icon="trash" label="Remove song" onPress={() => songs.remove(s.id)} />}</Row>
    </Col>
  )
}
