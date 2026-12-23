const TREBLE = 'M31 -80Q30 -85 29 -91Q28 -96 28 -101Q28 -106 29 -110Q30 -114 31 -118Q32 -122 34 -125Q36 -129 39 -131Q41 -133 43 -133Q45 -133 49 -125Q51 -121 52 -116Q53 -111 53 -105Q53 -98 52 -91Q50 -84 46 -78Q42 -71 37 -67L41 -50Q42 -50 43 -50Q51 -50 56 -47Q60 -43 63 -38Q66 -32 66 -25Q66 -18 62 -12Q58 -5 50 -2Q51 -1 53 12Q55 21 55 22Q55 28 52 31Q50 35 46 38Q41 40 36 40Q31 40 27 38Q23 36 21 32Q18 29 18 24Q18 20 21 16Q24 13 29 13Q33 13 36 16Q38 19 38 24Q38 27 36 30Q33 33 29 33Q31 36 36 36Q43 36 47 32Q51 28 51 20Q50 13 47 -1Q44 0 39 0Q30 0 22 -5Q14 -10 10 -18Q5 -27 5 -36Q5 -45 9 -53Q13 -61 19 -68Q25 -74 31 -80ZM34 -83Q42 -90 44 -94Q49 -107 49 -111Q49 -118 44 -118Q38 -114 36 -110Q32 -98 32 -93Q32 -90 34 -83ZM40 -38Q29 -34 29 -25Q29 -17 38 -12Q33 -13 30 -15Q24 -21 24 -29Q24 -42 37 -49L34 -64Q12 -46 12 -28Q12 -3 38 -3L46 -4ZM50 -6Q59 -10 59 -23Q59 -38 43 -38Z'
const BASS = 'M5 -12Q22 -23 29 -30Q34 -35 37 -41Q41 -47 43 -54Q45 -60 45 -67Q45 -87 30 -87Q18 -87 14 -76L16 -75L21 -76Q30 -76 30 -67Q30 -59 20 -59Q8 -59 8 -70Q8 -90 32 -90Q40 -90 46 -87Q52 -83 56 -78Q59 -72 59 -65Q59 -46 39 -30Q34 -26 6 -10ZM69 -81Q74 -81 74 -75Q74 -70 69 -70Q63 -70 63 -75Q63 -81 69 -81ZM69 -59Q74 -59 74 -53Q74 -48 69 -48Q63 -48 63 -53Q63 -59 69 -59Z'
const ALTO = 'M23 0L23 -100L26 -100L26 -51Q30 -55 34 -61Q38 -68 39 -74Q40 -67 43 -63Q46 -59 50 -59Q59 -59 59 -78Q59 -98 47 -98Q42 -96 42 -95L44 -91L46 -88Q46 -81 39 -81Q32 -81 32 -89Q32 -101 50 -101Q72 -99 72 -78Q72 -55 53 -55L44 -57L39 -50L44 -43L53 -44Q72 -42 72 -22Q72 1 50 1Q32 1 32 -12Q32 -19 39 -19Q46 -19 46 -12L43 -7L42 -5Q42 -2 47 -2Q60 -2 60 -22Q60 -41 50 -41Q41 -41 39 -26Q36 -42 26 -49L26 0ZM5 0L5 -100L17 -100L17 0Z'
const place = (d, x, y, s) => d.replace(/(-?\d+) (-?\d+)/g, (_, a, b) => `${(x + a * s).toFixed(1)} ${(y + b * s).toFixed(1)}`)
export const page = { title: 'Clef drill', icon: 'eye', about: 'Name the note, as fast as you can', style: {
  dark: false, colors: { bg: '#ffd83a', surface: '#ffe67a', raised: '#f3c71e', line: '#c79c00', text: '#141204', muted: '#5f5210', accent: '#141204', onAccent: '#ffd83a', bad: '#c4200f', good: '#0d6b34' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 } } }
// `low` is the note of the bottom line, counted in white keys from C0.
const CLEFS = { Treble: { d: TREBLE, low: 30, s: 1, up: 0 }, Bass: { d: BASS, low: 18, s: 1.1, up: -7 }, Alto: { d: ALTO, low: 24, s: 1, up: 0 } }, LETTERS = [...'CDEFGAB'], name = p => LETTERS[p % 7] + Math.floor(p / 7)

export default function ClefDrill() {
  const seen = useRecords('./seen'), n = screen.narrow
  const [clef, setClef] = useSaved('clef', 'Treble')
  const [row, setRow] = useState(0)
  const [best, setBest] = useSaved('best', 0)
  const [note, setNote] = useState(35)
  const [since, setSince] = useState(() => now())
  const [said, setSaid] = useState(null)
  const c = CLEFS[clef], range = Array.from({ length: 13 }, (_, i) => c.low - 2 + i), at = note - c.low
  const of = p => seen.get(`${clef}-${p}`), speed = p => { const r = of(p); return r && r.right ? r.ms / r.right : null }
  // Notes that were slow or wrong come back more often.
  const next = (k = clef) => { const low = CLEFS[k].low - 2, pool = Array.from({ length: 13 }, (_, i) => low + i).filter(p => p !== note).flatMap(p => { const r = seen.get(`${k}-${p}`), w = !r ? 3 : 1 + Math.min(4, r.wrong * 2) + (r.right && r.ms / r.right > 2500 ? 2 : 0); return Array.from({ length: w }, () => p) }); setNote(pool[Math.floor(Math.random() * pool.length)]); setSince(now()); setSaid(null) }
  const say = l => {
    if (said) return
    const ok = l === LETTERS[note % 7], r = of(note) ?? { right: 0, wrong: 0, ms: 0 }, ms = Math.min(9000, now() - since)
    seen.put(`${clef}-${note}`, { right: r.right + (ok ? 1 : 0), wrong: r.wrong + (ok ? 0 : 1), ms: r.ms + (ok ? ms : 0) })
    setSaid({ l, ok, ms }); setRow(ok ? row + 1 : 0); if (ok && row + 1 > best) setBest(row + 1)
  }
  useInterval(() => next(), said ? (said.ok ? 550 : 1700) : null)
  useKey('*', k => { if (/^[a-g]$/.test(k)) say(k.toUpperCase()) })
  const all = range.filter(p => of(p)), slow = all.filter(p => speed(p)).sort((a, b) => speed(b) - speed(a))[0]
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Row w="fill" pad={n ? [16, 16] : [48, 30]} gap={n ? 14 : 22}>
        {Object.keys(CLEFS).map(k => <Text key={k} size={n ? 17 : 22} font="title" color={k === clef ? 'text' : '#8b7608'} onPress={() => { setClef(k); setRow(0); next(k) }}>{k}</Text>)}<Space />
        <Text size={n ? 17 : 22} font="title">{row}</Text><Text color="muted">best {best}</Text>
      </Row>
      <Draw w="fill" h={n ? 380 : 430} label="The note on the staff">
        {({ w, h }) => { const g = n ? 34 : 38, low = h / 2 + g * 2, y = low - at * g / 2, x = w * (n ? 0.66 : 0.56), rx = g * 0.66, ry = g * 0.48, up = at < 4, ink = said ? said.ok ? 'good' : 'bad' : 'text'; return <>
          {[0, 1, 2, 3, 4].map(i => <Rect key={i} x={0} y={low - i * g - 1.5} w={w} h={3} fill="text" />)}
          <Path d={place(c.d, n ? 8 : 60, low + c.up, g / 25 * c.s)} fill="text" strokeW={0} />
          {at < -1 && <Rect x={x - rx * 1.6} y={low + g - 1.5} w={rx * 3.2} h={3} fill="text" />}{at > 9 && <Rect x={x - rx * 1.6} y={low - 5 * g - 1.5} w={rx * 3.2} h={3} fill="text" />}
          <Path d={`M${x - rx} ${y + ry * 0.45}C${x - rx * 1.2} ${y - ry * 0.7} ${x + rx * 0.5} ${y - ry * 1.5} ${x + rx} ${y - ry * 0.45}C${x + rx * 1.2} ${y + ry * 0.7} ${x - rx * 0.5} ${y + ry * 1.5} ${x - rx} ${y + ry * 0.45}Z`} fill={ink} strokeW={0} />
          <Rect x={up ? x + rx - 4 : x - rx} y={up ? y - g * 3.3 : y + 3} w={4} h={g * 3.3} fill={ink} />
          {said && <Label x={w - (n ? 20 : 64)} y={h - 14} anchor="end" size={n ? 54 : 96} font="black" color={ink}>{name(note)}</Label>}
        </> }}
      </Draw>
      <Row w="fill" pad={n ? [16, 8] : [48, 12]} gap={14} minH={64}>
        <Text grow size="lg" weight={600}>{said ? said.ok ? `Right, in ${(said.ms / 1000).toFixed(1)} s` : `That was ${name(note)}, not ${said.l}` : 'Which note is this?'}</Text>
        {!n && <Row gap={5} h={44} align="end">{range.map(p => { const v = speed(p), r = of(p); return <Col key={p} align="center" gap={2}><Col w={22} h={v ? Math.max(4, Math.min(26, v / 160)) : 3} bg={r?.wrong > (r?.right ?? 0) ? 'bad' : v ? 'text' : 'line'} /><Text size={11} color="muted">{LETTERS[p % 7]}</Text></Col> })}</Row>}
        {slow !== undefined && <Text color="muted">Slowest {name(slow)}</Text>}
      </Row>
      <Row w="fill" grow minH={n ? 170 : 190} gap={0} align="stretch">
        {LETTERS.map((l, i) => <Col key={l} grow h="fill" align="center" justify="end" pad={[0, n ? 16 : 22]} bg={said && l === LETTERS[note % 7] ? 'good' : said?.l === l ? 'bad' : 'text'} border={i ? 'bg' : undefined} borders="l" borderW={3} onPress={() => say(l)} label={l}><Text font="title" size={n ? 30 : 56} color="bg" leading={1}>{l}</Text></Col>)}
      </Row>
    </Col>
  )
}
