export const page = { title: 'Type pairs', icon: 'book', about: 'Headline and text faces, tried on real pages', style: {
  dark: false, colors: { bg: '#fdfcf8', surface: '#fdfcf8', raised: '#eeebe2', line: '#dad5c8', text: '#1a1915', muted: '#6d695e', accent: '#1a1915', onAccent: '#fdfcf8' },
  fonts: { body: 'sans', title: 'serif' }, radius: { control: 2, card: 0 } } }

// What each face is like: its build, how heavy its strokes change, and how wide it runs.
const FACES = { didone: ['serif', 9, 5], serif: ['serif', 5, 5], slab: ['serif', 2, 6], type: ['serif', 1, 8], display: ['sans', 2, 2], black: ['sans', 2, 8], condensed: ['sans', 1, 2], grotesk: ['sans', 1, 6], geo: ['sans', 0, 6], sans: ['sans', 1, 5], rounded: ['round', 0, 6], mono: ['mono', 0, 9], hand: ['script', 4, 3] }
const HEADS = Object.keys(FACES), TEXTS = ['serif', 'sans', 'grotesk', 'geo', 'slab', 'rounded', 'type', 'mono']
const judge = (h, t) => {
  if (h === t) return ['One family', 'Safe. Let size and weight do the talking.']
  const [a, b] = [FACES[h], FACES[t]], far = Math.abs(a[1] - b[1]) + Math.abs(a[2] - b[2])
  if (a[0] === b[0] && far < 3) return ['Too close', 'They look like a mistake, not a choice. Move one further off.']
  if (a[0] !== b[0] && far > 5) return ['Strong contrast', 'Clearly two voices. Good for covers and short pages.']
  return a[0] === b[0] ? ['Quiet contrast', 'Same build, different pace. Holds up over long reading.'] : ['Balanced', 'Different build, similar weight. Works almost anywhere.']
}
const INKS = [['#fdfcf8', '#1a1915', '#b5341f'], ['#f2e3d5', '#3a1a1f', '#b0452c'], ['#dfe7e6', '#12302f', '#a8431f'], ['#17181c', '#efece4', '#e8b04b'], ['#f4d35e', '#1c1a12', '#9c2a1b']]
const TEXT = {
  Essay: { over: 'Walking', head: 'The long way round the reservoir', lead: 'It takes two hours if you hurry and most of a day if you do not. I have never seen a reason to hurry.', body: ['The path leaves the road by the old pumping station and goes straight into the pines. For the first mile there is no sign of water at all, only the sound of it, which could as well be wind.', 'Then the trees stop. The far shore is closer than you expect, and the church tower that shows itself in dry summers is further out than anyone tells you.'] },
  Recipe: { over: 'Serves four, forty minutes', head: 'White beans with burnt lemon', lead: 'A supper from the cupboard. The lemon has to go nearly black, so open a window first.', body: ['Halve two lemons and lay them face down in a dry pan until the cut side is charred. Warm 60 ml of olive oil with four cloves of garlic, sliced thin, and take it off before it colours.', 'Add 500 g of cooked beans and a cup of their water. Simmer for ten minutes, press a few against the side of the pan, and finish with the lemon and a fistful of parsley.'] },
  Notice: { over: 'From 4 January', head: 'The library opens at eight', lead: 'Two hours earlier, on every weekday, in all six branches.', body: ['Returns, printing and the reading rooms are open from the first minute. The desk is staffed from nine. Members can collect reserved books with their card at any time.', 'Saturday hours stay as they are, from ten to four. The children’s floor opens at half past nine, when the lift does.'] },
}
export const samples = { './pairs': [{ h: 'didone', t: 'sans', ink: 1 }, { h: 'condensed', t: 'serif', ink: 3 }, { h: 'black', t: 'type', ink: 4 }, { h: 'slab', t: 'grotesk', ink: 2 }] }

export default function TypePairs() {
  const pairs = useRecords('./pairs')
  const [p, setP] = useSaved('pair', { h: 'didone', t: 'sans', ink: 1 })
  const [kind, setKind] = useSaved('kind', 'Essay')
  const [size, setSize] = useSaved('size', 17)
  const slim = screen.narrow, set = f => setP(q => ({ ...q, ...f })), [bg, ink, hot] = INKS[p.ink], c = TEXT[kind], [verdict, why] = judge(p.h, p.t), big = (slim ? 46 : 84) * ({ display: 0.92, condensed: 1.1, black: 0.76, mono: 0.74, type: 0.84, hand: 1.15 }[p.h] ?? 1), turn = (l, v, d) => l[(l.indexOf(v) + d + l.length) % l.length]
  const same = pairs.find(q => q.h === p.h && q.t === p.t && q.ink === p.ink)
  const Face = ({ k, list, name }) => (
    <Row w="fill" gap={4} border="line" borders="t" pad={[10, 0, 6, 0]}><Col grow gap={0} w={slim ? undefined : 150}><Text size="sm" color="muted">{name}</Text><Text font={p[k]} size={24} lines={1}>{p[k]}</Text></Col>
      <Button kind="quiet" icon="chevron-left" label={`${name} before`} onPress={() => set({ [k]: turn(list, p[k], -1) })} /><Button kind="quiet" icon="chevron-right" label={`${name} next`} onPress={() => set({ [k]: turn(list, p[k], 1) })} /></Row>
  )
  const spread = (
    <Col grow={!slim} w={slim ? 'fill' : undefined} minH={slim ? undefined : screen.height} bg={bg} pad={slim ? [20, 26] : [56, 48]} gap={slim ? 18 : 26} motion="smooth">
      <Row w="fill"><Text font={p.t} size={14} color={hot} weight={600} grow>{c.over}</Text><Row gap={slim ? 12 : 18}>{Object.keys(TEXT).map(k => <Text key={k} font={p.t} size={14} color={ink} underline={kind === k} onPress={() => setKind(k)}>{k}</Text>)}</Row></Row>
      <Text font={p.h} size={big} weight={p.h === 'serif' || p.h === 'slab' || p.h === 'geo' || p.h === 'grotesk' || p.h === 'sans' || p.h === 'rounded' ? 700 : 400} color={ink} leading={p.h === 'display' || p.h === 'condensed' ? 1.02 : 1.06} track={p.h === 'mono' || p.h === 'hand' || p.h === 'display' ? 0 : -big * 0.022} maxW={740}>{c.head}</Text>
      <Text font={p.t} size={Math.round(size * 1.38)} color={ink} leading={1.38} maxW={620}>{c.lead}</Text>
      <Col w={slim ? 60 : 90} h={3} bg={hot} />
      {slim ? <Text font={p.t} size={size} color={ink} leading={1.55}>{c.body.join('\n\n')}</Text> : <Grid cols={2} gap={36}>{c.body.map((t, i) => <Text key={i} font={p.t} size={size} color={ink} leading={1.55}>{t}</Text>)}</Grid>}
    </Col>
  )
  const side = (
    <Col w={slim ? 'fill' : 330} minH={slim ? undefined : screen.height} pad={slim ? [16, 20] : [30, 44]} gap={slim ? 20 : 26} justify="between">
      <Col w="fill" gap={6}><Text font="title" size={30} leading={1.1}>{verdict}</Text><Text color="muted">{why}</Text></Col>
      <Col w="fill" gap={0}><Face k="h" list={HEADS} name="Headline" /><Face k="t" list={TEXTS} name="Text" />
        <Row w="fill" gap={12} border="line" borders="tb" pad={[0, 14]}><Text size="sm" color="muted">Size</Text><Col grow><Slider label="Text size" min={13} max={22} value={size} onChange={setSize} /></Col><Text size="sm" weight={600}>{size}</Text></Row></Col>
      <Row w="fill" gap={8}>{INKS.map(([a, b, h], i) => <Stack key={i} grow h={44} bg={a} border={p.ink === i ? 'text' : 'line'} borderW={p.ink === i ? 2.5 : 1} align="center" justify="center" label={`Paper ${i + 1}`} onPress={() => set({ ink: i })}><Text font={p.h} size={17} color={b}>Aa</Text></Stack>)}</Row>
      <Row w="fill" gap={8}><Button kind="primary" icon={same ? 'check' : 'plus'} onPress={() => (same ? pairs.remove(same.id) : pairs.add({ h: p.h, t: p.t, ink: p.ink }))}>{same ? 'Kept' : 'Keep this pair'}</Button><Button icon="shuffle" label="Any pair" onPress={() => set({ h: HEADS[Math.floor(Math.random() * HEADS.length)], t: TEXTS[Math.floor(Math.random() * TEXTS.length)] })} /></Row>
      <Col w="fill" gap={8}>{pairs.map(q => <Row key={q.id} w="fill" h={58} gap={10} pad={[14, 0]} bg={INKS[q.ink][0]} border="line" label={`Try ${q.h} with ${q.t}`} onPress={() => setP({ h: q.h, t: q.t, ink: q.ink })}><Text font={q.h} size={24} color={INKS[q.ink][1]} lines={1} grow>{q.h}</Text><Text font={q.t} size={14} color={INKS[q.ink][1]} lines={1}>{q.t}</Text></Row>)}{!pairs.length && <Text size="sm" color="muted">Pairs you keep are listed here.</Text>}</Col>
    </Col>
  )
  return slim ? <Col w="fill" gap={0}>{spread}{side}</Col> : <Row w="fill" gap={0} align="stretch">{side}{spread}</Row>
}
