export const page = { title: 'Time in words', icon: 'quote', about: 'How seven languages say what time it is' }
export const samples = { './slips': [] }

const w = s => s.split(' ')
const EN = w('twelve one two three four five six seven eight nine ten eleven'), DE = w('zwölf eins zwei drei vier fünf sechs sieben acht neun zehn elf'), FR = w('douze une deux trois quatre cinq six sept huit neuf dix onze'), ES = w('doce una dos tres cuatro cinco seis siete ocho nueve diez once'), IT = w('dodici una due tre quattro cinque sei sette otto nove dieci undici'), NL = w('twaalf een twee drie vier vijf zes zeven acht negen tien elf'), SV = w('tolv ett två tre fyra fem sex sju åtta nio tio elva')
// Each takes the hour, 0 to 23, and the five-minute step, 0 to 11.
const SAY = {
  English: { it: 'It is', say: (h, f) => f === 0 ? `${EN[h % 12]} o’clock` : `${w('- five ten quarter twenty twenty-five half twenty-five twenty quarter ten five')[f]} ${f < 7 ? `past ${EN[h % 12]}` : `to ${EN[(h + 1) % 12]}`}` },
  Deutsch: { it: 'Es ist', say: (h, f) => { const a = DE[h % 12], b = DE[(h + 1) % 12]; return f === 0 ? `${h % 12 === 1 ? 'ein' : a} Uhr` : [`fünf nach ${a}`, `zehn nach ${a}`, `Viertel nach ${a}`, `zwanzig nach ${a}`, `fünf vor halb ${b}`, `halb ${b}`, `fünf nach halb ${b}`, `zwanzig vor ${b}`, `Viertel vor ${b}`, `zehn vor ${b}`, `fünf vor ${b}`][f - 1] } },
  Français: { it: 'Il est', say: (h, f) => { const k = f > 6 ? (h + 1) % 24 : h, noon = k % 12 === 0, hour = noon ? (k ? 'midi' : 'minuit') : `${FR[k % 12]} heure${k % 12 === 1 ? '' : 's'}`; return [hour, `${hour} cinq`, `${hour} dix`, `${hour} et quart`, `${hour} vingt`, `${hour} vingt-cinq`, `${hour} et demi${noon ? '' : 'e'}`, `${hour} moins vingt-cinq`, `${hour} moins vingt`, `${hour} moins le quart`, `${hour} moins dix`, `${hour} moins cinq`][f] } },
  Español: { it: (h, f) => (h + (f > 6)) % 12 === 1 ? 'Es' : 'Son', say: (h, f) => { const k = (h + (f > 6 ? 1 : 0)) % 12, hour = `${k === 1 ? 'la' : 'las'} ${ES[k]}`; return [`${hour} en punto`, `${hour} y cinco`, `${hour} y diez`, `${hour} y cuarto`, `${hour} y veinte`, `${hour} y veinticinco`, `${hour} y media`, `${hour} menos veinticinco`, `${hour} menos veinte`, `${hour} menos cuarto`, `${hour} menos diez`, `${hour} menos cinco`][f] } },
  Italiano: { it: (h, f) => { const k = (h + (f > 6)) % 24; return k % 12 < 2 ? 'È' : 'Sono' }, say: (h, f) => { const k = (h + (f > 6 ? 1 : 0)) % 24, hour = k === 0 ? 'mezzanotte' : k === 12 ? 'mezzogiorno' : k % 12 === 1 ? 'l’una' : `le ${IT[k % 12]}`; return [hour, `${hour} e cinque`, `${hour} e dieci`, `${hour} e un quarto`, `${hour} e venti`, `${hour} e venticinque`, `${hour} e mezza`, `${hour} meno venticinque`, `${hour} meno venti`, `${hour} meno un quarto`, `${hour} meno dieci`, `${hour} meno cinque`][f] } },
  Nederlands: { it: 'Het is', say: (h, f) => { const a = NL[h % 12], b = NL[(h + 1) % 12]; return [`${a} uur`, `vijf over ${a}`, `tien over ${a}`, `kwart over ${a}`, `tien voor half ${b}`, `vijf voor half ${b}`, `half ${b}`, `vijf over half ${b}`, `tien over half ${b}`, `kwart voor ${b}`, `tien voor ${b}`, `vijf voor ${b}`][f] } },
  Svenska: { it: 'Klockan är', say: (h, f) => { const a = SV[h % 12], b = SV[(h + 1) % 12]; return [a, `fem över ${a}`, `tio över ${a}`, `kvart över ${a}`, `tjugo över ${a}`, `fem i halv ${b}`, `halv ${b}`, `fem över halv ${b}`, `tjugo i ${b}`, `kvart i ${b}`, `tio i ${b}`, `fem i ${b}`][f] } },
}
const LANGS = Object.keys(SAY), of = (l, m) => { const r = Math.round(m / 5) % 288, h = Math.floor(r / 12), f = r % 12, { it, say } = SAY[l]; return [typeof it === 'function' ? it(h, f) : it, say(h, f)] }
const clock = m => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`, plain = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f’'.-]/g, ' ').replace(/\s+/g, ' ').trim()

export default function TimeInWords() {
  const n = screen.narrow, slips = useRecords('./slips'), d = new Date(useNow(5000))
  const [lang, setLang] = useSaved('language', 'English')
  const [set, setSet] = useState(null)
  const [ask, setAsk] = useState(null)
  const [words, setWords] = useState('')
  const [seen, setSeen] = useState(false)
  const m = ask ?? set ?? d.getHours() * 60 + d.getMinutes(), [it, time] = of(lang, m), full = `${it} ${time}`, typed = plain(words), right = typed && (typed === plain(full) || typed === plain(time))
  const next = () => { let q = Math.floor(Math.random() * 288) * 5; if (q === ask) q = (q + 35) % 1440; setAsk(q); setWords(''); setSeen(false) }
  const look = () => { if (!right && !seen) slips.add({ lang, at: ask }); setSeen(true) }, slip = slips.where({ lang })
  const list = <Col w={n ? '100%' : 330} gap={0}>{LANGS.filter(l => l !== lang).map(l => { const [a, b] = of(l, m); return (
    <Col key={l} w="fill" gap={1} pad={[0, 10]} border="line" borders="t" onPress={() => { setLang(l); setSeen(false); setWords('') }} label={l} hover={{ opacity: 0.75 }}><Text size="sm" color="muted">{l}</Text><Text size="lg">{ask === null ? `${a} ${b}` : 'Try this one'}</Text></Col>) })}</Col>
  const big = n ? 52 : time.length > 24 ? 84 : 104, Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} pad={n ? [20, 24] : [64, 48]} gap={n ? 30 : 72} align={n ? 'start' : 'stretch'}>
      <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 26 : 32} justify="between">
        <Row gap={14} align="baseline"><Text size="lg" weight={600}>{lang}</Text><Text size="lg" color="muted">{clock(m)}</Text>{(set !== null || ask !== null) && <Button size="sm" kind="quiet" onPress={() => { setSet(null); setAsk(null) }}>Now</Button>}</Row>
        <Col w="fill" minH={n ? 212 : 330} justify="center">{ask === null || seen || right
          ? <Text size={big} weight={700} leading={1.02} track={-big / 36}><Text color="muted">{it} </Text>{time}</Text>
          : <Text size={n ? 110 : 210} weight={700} leading={1} track={n ? -4 : -9}>{clock(m)}</Text>}</Col>
        <Col w="fill" gap={18}>
          {ask === null ? <Col w="fill" gap={6}><Slider label="Another time" min={0} max={1435} step={5} value={Math.min(1435, m)} onChange={setSet} /><Row w="fill"><Text size="sm" color="muted" grow>Slide to any time of day</Text><Button icon="pen" onPress={next}>Ask me</Button></Row></Col>
            : <Col w="fill" gap={10}><Row w="fill" gap={8}><Input grow key={ask} focus placeholder={`Write it in ${lang}`} value={words} onChange={setWords} onEnter={right ? next : look} /><Button kind={right || seen ? 'primary' : 'plain'} onPress={right || seen ? next : look}>{right || seen ? 'Another' : 'Show me'}</Button></Row>
              <Text color={right ? 'good' : 'muted'}>{right ? 'That is how it is said.' : seen ? 'Say it once aloud, then take another.' : 'Accents may be left out.'}</Text></Col>}
          {slip.length > 0 && <Row w="fill" gap={8} wrap><Text size="sm" color="muted">To learn</Text>{[...new Set(slip.map(s => s.at))].slice(-6).map(at => <Button key={at} size="sm" onPress={() => { setAsk(at); setWords(''); setSeen(false) }}>{clock(at)}</Button>)}<Button size="sm" kind="quiet" onPress={() => slip.forEach(s => slips.remove(s.id))}>Learnt</Button></Row>}
        </Col>
      </Col>
      {list}
    </Side>
  )
}
