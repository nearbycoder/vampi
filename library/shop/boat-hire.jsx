export const page = { title: 'Boat Hire', icon: 'wave', about: 'Two weeks of hulls on the water, no boat hired twice', style: {
  dark: false, colors: { bg: '#cfe7ea', surface: '#ffffff', raised: '#b6d9de', line: '#97c4cb', text: '#0b3340', muted: '#3d6672', bad: '#a3201a', accent: '#e4502b', onAccent: '#ffffff', yellow: '#f2b61d', navy: '#0b3340', wood: '#b9773a' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { sm: 13, md: 15 }, radius: { control: 20, card: 16 } } }
export const samples = {
  './boats': [{ id: 'heron', name: 'Heron', kind: 'Canoe, 2', rate: 45, ink: '#e4502b' }, { id: 'teal', name: 'Teal', kind: 'Canoe, 3', rate: 55, ink: '#f2b61d' }, { id: 'grebe', name: 'Grebe', kind: 'Kayak, 1', rate: 32, ink: '#0b3340' }, { id: 'coot', name: 'Coot', kind: 'Kayak, 1', rate: 32, ink: '#0b3340' }, { id: 'swan', name: 'Swan', kind: 'Rowing boat, 4', rate: 80, ink: '#b9773a' }, { id: 'otter', name: 'Otter', kind: 'Raft, 6', rate: 120, ink: '#4c8a4a' }],
  './hires': [{ boat: 'heron', from: today(-1), days: 3, who: 'M. Okafor' }, { boat: 'heron', from: today(5), days: 4, who: 'Lindgren family' }, { boat: 'teal', from: today(1), days: 5, who: 'Jonah Pike' }, { boat: 'grebe', from: today(0), days: 2, who: 'Ada Wren' }, { boat: 'grebe', from: today(7), days: 3, who: 'P. Laurent' }, { boat: 'coot', from: today(3), days: 2, who: 'Ada Wren' }, { boat: 'swan', from: today(2), days: 7, who: 'Scouts, 3rd group' }, { boat: 'otter', from: today(9), days: 3, who: 'Office trip' }] }
const N = 14, WD = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
const at = iso => Math.round((Date.parse(iso) - Date.parse(today())) / 864e5), nice = d => { const [, m, x] = today(d).split('-').map(Number); return `${x} ${MON[m - 1]}` }
// A hull seen from above: pointed at both ends, wide in the middle.
const hull = (x, y, w, h) => { const n = Math.min(h * 0.95, w * 0.42); return `M${x} ${y + h / 2}C${x + n * 0.5} ${y + h * 0.1} ${x + n} ${y} ${x + n * 1.3} ${y}H${x + w - n * 1.3}C${x + w - n} ${y} ${x + w - n * 0.5} ${y + h * 0.1} ${x + w} ${y + h / 2}C${x + w - n * 0.5} ${y + h * 0.9} ${x + w - n} ${y + h} ${x + w - n * 1.3} ${y + h}H${x + n * 1.3}C${x + n} ${y + h} ${x + n * 0.5} ${y + h * 0.9} ${x} ${y + h / 2}Z` }

export default function BoatHire() {
  const boats = useRecords('./boats'), hires = useRecords('./hires')
  const [week, setWeek] = useState(0)
  const [form, setForm] = useState(null)
  const [naming, setNaming] = useState('')
  const narrow = screen.narrow, days = narrow ? 7 : N, first = week * 7, rh = narrow ? 74 : Math.min(92, (screen.height - 230) / Math.max(1, boats.length))
  const clash = f => hires.some(h => h.id !== f.id && h.boat === f.boat && at(h.from) < f.at + f.days && f.at < at(h.from) + h.days)
  const boat = form && boats.get(form.boat), bad = form && clash(form), sum = form && boat ? boat.rate * form.days * (form.days >= 5 ? 0.85 : 1) : 0
  const save = () => { if (bad || !form.who.trim()) return; const f = { boat: form.boat, from: today(form.at), days: form.days, who: form.who.trim() }; if (form.id) hires.put(form.id, f); else hires.add(f); setForm(null) }
  const tap = (b, e) => { const d = first + Math.floor(e.x / (e.w / days)), h = hires.find(q => q.boat === b.id && at(q.from) <= d && d < at(q.from) + q.days); setForm(h ? { id: h.id, boat: b.id, at: at(h.from), days: h.days, who: h.who } : { boat: b.id, at: d, days: 1, who: '' }) }
  const out = hires.filter(h => at(h.from) <= 0 && 0 < at(h.from) + h.days).length, used = hires.reduce((a, h) => a + Math.max(0, Math.min(first + days, at(h.from) + h.days) - Math.max(first, at(h.from))), 0)
  const side = narrow ? 0 : 170
  return (
    <Col w="fill" minH={screen.height} pad={narrow ? [16, 20] : [48, 34]} gap={narrow ? 14 : 22}>
      <Row w="fill" gap={12} align="end" wrap={narrow}>
        <Col grow minW={narrow ? 340 : 200} gap={2}><Text size={narrow ? 36 : 54} weight={700} leading={1}>{out} on the water</Text><Text color="muted" size={16}>{boats.length - out} at the jetty, {Math.round(used / Math.max(1, boats.length * days) * 100)}% hired in these {days} days</Text></Col>
        <Button kind="plain" icon="chevron-left" label="Week before" bg="surface" onPress={() => setWeek(week - 1)} /><Button kind="plain" bg="surface" off={!week} onPress={() => setWeek(0)}>Today</Button><Button kind="plain" icon="chevron-right" label="Week after" bg="surface" onPress={() => setWeek(week + 1)} />
      </Row>
      <Col w="fill" gap={0}>
        <Row w="fill" gap={0}>{side > 0 && <Col w={side} />}{Array.from({ length: days }, (_, i) => { const iso = today(first + i), wd = new Date(iso + 'T00:00:00Z').getUTCDay(), me = first + i === 0; return <Col key={i} grow align="center" gap={0} pad={[0, 6]}><Text size="sm" color="muted">{WD[wd]}</Text><Text weight={me ? 800 : 500} color={me ? 'accent' : 'text'} size={17}>{+iso.slice(8)}</Text></Col> })}</Row>
        {boats.map(b => (
          <Row key={b.id} w="fill" gap={0} h={rh} border="line" borders="t">
            {side > 0 && <Col w={side} gap={0}><Text weight={700} size={19}>{b.name}</Text><Text size="sm" color="muted">{b.kind}, €{b.rate} a day</Text></Col>}
            <Draw grow h={rh} onPress={e => tap(b, e)} label={`Days of ${b.name}`} cursor="pointer">
              {({ w }) => { const c = w / days, mid = narrow ? rh * 0.62 : rh / 2, hh = narrow ? 34 : Math.min(46, rh * 0.62); return (
                <>
                  {narrow && <Label x={0} y={16} size={13} weight={600} color="text" font="geo">{b.name}, {b.kind.toLowerCase()}</Label>}
                  {Array.from({ length: days }, (_, i) => <Path key={i} d={`M${c * i + c * 0.25} ${mid}q${c * 0.125} -5 ${c * 0.25} 0t${c * 0.25} 0`} stroke="line" strokeW={2} />)}
                  {first <= 0 && first + days > 0 && <Rect x={c * -first} y={0} w={c} h={rh} fill="surface" opacity={0.45} />}
                  {hires.where({ boat: b.id }).map(h => { const x = (at(h.from) - first) * c, ww = h.days * c; if (x + ww <= 0 || x >= w) return null; const light = b.ink === '#f2b61d', name = h.who.length * 7.4 < ww - 44 ? h.who : h.who.split(' ').at(-1); return (
                    <Fragment key={h.id}><Path d={hull(x + 3, mid - hh / 2, ww - 6, hh)} fill={b.ink} motion="smooth" />{ww > c * 1.5 && <Path d={hull(x + 14, mid - hh / 2 + 6, ww - 28, hh - 12)} stroke="#ffffff" strokeW={1.2} opacity={0.5} />}
                      {name.length * 7.4 < Math.min(x + ww, w) - Math.max(x, 0) - 20 && <Label x={(Math.max(x, 0) + Math.min(x + ww, w)) / 2} y={mid} anchor="center" base="middle" size={13} weight={600} color={light ? '#0b3340' : '#ffffff'} font="geo">{name}</Label>}</Fragment>) })}
                </>) }}
            </Draw>
          </Row>
        ))}
      </Col>
      <Row w="fill" gap={10}><Entry w={narrow ? 200 : 240} placeholder="Name a new boat" label="Name a new boat" value={naming} onChange={setNaming} onEnter={() => { if (naming.trim()) { boats.add({ name: naming.trim(), kind: 'Kayak, 1', rate: 32, ink: '#4c8a4a' }); setNaming('') } }} pad={[14, 9]} bg="surface" radius={20} />{naming.trim() !== '' && <Button kind="primary" onPress={() => { boats.add({ name: naming.trim(), kind: 'Kayak, 1', rate: 32, ink: '#4c8a4a' }); setNaming('') }}>Launch it</Button>}</Row>
      {form && boat && (
        <Dialog title={`${boat.name}, ${boat.kind.toLowerCase()}`} onClose={() => setForm(null)} actions={<>{form.id && <Button kind="danger" onPress={() => { hires.remove(form.id); setForm(null) }}>Cancel hire</Button>}<Button kind="primary" off={bad || !form.who.trim()} onPress={save}>{form.id ? 'Save' : 'Hire it out'}</Button></>}>
          <Field label="Hired by" value={form.who} onChange={v => setForm({ ...form, who: v })} />
          <Row w="fill"><Text grow>From {nice(form.at)}</Text><Button size="sm" icon="chevron-left" label="A day sooner" onPress={() => setForm({ ...form, at: form.at - 1 })} /><Button size="sm" icon="chevron-right" label="A day later" onPress={() => setForm({ ...form, at: form.at + 1 })} /></Row>
          <Row w="fill"><Text grow>Back on {nice(form.at + form.days - 1)}</Text><Stepper value={form.days} min={1} max={14} onChange={v => setForm({ ...form, days: v })} /></Row>
          <Row w="fill" align="end"><Text grow color={bad ? 'accent' : 'muted'}>{bad ? 'Already out on one of those days' : form.days >= 5 ? 'Five days or more, 15% off' : `${form.days} × €${boat.rate}`}</Text><Text size={32} weight={700} leading={1.1}>€{sum.toFixed(0)}</Text></Row>
        </Dialog>
      )}
    </Col>
  )
}
