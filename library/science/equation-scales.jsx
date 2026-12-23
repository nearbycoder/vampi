export const page = { title: 'Equation scales', icon: 'flask', about: 'Balance reactions, one element at a time', style: {
  dark: false, colors: { bg: '#ffd21f', surface: '#ffde55', raised: '#ffe788', line: '#c79c00', text: '#15130a', muted: '#5c4d0c', accent: '#15130a', onAccent: '#ffd21f' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 13, sm: 14, md: 16, lg: 19, xl: 25, title: 34, hero: 80 }, radius: { control: 999, card: 0 }, line: 2 } }

const TASKS = [
  ['Water from its elements', 'H2 + O2 > H2O'], ['Burning methane', 'CH4 + O2 > CO2 + H2O'], ['Making ammonia', 'N2 + H2 > NH3'], ['Iron rusts', 'Fe + O2 > Fe2O3'],
  ['Zinc in acid', 'Zn + HCl > ZnCl2 + H2'], ['Burning propane', 'C3H8 + O2 > CO2 + H2O'], ['Thermite', 'Al + Fe2O3 > Al2O3 + Fe'], ['Photosynthesis', 'CO2 + H2O > C6H12O6 + O2'],
  ['Lime and phosphoric acid', 'Ca(OH)2 + H3PO4 > Ca3(PO4)2 + H2O'], ['Burning octane', 'C8H18 + O2 > CO2 + H2O'],
].map(([name, words]) => { const [left, right] = words.split(' > ').map(s => s.split(' + ')); return { name, words, left, right } })
const INK = { H: '#ffffff', O: '#d9281e', C: '#2b2b2b', N: '#2f55c8', Fe: '#c4631c', Cl: '#2f9e44', Zn: '#7c86a5', Al: '#9aa0a6', Ca: '#6a9a3b', P: '#e07b00' }

// "Ca3(PO4)2" gives { Ca: 3, P: 2, O: 8 }.
function atoms(f) {
  const back = [{}]
  for (const [, el, n, open, m] of f.matchAll(/([A-Z][a-z]?)(\d*)|(\()|\)(\d*)/g)) {
    if (el) back.at(-1)[el] = (back.at(-1)[el] ?? 0) + Number(n || 1)
    else if (open) back.push({})
    else { const inner = back.pop(); for (const [k, v] of Object.entries(inner)) back.at(-1)[k] = (back.at(-1)[k] ?? 0) + v * Number(m || 1) }
  }
  return back[0]
}
const count = (list, by, el) => list.reduce((s, f, i) => s + (atoms(f)[el] ?? 0) * by[i], 0)
const common = (a, b) => b ? common(b, a % b) : a

const Formula = ({ f, size }) => <Row align="end" gap={0}>{f.split(/(\d+)/).filter(Boolean).map((s, i) => <Text key={i} size={/\d/.test(s) ? size * 0.55 : size} weight={600} leading={/\d/.test(s) ? 1.1 : 1.15}>{s}</Text>)}</Row>

function Term({ f, by, size, onChange }) {
  const n = screen.narrow
  return (
    <Col gap={n ? 2 : 6} align="center">
      <Row gap={n ? 4 : 8} align="center">
        <Text size={n ? 40 : size} weight={800} leading={1} color={by === 1 ? 'muted' : 'text'}>{by}</Text>
        <Formula f={f} size={n ? 24 : size * 0.62} />
      </Row>
      <Row gap={4}><Button size="sm" kind="plain" icon="minus" label={`One ${f} less`} off={by <= 1} onPress={() => onChange(by - 1)} /><Button size="sm" kind="plain" icon="plus" label={`One ${f} more`} off={by >= 30} onPress={() => onChange(by + 1)} /></Row>
    </Col>
  )
}

function Scale({ el, a, b }) {
  return (
    <Col gap={0}>
      <Draw w="fill" h={150} label={`${el}: ${a} before, ${b} after`}>
        {({ w, h }) => {
          const tilt = Math.max(-0.24, Math.min(0.24, (b - a) * 0.05)), cx = w / 2, cy = 72, arm = Math.min(w / 2 - 26, 96), end = s => [cx + s * Math.cos(tilt) * arm, cy + s * Math.sin(tilt) * arm]
          const pile = (s, n) => { const [x, y] = end(s), show = Math.min(n, 21); let k = 0; return Array.from({ length: 6 }, (_, r) => Array.from({ length: Math.max(0, Math.min(6 - r, show - [0, 6, 11, 15, 18, 20][r])) }, (_, i) => <Circle key={k++} cx={x + (i - (Math.min(6 - r, show - [0, 6, 11, 15, 18, 20][r]) - 1) / 2) * 9} cy={y - 8 - r * 8} r={4.6} fill={INK[el]} stroke="text" strokeW={1} />)) }
          return (
            <>
              <Path d={`M${cx} ${cy}L${cx - 15} ${h - 26}H${cx + 15}Z`} fill="text" />
              <Line x1={end(-1)[0]} y1={end(-1)[1]} x2={end(1)[0]} y2={end(1)[1]} stroke="text" strokeW={5} />
              {[-1, 1].map(s => <Line key={s} x1={end(s)[0] - 25} x2={end(s)[0] + 25} y1={end(s)[1] - 1} y2={end(s)[1] - 1} stroke="text" strokeW={5} />)}
              <Circle cx={cx} cy={cy} r={7} fill={a === b ? 'bg' : 'text'} stroke="text" strokeW={4} />
              {pile(-1, a)}{pile(1, b)}
              <Label x={cx - arm} y={h - 6} anchor="center" size={20} weight={700}>{a}</Label><Label x={cx + arm} y={h - 6} anchor="center" size={20} weight={700}>{b}</Label>
              <Label x={cx} y={h - 6} anchor="center" size={17} weight={600}>{el}</Label>
            </>
          )
        }}
      </Draw>
    </Col>
  )
}

export default function EquationScales() {
  const n = screen.narrow
  const [at, setAt] = useSaved('at', 1)
  const [all, setAll] = useSaved('numbers', { 1: [1, 2, 1, 1] })
  const [done, setDone] = useSaved('done', ['H2 + O2 > H2O'])
  const task = TASKS[at], terms = [...task.left, ...task.right], by = all[at] ?? terms.map(() => 1), L = task.left.length
  const els = [...new Set(terms.flatMap(f => Object.keys(atoms(f))))], sums = els.map(el => [el, count(task.left, by, el), count(task.right, by.slice(L), el)])
  const level = sums.every(([, a, b]) => a === b), least = by.reduce(common) === 1, solved = level && least
  const change = (i, v) => {
    const next = by.map((q, j) => j === i ? v : q)
    setAll({ ...all, [at]: next })
    if (next.reduce(common) === 1 && els.every(el => count(task.left, next, el) === count(task.right, next.slice(L), el)) && !done.includes(task.words)) setDone([...done, task.words])
  }
  const big = task.words.length > 26 ? 66 : task.words.length > 20 ? 88 : 104, go = to => setAt((to + TASKS.length) % TASKS.length)
  const side = (list, off) => list.map((f, i) => <Fragment key={f}>{i > 0 && <Text size={n ? 26 : 40} weight={300}>+</Text>}<Term f={f} size={big} by={by[off + i]} onChange={v => change(off + i, v)} /></Fragment>)
  return (
    <Col w="fill" minH={screen.height} pad={n ? 18 : [52, 40]} gap={n ? 22 : 34} justify="between">
      <Row w="fill" gap={16} align="start" wrap={n}>
        <Col grow gap={2} minW={230}><Text size={n ? 'xl' : 'title'} weight={700} leading={1.1}>{task.name}</Text><Text color="muted">{done.length} of {TASKS.length} balanced</Text></Col>
        <Row gap={6}><Button icon="chevron-left" kind="outline" label="Reaction before" onPress={() => go(at - 1)} /><Button icon="chevron-right" kind="outline" label="Next reaction" onPress={() => go(at + 1)} /></Row>
      </Row>
      <Row w="fill" gap={n ? 12 : 24} wrap justify={n ? 'start' : 'center'}>
        {side(task.left, 0)}
        <Draw w={n ? 44 : 76} h={30} label="becomes"><Path d={`M2 15H${n ? 40 : 72}M${n ? 28 : 60} 5L${n ? 40 : 72} 15L${n ? 28 : 60} 25`} stroke="text" strokeW={4} /></Draw>
        {side(task.right, L)}
      </Row>
      <Col w="fill" gap={16} pad={[22, 0, 0, 0]} border="text" borders="t" borderW={4}>
        <Grid cols={n ? 2 : Math.max(3, els.length)} gap={n ? 12 : 28}>{sums.map(([el, a, b]) => <Scale key={el} el={el} a={a} b={b} />)}</Grid>
        <Row w="fill" gap={16} wrap={n}>
          <Text grow size="lg" weight={500} minW={240}>{solved ? 'Balanced. Nothing is lost and nothing is made.' : level ? 'Level, but every number can be divided further.' : `${sums.filter(([, a, b]) => a !== b).map(s => s[0]).join(' and ')} ${sums.filter(([, a, b]) => a !== b).length > 1 ? 'do' : 'does'} not match yet.`}</Text>
          <Button kind="quiet" onPress={() => setAll({ ...all, [at]: terms.map(() => 1) })}>Start again</Button>
          <Button kind={solved ? 'primary' : 'outline'} onPress={() => { const next = TASKS.findIndex((t, i) => i !== at && !done.includes(t.words)); go(next < 0 ? at + 1 : next) }}>Next to balance</Button>
        </Row>
      </Col>
    </Col>
  )
}
