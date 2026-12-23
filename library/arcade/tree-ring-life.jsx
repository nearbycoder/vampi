export const page = { title: 'Growth Rings', icon: 'tree', about: 'A whole life, three years at a time', style: {
  dark: true, colors: { bg: '#1c2620', surface: '#26332b', raised: '#304037', line: '#43564b', text: '#f1eadb', muted: '#a5b3a6', accent: '#e8b878', onAccent: '#2a1a0a', bad: '#f0957a' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 6, card: 10 } } }

const GOODS = { body: 'Health', craft: 'Skill', people: 'People', means: 'Money' }
// from, to, what happens, then up to three ways to answer: [words, changes, what came of it, what to remember]
const EVENTS = [
  [18, 20, 'You are eighteen. The town is small and the train leaves at six.', ['Take the train', 'craft+2 people-1', 'The city was loud, and nobody knew your name.', 'left home at eighteen'], ['Stay and learn a trade', 'craft+1 means+1 people+1', 'You learned to build boats.', 'learned to build boats'], ['Stay for the harvest', 'body+1 people+1', 'It was a good year for apples.', 'stayed for the orchard']],
  [21, 33, 'A friend wants to open a workshop with you.', ['Put in what you have', 'means-2 craft+2 people+1', 'It lost money for two years, then it did not.', 'opened a workshop'], ['Keep your wages', 'means+1', 'They opened it with somebody else.']],
  [21, 45, 'Somebody has started to wait for you after work.', ['Walk home together', 'people+3', 'You have walked home together ever since.', 'did not walk home alone', 'love'], ['Say you are busy', 'craft+1 people-1', 'After a while they stopped waiting.']],
  [24, 42, 'There is talk of a child.', ['Yes', 'people+3 means-2 body-1', 'You slept badly for three years and minded less than you expected.', 'raised a child', 'child'], ['Not now', 'means+1 craft+1', 'The spare room became a study.']],
  [21, 60, 'A cough that has lasted all winter.', ['See the doctor', 'means-1 body+1', 'It was caught early.'], ['It will pass', 'body-2', 'It did pass, in June.', '', 'scar']],
  [24, 57, 'You are offered twice the pay, two hundred miles away.', ['Go', 'means+3 people-2', 'The rooms were larger and emptier.', 'followed the work'], ['Turn it down', 'people+1', 'Nobody at home ever learned of the offer.']],
  [30, 60, 'The river comes up in the night, into the house.', ['Save the papers and tools', 'craft+1 means-2', 'The piano was never the same.', 'lost a house to the river', 'scar'], ['Help next door first', 'people+3 means-3', 'They still bring bread on that date.', 'was there when the river rose', 'scar']],
  [27, 66, 'An old instrument is for sale in a shop window.', ['Buy it', 'means-1 craft+1 people+1', 'You play badly, every Thursday, with three others.', 'played on Thursdays'], ['Walk on', '', 'You thought of it sometimes.']],
  [33, 54, 'You could buy the piece of land behind the church.', ['Buy it', 'means-2 body+2', 'You planted forty trees.', 'planted forty trees'], ['Let it go', 'means+1', 'It is a car park now.']],
  [36, 60, 'Your work is asked for by a museum.', ['Give it', 'craft+2', 'It stands in the second room, beside the window.', 'has work in a museum', '', 'craft'], ['Sell it', 'means+3', 'A man in Zurich owns it.', 'sold the best work abroad']],
  [36, 63, 'Your father cannot live alone any more.', ['He moves in', 'people+2 means-1 body-1', 'He told you things he had never told anyone.', 'looked after a father'], ['Find him a good home', 'means-2', 'You went on Sundays.']],
  [39, 66, 'A young person asks to learn from you.', ['Teach them', 'craft+1 people+2', 'By the end they were better than you at joints.', 'taught whoever asked'], ['You have no time', 'means+1', 'They found another teacher.']],
  [30, 57, 'The firm closes on a Tuesday.', ['Start on your own', 'craft+2 means-2', 'The first customer paid in eggs.', 'started again from nothing', 'scar'], ['Take what there is', 'means+1 craft-1', 'It was work.', '', 'scar']],
  [45, 72, 'Your knees say no to the stairs.', ['Swim every morning', 'body+2', 'The lake is coldest in April.', 'swam every morning'], ['Sell the house', 'means+2 people-1', 'The new flat has a lift and no garden.']],
  [27, 69, 'A friend of twenty years stops answering.', ['Go and knock', 'people+2', 'It had been a bad winter for them. You stayed for a week.', 'knocked on doors'], ['Give it time', 'people-2', 'Time did not help.', '', 'scar']],
  [48, 75, 'There is enough money for one long journey.', ['See the ice in the north', 'means-2 body+1 people+1', 'It was blue, and it made a sound.', 'saw the northern ice'], ['Save it for the others', 'means+1 people+1', 'It paid for a wedding.']],
  [54, 78, 'They ask if you will stop working.', ['Stop', 'body+2 means-1', 'The first Monday was very long.'], ['One more year', 'craft+1 body-1', 'You said that four times.', 'worked to the end']],
  [57, 99, 'A box of letters turns up in the attic.', ['Read them all', 'people+1', 'You had forgotten how funny she was.', 'kept the letters'], ['Give them to the archive', 'craft+1', 'A student wrote about them.']],
  [60, 99, 'The person you walked home with is ill.', ['Stay beside them', 'people+1 body-2', 'You read aloud, mostly weather reports.', 'stayed beside somebody', 'scar', 'love'], ['Ask others for help', 'people+2 body-1', 'There was a list on the fridge with eleven names.', '', 'scar']],
  [60, 99, 'Your child wants you to move closer.', ['Move', 'people+2 means-1', 'There is a small hand to hold on the way to school.', 'moved to be near', '', 'child'], ['Stay where you are', 'body+1 people-1', 'They call on Sundays.']],
  [63, 99, 'A storm takes down the oldest tree in the street.', ['Plant another', 'body+1 people+1', 'You will not see it tall. That was the idea.', 'planted for later'], ['Make a table of it', 'craft+2', 'Eight people fit around it.', 'made a table that seats eight']],
  [66, 99, 'Winter. The path to the shop is ice.', ['Go anyway', 'body-2 people+1', 'You fell, and four strangers helped you up.', '', 'scar'], ['Wait for the thaw', 'body+1', 'You finished the thick book.']],
]
const has = (n, v) => n.tags.includes(v)
function draw(n) {
  const l = EVENTS.map((_, i) => i).filter(i => { const e = EVENTS[i], c = e.slice(3).map(x => x[5]).find(Boolean); return n.age >= e[0] && n.age <= e[1] && !n.seen.includes(i) && (!c || (c === 'craft' ? n.craft > 5 : has(n, c))) && (i !== 3 || has(n, 'love')) })
  return l.length ? l[Math.floor(Math.random() * l.length)] : -1
}
const born = () => { const n = { age: 18, body: 7, craft: 2, people: 4, means: 3, rings: Array.from({ length: 6 }, () => ({ w: 0.8 + Math.random() * 0.5 })), seen: [], tags: [], did: [], last: '', over: false }; return { ...n, ev: draw(n) } }
function answer(o, k) {
  const n = { ...o }, e = n.ev < 0 ? null : EVENTS[n.ev], c = e ? e[3 + k] : ['', 'body+1', 'Three quiet years.'], was = n.body + n.craft + n.people + n.means
  for (const p of c[1].split(' ').filter(Boolean)) { const [, name, v] = p.match(/([a-z]+)([+-]\d)/); n[name] = Math.max(0, Math.min(10, n[name] + Number(v))) }
  if (n.age > 48) n.body = Math.max(0, n.body - (n.age > 66 ? 1 : 0.5)); if (!n.means) n.body = Math.max(0, n.body - 1)
  const up = n.body + n.craft + n.people + n.means - was
  n.rings = [...n.rings, { w: Math.max(0.45, Math.min(2, 1 + up * 0.22 + (n.people - 4) * 0.05)), scar: c[4] === 'scar', at: Math.random() * 6.28 }]
  if (c[3]) n.did = [...n.did, c[3]]; if (c[4]) n.tags = [...n.tags, c[4]]
  n.seen = [...n.seen, n.ev]; n.last = c[2]; n.age += 3
  if (n.body <= 0 || (n.age > 75 && Math.random() * 10 > n.body + (84 - n.age) * 0.5) || n.age > 98) { n.over = true; n.age -= 1; return n }
  n.ev = draw(n); return n
}
function story(n) { const l = n.did.slice(-7), end = n.people > 7 ? 'The church was too small.' : n.people > 4 ? 'There were good people in the front rows.' : 'It was a quiet day, with rain.'; return `You ${l.length > 1 ? l.slice(0, -1).join(', ') + ' and ' + l.at(-1) : l[0] ?? 'kept to yourself'}. ${end}` }

// A trunk seen from above: every three years one ring, wide in good times, with a dark mark where something was lost.
function Trunk({ rings, size }) {
  const shapes = useMemo(() => {
    const sum = rings.reduce((a, r) => a + r.w, 0), k = Math.min(4.6, 92 / (sum + 1.6)); let r = 2; const out = []
    rings.forEach((q, i) => { r += q.w * k; let d = ''; for (let j = 0; j <= 48; j++) { const a = j / 48 * Math.PI * 2, m = r * (1 + 0.035 * Math.sin(a * 2 + 0.7) + 0.022 * Math.sin(a * 3 + 2) + 0.006 * Math.sin(a * 7 + i)) - (q.scar ? 2.2 * Math.exp(-(((a - q.at + 9.42) % 6.28 - 3.14) ** 2) * 14) : 0); d += `${j ? 'L' : 'M'}${(100 + Math.cos(a) * m).toFixed(1)} ${(100 + Math.sin(a) * m).toFixed(1)}` } out.push({ d: d + 'Z', q, r, i }) })
    return out
  }, [rings])
  const edge = shapes.at(-1)
  return <Draw w={size} h={size} view={[200, 200]}><Path d={edge.d} fill="#caa06a" stroke="#4d3521" strokeW={7} />{[...shapes].reverse().map(({ d, i }) => <Path key={i} d={d} fill={['#e3c08d', '#dcb57f', '#e8c897'][i % 3]} stroke="#a87a47" strokeW={0.6} />)}{shapes.filter(s => s.q.scar).map(({ q, r, i }) => <Path key={'s' + i} d={`M${100 + Math.cos(q.at) * (r - 2.6)} ${100 + Math.sin(q.at) * (r - 2.6)}L${100 + Math.cos(q.at) * (r + 0.6)} ${100 + Math.sin(q.at) * (r + 0.6)}`} stroke="#5a3319" strokeW={2.4} />)}<Circle cx={100} cy={100} r={1.4} fill="#7a4f2a" /></Draw>
}

export default function GrowthRings() {
  const [n, setN] = useSaved('life', null), lives = useRecords('./lives', { sort: '-at', limit: 12 }), small = screen.narrow
  const g = useMemo(() => n ?? born(), [n]), e = g.ev < 0 ? null : EVENTS[g.ev], ways = g.over ? [] : e ? e.slice(3) : [['Go on', '', '']]
  const pick = k => { if (!ways[k]) return; const next = answer(g, k); setN(next); if (next.over) lives.add({ at: now(), age: next.age, rings: next.rings.map(r => ({ w: r.w, scar: !!r.scar, at: r.at ?? 0 })), story: story(next) }) }
  const again = () => setN(born())
  ;['1', '2', '3'].forEach((k, i) => useKey(k, () => pick(i))); useKey('enter', () => g.over && again())
  const goods = <Row w="fill" gap={small ? 14 : 26}>{Object.entries(GOODS).map(([k, name]) => <Col key={k} grow gap={6}><Text size={14} color={g[k] < 2 ? 'bad' : 'muted'}>{name}</Text><Row w="fill" h={4} radius={2} bg="raised"><Col w={`${g[k] * 10}%`} h={4} radius={2} bg={g[k] < 2 ? 'bad' : 'accent'} motion="smooth" /></Row></Col>)}</Row>
  const text = (
    <Col w="fill" gap={small ? 14 : 22}>
      <Col gap={2}><Text size={small ? 52 : 92} weight={300} leading={1}>{g.age}</Text><Text size={16} italic color="muted" minW={10}>{g.over ? 'years, and that was all of them' : g.last || 'years old'}</Text></Col>
      <Text size={small ? 22 : 30} leading={1.35}>{g.over ? story(g) : e ? e[2] : 'Nothing much happens. The seasons go round.'}</Text>
      {g.over ? <Button kind="primary" size="lg" onPress={again}>Another life</Button> : <Col w="fill" gap={9}>{ways.map((c, i) => <Row key={g.age + c[0]} w="fill" minH={50} pad={[18, 10]} gap={14} bg="surface" border="line" radius={6} hover={{ bg: 'raised' }} onPress={() => pick(i)}><Text size={17} grow>{c[0]}</Text>{!small && <Kbd>{String(i + 1)}</Kbd>}</Row>)}</Col>}
    </Col>
  )
  const past = lives.length > 0 && <Col w="fill" gap={8}><Text size={14} color="muted">{lives.length === 1 ? 'One life so far' : `${lives.length} lives so far`}</Text><Scroll dir="x" w="fill"><Row gap={12}>{lives.map(l => <Col key={l.id} align="center" gap={2} w="hug" tip={l.story}><Trunk rings={l.rings} size={small ? 46 : 58} /><Text size={13} color="muted">{l.age}</Text></Col>)}</Row></Scroll></Col>
  return small ? <Col w="fill" minH={screen.height} pad={[20, 18]} gap={16} justify="between"><Col w="fill" align="center"><Trunk rings={g.rings} size={250} /></Col>{text}{goods}{past}</Col> : (
    <Row w="fill" minH={screen.height} pad={[56, 40]} gap={56} align="center"><Trunk rings={g.rings} size={Math.min(580, screen.height - 100)} /><Col grow minH={screen.height - 110} justify="between" gap={24}>{text}<Col w="fill" gap={26}>{goods}{past}</Col></Col></Row>
  )
}
