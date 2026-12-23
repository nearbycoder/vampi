export const page = { title: 'Pea square', icon: 'leaf', about: 'Cross two plants the way Mendel did', style: {
  dark: false, colors: { bg: '#e4f1c4', surface: '#f3f9e2', raised: '#d3e6a6', line: '#a9c573', text: '#1f3311', muted: '#54703a', accent: '#2f6b1c', onAccent: '#f3f9e2' },
  fonts: { body: 'slab', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 16, lg: 19, xl: 24, title: 36, hero: 60 }, radius: { control: 999, card: 0 } } }

// A gene is two letters. A capital wins over a small one: R round, Y yellow.
const sorted = (a, b) => a < b ? a + b : b + a
const gametes = p => p[0].split('').flatMap(r => p[1].split('').map(y => r + y))
const looks = (r, y) => [r.includes('R') ? 'round' : 'wrinkled', y.includes('Y') ? 'yellow' : 'green']
const KINDS = ['round yellow', 'round green', 'wrinkled yellow', 'wrinkled green']

function Pea({ x, y, r, kind, onPress }) {
  const [shape, hue] = kind.split(' '), fill = hue === 'yellow' ? { from: '#ffe166', to: '#e0a711', angle: 150 } : { from: '#a4d65a', to: '#4c9128', angle: 150 }, rim = hue === 'yellow' ? '#a87708' : '#2f6b1c'
  // A dented skin: lobes of unequal size around the middle.
  const dents = [0.93, 0.84, 0.95, 0.82, 0.9, 0.85, 0.96], turn = 2 * Math.PI / 7, at = (a, q) => `${(x + Math.cos(a) * r * q).toFixed(1)} ${(y + Math.sin(a) * r * q).toFixed(1)}`
  const bumpy = `M${at(0, 0.93)}` + dents.map((_, i) => `Q${at((i + 0.5) * turn, 1.16)} ${at((i + 1) * turn, dents[(i + 1) % 7])}`).join('') + 'Z', folds = dents.map((q, i) => `M${at(i * turn, q)}Q${at(i * turn + 0.25, q * 0.7)} ${at(i * turn + 0.1, i % 2 ? 0.3 : 0.5)}`).join('')
  return shape === 'round' ? <><Circle cx={x} cy={y} r={r} fill={fill} stroke={rim} strokeW={1.2} onPress={onPress} /><Circle cx={x - r * 0.32} cy={y - r * 0.36} r={r * 0.17} fill="#ffffff" opacity={0.65} /></>
    : <><Path d={bumpy} fill={fill} stroke={rim} strokeW={1.2} onPress={onPress} /><Path d={folds} stroke={rim} strokeW={1.2} opacity={0.7} /></>
}

function Parent({ name, genes, onChange }) {
  const next = { RR: 'Rr', Rr: 'rr', rr: 'RR', YY: 'Yy', Yy: 'yy', yy: 'YY' }, [shape, hue] = looks(...genes)
  return (
    <Row w="fill" gap={14} pad={[0, 12]} border="line" borders="b">
      <Draw w={54} h={54}><Pea x={27} y={27} r={22} kind={`${shape} ${hue}`} /></Draw>
      <Col grow gap={0}><Text size="sm" color="muted">{name}</Text><Text size="lg">{shape}, {hue}</Text></Col>
      {genes.map((g, i) => <Button key={i} size="lg" kind="outline" label={`Change ${g}`} onPress={() => onChange(genes.map((q, k) => k === i ? next[g] : q))}>{g}</Button>)}
    </Row>
  )
}

export default function PeaSquare() {
  const n = screen.narrow
  const [ma, setMa] = useSaved('mother', ['Rr', 'Yy'])
  const [pa, setPa] = useSaved('father', ['Rr', 'Yy'])
  const [crop, setCrop] = useSaved('crop', [0, 0, 0, 0])
  const [pick, setPick] = useState(null)
  const rows = gametes(ma), cols = gametes(pa), child = (i, j) => [sorted(rows[i][0], cols[j][0]), sorted(rows[i][1], cols[j][1])]
  const all = rows.flatMap((_, i) => cols.map((_, j) => child(i, j))), share = KINDS.map(k => all.filter(c => looks(...c).join(' ') === k).length), total = crop.reduce((a, b) => a + b, 0)
  const change = f => v => { f(v); setCrop([0, 0, 0, 0]); setPick(null) }
  const sow = count => { const c = [...crop]; for (let i = 0; i < count; i++) c[KINDS.indexOf(looks(...child(Math.floor(Math.random() * 4), Math.floor(Math.random() * 4))).join(' '))]++; setCrop(c) }
  // How far the crop is from what the square promises: chi squared, one part for every kind that can appear.
  const chi = total ? share.reduce((s, q, i) => q ? s + (crop[i] - total * q / 16) ** 2 / (total * q / 16) : s, 0) : 0, free = share.filter(Boolean).length - 1, odd = chi > [0, 3.84, 5.99, 7.81][free]
  const square = ({ w, h }) => {
    const left = n ? 34 : 56, u = Math.min((w - left) / 4, (h - left) / 4), ox = left + Math.max(0, (w - left - u * 4) / 2), X = j => ox + j * u, Y = i => left + i * u
    return (
      <>
        {all.map((c, k) => { const i = k >> 2, j = k % 4, on = pick === k; return (
          <Fragment key={k}>
            <Rect x={X(j) + 1} y={Y(i) + 1} w={u - 2} h={u - 2} fill={on ? 'raised' : 'surface'} onPress={() => setPick(on ? null : k)} />
            <Pea x={X(j) + u / 2} y={Y(i) + u * 0.43} r={u * 0.27} kind={looks(...c).join(' ')} onPress={() => setPick(on ? null : k)} />
            <Label x={X(j) + u / 2} y={Y(i) + u - (n ? 9 : 13)} anchor="center" size={n ? 13 : 16} weight={on ? 700 : 400} color="muted">{c.join(' ')}</Label>
          </Fragment>) })}
        {cols.map((g, j) => <Label key={'c' + j} x={X(j) + u / 2} y={left - 13} anchor="center" size={n ? 19 : 28} font="didone" weight={700} color={pick !== null && pick % 4 === j ? 'text' : 'muted'}>{g}</Label>)}
        {rows.map((g, i) => <Label key={'r' + i} x={ox - 12} y={Y(i) + u / 2} anchor="end" base="middle" size={n ? 19 : 28} font="didone" weight={700} color={pick !== null && pick >> 2 === i ? 'text' : 'muted'}>{g}</Label>)}
      </>
    )
  }
  return (
    <Row w="fill" minH={screen.height} pad={n ? 14 : [48, 36]} gap={n ? 20 : 60} align={n ? 'start' : 'center'} wrap={n}>
      <Col w={n ? '100%' : 700}><Draw w="fill" h={n ? 372 : Math.min(700, screen.height - 80)} label="All sixteen crosses: press one">{square}</Draw></Col>
      <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 16 : 24}>
        <Text size={n ? 40 : 60} font="didone" weight={700} leading={1}>{share.filter(Boolean).join(' : ')}</Text>
        <Col w="fill" gap={0} border="line" borders="t"><Parent name="Mother" genes={ma} onChange={change(setMa)} /><Parent name="Father" genes={pa} onChange={change(setPa)} /></Col>
        <Text leading={1.5}>{pick !== null ? `${rows[pick >> 2]} from the mother meets ${cols[pick % 4]} from the father: ${looks(...all[pick]).join(' and ')}.` : 'Press the letters to change a parent. One capital is enough to make a pea round or yellow.'}</Text>
        <Col w="fill" gap={10}>
          {KINDS.map((k, i) => (share[i] > 0 || crop[i] > 0) && <Row key={k} w="fill" gap={12}><Draw w={26} h={26}><Pea x={13} y={13} r={11} kind={k} /></Draw><Text w={n ? 130 : 150}>{k}</Text>
            <Draw grow h={16} label={`${crop[i]} of ${total}`}>{({ w, h }) => <><Rect x={0} y={5} w={w * share[i] / 9 * 0.9} h={h - 10} fill="line" /><Rect x={0} y={2} w={total ? w * Math.min(1, crop[i] / total * 16 / 9 * 0.9) : 0} h={h - 4} fill="accent" opacity={0.85} /></>}</Draw><Text w={46} align="end">{total ? crop[i] : `${share[i]}/16`}</Text></Row>)}
        </Col>
        <Row gap={8} wrap><Button kind="primary" onPress={() => sow(16)}>Sow 16</Button><Button kind="primary" onPress={() => sow(556)}>Sow 556</Button>{total > 0 && <Button kind="quiet" onPress={() => setCrop([0, 0, 0, 0])}>Clear the bed</Button>}</Row>
        <Text size="sm" color="muted">{total ? free ? `${total} peas harvested. ${odd ? 'That is further from the square than chance makes likely.' : 'Chance alone can explain the differences.'}` : `${total} peas, all alike.` : 'From Rr Yy with Rr Yy, Mendel reported 556 peas in 1865.'}</Text>
      </Col>
    </Row>
  )
}
