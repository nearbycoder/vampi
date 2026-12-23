export const page = { title: 'Kern by eye', icon: 'ruler', about: 'Slide the letters until the gaps look alike' }

// Letters are drawn on a height of 100. `w` is the width; the lists give how far the ink stands in from
// each side at five heights from top to bottom, which is what the eye really sees as space.
const A = {
  A: [84, 'M34 0H50L84 100H67L59 75H25L17 100H0ZM42 22L30 61H54Z', [34, 26, 17, 9, 1], [34, 26, 17, 9, 1]], V: [84, 'M0 0H17L42 76L67 0H84L50 100H34Z', [1, 9, 17, 26, 34], [1, 9, 17, 26, 34]], T: [72, 'M0 0H72V15H44V100H28V15H0Z', [0, 24, 28, 28, 28], [0, 24, 28, 28, 28]], O: [94, 'M47 -1.5A47 51.5 0 1 1 47 101.5A47 51.5 0 1 1 47 -1.5ZM47 13.5A31 36.5 0 1 0 47 86.5A31 36.5 0 1 0 47 13.5Z', [22, 5, 0, 5, 22], [22, 5, 0, 5, 22]],
  L: [60, 'M0 0H16V85H60V100H0Z', [0, 0, 0, 0, 0], [44, 44, 44, 36, 0]], I: [16, 'M0 0H16V100H0Z', [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], N: [76, 'M0 0H17L61 72V0H76V100H60L15 27V100H0Z', [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]], E: [60, 'M0 0H60V15H16V42H54V57H16V85H60V100H0Z', [0, 0, 0, 0, 0], [0, 38, 10, 38, 0]], H: [74, 'M0 0H16V41H58V0H74V100H58V57H16V100H0Z', [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]],
  R: [70, 'M0 0H36Q66 0 66 29Q66 51 47 56L70 100H52L31 58H16V100H0ZM16 15V44H34Q50 44 50 29.5Q50 15 34 15Z', [0, 0, 0, 0, 0], [16, 4, 12, 14, 2]], Y: [80, 'M0 0H18L40 42L62 0H80L48 59V100H32V59Z', [1, 11, 24, 32, 32], [1, 11, 24, 32, 32]], P: [66, 'M0 0H36Q66 0 66 31Q66 62 36 62H16V100H0ZM16 15V47H34Q50 47 50 31Q50 15 34 15Z', [0, 0, 0, 0, 0], [14, 1, 12, 48, 50]], W: [120, 'M0 0H17L33 74L52 0H68L87 74L103 0H120L96 100H78L60 30L42 100H24Z', [1, 6, 12, 18, 24], [1, 6, 12, 18, 24]], D: [80, 'M0 0H34Q80 0 80 50Q80 100 34 100H0ZM16 15V85H33Q64 85 64 50Q64 15 33 15Z', [0, 0, 0, 0, 0], [28, 6, 0, 6, 28]],
}
// Moves a path sideways and 24 down: only the numbers that are places change.
const shift = (d, x) => { let c = '', n = 0; return d.replace(/[A-Z]|-?[\d.]+/g, v => { if (/[A-Z]/.test(v)) { c = v; n = 0; return v } const i = n++; if (c === 'A') return i % 7 === 5 ? (+v + x).toFixed(1) : i % 7 === 6 ? +v + 24 : v; return c === 'H' || (c !== 'V' && i % 2 === 0) ? (+v + x).toFixed(1) : +v + 24 }) }
const WORDS = ['AVIATOR', 'WATERY', 'LAVA', 'TYPO', 'HOLIDAY', 'YONDER', 'PAVLOVA', 'TWILIT'], most = 46
// Space between two letters: the mean gap, where a very deep hollow counts only in part.
const white = (a, b, gap) => A[a][3].reduce((n, r, i) => n + Math.min(most, gap + r + A[b][2][i]), 0) / 5
// The gaps that give every pair the same white: search each one, for the mean white the reader has chosen.
const ideal = (word, mean) => [...word].slice(1).map((b, i) => { let lo = -45, hi = 70; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (white(word[i], b, m) < mean) lo = m; else hi = m } return Math.max(-40, Math.round(lo * 10) / 10) })
export const samples = { './tries': [{ word: 'LAVA', score: 71, gaps: [6, -9, -12], at: Date.now() - 9e7 }, { word: 'TYPO', score: 84, gaps: [-1, -4, 7], at: Date.now() - 8.8e7 }, { word: 'LAVA', score: 88, gaps: [2, -16, -18], at: Date.now() - 4e6 }] }

export default function KernByEye() {
  const tries = useRecords('./tries', { sort: 'at' })
  const [word, setWord] = useSaved('word', 'AVIATOR')
  const [gaps, setGaps] = useSaved('gaps', [12, 12, 12, 12, 12, 12])
  const [pick, setPick] = useState(1)
  const [shown, setShown] = useState(false)
  const hold = useRef(null)
  const slim = screen.narrow, ls = [...word], whites = ls.slice(1).map((b, i) => white(ls[i], b, gaps[i] ?? 12)), mean = whites.reduce((a, b) => a + b, 0) / whites.length, off = whites.map(v => v - mean)
  const score = Math.max(0, Math.round(100 - off.reduce((n, v) => n + Math.abs(v), 0) / off.length * 7)), xs = ls.reduce((o, l, i) => [...o, i ? o[i - 1] + A[ls[i - 1]][0] + (gaps[i - 1] ?? 12) : 0], []), wide = xs.at(-1) + A[ls.at(-1)][0], best = ideal(word, Math.max(12, mean))
  const W = screen.width, pad = slim ? 16 : 70, view = Math.max(wide + 24, 460), k = (W - pad * 2) / view, x0 = (view - wide) / 2, H = slim ? 200 : 178
  const start = w => { setWord(w); setGaps([...w].slice(1).map(() => 12)); setPick(1); setShown(false) }
  // Letters to the right of the moved one keep their own gaps and travel with it.
  const nudge = by => { setShown(false); setGaps(g => g.map((v, i) => (i === pick - 1 ? Math.max(-45, Math.min(70, Math.round((v + by) * 10) / 10)) : v))) }
  useKey('left', () => nudge(-1)); useKey('right', () => nudge(1)); useKey('up', () => setPick(Math.max(1, pick - 1))); useKey('down', () => setPick(Math.min(ls.length - 1, pick + 1)))
  const drag = e => {
    const x = e.x / e.w * view - x0
    if (e.phase === 'start') { let at = ls.findIndex((l, i) => x < xs[i] + A[l][0] + (gaps[i] ?? 0) / 2); if (at < 0) at = ls.length - 1; at = Math.max(1, at); setPick(at); setShown(false); hold.current = { at, x: e.x, gap: gaps[at - 1] } }
    else if (hold.current) { const { at, x: from, gap } = hold.current, v = Math.max(-45, Math.min(70, Math.round((gap + (e.x - from) / e.w * view * 2) * 10) / 10)); setGaps(g => g.map((o, i) => (i === at - 1 ? v : o))); if (e.phase === 'end') hold.current = null }
  }
  const check = () => { setShown(true); tries.add({ word, score, gaps, at: Date.now() }) }
  const top = {}; for (const t of tries) if (!top[t.word] || top[t.word].score < t.score) top[t.word] = t
  const worst = off.reduce((m, v, i) => (Math.abs(v) > Math.abs(off[m]) ? i : m), 0)
  const said = !shown ? 'Drag a letter. Everything after it comes along.' : score > 94 ? 'Even all the way through.' : `${ls[worst]} and ${ls[worst + 1]} are ${off[worst] > 0 ? 'too far apart' : 'too close'}.`
  const board = (
    <Draw w={W - pad * 2} h={H * k} view={[view, H]} label={`${word}. Drag a letter to move it`} cursor="ew-resize" onDrag={drag}>
      {shown && whites.map((v, i) => { const x = x0 + xs[i] + A[ls[i]][0], g = gaps[i], a = A[ls[i]][3], b = A[ls[i + 1]][2], ys = [0, 25, 50, 75, 100]; return <Path key={i} d={'M' + ys.map((y, j) => `${x - Math.min(a[j], 30)} ${y + 24}`).join('L') + 'L' + ys.map((y, j) => `${x + g + Math.min(b[j], 30)} ${y + 24}`).reverse().join('L') + 'Z'} fill="accent" opacity={0.16 + Math.min(0.6, Math.abs(off[i]) / 14)} /> })}
      {ls.map((l, i) => <Path key={i} d={shift(A[l][1], x0 + xs[i])} fill={i === pick && !shown ? 'accent' : 'text'} />)}
    </Draw>
  )
  const words = <Row w="fill" gap={slim ? 16 : 26} wrap>{WORDS.map(w => <Col key={w} gap={1} label={`Set ${w}`} onPress={() => start(w)}><Text weight={w === word ? 700 : 400} color={w === word ? 'text' : 'muted'}>{w}</Text><Text size="sm" color="muted">{top[w] ? `best ${top[w].score}` : 'not tried'}</Text></Col>)}</Row>
  const chart = (
    <Row w="fill" gap={0} h={slim ? 96 : 110} align="center">{whites.map((v, i) => { const d = shown ? off[i] : 0; return <Col key={i} grow align="center" gap={6} label={`Pick ${ls[i]}${ls[i + 1]}`} onPress={() => setPick(i + 1)}><Stack w="fill" h={56} align="center" justify="center"><Col w="fill" h={1} bg="line" />{shown && <Col w={slim ? 12 : 18} h={Math.max(3, Math.min(27, Math.abs(d) * 2.4))} y={d > 0 ? 28 - Math.max(3, Math.min(27, d * 2.4)) : 28} bg={Math.abs(d) > 2 ? 'accent' : 'text'} />}</Stack><Text size="sm" weight={pick === i + 1 ? 700 : 400} color={pick === i + 1 ? 'text' : 'muted'}>{ls[i] + ls[i + 1]}</Text></Col> })}</Row>
  )
  const past = tries.filter(t => t.word === word).slice(-(slim ? 4 : 6)).reverse()
  const act = <Row w="fill" gap={8} wrap><Button kind="primary" size="lg" onPress={check}>Check</Button><Button size="lg" onPress={() => { setGaps(best); setShown(false) }}>Show me</Button><Button size="lg" icon="refresh" label="Start this word again" onPress={() => start(word)} /><Space /><Button size="lg" icon="chevron-left" label="Closer" onPress={() => nudge(-1)} /><Button size="lg" icon="chevron-right" label="Wider" onPress={() => nudge(1)} /></Row>
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={24} pad={[pad, slim ? 20 : 36]}>
      {words}
      <Col w="fill" gap={slim ? 14 : 20}>{board}{chart}</Col>
      <Grid cols={slim ? 1 : 2} gap={slim ? 24 : 70} align="end">
        <Col gap={18}><Row w="fill" gap={18} align="end">{shown && <Text size={slim ? 64 : 88} weight={700} leading={0.9}>{score}</Text>}<Text grow size={20} lines={2}>{said}</Text></Row>{act}</Col>
        <Col gap={0}>{past.length ? past.map(t => <Row key={t.id} h={36} gap={12} border="line" borders="t" label={`Use the spacing that scored ${t.score}`} onPress={() => { setGaps(t.gaps); setShown(false) }}><Text weight={700} w={34}>{t.score}</Text><Text grow size="sm" mono color="muted" lines={1}>{t.gaps.map(Math.round).join('  ')}</Text><Button size="sm" kind="quiet" icon="close" label="Remove this try" onPress={() => tries.remove(t.id)} /></Row>) : <Text color="muted">Tries at this word are kept here, so you can go back to one.</Text>}</Col>
      </Grid>
    </Col>
  )
}
