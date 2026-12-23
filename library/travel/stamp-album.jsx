export const page = { title: 'Stamp album', icon: 'bookmark', about: 'A stamp for every town you slept in', style: {
  dark: true, colors: { bg: '#1b1713', surface: '#26201a', raised: '#332b23', line: '#4d4236', text: '#f2e7d3', muted: '#b3a48c', accent: '#e0a84a', onAccent: '#241803', bad: '#ef8a70' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { sm: 14, md: 16 }, radius: { control: 3, card: 3 } } }
const S = (town, land, year, pic, ink, note = '') => ({ town, land, year, pic, ink, note })
export const samples = { './stamps': [S('Santa Mora', 'Avelia', 2026, 'sail', 0, 'The boatman charged us half because it rained.'), S('Rosenau', 'Marken', 2025, 'tower', 1), S('Sidi Karam', 'Karamia', 2025, 'dune', 2, 'Three nights, no roof.'), S('Halvorsund', 'Norland', 2024, 'peak', 3), S('Kestrel Bay', 'Avelia', 2024, 'light', 4), S('Lindqvist', 'Norland', 2023, 'leaf', 5, 'Bed over the bakery.'), S('Oldbridge', 'Marken', 2022, 'bridge', 6), S('Monte Vell', 'Avelia', 2021, 'peak', 7), S('Tindo', 'The islands', 2019, 'sun', 2), S('Pellas', 'The islands', 2019, 'fish', 0)] }
const INKS = [['#1f6f8b', '#f3ead3'], ['#a23b2a', '#f6e7cf'], ['#c9822b', '#fbeed3'], ['#35506b', '#e9eee9'], ['#28604a', '#f1ecd4'], ['#5d6b2f', '#f4efd6'], ['#6b4a7a', '#f1e8ec'], ['#8a5a3a', '#f5ead8']]
const PICS = { sail: 'M50 18V66L22 66ZM54 28L78 66H54ZM16 72H84L74 86H28Z', tower: 'M40 90V44H60V90ZM36 44H64V36H36ZM40 36L50 14L60 36ZM47 54H53V64H47Z', dune: 'M6 88Q34 44 56 74T94 56V90H6ZM68 34a9 9 0 1 0 18 0a9 9 0 1 0 -18 0', peak: 'M8 88L38 28L54 58L64 42L92 88ZM38 28L30 44L37 41L42 48L46 43Z', light: 'M42 88L45 40H55L58 88ZM43 38H57V28H43ZM45 26L50 18L55 26ZM60 30L92 20V42L60 34ZM40 30L8 20V42L40 34Z', leaf: 'M50 90V52M50 74Q22 70 22 38Q50 42 50 74ZM50 60Q50 26 78 18Q82 52 50 60Z', bridge: 'M6 84V60H94V84H82a14 14 0 0 0 -28 0H46a14 14 0 0 0 -28 0ZM10 56V44H14V56ZM86 56V44H90V56ZM10 48Q50 66 90 48', sun: 'M34 54a16 16 0 1 0 32 0a16 16 0 1 0 -32 0M48 16H52V30H48ZM48 78H52V92H48ZM12 52H26V56H12ZM74 52H88V56H74ZM22 24L26 21L35 32L31 35ZM65 32L74 21L78 24L69 35ZM31 73L35 76L26 87L22 84ZM69 73L78 84L74 87L65 76Z', fish: 'M14 54Q40 24 70 50L88 36V74L70 58Q40 84 14 54ZM30 48a3 3 0 1 0 .1 0' }

// A sheet with half circles bitten out of all four sides.
const perf = (w, h, r) => { const nx = Math.round(w / (r * 3)), ny = Math.round(h / (r * 3)), sx = w / nx, sy = h / ny, g = s => (s - r * 2) / 2
  return 'M0 0' + Array.from({ length: nx }, () => `h${g(sx).toFixed(2)}a${r} ${r} 0 0 0 ${r * 2} 0h${g(sx).toFixed(2)}`).join('') + Array.from({ length: ny }, () => `v${g(sy).toFixed(2)}a${r} ${r} 0 0 0 0 ${r * 2}v${g(sy).toFixed(2)}`).join('') + Array.from({ length: nx }, () => `h${(-g(sx)).toFixed(2)}a${r} ${r} 0 0 0 ${-r * 2} 0h${(-g(sx)).toFixed(2)}`).join('') + Array.from({ length: ny }, () => `v${(-g(sy)).toFixed(2)}a${r} ${r} 0 0 0 0 ${-r * 2}v${(-g(sy)).toFixed(2)}`).join('') + 'Z' }

function Stamp({ s, w, ...rest }) {
  const h = w * 1.24, [ink, paper] = INKS[s.ink % 8], m = w * .09, k = (w - m * 2) / 100, up = m + (h - m * 2 - 100 * k) * .42
  const pic = PICS[s.pic] ?? PICS.sail
  return (
    <Draw w={w} h={h} label={`${s.town}, ${s.land}, ${s.year}`} {...rest}>
      <Path d={perf(w, h, Math.max(2, w * .021))} fill={paper} /><Rect x={m} y={m} w={w - m * 2} h={h - m * 2} fill={ink} />
      <Path d={scale(pic, k * .9, m + 5 * k, up)} fill={paper} stroke={paper} strokeW={s.pic === 'leaf' ? 2.5 * k : 0.6} />
      {[0, 1, 2].map(i => <Line key={i} x1={m + 6 * k} x2={w - m - 6 * k} y1={h - m - (26 - i * 3) * k} y2={h - m - (26 - i * 3) * k} stroke={paper} strokeW={0.7 * k} opacity={0.6} />)}
      <Label x={w / 2} y={h - m - 8 * k} anchor="center" font="title" size={Math.min(14, 128 / s.town.length) * k} weight={600} color={paper}>{s.town}</Label>
        <Label x={w - m - 6 * k} y={m + 14 * k} anchor="end" size={11 * k} weight={600} color={paper}>{s.year}</Label>
    </Draw>
  )
}
// Draws a path of the 100 square at another size and place: only the first pair after an absolute letter moves.
const scale = (d, k, x, y) => d.match(/[a-zA-Z][^a-zA-Z]*/g).map(p => { const c = p[0], v = (p.slice(1).match(/-?[\d.]+/g) ?? []).map(Number); if (c === 'Z') return 'Z'; if (c === 'a') return c + [v[0] * k, v[1] * k, v[2], v[3], v[4], v[5] * k, v[6] * k].join(' '); if (c === 'H') return c + (v[0] * k + x); if (c === 'V') return c + (v[0] * k + y); return c + v.map((n, i) => (i % 2 ? n * k + y : n * k + x).toFixed(2)).join(' ') }).join('')

export default function Album() {
  const stamps = useRecords('./stamps', { sort: '-year' }), small = screen.narrow
  const [on, setOn] = useState(null)
  const [draft, setDraft] = useState(null)
  const years = [...new Set(stamps.map(s => s.year))], s = stamps.get(on), w = small ? 110 : 156, set = k => v => setDraft({ ...draft, [k]: v })
  const save = () => { if (!draft.town.trim()) { app.notify('Which town?'); return } const { id, ...f } = draft, y = Number(f.year) || Number(today().slice(0, 4)); stamps.put(id ?? `s${now()}`, { ...f, year: y }); setDraft(null) }
  return (
    <Col w="fill" align="center" pad={small ? [16, 26] : [56, 52]} gap={small ? 30 : 44}>
      <Row w="fill" maxW={1060} align="end" gap={16}><Col grow gap={2}><Text font="title" size={small ? 40 : 64} leading={1} weight={500}>{stamps.length} towns</Text>
        <Text color="muted" size={17}>in {new Set(stamps.map(x => x.land)).size} countries, since {years.at(-1) ?? today().slice(0, 4)}</Text></Col>
        <Button kind="primary" size="lg" icon="plus" label="Add a stamp" onPress={() => setDraft(S('', '', Number(today().slice(0, 4)), 'sail', stamps.length % 8))}>{small ? undefined : 'Stick one in'}</Button></Row>
      <Grid maxW={1060} cols={small ? 3 : 6} gap={small ? 12 : 24}>
        {years.flatMap(y => [<Col key={y} h={w * 1.24} justify="end" gap={8} pad={[0, 0, 6, 0]}><Text font="title" italic size={small ? 28 : 42} color="accent" leading={1}>{y}</Text><Col w="fill" h={1} bg="line" /></Col>,
          ...stamps.filter(x => x.year === y).map(x => <Col key={x.id} w="hug" onPress={() => setOn(x.id)} label={x.town} motion="smooth" hover={{ opacity: 0.85 }}><Stamp s={x} w={w} /></Col>)])}
      </Grid>
      {!stamps.length && <Empty icon="bookmark" title="An empty album">Start with the last town you slept in.</Empty>}
      {s && !draft && <Layer dim onClose={() => setOn(null)}><Col w={small ? screen.width - 32 : 560} bg="surface" pad={small ? 22 : 34} gap={20} radius={3} enter="pop"><Row w="fill" gap={small ? 18 : 30} align="start"><Stamp s={s} w={small ? 130 : 220} />
        <Col grow gap={6}><Text font="title" size={small ? 26 : 38} leading={1.05} weight={500}>{s.town}</Text>
          <Text color="muted">{s.land}, {s.year}</Text>
            <Text size={17} leading={1.5}>{s.note || 'No words for it yet.'}</Text></Col></Row>
        <Row w="fill" justify="end" gap={8}><Button kind="quiet" icon="trash" onPress={() => { stamps.remove(s.id); setOn(null) }}>Delete</Button>
          <Button icon="edit" onPress={() => setDraft(s)}>Change</Button>
            <Button kind="primary" onPress={() => setOn(null)}>Close</Button></Row></Col></Layer>}
      {draft && <Sheet title={draft.id ? 'Change stamp' : 'New stamp'} onClose={() => setDraft(null)}><Col align="center"><Stamp s={{ ...draft, town: draft.town || 'Town' }} w={170} /></Col>
        <Field label="Town" value={draft.town} onChange={set('town')} focus />
        <Row w="fill" gap={12}><Field grow label="Country" value={draft.land} onChange={set('land')} />
          <Field w={90} label="Year" type="number" value={String(draft.year)} onChange={set('year')} /></Row>
            <Field label="What you remember" value={draft.note} onChange={set('note')} />
        <Row wrap gap={8}>{Object.keys(PICS).map(p => <Button key={p} size="sm" kind={draft.pic === p ? 'primary' : 'plain'} onPress={() => set('pic')(p)}>{p[0].toUpperCase() + p.slice(1)}</Button>)}</Row>
          <Row gap={8} wrap>{INKS.map(([c], i) => <Col key={c} w={32} h={32} radius={16} bg={c} border={draft.ink === i ? 'text' : c} borderW={3} onPress={() => set('ink')(i)} label={`Ink ${i + 1}`} />)}</Row>
            <Button wide size="lg" kind="primary" onPress={save}>Stick it in</Button></Sheet>}
    </Col>
  )
}
