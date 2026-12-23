export const page = { title: 'Wood type word', icon: 'printer', about: 'Find the five-letter word in six pulls of the press', style: {
  dark: false, colors: { bg: '#f1ead9', surface: '#e9dfc8', raised: '#ded0b1', line: '#8a6a3f', text: '#1f1a14', muted: '#75654c', accent: '#c7391f', onAccent: '#fff6e6' },
  fonts: { body: 'condensed', title: 'display' }, radius: { control: 2, card: 2 } } }
export const samples = { './pulls': [{ word: 'maple', tries: 4 }, { word: 'canoe', tries: 3 }, { word: 'ridge', tries: 0 }, { word: 'olive', tries: 5 }, { word: 'frost', tries: 4 }] }

const WORDS = 'smile sauce space verse grass pearl green voice close yeast crisp vault mouse sugar sneak ocean bonus chase ferry bacon award tribe pulse oasis cargo awake paint token loose curve thief coast block alarm olive drift blade straw month snack birch metal march flour weave birth while twice aside black clean board glide judge brush trend onion valid melon party shark rinse photo villa plain sight rough torch stare piano grain error sound drive chess noble dress wrist gauge delta taste slide bunch shake wound chalk snail blend rifle short swing basil bring music cheap cream spend force badge label actor guard nerve cliff ridge thick equal waist forge roast piece world trace sheep water scope uncle proud pinch court stone heart robot boots hello noise charm atlas panel fleet river pound crumb claim brain stair cloth spark couch wheel climb slice extra stern chief dream house spell twist wagon index level fresh range maple orbit stove about china round shout stand young hedge steep route trail tiger issue crate faint quilt drama sport guide still tread human track stage touch jewel spoon scent trust moral salad canoe spray pedal basin flash total mouth place shelf right lunar paper check solid opera large quake drain slate ankle fairy crust bread early novel input match solar camel ivory viola lodge spade learn panic store built clerk entry chart robin harsh smoke reply knife dance happy alley brown grill yield trunk pause eagle flock local plaza mixed pitch above brick skill crest scout alone creek stack crowd faith kayak glove mercy swift shine tenor carve urban bloom gleam raise cloud rhyme comet aroma cable daisy thorn lunch witch study blaze clear linen dairy reach focus scale today light coach stick draft trick daily north sleep cause steel apple steam stool fifty elbow storm shape clove guess clock flute prize field marsh drink habit scone beard relax angle movie value quick rapid graph merit fruit razor beach topic ready pride radio serve spare'.split(' ')
const TRIES = 6, ROWS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm']
// 2 in its place, 1 in the word, 0 not in it. A letter is only counted as often as the word has it.
function proof(word, guess) {
  const left = [...word], out = [...guess].map((l, i) => { if (word[i] !== l) return 0; left[i] = ''; return 2 })
  return [...guess].map((l, i) => { if (out[i]) return 2; const k = left.indexOf(l); if (k < 0) return 0; left[k] = ''; return 1 })
}

export default function WoodTypeWord() {
  const [job, setJob] = useSaved('job', { word: WORDS[17], pulls: [] })
  const [set, setSet] = useState('')
  const pulls = useRecords('./pulls')
  const { word } = job, won = job.pulls.at(-1) === word, over = won || job.pulls.length === TRIES
  const add = l => !over && set.length < 5 && setSet(set + l)
  const pull = () => {
    if (over || set.length < 5) return
    const next = [...job.pulls, set]
    if (set === word || next.length === TRIES) pulls.add({ word, tries: set === word ? next.length : 0 })
    setJob({ ...job, pulls: next }); setSet('')
  }
  const fresh = () => { const used = pulls.slice(-60).map(p => p.word), free = WORDS.filter(w => !used.includes(w) && w !== word); setJob({ word: free[Math.floor(Math.random() * free.length)], pulls: [] }); setSet('') }
  useKey('*', k => { if (/^[a-z]$/i.test(k)) add(k.toLowerCase()); if (k === 'backspace' || k === 'left') setSet(set.slice(0, -1)) })
  useKey('enter', () => over ? fresh() : pull())
  const known = {}
  job.pulls.forEach(g => proof(word, g).forEach((v, i) => { known[g[i]] = Math.max(known[g[i]] ?? 0, v) }))
  const small = screen.narrow, H = screen.height, sheetW = small ? screen.width : Math.round(screen.width * 0.5), rowH = small ? 62 : Math.floor((H - 40) / TRIES), cw = (sheetW - (small ? 40 : 90)) / 5
  const wins = pulls.filter(p => p.tries), run = pulls.length - 1 - pulls.findLastIndex(p => !p.tries)
  const sheet = (
    <Draw w={sheetW} h={small ? rowH * TRIES + 20 : H} label="Printed sheet">
      <Rect x={0} y={0} w={sheetW} h={small ? rowH * TRIES + 20 : H} fill="#fbf7ec" />
      {Array.from({ length: TRIES }, (_, r) => {
        const g = job.pulls[r] ?? (r === job.pulls.length ? set : ''), p = job.pulls[r] && proof(word, g), y = (small ? 10 : 20) + r * rowH, x0 = (sheetW - cw * 5) / 2
        return Array.from({ length: 5 }, (_, i) => {
          const x = x0 + i * cw, l = g[i], v = p?.[i], shake = ((r * 5 + i) * 7 % 5 - 2) * 0.6
          return (
            <Fragment key={r + '.' + i}>
              {v === 2 && <Rect x={x + 2} y={y + 3} w={cw - 4} h={rowH - 6} fill="accent" />}
              {v === 1 && <Rect x={x + 4} y={y + 5} w={cw - 8} h={rowH - 10} stroke="accent" strokeW={3} />}
              {!l && <Line x1={x + cw * 0.2} x2={x + cw * 0.8} y1={y + rowH - 10} y2={y + rowH - 10} stroke="#d9cdb2" strokeW={2} />}
              {l && <Label x={x + cw / 2 + shake} y={y + rowH * 0.52 + shake} anchor="center" base="middle" font="display" size={rowH * 0.78} color={v === 2 ? '#fff6e6' : v === 1 ? 'accent' : p ? '#b9ae97' : 'text'}>{l.toUpperCase()}</Label>}
            </Fragment>
          )
        })
      })}
    </Draw>
  )
  // The case the letters are kept in: a tray with a box for each.
  const kw = small ? (screen.width - 36) / 10 : Math.min(52, (screen.width - sheetW - 110) / 10)
  const tray = (
    <Col w={small ? 'fill' : undefined} align="center" gap={small ? 4 : 5} pad={small ? 8 : 12} radius={4} bg={{ from: '#9c7443', to: '#74522b' }}>
      {ROWS.map((r, k) => (
        <Row key={r} gap={small ? 3 : 5}>
          {[...r].map(l => { const v = known[l]; return <Col key={l} w={kw - (small ? 2 : 4)} h={small ? 48 : 58} align="center" justify="center" bg={v === 0 ? '#6a4a27' : v ? 'accent' : { from: '#f0dcb3', to: '#d6b67d' }} border={v === 1 ? '#fff6e6' : undefined} borderW={2} shadow={v === 0 ? undefined : { y: 2, blur: 2, color: '#3d270f88' }} onPress={() => add(l)} label={`Letter ${l.toUpperCase()}`}><Text font="display" size={small ? 23 : 28} leading={1.1} color={v === 0 ? '#b9986a' : v ? '#fff6e6' : '#3a2712'}>{l.toUpperCase()}</Text></Col> })}
          {k === 2 && <Col w={kw * 1.6} h={small ? 48 : 58} align="center" justify="center" bg="#54391c" onPress={() => setSet(set.slice(0, -1))} label="Take a letter back"><Icon name="arrow-left" size={20} color="#f0dcb3" /></Col>}
        </Row>
      ))}
    </Col>
  )
  const most = Math.max(1, ...[1, 2, 3, 4, 5, 6].map(n => pulls.filter(p => p.tries === n).length))
  const count = (
    <Row w="fill" gap={small ? 6 : 10} align="end" h={small ? 76 : 96}>
      {[1, 2, 3, 4, 5, 6].map(n => { const k = pulls.filter(p => p.tries === n).length; return <Col key={n} grow gap={3} align="center"><Text size={14} color="muted">{k || ''}</Text><Col w="fill" h={3 + k / most * (small ? 26 : 44)} bg={over && won && n === job.pulls.length ? 'accent' : 'text'} /><Text size={15}>{n}</Text></Col> })}
    </Row>
  )
  const say = won ? `Set in ${job.pulls.length}` : over ? `It was ${word}` : `Pull ${job.pulls.length + 1} of ${TRIES}`
  return small ? (
    <Col w="fill" minH={H} align="center" gap={12} pad={[0, 0, 20, 0]}>
      {sheet}
      <Col w="fill" pad={[10, 0]} gap={12}>{tray}<Row w="fill" gap={12}><Text grow font="display" size={28} upper leading={1.1}>{say}</Text><Button size="lg" kind="primary" off={!over && set.length < 5} onPress={over ? fresh : pull}>{over ? 'New word' : 'Pull the press'}</Button></Row>
        <Text size={17} color="muted" leading={1.35}>Red block: right place. Red outline: elsewhere in the word. Any five letters may be printed.</Text>{count}</Col>
    </Col>
  ) : (
    <Row w="fill" h={H} align="stretch">
      {sheet}
      <Col grow pad={[46, 40]} gap={22} justify="between">
        <Col gap={10}><Text font="display" size={76} upper leading={1}>{say}</Text><Text size={20} color="muted" leading={1.35} maxW={440}>A red block is a letter in its place. A red outline belongs elsewhere in the word. Any five letters may be printed.</Text></Col>
        {tray}
        <Row w="fill" gap={26} align="end"><Button size="lg" kind="primary" off={!over && set.length < 5} onPress={over ? fresh : pull}>{over ? 'New word' : 'Pull the press'}</Button><Col grow gap={4}>{count}</Col><Col gap={0}><Text font="display" size={34} leading={1.1}>{run}</Text><Text size={15} color="muted">in a row</Text></Col></Row>
        <Text size={16} color="muted">{wins.length} of {pulls.length} words found</Text>
      </Col>
    </Row>
  )
}
