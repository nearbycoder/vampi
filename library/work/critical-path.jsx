export const page = { title: 'Critical Path', icon: 'activity', about: 'Which steps decide the end, and which can wait', style: {
  dark: false, colors: { bg: '#dcdedb', surface: '#f7f8f6', raised: '#cbcecb', line: '#8f9490', text: '#101211', muted: '#5c625e', accent: '#e10f2a', onAccent: '#ffffff', bad: '#9c1c1c' },
  fonts: { body: 'sans', title: 'black' }, radius: { control: 0, card: 0 }, line: 1.5 } }
export const samples = { './steps': [
  { id: 'a', name: 'Script', days: 5, after: [] }, { id: 'b', name: 'Find the house', days: 8, after: ['a'] }, { id: 'c', name: 'Cast', days: 6, after: ['a'] }, { id: 'd', name: 'Costumes', days: 7, after: ['c'] }, { id: 'e', name: 'Build the set', days: 4, after: ['b'] },
  { id: 'f', name: 'Film', days: 6, after: ['d', 'e'] }, { id: 'g', name: 'Music', days: 9, after: ['a'] }, { id: 'h', name: 'Edit', days: 8, after: ['f'] }, { id: 'i', name: 'Mix and grade', days: 3, after: ['h', 'g'] },
] }

export default function CriticalPath() {
  const steps = useRecords('./steps'), small = screen.narrow, [sel, setSel] = useState(null), [name, setName] = useState('')
  const by = Object.fromEntries(steps.map(s => [s.id, s])), pre = s => s.after.filter(a => by[a]), memo = {}, col = {}
  const early = id => memo[id] ??= Math.max(0, ...pre(by[id]).map(a => early(a) + by[a].days)), depth = id => col[id] ??= 1 + Math.max(-1, ...pre(by[id]).map(depth))
  const total = Math.max(0, ...steps.map(s => early(s.id) + s.days)), lateOf = {}, late = id => lateOf[id] ??= Math.min(total, ...steps.filter(s => s.after.includes(id)).map(s => late(s.id))) - by[id].days
  const slack = s => late(s.id) - early(s.id), hot = steps.filter(s => slack(s) === 0), one = steps.get(sel), leads = (a, b) => a === b || pre(by[b]).some(p => leads(a, p))
  const cols = []; steps.forEach(s => (cols[depth(s.id)] ??= []).push(s)); cols.forEach(l => l.sort((a, b) => slack(a) - slack(b) || early(a.id) - early(b.id)))
  const most = Math.max(1, ...cols.map(l => l.length)), W = screen.width - (small ? 24 : 88), nw = small ? Math.min(168, (W - 12) / Math.max(2, most) - 8) : Math.min(158, (W - (cols.length - 1) * 34) / Math.max(1, cols.length)), nh = small ? 74 : 92, H = small ? cols.length * 112 : Math.max(380, most * 124, screen.height - 310)
  const at = s => { const c = col[s.id], l = cols[c], i = l.indexOf(s); return small ? { x: (W - nw) * (l.length > 1 ? i / (l.length - 1) : 0.5), y: c * 112 } : { x: cols.length > 1 ? c * (W - nw) / (cols.length - 1) : 0, y: (H - nh) * (l.length > 1 ? i / (l.length - 1) : 0.42) } }
  const add = () => { if (name.trim() && !steps.some(s => s.name === name.trim())) setSel(steps.add({ name: name.trim(), days: 3, after: one ? [one.id] : [] })); setName('') }
  const link = (s, id) => steps.put(s.id, { after: s.after.includes(id) ? s.after.filter(a => a !== id) : [...s.after, id] })
  return (
    <Col w="fill" minH={screen.height} pad={small ? [12, 20] : [44, 36]} gap={small ? 20 : 32}>
      <Row w="fill" align="end" gap={20} wrap={small}>
        <Text font="black" size={small ? 56 : 92} leading={0.86} track={-3}>{total} days</Text>
        <Text grow minW={small ? W : 260} size={small ? 15 : 17} leading={1.4} color="muted">{hot.length ? <>Decided by <Text color="accent" weight={600}>{[...hot].sort((a, b) => early(a.id) - early(b.id)).map(s => s.name.toLowerCase()).join(', ')}</Text>. A day saved anywhere else saves nothing.</> : 'Add a step to begin.'}</Text>
      </Row>
      <Stack w={W} h={H}>
        <Draw x={0} y={0} w={W} h={H} clip={false}>
          {steps.flatMap(s => pre(s).map(a => { const p = at(by[a]), q = at(s), red = slack(s) === 0 && slack(by[a]) === 0 && early(a) + by[a].days === early(s.id), dim = one && !leads(one.id, s.id) && !leads(s.id, one.id); const far = col[s.id] - col[a] > 1, d = far ? (small ? `M${p.x + nw / 2} ${p.y + nh}C${W + 6} ${p.y + nh + 60} ${W + 6} ${q.y - 60} ${q.x + nw} ${q.y + nh / 2}` : `M${p.x + nw / 2} ${p.y + nh}C${p.x + nw / 2} ${H + 30} ${q.x + nw / 2} ${H + 30} ${q.x + nw / 2} ${q.y + nh}`) : small ? `M${p.x + nw / 2} ${p.y + nh}C${p.x + nw / 2} ${p.y + nh + 24} ${q.x + nw / 2} ${q.y - 24} ${q.x + nw / 2} ${q.y}` : `M${p.x + nw} ${p.y + nh / 2}C${p.x + nw + 26} ${p.y + nh / 2} ${q.x - 26} ${q.y + nh / 2} ${q.x} ${q.y + nh / 2}`; return <Path key={a + s.id} d={d} stroke={red ? 'accent' : 'text'} strokeW={red ? 5 : 1.5} opacity={dim ? 0.25 : 1} /> }))}
        </Draw>
        {steps.map(s => {
          const p = at(s), red = slack(s) === 0, on = sel === s.id
          return (
            <Col key={s.id} x={p.x} y={p.y} w={nw} h={nh} pad={small ? [10, 8] : [13, 11]} justify="between" bg={red ? 'accent' : 'surface'} border={on ? 'text' : red ? 'accent' : 'text'} borderW={on ? 4 : 1.5} motion="smooth" onPress={() => setSel(on ? null : s.id)} label={s.name}>
              <Text size={small ? 13 : 16} weight={600} leading={1.15} lines={2} color={red ? '#fff' : 'text'}>{s.name}</Text>
              <Row w="fill" align="end"><Text grow font="black" size={small ? 19 : 25} leading={1} color={red ? '#fff' : 'text'}>{s.days}</Text><Text size={12} color={red ? '#fff' : 'muted'}>{red ? `day ${early(s.id) + 1}` : `${slack(s)} spare`}</Text></Row>
            </Col>
          )
        })}
      </Stack>
      <Space />
      {one ? (
        <Col key={one.id} w="fill" border="text" borders="t" borderW={4} pad={[0, 14, 0, 0]} gap={12}>
          <Row w="fill" gap={12} wrap={small}><Entry w={small ? 200 : 260} size={20} weight={700} label="Name" value={one.name} onChange={name => steps.put(one.id, { name })} /><Stepper value={one.days} min={1} max={90} onChange={days => steps.put(one.id, { days })} /><Text color="muted">days</Text><Space /><Button kind="danger" onPress={() => { steps.forEach(s => s.after.includes(one.id) && steps.put(s.id, { after: [...new Set([...s.after.filter(a => a !== one.id), ...one.after])] })); steps.remove(one.id); setSel(null) }}>Remove</Button></Row>
          <Row w="fill" gap={6} wrap><Text color="muted">Waits for</Text>{steps.filter(s => !leads(one.id, s.id)).map(s => <Button key={s.id} size="sm" kind={one.after.includes(s.id) ? 'primary' : 'outline'} onPress={() => link(one, s.id)}>{s.name}</Button>)}</Row>
        </Col>
      ) : null}
      <Row w={small ? W : 440} h={48} gap={10} border="text" borders="b"><Entry grow size={16} placeholder={one ? `A step after ${one.name.toLowerCase()}` : 'A new step'} value={name} onChange={setName} onEnter={add} /><Icon name="plus" label="Add" onPress={add} /></Row>
    </Col>
  )
}
