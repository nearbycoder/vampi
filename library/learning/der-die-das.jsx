export const page = { title: 'Der, die, das', icon: 'door', about: 'Three doors, one word at a time', style: {
  dark: false, colors: { bg: '#f4efe6', surface: '#ffffff', raised: '#e6dfd1', line: '#c9c0ae', text: '#17130d', muted: '#6d6557', accent: '#17130d', onAccent: '#f4efe6' },
  fonts: { body: 'geo', title: 'black' }, radius: { control: 0, card: 0 }, sizes: { md: 16 } } }

const DOOR = { der: ['#2452c9', 'masculine'], die: ['#d8323c', 'feminine'], das: ['#e0a100', 'neuter'] }
// What tells you, when anything does.
const WHY = { ung: 'Words that add -ung are always die', heit: 'Words in -heit and -keit are always die', schaft: 'Words that add -schaft are always die', tät: 'Words in -tät are always die',
  ion: 'Words in -ion are nearly always die', ik: 'Words in -ik are nearly always die', ei: 'Words that add -ei are die', chen: 'Small things in -chen are always das',
  um: 'Words in -um are nearly always das', ment: 'Words in -ment are nearly always das', ling: 'People and things in -ling are nearly always der', ig: 'Words in -ig are nearly always der',
  or: 'Words in -or are nearly always der', tag: 'Days, months and seasons are der', e: 'About nine in ten words in -e are die', none: 'Nothing gives it away. Learn it with the word.' }
const W = `der Tisch table none|die Lampe lamp e|das Fenster window none|der Löffel spoon none|die Gabel fork none|das Messer knife none|das Mädchen girl chen|die Zeitung newspaper ung|die Freiheit freedom heit|die Möglichkeit possibility heit|die Freundschaft friendship schaft|die Universität university tät|die Nation nation ion|das Instrument instrument ment|das Museum museum um|der Lehrling apprentice ling|der Frühling spring tag|der Honig honey ig|der Motor engine or|der Schlüssel key none|das Brot bread none|die Milch milk none|das Ei egg none|der Zucker sugar none|das Salz salt none|der Baum tree none|die Blume flower e|das Haus house none|die Sonne sun e|der Mond moon none|der Montag Monday tag|das Kind child none|die Musik music ik|die Bäckerei bakery ei|der Apfel apple none|das Buch book none`.split('|').map(s => { const [art, word, en, why] = s.split(' '); return { art, word, en, why } })

export default function DerDieDas() {
  const [seen, setSeen] = useSaved('seen', { Tisch: 2, Lampe: 3, Messer: 1, Zeitung: 2, Brot: 1 })
  const [word, setWord] = useSaved('word', 'Mädchen')
  const [pick, setPick] = useState(null)
  const [run, setRun] = useSaved('run', 4)
  const [best, setBest] = useSaved('best', 11)
  const w = W.find(x => x.word === word) ?? W[0], ok = pick === w.art
  const choose = a => {
    if (pick) return
    setPick(a)
    const good = a === w.art, n = good ? run + 1 : 0
    setSeen({ ...seen, [w.word]: good ? (seen[w.word] ?? 0) + 1 : 0 }); setRun(n); setBest(Math.max(best, n))
  }
  // The words you know least come first.
  const next = () => { if (!pick) return; const l = W.filter(x => x.word !== word), low = Math.min(...l.map(x => seen[x.word] ?? 0)), c = l.filter(x => (seen[x.word] ?? 0) <= low + 1); setWord(c[Math.floor(Math.random() * c.length)].word); setPick(null) }
  useKey('1', () => choose('der')); useKey('2', () => choose('die')); useKey('3', () => choose('das')); useKey(['enter', 'space'], next)
  const H = screen.height, top = screen.narrow ? 300 : H * 0.42, sure = W.filter(x => (seen[x.word] ?? 0) >= 3).length
  return (
    <Col w="fill" h={H} gap={0}>
      <Col w="fill" h={top} justify="between" pad={screen.narrow ? [16, 18] : [48, 30]}>
        <Row w="fill" gap={16}><Text grow color="muted">{sure} of {W.length} known for sure</Text>
          <Text color="muted">{run} in a row, best {best}</Text></Row>
        <Row w="fill" align="end" gap={20} wrap={screen.narrow}>
          <Col grow minW={240} gap={4}>
            <Text font="black" size={screen.narrow ? (w.word.length > 9 ? 36 : 50) : w.word.length > 11 ? 82 : 112} leading={1} track={-1}>{w.word}</Text>
            <Text size={screen.narrow ? 'lg' : 22} color="muted">{w.en}</Text>
          </Col>
          {pick && <Col w={screen.narrow ? 'fill' : 330} gap={12} enter="rise">
            <Text size="lg" weight={600}>{ok ? '' : `It is ${w.art}. `}{WHY[w.why]}</Text>
            <Button kind="primary" size="lg" iconEnd="arrow-right" onPress={next}>Next word</Button>
          </Col>}
        </Row>
      </Col>
      <Row w="fill" h={H - top} gap={0} align="stretch">
        {Object.entries(DOOR).map(([a, [ink, kind]], i) => {
          const right = pick && a === w.art, wrong = pick === a && !ok, dim = pick && !right && !wrong
          const list = W.filter(x => x.art === a && (seen[x.word] ?? 0) > 0)
          return <Col key={a} grow={right ? 1.5 : 1} h="fill" bg={ink} opacity={dim ? 0.35 : 1} justify="between" pad={screen.narrow ? 14 : 28} onPress={() => pick ? next() : choose(a)} label={`${a}, ${kind}`} motion="spring" clip>
            <Col gap={0}>
              <Text font="black" size={screen.narrow ? 40 : 92} leading={1} color={a === 'das' ? '#17130d' : '#ffffff'}>{a}</Text>
              <Text size={screen.narrow ? 13 : 16} color={a === 'das' ? '#17130d' : '#ffffff'}>{wrong ? 'not this one' : kind}</Text>
            </Col>
            <Text size={screen.narrow ? 13 : 16} leading={1.5} lines={screen.narrow ? 6 : 4} color={a === 'das' ? '#17130d' : '#ffffff'}>{list.map(x => x.word).join(screen.narrow ? '\n' : ', ')}</Text>
          </Col>
        })}
      </Row>
    </Col>
  )
}
