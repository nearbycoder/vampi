export const page = { title: 'What came first', icon: 'history', about: 'Slot each event into the line where it belongs', style: {
  dark: true, colors: { bg: '#4a1f2d', surface: '#5b2a3a', raised: '#6b3546', line: '#8f5a6a', text: '#f7ead9', muted: '#d0a9a6', accent: '#f2c078', onAccent: '#3a1622', good: '#a9d6a5', bad: '#ff9b85' },
  fonts: { body: 'geo', title: 'didone' }, radius: { control: 4, card: 6 }, sizes: { md: 16 } } }

const ALL = `-2560 Great Pyramid of Giza finished, about|-776 First recorded Olympic Games|-44 Julius Caesar is killed|79 Vesuvius buries Pompeii|476 Last emperor of Rome in the west is deposed|800 Charlemagne is crowned emperor|1066 Battle of Hastings|1215 King John seals Magna Carta|1347 The Black Death reaches Europe|1455 Gutenberg prints his Bible, about|1492 Columbus reaches the Americas|1517 Luther writes his 95 theses|1522 First ship returns from sailing around the world|1599 The Globe theatre opens in London|1687 Newton publishes the Principia|1776 Declaration of Independence|1789 The Bastille is stormed|1815 Battle of Waterloo|1869 The Suez Canal opens|1876 Bell patents the telephone|1889 The Eiffel Tower opens|1903 The Wright brothers fly|1912 The Titanic sinks|1917 The Russian Revolution|1928 Fleming notices penicillin|1945 The Second World War ends|1953 First climb of Mount Everest|1957 Sputnik circles the Earth|1969 People walk on the Moon|1989 The Berlin Wall falls|1994 Mandela becomes president`.split('|').map((s, i) => ({ id: i, year: Number(s.slice(0, s.indexOf(' '))), what: s.slice(s.indexOf(' ') + 1).replace(', about', ''), about: s.includes(', about') }))
const yr = e => `${e.about ? 'c. ' : ''}${e.year < 0 ? `${-e.year} BC` : e.year}`
const mix = seed => { const l = ALL.map(e => e.id); let s = seed * 48271 + 11; for (let i = l.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1);[l[i], l[j]] = [l[j], l[i]] } return l }

export default function WhatCameFirst() {
  const [seed, setSeed] = useSaved('seed', 4)
  const [line, setLine] = useSaved('line', mix(4).slice(0, 4))
  const [turn, setTurn] = useSaved('turn', 4)
  const [lives, setLives] = useSaved('lives', 3)
  const [best, setBest] = useSaved('best', 9)
  const [said, setSaid] = useState(null)
  const deck = mix(seed), card = lives > 0 && turn < deck.length ? ALL[deck[turn]] : null, row = line.map(i => ALL[i]).sort((a, b) => a.year - b.year)
  const put = gap => {
    if (!card) return
    const before = row[gap - 1], after = row[gap], ok = (!before || before.year <= card.year) && (!after || after.year >= card.year)
    const n = Math.max(0, placed) + (ok ? 1 : 0)
    setSaid({ ok, id: card.id }); setLine([...line, card.id]); setTurn(turn + 1)
    if (!ok) setLives(lives - 1)
    if (n > best) setBest(n)
  }
  const again = () => { const s = seed + 1; setSeed(s); setLine(mix(s).slice(0, 1)); setTurn(1); setLives(3); setSaid(null) }
  const last = said && ALL[said.id], placed = turn - (3 - lives) - 1
  const Gap = ({ i }) => <Col w={screen.narrow ? 'fill' : 44} h={screen.narrow ? 40 : 'fill'} align="center" justify="center" onPress={card ? () => put(i) : undefined} hover={{ bg: 'raised' }} radius={6} label={i === 0 ? 'Before all of these' : i === row.length ? 'After all of these' : `Between ${yr(row[i - 1])} and ${yr(row[i])}`}>
    <Col w={26} h={26} radius={13} border="accent" borderW={1.5} align="center" justify="center" opacity={card ? 1 : 0.25}><Icon name="plus" size={14} color="accent" /></Col>
  </Col>
  const Event = ({ e }) => { const hot = said?.id === e.id; return screen.narrow
    ? <Row w="fill" gap={14} pad={[14, 10]} bg={hot ? 'accent' : 'surface'} radius={6} enter="pop"><Text w={82} font="didone" size={21} color={hot ? 'onAccent' : 'accent'}>{yr(e)}</Text>
      <Text grow leading={1.25} color={hot ? 'onAccent' : 'text'}>{e.what}</Text></Row>
    : <Col w={178} h="fill" justify="between" pad={18} bg={hot ? 'accent' : 'surface'} radius={6} enter="pop"><Text size={19} weight={500} leading={1.25} color={hot ? 'onAccent' : 'text'}>{e.what}</Text>
      <Text font="didone" size={34} leading={1} color={hot ? 'onAccent' : 'accent'}>{yr(e)}</Text></Col> }
  return (
    <Col w="fill" minH={screen.height} justify="between" gap={24} pad={screen.narrow ? [16, 20] : [0, 40]}>
      <Row w="fill" gap={16} pad={[screen.narrow ? 0 : 56, 0]}>
        <Text grow color="muted">{Math.max(0, placed)} placed in this line, best {best}</Text>
        <Row gap={6} label={`${lives} mistakes left`}>{[0, 1, 2].map(i => <Col key={i} w={26} h={4} bg={i < lives ? 'accent' : 'line'} />)}</Row>
      </Row>
      <Col w="fill" align={screen.narrow ? 'start' : 'center'} gap={10} pad={[screen.narrow ? 0 : 56, 0]}>
        {card ? <>
          <Text color={said ? said.ok ? 'good' : 'bad' : 'muted'}>{said ? `${said.ok ? 'Right' : 'No'}, ${last.year < 0 ? `${-last.year} BC` : last.year}. Next, where does this go?` : 'Where does this go?'}</Text>
          <Text font="didone" size={screen.narrow ? 36 : 66} leading={1.08} align={screen.narrow ? 'start' : 'center'} maxW={900}>{card.what}</Text>
        </> : <>
          <Text font="didone" size={screen.narrow ? 36 : 66} leading={1.08}>{lives > 0 ? 'The whole line, in order' : 'Three mistakes'}</Text>
          <Text color="muted">{lives > 0 ? 'Every event stands where it happened.' : `That was ${last ? `${last.what}, ${yr(last)}` : 'the last one'}.`}</Text>
          <Space h={6} />
            <Button kind="primary" size="lg" onPress={again}>Start a new line</Button>
        </>}
      </Col>
      {screen.narrow ? <Col w="fill" gap={2}><Gap i={0} />{row.map((e, i) => <Fragment key={e.id}><Event e={e} />
        <Gap i={i + 1} /></Fragment>)}</Col>
        : <Col w="fill" gap={0}>
          <Scroll dir="x" w="fill" h={280} gap={4} pad={[56, 0]} align="stretch"><Gap i={0} />{row.map((e, i) => <Fragment key={e.id}><Event e={e} />
            <Gap i={i + 1} /></Fragment>)}</Scroll>
          <Space h={18} />
            <Col w="fill" h={2} bg="line" />
        </Col>}
    </Col>
  )
}
