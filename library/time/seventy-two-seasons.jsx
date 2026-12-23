export const page = { title: 'Seventy-two seasons', icon: 'leaf', about: 'The old Japanese year of five-day seasons, with your own notes', style: {
  dark: false, colors: { bg: '#efe9dc', surface: '#f7f3e9', raised: '#e2dac8', line: '#bdb39c', text: '#1b2a49', muted: '#62697a', accent: '#c0392b', onAccent: '#f7f3e9' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 17, lg: 21, xl: 30 }, radius: { control: 0, card: 0 } } }
// Four hundred and more years of names, as they fall in the present calendar.
const YEAR = `0101 Wheat sprouts under the snow|0105 Parsley flourishes|0110 Springs begin to thaw|0115 Pheasants begin to call|0120 Butterburs bud|0125 Ice thickens on the streams|0130 Hens begin to lay|0204 East wind melts the ice|0209 Bush warblers sing|0214 Fish rise through the ice|0219 Rain moistens the soil|0224 Mist begins to linger|0301 Grass sprouts, trees bud|0306 Insects come up from sleep|0311 First peach blossom|0316 Caterpillars become butterflies|0321 Sparrows begin to nest|0326 First cherry blossom|0331 Distant thunder|0405 Swallows return|0410 Wild geese fly north|0415 First rainbows|0420 First reeds sprout|0425 Last frost, rice seedlings grow|0430 Peonies bloom|0505 Frogs begin to sing|0510 Worms surface|0515 Bamboo shoots sprout|0521 Silkworms feast on mulberry|0526 Safflowers bloom|0531 Wheat ripens|0606 Mantises hatch|0611 Fireflies rise from the grass|0616 Plums turn yellow|0621 Self-heal withers|0627 Irises bloom|0702 Crow-dipper sprouts|0707 Warm winds blow|0712 First lotus blossom|0717 Hawks learn to fly|0723 Paulownia sets seed|0728 Damp earth, humid air|0802 Great rains sometimes fall|0808 Cool winds blow|0813 Evening cicadas sing|0818 Thick fog comes down|0823 Cotton flowers open|0828 Heat begins to die down|0902 Rice ripens|0908 Dew lies white on the grass|0913 Wagtails sing|0918 Swallows leave|0923 Thunder ceases|0928 Insects close their doors|1003 Farmers drain the fields|1008 Wild geese return|1013 Chrysanthemums bloom|1018 Crickets chirp by the door|1023 First frost|1028 Light rains fall|1102 Maples and ivy turn|1107 Camellias bloom|1112 Land begins to freeze|1117 Daffodils bloom|1122 Rainbows hide|1127 North wind takes the leaves|1202 Citrus leaves turn yellow|1207 Cold sets in|1212 Bears go into their dens|1217 Salmon swim upstream|1222 Self-heal sprouts|1227 Deer shed their antlers`.split('|').map(s => ({ on: s.slice(0, 4), name: s.slice(5) }))
export const samples = { './seen': [
  { season: 70, on: '2026-12-22', words: 'Nothing green on the balcony but the sage.' }, { season: 69, on: '2026-12-19', words: 'River very high at the weir. No salmon, two herons.' }, { season: 60, on: '2026-11-04', words: 'The maple by the school, all in one night.' }, { season: 17, on: '2026-03-29', words: 'Cherry on Mill Lane, a week before the park.' }, { season: 25, on: '2026-05-06', words: 'Frogs behind the allotments, so loud we stopped.' }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), nice = k => `${+k.slice(2)} ${MONTHS[+k.slice(0, 2) - 1]}`
const at = k => { let i = 0; YEAR.forEach((s, j) => { if (s.on <= k) i = j }); return i }
// Indigo, dyed deeper and paler as the year goes round; warmest at midsummer.
const mix = (a, b, f) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - f) + parseInt(b.slice(i, i + 2), 16) * f).toString(16).padStart(2, '0')).join('')
const TONES = ['#1b2a49', '#6f8fa8', '#8fae8b', '#d9b65c', '#c67b4a', '#51446a', '#1b2a49'], tone = i => { const f = i / 72 * 6, k = Math.floor(f); return mix(TONES[k], TONES[k + 1], f - k) }

export default function SeventyTwo() {
  const n = screen.narrow, seen = useRecords('./seen', { sort: '-on' }), t = today(), here = at(t.slice(5).replace('-', ''))
  const [look, setLook] = useState(null)
  const [words, setWords] = useState('')
  const i = look ?? here, s = YEAR[i], next = YEAR[(i + 1) % 72], end = new Date(Date.UTC(2026, +next.on.slice(0, 2) - 1, +next.on.slice(2) - 1)).toISOString().slice(5, 10).replace('-', ''), notes = seen.filter(x => x.season === i)
  const pick = k => setLook(((k % 72) + 72) % 72 === here ? null : ((k % 72) + 72) % 72), add = () => { if (words.trim()) { seen.add({ season: i, on: t, words: words.trim() }); setWords('') } }
  useKey('left', () => pick(i - 1)); useKey('right', () => pick(i + 1))
  const H = n ? 250 : Math.max(280, screen.height - 370), wait = ((Date.UTC(+t.slice(0, 4) + (next.on < t.slice(5).replace('-', '') ? 1 : 0), +next.on.slice(0, 2) - 1, +next.on.slice(2)) - Date.parse(t)) / 864e5)
  const under = e => { const k = Math.floor(e.x / e.w * 72); if (k >= 0 && k < 72 && k !== i) pick(k) }
  const screenOf = ({ w, h }) => {
    const u = w / 72, top = k => h * (0.55 - 0.3 * Math.cos((k - 34.5) / 72 * 2 * Math.PI) - 0.05 * Math.sin(k * 1.7) - 0.03 * Math.sin(k * 0.6 + 1))
    return <>
      {YEAR.map((x, k) => <Rect key={x.on} x={k * u + (n ? 0.5 : 1)} y={k === i ? 18 : top(k)} w={u - (n ? 1 : 2)} h={h} fill={k === i ? 'accent' : tone(k)} motion="smooth" />)}
      {seen.map(x => x.season !== i && <Circle key={x.id} cx={(x.season + 0.5) * u} cy={top(x.season) - 9} r={n ? 2 : 3} fill="text" />)}
      {i !== here && <Circle cx={(here + 0.5) * u} cy={9} r={5} fill="accent" />}
      {MONTHS.map((m, k) => (!n || k % 2 === 0) && at(String(k + 1).padStart(2, '0') + '05') !== i && <Label key={m} x={at(String(k + 1).padStart(2, '0') + '05') * u + 6} y={h - 14} size={n ? 12 : 14} color={k > 2 && k < 9 ? '#1b2a49' : '#f7f3e9'}>{m.slice(0, 3)}</Label>)}
    </>
  }
  const Side = n ? Col : Row
  return (
    <Col w="fill" minH={screen.height} gap={0}>
      <Side w="fill" grow pad={n ? [20, 26] : [64, 54]} gap={n ? 26 : 70} align="start">
        <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 10 : 16}>
          <Text size={n ? 42 : 76} weight={400} leading={1.06} track={-1}>{s.name}</Text>
          <Text size="lg" color="muted">{s.on.slice(0, 2) === end.slice(0, 2) ? +s.on.slice(2) : nice(s.on)} to {nice(end)}, season {i + 1} of 72</Text>
          {i === here ? <Text color="accent">{next.name} in {wait} {wait === 1 ? 'day' : 'days'}</Text> : <Text color="accent" underline onPress={() => setLook(null)}>Back to today</Text>}
        </Col>
        <Col w={n ? '100%' : 380} gap={14}>
          <Input h={46} label="What you saw" placeholder={i === here ? 'What have you seen?' : 'A note for this season'} value={words} onChange={setWords} onEnter={add} end={<Icon name="plus" size={18} label="Add" color={words.trim() ? 'accent' : 'muted'} onPress={add} />} />
          {notes.map(x => <Row key={x.id} w="fill" gap={12} align="start"><Col grow gap={0}><Text leading={1.4}>{x.words}</Text><Text size="sm" color="muted">{nice(x.on.slice(5).replace('-', ''))} {x.on.slice(0, 4)}</Text></Col><Icon name="close" size={16} color="muted" label="Remove the note" onPress={() => seen.remove(x.id)} /></Row>)}
          {!notes.length && <Text italic color="muted">No year has a note here yet.</Text>}
        </Col>
      </Side>
      <Draw w="fill" h={H} label="The year in 72: drag across it" cursor="ew-resize" onPress={under} onDrag={under}>{screenOf}</Draw>
    </Col>
  )
}
