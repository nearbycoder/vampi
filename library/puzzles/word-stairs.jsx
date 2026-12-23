export const page = { title: 'Word stairs', icon: 'trending-up', about: 'Climb from one word to another, a letter at a time', style: {
  dark: false, colors: { bg: '#dfeef6', surface: '#ffffff', raised: '#c9e0ec', line: '#9fc3d6', text: '#12304a', muted: '#47677f', accent: '#e4572e', onAccent: '#ffffff' },
  fonts: { body: 'grotesk', title: 'grotesk' }, radius: { control: 6, card: 6 } } }
export const samples = { './climbs': [{ stair: 0, steps: 5 }, { stair: 1, steps: 4 }] }

const WORDS = 'aide babe back bade bake bald bale ball balm band bang bank bard bare bark barn base bash bead beak beam bean bear beat been beet bell belt bend bent best bike bile bill bind bird bite blot blow boar boat boil bold bolt bond bone book boot bore born bout bran brat bull burn bush bust cafe cage cake call calm came cane cape card care carp cart case cash cask cast cave cell cent chap chat chin chip chop clip clot coal coat coax code coil coin cold colt come cone cook cool cope cord core cork corn cost cove cure dale dame dare dark darn dart date dawn dead deaf deal dear deck deed deem deep deer dent desk dice died diet dine dire dirt dive dock dole doll dome done doom door dose dove down doze dual duck dull dune dusk dust earn east face fact fade fail fair fall fame fare farm fast fate fear feat feed feel feet fell felt file fill film find fine fire firm fist five flag flap flat flaw flew flip flow foal foam foil fold folk fond font food fool foot ford fore fork form fort foul fowl fuel full fund gale game gate gave gaze gift gill gist give glow goal goat gold golf gone good gull hail hair half hall halt hand hang hard hare harm harp hate haul have haze head heal heap hear heat heel held help herb herd here hero hide hike hill hind hint hire hive hold hole holy home hood hook hope horn hose host hull hunt jail jest just kind lace lack laid lain lair lake lame land lane lard lark lash last late lawn lead leaf leak lean leap left lend lens less lick life lift like lime line link lint list live load loaf loan lock loft lone long look loom lord lore lose loss lost loud love luck lure mail main make male mall malt mane mare mark mash mask mass mast mate maze meal mean meat meet melt mend mere mild mile milk mill mime mind mine mint miss mist mock mode mole mood moon moor more moss most move mule must nail name near neat need nest next nice nine node none nose note pace pack page paid pail pain pair pale palm pane park part pass past pave pawn peak peat peel pest pick pike pile pill pine pink pint pipe plot plow poet pole poll polo pond pool poor pope pore pork port pose post pour pull pure race rack rage raid rail rain rake rank rare rate rave read real reap rear reed reef reel rent rest rice rich ride rind ripe rise risk road roam roar robe rock rode role roll root rope rose rosy rude rule ruse rust sack safe sage said sail sake sale salt same sand sane sang sank save seal seam seat seed seek seem seen self sell send sent shed ship shoe shop shot show side sift silk sill silt sing sink skip sled slid slim slip slot slow snip snow soak soar sock sofa soft soil sold sole solo some song soon soot sore sort sour spot stow sure tack tail take tale talk tall tame tank tape task tell tend tent test text tick tide tidy tile till tilt time tint tire toad told toll tone took tool tore torn tuck turn tusk vale vane vase vast vent vest vile vine volt wade wage wail wait wake walk wall wand want ward ware warm warn wary wave weak weed week well went were west whip wide wife wild will wilt wind wine wing wink wipe wire wise wood wool word wore work worm worn yard yarn yell zest zone'.split(' '), KNOWN = new Set(WORDS), ABC = 'abcdefghijklmnopqrstuvwxyz'
// From, to, and the fewest steps between them.
const STAIRS = [['cold', 'warm', 4], ['lead', 'gold', 4], ['hill', 'dale', 4], ['wine', 'cork', 4], ['wood', 'coat', 4], ['foot', 'hand', 5], ['boat', 'land', 5], ['lost', 'find', 5], ['wild', 'tame', 5], ['bird', 'nest', 5], ['walk', 'ride', 5], ['head', 'tail', 6], ['hard', 'soft', 6], ['slow', 'fast', 7], ['dusk', 'dawn', 7], ['seed', 'corn', 7], ['poor', 'rich', 8]]
const swap = (w, i, l) => w.slice(0, i) + l + w.slice(i + 1)
const choices = (w, i) => [...ABC].filter(l => l !== w[i] && KNOWN.has(swap(w, i, l)))
const mix = (a, b, t) => { const p = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), x = p(a), y = p(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join('') }
// Steps still needed, found by going out from the target a letter at a time.
function far(from, to) {
  const seen = new Map([[to, 0]]), todo = [to]
  for (let k = 0; k < todo.length; k++) { const w = todo[k]; if (w === from) return seen.get(w); for (let i = 0; i < 4; i++) for (const l of choices(w, i)) { const n = swap(w, i, l); if (!seen.has(n)) { seen.set(n, seen.get(w) + 1); todo.push(n) } } }
  return 99
}

export default function WordStairs() {
  const [at, setAt] = useSaved('stair', 2)
  const [paths, setPaths] = useSaved('paths', {})
  const [slot, setSlot] = useState(0)
  const [note, setNote] = useState('')
  const climbs = useRecords('./climbs')
  const [first, goal, par] = STAIRS[at], path = paths[at] ?? [first], word = path.at(-1), done = word === goal, steps = path.length - 1, best = climbs.filter(c => c.stair === at).map(c => c.steps)
  const set = p => { setPaths({ ...paths, [at]: p }); setNote('') }
  const step = l => {
    if (done) return
    const n = swap(word, slot, l)
    if (l === word[slot] || !KNOWN.has(n)) return
    const back = path.indexOf(n)
    set(back >= 0 ? path.slice(0, back + 1) : [...path, n])
    if (n === goal) climbs.add({ stair: at, steps: path.length })
  }
  const go = n => { setAt(n); setSlot(0); setNote('') }
  useKey('left', () => setSlot((slot + 3) % 4)); useKey('right', () => setSlot((slot + 1) % 4))
  useKey('*', k => { if (/^[a-z]$/i.test(k)) step(k.toLowerCase()) })
  const small = screen.narrow, W = screen.width, H = screen.height, n = Math.max(par + 1, path.length + (done ? 0 : 1)), treads = Array.from({ length: n + (done ? 0 : 1) }, (_, i) => i < path.length ? path[i] : i === n && !done ? goal : '')
  const top = small ? 200 : 250, low = small ? 540 : H - 60, sw = W / treads.length, rise = Math.min(small ? 44 : 78, (low - top) / Math.max(1, treads.length - 1)), ts = Math.min(sw * 0.33, small ? 22 : 44)
  const opts = choices(word, slot)
  const stairs = (
    <Draw x={0} y={0} w={W} h={small ? 600 : H} label="Stairs" cursor="pointer" onPress={e => { const i = Math.floor(e.x / sw); if (i < path.length && !done) set(path.slice(0, i + 1)) }}>
      <Circle cx={W * 0.86} cy={small ? 96 : 130} r={small ? 36 : 66} fill={done ? '#ffb02e' : '#f7f2dd'} motion="smooth" />
      {treads.map((w, i) => {
        const y = low - i * rise, t = i / (treads.length - 1), c = mix('#1f5f8b', '#e4572e', t), on = i === path.length - 1, reached = i < path.length
        return (
          <Fragment key={i}>
            <Rect x={i * sw} y={y} w={sw + 1} h={(small ? 600 : H) - y} fill={reached ? c : mix(c, '#dfeef6', 0.72)} motion="smooth" />
            <Rect x={i * sw} y={y} w={sw + 1} h={5} fill={reached ? mix(c, '#ffffff', 0.35) : '#ffffff'} />
            {w !== '' && <Label x={(i + 0.5) * sw} y={y - (on && !done ? 16 : 14)} anchor="center" size={ts} weight={700} color={on ? 'text' : i < path.length ? '#3b5b72' : 'accent'}>{w}</Label>}
          </Fragment>
        )
      })}
    </Draw>
  )
  const tile = small ? 58 : 76
  const workbench = done ? (
    <Row gap={10}><Button size="lg" kind="primary" iconEnd="chevron-right" onPress={() => go((at + 1) % STAIRS.length)}>Next stairs</Button><Button size="lg" onPress={() => set([first])}>Climb again</Button></Row>
  ) : (
    <Col gap={10}>
      <Row gap={6}>{[...word].map((l, i) => <Col key={i} w={tile} h={tile} align="center" justify="center" radius={6} bg={i === slot ? 'text' : 'surface'} color={i === slot ? 'surface' : 'text'} onPress={() => setSlot(i)} label={`Change letter ${i + 1}, ${l}`}><Text size={tile * 0.55} weight={700} leading={1}>{l}</Text></Col>)}</Row>
      <Row gap={5} wrap w={small ? W - 40 : 560} minH={44}>{opts.length ? opts.map(l => <Col key={l} w={42} h={42} align="center" justify="center" radius={6} bg={swap(word, slot, l) === goal ? 'accent' : 'raised'} color={swap(word, slot, l) === goal ? 'onAccent' : 'text'} onPress={() => step(l)} label={`Make ${swap(word, slot, l)}`}><Text size={20} weight={600}>{l}</Text></Col>) : <Text size={16} color="muted">No other word changes here. Try another letter.</Text>}</Row>
    </Col>
  )
  const say = done ? (steps === par ? `Climbed in ${steps}, the fewest there is` : `Climbed in ${steps}. It can be done in ${par}`) : note || `${steps} ${steps === 1 ? 'step' : 'steps'} so far, ${par} is the fewest`
  const list = <Row gap={5} wrap w={small ? 'fill' : undefined}>{STAIRS.map((s, i) => { const b = climbs.filter(c => c.stair === i).map(c => c.steps), ok = b.length > 0; return <Col key={s[0]} w={small ? 40 : 38} h={small ? 40 : 38} align="center" justify="center" radius={6} bg={i === at ? 'text' : ok ? '#ffffff' : '#ffffff/35'} color={i === at ? '#ffffff' : 'text'} border={ok && Math.min(...b) === s[2] ? 'accent' : undefined} borderW={2} onPress={() => go(i)} label={`${s[0]} to ${s[1]}`}><Text size={15} weight={600}>{i + 1}</Text></Col> })}</Row>
  const help = !done && <Row h={40} onPress={() => { const d = far(word, goal); setNote(d < 99 ? `From ${word} it takes ${d} more` : 'There is no way on from here') }} label="How far"><Text size={15} underline>How far is it?</Text></Row>
  return small ? (
    <Col w="fill" minH={H}>
      <Stack w={W} h={600}>{stairs}<Col x={20} y={18} w={W - 40} gap={4}><Text size={34} weight={700} track={-1} leading={1.05}>{first} to {goal}</Text><Text size={15} color="muted">{say}</Text></Col></Stack>
      <Col w="fill" pad={[20, 16]} gap={14}>{workbench}<Row w="fill" gap={16}>{help}<Row h={40} onPress={() => set(path.slice(0, -1).length ? path.slice(0, -1) : path)} label="Step back"><Text size={15} underline>Step back</Text></Row></Row>{list}</Col>
    </Col>
  ) : (
    <Stack w={W} h={H} clip>
      {stairs}
      <Col x={44} y={34} w={Math.min(720, W * 0.6)} gap={16}>
        <Row gap={24} align="end"><Text size={58} weight={700} track={-2} leading={1}>{first} to {goal}</Text><Text size={17} color="muted">{say}{best.length ? `\nYour best: ${Math.min(...best)}` : ''}</Text></Row>
        {workbench}<Row gap={16}>{help}{steps > 0 && !done && <Row h={40} onPress={() => set(path.slice(0, -1))} label="Step back"><Text size={15} underline>Step back</Text></Row>}</Row>
      </Col>
      <Row x={44} y={H - 50} gap={5}>{list}</Row>
    </Stack>
  )
}
