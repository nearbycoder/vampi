export const page = { title: 'Ancestor fan', icon: 'tree', about: 'Five generations opened like a fan', style: {
  dark: false, colors: { bg: '#fdfcf9', surface: '#ffffff', raised: '#f0ede5', line: '#cfc9bb', text: '#23211d', muted: '#67625a', accent: '#23211d', onAccent: '#fdfcf9', bad: '#ab3226' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 16 } } }
// Numbered as genealogists do: 1 is you, the father of n is 2n and the mother is 2n + 1.
export const samples = { './kin': [[1, 'Sofia Marchand', 1994, '', 'Lyon'], [2, 'Paul Marchand', 1963, '', 'Lyon'], [3, 'Inês Queiroz', 1966, '', 'Porto'], [4, 'Henri Marchand', 1931, 2009, 'Grenoble'], [5, 'Lan Pham', 1937, '', 'Hue'], [6, 'Rui Queiroz', 1938, 2014, 'Braga'], [7, 'Maren Holst', 1941, 2020, 'Bergen'], [8, 'Émile Marchand', 1902, 1971, 'Vizille'], [9, 'Rose Faure', 1907, 1988, 'Vizille'], [10, 'Minh Pham', 1905, 1968, 'Hue'], [12, 'Artur Queiroz', 1899, 1977, 'Braga'], [13, 'Glória Sá', 1908, 1999, 'Viana'], [14, 'Nils Holst', 1911, 1983, 'Bergen'], [15, 'Signe Dahl', 1915, 2003, 'Voss'], [16, 'Jean Marchand', 1870, 1916, 'Vizille'], [17, 'Lucie Bois', 1876, 1950, 'Uriage'], [24, 'João Queiroz', 1861, 1930, 'Braga'], [29, 'Berit Lund', 1884, 1961, 'Bergen']].map(([no, name, born, died, place]) => ({ id: String(no), no, name, born: String(born), died: String(died), place })) }
const SIDES = [['#1f5fa8', '#dbe7f5'], ['#1d7a62', '#d7ece4'], ['#c4711a', '#f8e6d0'], ['#b03a5b', '#f6dbe3']]
const ROLES = ['', 'Parent', 'Grandparent', 'Great-grandparent', 'Great-great-grandparent']
const gen = n => Math.floor(Math.log2(n)), sideOf = n => { const g = gen(n); return g < 2 ? (n === 3 ? 2 : 0) : (n >> (g - 2)) & 3 }
const roleOf = n => (n === 1 ? 'You' : gen(n) === 1 ? (n % 2 ? 'Mother' : 'Father') : ROLES[gen(n)].replace('parent', n % 2 ? 'mother' : 'father'))

export default function Fan() {
  const kin = useRecords('./kin'), small = screen.narrow
  const [at, setAt] = useState(4)
  const [half, setHalf] = useState(0)
  const [draft, setDraft] = useState(null)
  const get = n => kin.get(String(n)), p = get(at), R = small ? screen.width - 24 : Math.min(screen.width / 2 - 40, screen.height - 150), inner = R * (small ? .17 : .16), ring = (R - inner) / 4
  // A phone shows one half of the fan, the father's or the mother's side, as a quarter circle.
  const cx = small ? 0 : R, cy = R, from = small ? -90 : 180, sweep = small ? 90 : 180
  const slots = []; for (let g = 1; g < 5; g++) for (let i = 0; i < 2 ** g; i++) { const n = 2 ** g + i; if (small && (n >> (g - 1)) - 2 !== half) continue; const many = small ? 2 ** (g - 1) : 2 ** g, k = small ? i - half * many : i; slots.push({ n, g, a: from + k * sweep / many, b: from + (k + 1) * sweep / many }) }
  const pt = (r, a) => [cx + r * Math.cos(a * Math.PI / 180), cy + r * Math.sin(a * Math.PI / 180)]
  const wedge = ({ g, a, b }) => { const r0 = inner + (g - 1) * ring + 3, r1 = inner + g * ring, s = 1.5 * 57.3; return `M${pt(r0, a + s / r0).join(' ')}L${pt(r1, a + s / r1).join(' ')}A${r1} ${r1} 0 0 1 ${pt(r1, b - s / r1).join(' ')}L${pt(r0, b - s / r0).join(' ')}A${r0} ${r0} 0 0 0 ${pt(r0, a + s / r0).join(' ')}Z` }
  const known = kin.filter(k => k.no > 1 && k.no < 32).length, ages = kin.filter(k => k.died && k.born).map(k => k.died - k.born), first = [...kin].filter(k => k.born).sort((a, b) => a.born - b.born)[0]
  const places = Object.entries(kin.reduce((o, k) => ({ ...o, ...(k.place && { [k.place]: (o[k.place] ?? 0) + 1 }) }), {})).sort((a, b) => b[1] - a[1]).slice(0, 4)
  const hit = e => { const x = e.x - cx, y = e.y - cy, r = Math.hypot(x, y), a = Math.atan2(y, x) * 180 / Math.PI, deg = small ? a : a > 0 ? a - 180 + 180 : a + 360; if (r < inner) return setAt(1); const s = slots.find(q => r >= inner + (q.g - 1) * ring && r < inner + q.g * ring && deg >= q.a && deg < q.b); if (s) setAt(s.n) }
  const edit = () => setDraft(p ?? { no: at, name: '', born: '', died: '', place: '' })
  const save = () => { if (!draft.name.trim()) { app.notify('Even a first name is enough'); return } const { id, ...f } = draft; kin.put(String(draft.no), f); setDraft(null) }
  const [ink] = SIDES[sideOf(at)]
  return (
    <Col w="fill" minH={screen.height} align="center" justify={small ? 'start' : 'end'} gap={small ? 20 : 0} pad={small ? [12, 16] : [26, 0, 0, 0]}>
      {small && <Choice wide value={half} options={[{ value: 0, label: 'Father’s side' }, { value: 1, label: 'Mother’s side' }]} onChange={h => { setHalf(h); setAt(2 + h) }} />}
      <Stack w={small ? 'fill' : 2 * R} h={small ? R : screen.height - 26}>
        <Draw x={0} y={small ? 0 : 0} w={small ? R + 4 : 2 * R} h={R} onPress={hit} label="Fan of ancestors" cursor="pointer">
          {slots.map(s => { const k = get(s.n), [c, pale] = SIDES[sideOf(s.n)], on = s.n === at, [x, y] = pt(inner + (s.g - .5) * ring + 1, (s.a + s.b) / 2), tight = s.g === 4, words = k ? k.name.split(' ') : []
            return <Fragment key={s.n}><Path d={wedge(s)} fill={on ? c : k ? pale : 'bg'} stroke={on ? c : k ? pale : 'line'} strokeW={1} dash={k || on ? undefined : [3, 4]} motion="smooth" />
              {k ? <><Label x={x} y={y - (tight ? 3 : 4)} anchor="center" size={tight ? 12 : small ? 13 : 16} weight={600} color={on ? '#ffffff' : c}>{words[0]}</Label><Label x={x} y={y + (tight ? 11 : 15)} anchor="center" size={tight || small ? 11 : 13} color={on ? '#ffffff' : 'text'}>{k.born || '?'}</Label></> : <Label x={x} y={y + 5} anchor="center" size={16} color={on ? '#ffffff' : 'muted'}>+</Label>}</Fragment> })}
          <Path d={small ? `M0 ${R}V${R - inner + 1}A${inner} ${inner} 0 0 1 ${inner - 1} ${R}Z` : `M${R - inner + 1} ${R}A${inner} ${inner} 0 0 1 ${R + inner - 1} ${R}Z`} fill={at === 1 ? 'text' : 'raised'} />
          <Label x={small ? inner * .4 : cx} y={R - (small ? 18 : 26)} anchor="center" size={small ? 11 : 18} weight={700} color={at === 1 ? 'bg' : 'text'}>{(get(1)?.name ?? 'You').split(' ')[0]}</Label>
        </Draw>
        {!small && <Row x={0} y={R} w={2 * R} h={screen.height - 26 - R} gap={40} align="center">
          <Row w={2 * R * .52} gap={18}><Col w={8} h={64} radius={4} bg={at === 1 ? 'text' : ink} /><Col gap={0} grow><Text color="muted">{roleOf(at)}</Text><Text size={28} weight={600} leading={1.15} lines={1}>{p?.name ?? 'Not found yet'}</Text><Text color="muted">{p ? `${p.born || '?'}${p.died ? ` to ${p.died}, aged ${p.died - p.born || '?'}` : ''}${p.place ? `, ${p.place}` : ''}` : 'Ask the oldest relative first'}</Text></Col><Button kind="primary" icon={p ? 'edit' : 'plus'} onPress={edit}>{p ? 'Change' : 'Add'}</Button></Row>
          <Col gap={0}><Text weight={600} size={20}>{known} of 30</Text><Text color="muted">ancestors found</Text></Col><Col grow gap={0}><Text weight={600} size={20} lines={1}>{places.map(([n]) => n).join(', ')}</Text><Text color="muted">{first ? `Back to ${first.born}` : 'Where they came from'}</Text></Col></Row>}
      </Stack>
      {small && <Col w="fill" gap={14}>
        <Row w="fill" gap={14}><Col w={6} h={72} radius={3} bg={at === 1 ? 'text' : ink} /><Col grow gap={0}><Text color="muted">{roleOf(at)}</Text><Text size={24} weight={600} leading={1.15}>{p?.name ?? 'Not found yet'}</Text><Text color="muted">{p ? `${p.born || '?'}${p.died ? ` to ${p.died}` : ''}${p.place ? `, ${p.place}` : ''}` : 'Ask the oldest relative first'}</Text></Col></Row>
        <Button kind="primary" size="lg" wide icon={p ? 'edit' : 'plus'} onPress={edit}>{p ? 'Change' : 'Add this ancestor'}</Button>
        <Row w="fill" pad={[0, 12]} border="line" borders="t" justify="between"><Text>{known} of 30 found</Text><Text color="muted">{ages.length ? `They lived ${Math.round(ages.reduce((a, b) => a + b, 0) / ages.length)} years on average` : ''}</Text></Row></Col>}
      {draft && <Dialog title={roleOf(draft.no)} onClose={() => setDraft(null)} actions={<>{draft.id && draft.no > 1 && <Button kind="danger" onPress={() => { kin.remove(draft.id); setDraft(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}>
        <Field label="Full name" value={draft.name} onChange={name => setDraft({ ...draft, name })} focus /><Row w="fill" gap={12}><Field grow label="Born" value={draft.born} onChange={born => setDraft({ ...draft, born })} /><Field grow label="Died" value={draft.died} onChange={died => setDraft({ ...draft, died })} /></Row><Field label="Where from" value={draft.place} onChange={place => setDraft({ ...draft, place })} /></Dialog>}
    </Col>)
}
