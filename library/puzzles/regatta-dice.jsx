export const page = { title: 'Regatta dice', icon: 'ship', about: 'Five dice, three throws, thirteen lines to fill', style: {
  dark: false, colors: { bg: '#fbfaf6', surface: '#ffffff', raised: '#e9edf4', line: '#c8d0dd', text: '#0d2347', muted: '#5b6a84', accent: '#d8232f', onAccent: '#ffffff' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 4, card: 0 }, sizes: { md: 18 } } }
export const samples = { './races': [{ total: 187 }, { total: 224 }, { total: 203 }, { total: 241 }, { total: 196 }] }

const sum = d => d.reduce((a, b) => a + b, 0), most = d => Math.max(...[1, 2, 3, 4, 5, 6].map(v => d.filter(x => x === v).length)), run = (d, n) => [1, 2, 3].some(a => Array.from({ length: n }, (_, k) => a + k).every(v => d.includes(v) && v < 7))
const LINES = [
  ...['Ones', 'Twos', 'Threes', 'Fours', 'Fives', 'Sixes'].map((name, i) => [name, `Add the ${name.toLowerCase()}`, d => sum(d.filter(v => v === i + 1))]),
  ['Three alike', 'Add all five', d => most(d) >= 3 ? sum(d) : 0], ['Four alike', 'Add all five', d => most(d) >= 4 ? sum(d) : 0], ['Full crew', 'Three and two, 25', d => new Set(d).size === 2 && most(d) === 3 ? 25 : 0],
  ['Short leg', 'Four in order, 30', d => run(d, 4) ? 30 : 0], ['Long leg', 'Five in order, 40', d => run(d, 5) ? 40 : 0], ['Flagship', 'Five alike, 50', d => most(d) === 5 ? 50 : 0], ['Open water', 'Add all five', sum],
]
const FLAGS = [['#d8232f', '#ffffff'], ['#0b4ea2', '#ffd21f'], ['#ffd21f', '#0d2347'], ['#ffffff', '#0b4ea2'], ['#0d2347', '#ffffff'], ['#d8232f', '#ffd21f']]
const PIPS = [[], [[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, -1], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]]]
const FIRST = { dice: [4, 2, 4, 6, 1], keep: [true, false, true, false, false], thrown: 1, card: Array(13).fill(null).with(0, 2).with(8, 25).with(12, 21), extra: 0 }

export default function RegattaDice() {
  const [g, setG] = useSaved('race', FIRST)
  const [spin, setSpin] = useState(0)
  const races = useRecords('./races')
  const { dice, keep, thrown, card } = g, over = card.every(v => v !== null), upper = sum(card.slice(0, 6).map(v => v ?? 0)), bonus = upper >= 63 ? 35 : 0, total = c => { const u = sum(c.slice(0, 6).map(v => v ?? 0)); return sum(c.map(v => v ?? 0)) + (u >= 63 ? 35 : 0) }
  const cast = () => { if (thrown === 3 || over) return; setSpin(6); setG({ ...g, thrown: thrown + 1 }) }
  // The free dice tumble for a moment, then lie still.
  useInterval(() => { setG(v => ({ ...v, dice: v.dice.map((x, i) => v.thrown > 1 && v.keep[i] ? x : 1 + Math.floor(Math.random() * 6)) })); setSpin(n => n - 1) }, spin > 0 ? 70 : null)
  const hold = i => { if (thrown && thrown < 3 && !spin && !over) setG({ ...g, keep: keep.with(i, !keep[i]) }) }
  const write = i => {
    if (!thrown || spin || card[i] !== null) return
    const next = card.with(i, LINES[i][2](dice))
    if (next.every(v => v !== null)) races.add({ total: total(next) })
    setG({ ...g, card: next, thrown: 0, keep: Array(5).fill(false) })
  }
  const again = () => { setG({ dice: [1, 2, 3, 4, 5], keep: Array(5).fill(false), thrown: 0, card: Array(13).fill(null) }); setSpin(0) }
  useKey('space', cast); for (let i = 0; i < 5; i++) useKey(String(i + 1), () => hold(i))
  const small = screen.narrow, dw = small ? screen.width : 470, dh = small ? 96 : screen.height - 250, s = small ? 60 : Math.min(150, dh / 3.3)
  const at = small ? [0, 1, 2, 3, 4].map(i => [16 + s / 2 + i * (screen.width - 32 - s) / 4, dh / 2]) : [[0.3, 0.17], [0.7, 0.17], [0.5, 0.5], [0.3, 0.83], [0.7, 0.83]].map(([x, y]) => [x * dw, y * dh])
  const table = (
    <Draw w={dw} h={dh} label="Dice" cursor="pointer" onPress={e => { const i = at.findIndex(([x, y]) => Math.abs(x - e.x) < s * 0.58 && Math.abs(y - e.y) < s * 0.58); if (i >= 0) hold(i) }}>
      {dice.map((v, i) => { // each die is a signal flag of its own two colours
        const [x, y] = at[i], [bg, ink] = FLAGS[i], kept = thrown > 0 && keep[i], z = kept ? s * 0.88 : s
        return <Fragment key={i}><Rect x={x - z / 2 + 5} y={y - z / 2 + 7} w={z} h={z} r={z * 0.12} fill="#0d2347" opacity={0.15} motion="smooth" />{kept && <Rect x={x - s * 0.55} y={y - s * 0.55} w={s * 1.1} h={s * 1.1} r={s * 0.16} stroke="#0d2347" strokeW={small ? 3 : 5} />}<Rect x={x - z / 2} y={y - z / 2} w={z} h={z} r={z * 0.12} fill={bg} stroke="#0d2347" strokeW={1.5} opacity={thrown ? 1 : 0.35} motion="smooth" />{PIPS[v].map(([a, b], k) => <Circle key={k} cx={x + a * z * 0.27} cy={y + b * z * 0.27} r={z * 0.095} fill={ink} opacity={thrown ? 1 : 0.35} />)}</Fragment>
      })}
    </Draw>
  )
  const last = races.at(-1), best = Math.max(0, ...races.map(r => r.total)), rh = small ? 36 : (screen.height - 118) / 14
  const line = i => { const [name, about, score] = LINES[i], v = card[i], can = v === null && thrown > 0 && !spin, p = can ? score(dice) : 0; return (
    <Row key={name} w="fill" h={rh} gap={10} pad={[small ? 8 : 14, 0]} border="line" borders="b" onPress={can ? () => write(i) : undefined} label={name} hover={{ bg: 'raised' }}>
      <Text grow size={small ? 17 : 21} weight={600} lines={1} color={v === null ? 'text' : 'muted'}>{name}</Text>{!small && <Text size={16} color="muted">{about}</Text>}
      <Text w={small ? 30 : 62} align="right" size={small ? 19 : 25} weight={700} color={v !== null ? 'text' : p ? 'accent' : 'muted'}>{v ?? (can ? p : '')}</Text>
    </Row>) }
  const foot = <Row w="fill" h={rh} pad={[small ? 8 : 14, 0]} border="text" borders="b" borderW={2}><Text grow size={small ? 15 : 18} color="muted">{bonus ? 'Upper bonus' : `Bonus at 63, now ${upper}`}</Text><Text size={small ? 17 : 22} weight={700}>{bonus || ''}</Text></Row>
  const say = over ? (last && last.total >= best ? 'Your best race' : 'Race over') : !thrown ? 'Throw all five' : spin ? 'Throwing' : thrown === 3 ? 'Now write a line' : `Throw ${thrown} of 3`
  const act = over ? <Button wide size="lg" kind="primary" onPress={again}>New race</Button> : <Button wide size="lg" kind="primary" off={thrown === 3 || spin > 0} onPress={cast}>{thrown ? `Throw ${5 - keep.filter(Boolean).length} again` : 'Throw'}</Button>
  const strip = <Row w="fill" gap={0} h={small ? 8 : 14}>{['#d8232f', '#ffd21f', '#0b4ea2', '#ffffff', '#0d2347', '#d8232f', '#ffffff', '#0b4ea2', '#ffd21f', '#0d2347'].map((c, i) => <Col key={i} grow h={small ? 8 : 14} bg={c} />)}</Row>
  return small
    ? <Col w="fill" minH={screen.height} gap={0}>{strip}<Row w="fill" pad={[16, 12]} align="end"><Text grow size={34} weight={700} leading={1}>{say}</Text><Text size={44} weight={700} leading={0.9}>{total(card)}</Text></Row>{table}<Col w="fill" pad={[16, 6]}>{act}</Col><Row w="fill" gap={12} pad={[16, 8]} align="start"><Col grow gap={0}>{[0, 1, 2, 3, 4, 5].map(line)}{foot}</Col><Col grow gap={0}>{[6, 7, 8, 9, 10, 11, 12].map(line)}</Col></Row><Row pad={[16, 4]}><Text size={16} color="muted">Best race {best}, {races.length} sailed</Text></Row></Col>
    : <Col w="fill" h={screen.height} gap={0}>{strip}<Row w="fill" grow gap={0} align="stretch"><Col w={dw + 40} pad={[20, 24]} gap={10}><Row w="fill" pad={[20, 0]} align="end"><Text grow size={46} weight={700} leading={1}>{say}</Text><Text size={18} color="muted">keep a die by pressing it</Text></Row>{table}<Col w="fill" pad={[20, 0]}>{act}</Col></Col>
      <Col grow pad={[16, 44, 0, 10]} gap={0}><Row w="fill" h={64} align="end" pad={[14, 0]}><Text grow size={18} color="muted">Best race {best}, {races.length} sailed</Text><Text size={64} weight={700} leading={0.9}>{total(card)}</Text></Row>{[0, 1, 2, 3, 4, 5].map(line)}{foot}{[6, 7, 8, 9, 10, 11, 12].map(line)}</Col></Row></Col>
}
