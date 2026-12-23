export const page = { title: 'Notice Cliff', icon: 'hourglass', about: 'Contracts, and the last day you can say no', style: {
  dark: true, colors: { bg: '#0f1c2e', surface: '#16273d', raised: '#1f344f', line: '#2f4766', text: '#f4ecdc', muted: '#9aabc0', accent: '#d9b46a', onAccent: '#14202f', bad: '#ff8b6b', good: '#8fc7a5' },
  fonts: { body: 'sans', title: 'didone' }, weights: { title: 400 }, radius: { control: 2, card: 2 } } }
export const samples = { './contracts': [
  { name: 'Lease of the print room', year: 28800, ends: today(112), notice: 90, says: null }, { name: 'Cleaning', year: 9600, ends: today(68), notice: 30, says: null }, { name: 'Phones', year: 4320, ends: today(151), notice: 60, says: 'keep' },
  { name: 'Software for wages', year: 2280, ends: today(38), notice: 45, says: null }, { name: 'Coffee machine', year: 1740, ends: today(240), notice: 90, says: 'end' }, { name: 'Insurance of the van', year: 1390, ends: today(296), notice: 30, says: null },
] }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), DAY = 864e5, day = d => Math.round((Date.parse(d) - Date.parse(today())) / DAY), money = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ' '), nice = d => { const t = new Date(Date.parse(d)); return `${t.getUTCDate()} ${MON[t.getUTCMonth()]}` }

export default function NoticeCliff() {
  const contracts = useRecords('./contracts'), small = screen.narrow
  const [sel, setSel] = useState(null), [f, setF] = useState(null)
  const list = contracts.map(c => ({ ...c, end: day(c.ends), last: day(c.ends) - c.notice })).sort((a, b) => a.last - b.last), next = list.find(c => !c.says && c.last >= 0), missed = list.filter(c => !c.says && c.last < 0 && c.end >= 0)
  const W = Math.min(screen.width, 1260) - (small ? 32 : 112), side = small ? 0 : 250, rh = small ? 86 : 62, span = 330, X = d => side + Math.max(0, Math.min(1, d / span)) * (W - side - (small ? 0 : 10)), top = 34, H = top + list.length * rh
  const base = new Date(Date.parse(today())), months = Array.from({ length: 12 }, (_, i) => new Date(Date.UTC(base.getUTCFullYear(), base.getUTCMonth() + i, 1))), one = list.find(c => c.id === sel), free = list.filter(c => c.says === 'end').reduce((n, c) => n + c.year, 0)
  const save = () => { if (!f.name.trim() || !/^\d{4}-\d\d-\d\d$/.test(f.ends)) return; const v = { name: f.name.trim(), year: +f.year || 0, ends: f.ends, notice: +f.notice || 0 }; if (f.id) contracts.put(f.id, v); else contracts.add({ ...v, says: null }); setF(null) }
  const renew = c => { const t = new Date(Date.parse(c.ends)); t.setUTCFullYear(t.getUTCFullYear() + 1); contracts.put(c.id, { ends: t.toISOString().slice(0, 10), says: null }) }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [16, 24] : [56, 44]} gap={small ? 22 : 34}>
      <Row w={W} align="end" gap={16} wrap={small}>
        <Col grow gap={8} minW={small ? W : 400}>
          <Text font="didone" size={small ? 31 : 52} leading={1.08} track={-0.5}>{next ? <>{next.name}: decide by <Text color="accent">{nice(today(next.last))}</Text></> : 'Nothing waits for a decision'}</Text>
          <Text size={small ? 15 : 17} color="muted">{next ? `${next.last === 0 ? 'That is today' : `In ${next.last} days`}. After that it runs another year for ${money(next.year)}.` : 'You will see here what comes next.'}{missed.length ? ` Too late for ${missed.map(c => c.name.toLowerCase()).join(', ')}.` : ''}</Text>
        </Col>
        <Button kind="outline" icon="plus" onPress={() => setF({ name: '', year: '', ends: today(365), notice: '30' })}>Contract</Button>
      </Row>
      <Draw w={W} h={H} label="Contracts over the coming months" cursor="pointer" onPress={e => { const c = list[Math.floor((e.y - top) / rh)]; if (c) setSel(sel === c.id ? null : c.id) }}>
        {months.map((m, i) => { const d = (m.getTime() - base.getTime()) / DAY; return d >= 0 && d < span && <Fragment key={i}><Line x1={X(d)} x2={X(d)} y1={24} y2={H} stroke="line" strokeW={1} opacity={0.6} />{(!small || i % 2 === 1) && X(d) < W - 34 && <Label x={X(d) + 5} y={16} size={12} color="muted">{MON[m.getUTCMonth()]}</Label>}</Fragment> })}
        {list.map((c, i) => {
          const y = top + i * rh, by = y + (small ? 60 : rh / 2), cut = Math.max(side + 10, X(c.last)), ink = c.says === 'end' ? 'muted' : c.says ? 'good' : c.last < 0 ? 'bad' : 'accent'
          return (
            <Fragment key={c.id}>
              {sel === c.id && <Rect x={0} y={y} w={W} h={rh} fill="surface" />}
              <Line x1={0} x2={W} y1={y + rh} y2={y + rh} stroke="line" strokeW={1} />
              <Label x={small ? 4 : 0} y={small ? y + 24 : by} base={small ? undefined : 'middle'} size={16} weight={500} color={c.says === 'end' ? 'muted' : 'text'}>{c.name}</Label>
              <Label x={small ? W - 4 : side - 18} y={small ? y + 24 : by} base={small ? undefined : 'middle'} anchor="end" size={14} color="muted">{money(c.year)}</Label>
              {c.last > 0 && <Rect x={side} y={by - 3} w={cut - side} h={6} fill={ink} motion="smooth" />}
              {c.end > 0 && <Path d={`M${cut} ${by - 3}C${cut + 14} ${by - 3} ${cut + 10} ${by + 12} ${cut + 26} ${by + 12}H${Math.max(cut + 26, X(c.end))}`} stroke={ink} strokeW={1.5} dash={[2, 5]} />}
              <Circle cx={cut} cy={by} r={8} fill={c.says ? 'bg' : ink} stroke={ink} strokeW={2.5} />
              {(!small || c.last < 210) && <Label x={cut + (cut > W - 90 ? -14 : 14)} y={by - 9} anchor={cut > W - 90 ? 'end' : 'start'} size={13} weight={600} color={ink}>{c.says === 'end' ? 'ends' : c.says ? 'kept' : c.last < 0 ? 'too late' : nice(today(c.last))}</Label>}
            </Fragment>
          )
        })}
      </Draw>
      {one ? (
        <Row w={W} gap={10} wrap={small}>
          <Text grow minW={small ? W : 200} size={15} color="muted">{one.name} ends {nice(one.ends)} {one.ends.slice(0, 4)}, notice {one.notice} days.</Text>
          <Button kind={one.says === 'keep' ? 'primary' : 'outline'} onPress={() => contracts.put(one.id, { says: one.says === 'keep' ? null : 'keep' })}>Keep it</Button><Button kind={one.says === 'end' ? 'primary' : 'outline'} onPress={() => contracts.put(one.id, { says: one.says === 'end' ? null : 'end' })}>End it</Button>
          <Button kind="quiet" onPress={() => renew(one)}>Add a year</Button><Button kind="quiet" icon="edit" label="Change" onPress={() => setF({ id: one.id, name: one.name, year: String(one.year), ends: one.ends, notice: String(one.notice) })} />
        </Row>
      ) : <Text w={W} size={15} color="muted">{money(list.reduce((n, c) => n + c.year, 0))} a year in {list.length} contracts{free ? `, ${money(free)} of it ends` : ''}. Press a line to decide.</Text>}
      {f && <Dialog title={f.id ? 'Change the contract' : 'A new contract'} onClose={() => setF(null)} actions={<>{f.id && <Button kind="danger" onPress={() => { contracts.remove(f.id); setF(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="What for" value={f.name} onChange={name => setF({ ...f, name })} /><Row w="fill" gap={10}><Field grow label="A year" type="number" value={f.year} onChange={year => setF({ ...f, year })} /><Field grow label="Days of notice" type="number" value={f.notice} onChange={notice => setF({ ...f, notice })} /></Row>
        <Field label="Runs until" type="date" value={f.ends} onChange={ends => setF({ ...f, ends })} error={/^\d{4}-\d\d-\d\d$/.test(f.ends) ? undefined : 'Write it as 2027-06-30'} />
      </Dialog>}
    </Col>
  )
}
