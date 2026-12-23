export const page = { title: 'Board cutter', icon: 'ruler', about: 'A cut list, packed onto the fewest boards', style: {
  dark: false, colors: { bg: '#dcbf92', surface: '#ead4ad', raised: '#cdab78', line: '#a98753', text: '#2c2723', muted: '#5f4a31', accent: '#ab2418', onAccent: '#fff4e2' },
  fonts: { body: 'grotesk', title: 'hand' }, radius: { control: 3, card: 3 } } }
export const samples = { './pieces': [
  { name: 'Leg', len: 720, n: 4 }, { name: 'Long rail', len: 1180, n: 2 }, { name: 'Short rail', len: 560, n: 2 }, { name: 'Stretcher', len: 1120, n: 1 },
  { name: 'Shelf slat', len: 590, n: 7 }, { name: 'Batten', len: 340, n: 4 }] }

// Fills one board after another as full as it goes, always starting from the longest piece left. Every cut costs a saw blade.
const pack = (list, L, kerf) => {
  let left = list.flatMap(p => Array.from({ length: p.n }, () => p)).filter(p => p.len > 0 && p.len <= L).sort((a, b) => b.len - a.len).slice(0, 150)
  const out = []
  while (left.length) {
    let best = [0], most = 0, steps = 0
    const go = (from, used, pick) => {
      if (used > most) { most = used; best = pick }
      if (steps++ > 3000 || most >= L) return
      for (let j = from; j < left.length; j++) if (!(j > from && left[j].len === left[j - 1].len) && used + left[j].len + kerf <= L + kerf) go(j + 1, used + left[j].len + kerf, [...pick, j])
    }
    go(1, left[0].len + kerf, [0])
    out.push(best.map(j => left[j]))
    left = left.filter((_, j) => !best.includes(j))
  }
  return out
}
function Num({ value, onChange, label, w }) {
  const [t, setT] = useState('')
  return <Entry label={label} type="number" w={w} h={36} align="end" size={16} font="grotesk" value={t !== '' && Number(t) === value ? t : value ? String(value) : ''} onChange={v => { setT(v); onChange(Math.max(0, Number(v) || 0)) }} />
}

function Plank({ parts, L, kerf, names, no }) {
  const high = screen.narrow ? 62 : 74
  let at = 0
  return (
    <Draw w="fill" h={high + 22} label={`Board ${no}: ${parts.map(p => p.name).join(', ')}`}>
      {({ w }) => {
        at = 0
        const u = w / L, used = parts.reduce((s, p) => s + p.len + kerf, 0) - kerf, end = Math.min(w, used * u), waves = [.2, .38, .63, .84].map((k, i) => `M0 ${high * k}C${w * .3} ${high * (k + (i % 2 ? .09 : -.08) * (no % 3 - 1.4))} ${w * .6} ${high * (k + .07)} ${w} ${high * (k - .03)}`).join('')
        return <>
          <Rect x={0} y={0} w={w} h={high} fill="#f0dcb6" /><Path d={waves} stroke="#d9bd8c" strokeW={1.5} />
          <Rect x={end} y={0} w={w - end} h={high} fill="#c39f69" /><Path d={Array.from({ length: Math.floor((w - end) / 12) }, (_, i) => `M${end + i * 12} ${high}L${Math.min(w, end + i * 12 + 14)} 0`).join('')} stroke="#a98753" strokeW={1} />
          {parts.map((p, i) => { const x = at * u, wide = p.len * u; at += p.len + kerf
            return <Fragment key={i}>
              {i > 0 && <Line x1={x} y1={-2} x2={x + 1} y2={high + 6} stroke="text" strokeW={2} />}
              <Label x={x + wide / 2} y={high * .44} anchor="center" base="middle" font="hand" weight={700} size={wide > 120 ? 28 : 24}>{wide > p.name.length * 11 + 14 ? p.name : names.get(p.id)}</Label>
              <Label x={x + wide / 2} y={high * .8} anchor="center" base="middle" size={12} weight={500} color="muted">{p.len}</Label>
              {wide > 34 && <Label x={Math.min(w - 2, x + wide)} y={high + 18} anchor="end" size={11} color="accent" weight={600}>{Math.round(at - kerf)}</Label>}
            </Fragment> })}
          <Line x1={end} y1={-2} x2={end + 1} y2={high + 6} stroke="text" strokeW={2} />
        </>
      }}
    </Draw>
  )
}

export default function BoardCutter() {
  const pieces = useRecords('./pieces')
  const [L, setL] = useSaved('stock', 2400), [kerf, setKerf] = useSaved('kerf', 3), n = screen.narrow
  const boards = useMemo(() => pack(pieces, L, kerf), [pieces, L, kerf]), names = new Map(pieces.map((p, i) => [p.id, String.fromCharCode(65 + i % 26)]))
  const total = boards.flat().reduce((s, p) => s + p.len, 0), waste = boards.length ? 1 - total / (boards.length * L) : 0
  const least = Math.ceil(boards.flat().reduce((s, p) => s + p.len + kerf, 0) / (L + kerf)), tooLong = pieces.filter(p => p.len > L)
  const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][boards.length] ?? boards.length
  return (
    <Row w="fill" minH={screen.height} align="stretch" wrap={n}>
      <Col grow minW={n ? screen.width : 0} pad={n ? [16, 22] : [44, 40]} gap={n ? 18 : 26}>
        <Col gap={0}><Text font="hand" weight={700} size={n ? 52 : 76} leading={.95}>{words} board{boards.length === 1 ? '' : 's'}</Text>
          <Text size={16} color="muted">{boards.length ? `${Math.round(waste * 100)}% goes to the offcut bin. ${boards.length === least ? 'No plan can use fewer.' : `The sum of the pieces would need at least ${least}.`}` : 'Write a piece on the list to start.'}</Text></Col>
        <Col gap={8}>{boards.map((b, i) => <Plank key={i} no={i + 1} parts={b} L={L} kerf={kerf} names={names} />)}</Col>
        {tooLong.length > 0 && <Text color="accent" weight={600}>{tooLong.map(p => p.name).join(', ')}: longer than the board.</Text>}
        <Text size="sm" color="muted">Red figures: where to mark, measured from the left end. Each cut takes {kerf} mm.</Text>
      </Col>
      <Col w={n ? 'fill' : 350} bg="surface" pad={n ? [16, 22] : [26, 40]} gap={16}>
        <Text font="hand" size={34} weight={700}>Cut list</Text>
        <Col gap={0}>
          {pieces.map(p => <Row key={p.id} w="fill" h={48} gap={8} border="line" borders="b">
            <Text w={20} font="hand" size={24} weight={700} color="accent">{names.get(p.id)}</Text>
            <Entry grow label="Piece" value={p.name} onChange={v => pieces.put(p.id, { name: v })} size={16} />
            <Num label={`Length of ${p.name}`} w={56} value={p.len} onChange={v => pieces.put(p.id, { len: v })} />
            <Text color="muted">×</Text><Num label={`How many ${p.name}`} w={28} value={p.n} onChange={v => pieces.put(p.id, { n: Math.min(60, Math.round(v)) })} />
            <Icon name="close" size={15} color="muted" label={`Remove ${p.name}`} onPress={() => pieces.remove(p.id)} /></Row>)}
          <Row pad={[0, 12]}><Button icon="plus" kind="outline" onPress={() => pieces.add({ name: 'New piece', len: 400, n: 1 })}>Add a piece</Button></Row>
        </Col>
        <Space h={4} />
        <Text weight={600}>Boards at the yard</Text>
        <Row wrap gap={6} w="fill">{[1800, 2400, 3000, 3600, 4200, 4800].map(x => <Row key={x} h={40} w={n ? 104 : 94} justify="center" radius={3} bg={x === L ? 'text' : undefined} border="text" borderW={1.5} onPress={() => setL(x)} label={`${x} mm boards`}><Text weight={600} color={x === L ? 'surface' : 'text'}>{x}</Text></Row>)}</Row>
        <Row w="fill"><Text grow>Saw blade, mm</Text><Stepper value={kerf} min={1} max={6} onChange={setKerf} /></Row>
      </Col>
    </Row>
  )
}
