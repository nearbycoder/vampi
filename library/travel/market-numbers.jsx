export const page = { title: 'Market numbers', icon: 'tag', about: 'Understand a price said in another language', style: {
  dark: false, colors: { bg: '#e2402c', surface: '#fff3d8', raised: '#f6d9a0', line: '#a92a1a', text: '#2b0f08', muted: '#7d3a26', accent: '#2b0f08', onAccent: '#fff3d8', good: '#1e7046', bad: '#2b0f08' },
  fonts: { body: 'geo', title: 'slab' }, radius: { control: 12, card: 16 } } }
export const samples = { './best': [{ id: 'Italian', run: 6, asked: 41, right: 33 },
  { id: 'Spanish', run: 3, asked: 12, right: 8 }] }
const w = s => s.split(' ')
// Each language says whole numbers from 0 to 999.
const SPEAK = {
  Italian: { and: 'e', cur: 'euro', say: n => { const one = w('zero uno due tre quattro cinque sei sette otto nove dieci undici dodici tredici quattordici quindici sedici diciassette diciotto diciannove'), ten = w('- - venti trenta quaranta cinquanta sessanta settanta ottanta novanta'), two = n => n < 20 ? one[n] : (n % 10 === 1 || n % 10 === 8 ? ten[Math.floor(n / 10)].slice(0, -1) : ten[Math.floor(n / 10)]) + (n % 10 ? n % 10 === 3 ? 'tré' : one[n % 10] : ''); const h = Math.floor(n / 100); return n < 100 ? two(n) : (h > 1 ? one[h] : '') + 'cento' + (n % 100 ? two(n % 100) : '') } },
  Spanish: { and: 'con', cur: 'euros', say: n => { const one = w('cero uno dos tres cuatro cinco seis siete ocho nueve diez once doce trece catorce quince dieciséis diecisiete dieciocho diecinueve veinte veintiuno veintidós veintitrés veinticuatro veinticinco veintiséis veintisiete veintiocho veintinueve'), ten = w('- - - treinta cuarenta cincuenta sesenta setenta ochenta noventa'), hun = w('- ciento doscientos trescientos cuatrocientos quinientos seiscientos setecientos ochocientos novecientos'), two = n => n < 30 ? one[n] : ten[Math.floor(n / 10)] + (n % 10 ? ' y ' + one[n % 10] : ''); return n < 100 ? two(n) : n === 100 ? 'cien' : hun[Math.floor(n / 100)] + (n % 100 ? ' ' + two(n % 100) : '') } },
  French: { and: 'euros', cur: '', say: n => { const one = w('zéro un deux trois quatre cinq six sept huit neuf dix onze douze treize quatorze quinze seize dix-sept dix-huit dix-neuf'), ten = w('- - vingt trente quarante cinquante soixante soixante quatre-vingt quatre-vingt'), two = n => { if (n < 20) return one[n]; const t = Math.floor(n / 10), r = t === 7 || t === 9 ? n % 10 + 10 : n % 10; return n === 80 ? 'quatre-vingts' : ten[t] + (r === 0 ? '' : (r === 1 || r === 11) && t < 8 ? ' et ' + one[r] : '-' + one[r]) }, h = Math.floor(n / 100), r = n % 100; return n < 100 ? two(n) : (h > 1 ? one[h] + ' ' : '') + 'cent' + (h > 1 && !r ? 's' : '') + (r ? ' ' + two(r) : '') } },
  German: { and: 'Euro', cur: '', say: n => { const one = w('null eins zwei drei vier fünf sechs sieben acht neun zehn elf zwölf dreizehn vierzehn fünfzehn sechzehn siebzehn achtzehn neunzehn'), ten = w('- - zwanzig dreißig vierzig fünfzig sechzig siebzig achtzig neunzig'), two = n => n < 20 ? one[n] : (n % 10 ? (n % 10 === 1 ? 'ein' : one[n % 10]) + 'und' : '') + ten[Math.floor(n / 10)], h = Math.floor(n / 100); return n < 100 ? two(n) : (h > 1 ? one[h] : 'ein') + 'hundert' + (n % 100 ? two(n % 100) : '') } },
}
const rnd = s => Math.abs(Math.sin(s * 127.1 + 11.7) * 43758.5453) % 1,
  LEVEL = [[10, 0, 'To 10'], [40, 1, 'To 40, with cents'],
    [100, 1, 'To 100, with cents'], [1000, 0, 'To 999']]
const price = (seed, level) => { const [top, cents] = LEVEL[level]; return Math.max(1, Math.floor(rnd(seed) * top)) + (cents && rnd(seed + .5) > .35 ? [.2, .5, .75, .9, .35, .6][Math.floor(rnd(seed + .7) * 6)] : 0) }
// Wrong answers are the ones ears take for it: turned figures, a ten too many, the teens.
const near = (p, seed) => { const whole = Math.floor(p),
  c = p - whole, turn = whole > 9 ? Number([...String(whole)].reverse().join('')) : whole + 10, all = [turn + c, whole + 10 + c, Math.max(1, whole - 1) + c, whole + (whole > 60 ? -50 : 50) + c, whole + 3 + (c ? .5 : 0),
  whole + 1 + c]; return [...new Set(all.map(x => +x.toFixed(2)))].filter(x => Math.abs(x - p) > .01).sort((a, b) => rnd(a + seed) - rnd(b + seed)).slice(0, 3) }

export default function Market() {
  const best = useRecords('./best'), small = screen.narrow
  const [lang, setLang] = useSaved('lang', 'Italian')
  const [level, setLevel] = useSaved('level', 2)
  const [seed, setSeed] = useState(7)
  const [run, setRun] = useState(0)
  const [given, setGiven] = useState(null)
  const L = SPEAK[lang], p = price(seed, level),
    whole = Math.floor(p), cents = Math.round((p - whole) * 100),
    own = L.say(whole).replace(/veintiuno$/, 'veintiún').replace(/uno$/, lang === 'Spanish' ? 'un' : 'uno'),
said = lang === 'French' || lang === 'German' ? `${lang === 'German' && whole === 1 ? 'ein' : L.say(whole)} ${lang === 'French' && whole === 1 ? 'euro' : L.and}${cents ? ' ' + L.say(cents) : ''}` : `${whole === 1 ? 'un euro' : `${own} ${L.cur}`}${cents ? ` ${L.and} ${L.say(cents)}` : ''}`
  const picks = [p, ...near(p, seed)].sort((a, b) => rnd(a * 3 + seed) - rnd(b * 3 + seed)),
    me = best.get(lang) ?? { run: 0, asked: 0, right: 0 },
      show = x => x.toFixed(LEVEL[level][1] ? 2 : 0)
  const answer = x => { if (given !== null) return; const ok = Math.abs(x - p) < .01, r = ok ? run + 1 : 0; setGiven(x); setRun(r); best.put(lang, { run: Math.max(me.run, r), asked: me.asked + 1, right: me.right + (ok ? 1 : 0) }) },
    next = () => { setSeed(seed + 1); setGiven(null) }
  useKey(['1', '2', '3', '4'],
    k => picks[Number(k) - 1] !== undefined && answer(picks[Number(k) - 1]));
  useKey(['space', 'enter'], () => given !== null && next())
  const D = small ? screen.width - 24 : Math.min(620, screen.height - 270), c = D / 2,
    star = Array.from({ length: 56 },
      (_, i) => { const a = i / 56 * Math.PI * 2, r = c * (i % 2 ? .9 : 1); return [c + Math.cos(a) * r, c + Math.sin(a) * r] }),
    size = Math.min(small ? 44 : 68, D * .62 / Math.max(...said.split(' ').map(s => s.length)) / .5), right = given !== null && Math.abs(given - p) < .01
  const Bar = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" pad={small ? [16, 18] : [44, 28]} gap={16} clip>
      <Bar w="fill" gap={12}><Row w={small ? 'fill' : undefined} gap={small ? 18 : 22} grow={!small}>{Object.keys(SPEAK).map(k => <Text key={k} size={18} weight={k === lang ? 700 : 500} underline={k === lang} color="surface" onPress={() => { setLang(k); setGiven(null); setRun(0); setSeed(seed + 1) }}>{k}</Text>)}</Row>
        <Select options={LEVEL.map((l, i) => ({ value: i, label: l[2] }))} value={level} onChange={v => { setLevel(v); setGiven(null); setSeed(seed + 1) }} /></Bar>
      <Stack w={D} h={small ? D : D} align="center" justify="center">
        <Draw x={0} y={0} w={D} h={D}><Poly closed points={star} fill="surface" />
          <Circle cx={c} cy={c} r={c * .82} stroke="bg" strokeW={3} /></Draw>
        <Col w={D * .7} align="center" gap={small ? 12 : 18}><Text size={16} color="muted">{given === null ? 'You hear' : right ? 'Right' : `It was ${show(p)}`}</Text>
          <Text font="title" weight={700} size={size} leading={1.05} align="center">{said}</Text>
          {given !== null ? <Button kind="primary" size="lg" iconEnd="arrow-right" onPress={next}>Next price</Button> : <Text color="muted">{run ? `${run} in a row` : 'How much is it?'}</Text>}</Col>
      </Stack>
      <Grid maxW={880} cols={small ? 2 : 4} gap={small ? 10 : 16}>{picks.map((x, i) => { const ok = Math.abs(x - p) < .01, mine = given !== null && Math.abs(given - x) < .01; return <Col key={x} align="center" justify="center" h={small ? 74 : 96} bg={given !== null && ok ? 'good' : mine ? 'text' : 'surface'} radius={10} onPress={() => answer(x)} label={`${show(x)}, answer ${i + 1}`} opacity={given !== null && !ok && !mine ? 0.45 : 1} motion="smooth"><Text font="title" size={small ? 32 : 42} weight={700} leading={1} color={given !== null && (ok || mine) ? 'surface' : 'text'}>{show(x)}</Text></Col> })}</Grid>
      <Text color="surface" size={16}>{me.asked ? `${Math.round(me.right / me.asked * 100)} of 100 right so far, longest run ${me.run}` : 'Four answers, one is right'}</Text>
    </Col>
  )
}
