export const page = { title: 'Emberdeck', icon: 'flame', about: 'Carry a fire over the pass, one card at a time', style: {
  dark: true, colors: { bg: '#141b33', surface: '#1f2947', raised: '#2c395e', line: '#44537f', text: '#eef3ff', muted: '#a3b1d6', accent: '#ff7a4d', onAccent: '#2a0d02', ice: '#9fd0ee', bad: '#ff8f8f' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 6, card: 8 } } }

// name, warmth it costs, what it does. hit, times, burn, wall, draw, warm and heal are numbers; fan doubles the burn, melt hits for it.
const CARDS = {
  spark: ['Spark', 1, { hit: 6 }], cloak: ['Cloak', 1, { wall: 5 }], flare: ['Flare', 2, { hit: 15 }], kindle: ['Kindle', 1, { burn: 4 }], stoke: ['Stoke', 0, { warm: 1, draw: 1 }],
  twin: ['Twin flames', 1, { hit: 4, times: 2 }], bank: ['Bank the fire', 1, { wall: 6, draw: 1 }], smoke: ['Smoke', 1, { wall: 6, burn: 2 }], wild: ['Wildfire', 2, { burn: 9 }], hearth: ['Hearth', 2, { wall: 11, heal: 3 }],
  ash: ['Ash', 0, { hit: 4 }], blaze: ['Blaze', 3, { hit: 28 }], fan: ['Fan the flames', 1, { fan: 1, draw: 1 }], melt: ['Meltwater', 1, { hit: 4, melt: 1 }], ring: ['Ring of stones', 2, { wall: 17 }], brand: ['Firebrand', 1, { hit: 7, burn: 2 }],
}
const COMMON = Object.keys(CARDS).slice(2), START = ['spark', 'spark', 'spark', 'spark', 'spark', 'cloak', 'cloak', 'cloak', 'cloak', 'kindle']
// What stands on the way: life, and what it does in turn. hit, twice, wall, grow.
const FOES = [['Hoarfrost', 24, [['hit', 6], ['wall', 5], ['hit', 8]]], ['Snowdrift', 34, [['hit', 7], ['twice', 4], ['grow', 2]]], ['Icefall', 42, [['wall', 8], ['hit', 13], ['hit', 7]]], ['North wind', 48, [['twice', 5], ['grow', 2], ['hit', 11]]], ['Cornice', 62, [['wall', 10], ['wall', 10], ['hit', 24]]], ['Whiteout', 66, [['twice', 6], ['hit', 13], ['grow', 3]]], ['Glacier', 92, [['wall', 12], ['hit', 16], ['grow', 3], ['hit', 14]]], ['Midwinter', 130, [['hit', 15], ['twice', 8], ['wall', 14], ['grow', 4], ['hit', 22]]]]
const mix = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]] } return l }
const words = f => [f.hit && (f.melt ? `${f.hit} damage, and once more for its burn` : `${f.hit} damage${f.times ? ' twice' : ''}`), f.wall && `${f.wall} shelter`, f.burn && `Burn ${f.burn}`, f.fan && 'Double its burn', f.heal && `Mend ${f.heal}`, f.warm && `${f.warm} warmth`, f.draw && 'Draw a card'].filter(Boolean).join('. ')

function draw(n, k) { n.hand = [...n.hand]; n.pile = [...n.pile]; while (k-- > 0) { if (!n.pile.length) { if (!n.gone.length) return; n.pile = mix(n.gone); n.gone = [] } n.hand.push(n.pile.pop()) } }
function meet(n) { const [, life, acts] = FOES[n.fight]; n.foe = { life, max: life, wall: 0, burn: 0, grow: 0, acts, at: 0 }; n.pile = mix(n.deck.map((c, i) => [c, i])); n.hand = []; n.gone = []; n.wall = 0; n.warm = 3; n.state = 'play'; n.said = 'Your turn'; draw(n, 5); return n }
const begin = () => meet({ fight: 0, life: 50, max: 50, deck: START, turns: 0 })
const won = n => { n.foe.life = 0; if (n.fight === FOES.length - 1) { n.state = 'over'; n.home = true } else { n.state = 'pick'; n.offer = mix(COMMON).slice(0, 3); n.life = Math.min(n.max, n.life + 4) } n.said = `${FOES[n.fight][0]} is behind you` }
function strike(n, v) { const f = n.foe, through = Math.max(0, v - f.wall); f.wall = Math.max(0, f.wall - v); f.life -= through; n.said = `${v} damage${through < v ? `, ${v - through} into the ice` : ''}`; if (f.life <= 0) won(n) }
function play(o, i) {
  const c = o.hand[i]; if (!c || o.state !== 'play') return o; const [name, cost, f] = CARDS[c[0]]; if (cost > o.warm) return { ...o, said: `${name} needs ${cost} warmth` }
  const n = { ...o, foe: { ...o.foe }, warm: o.warm - cost, hand: o.hand.toSpliced(i, 1), gone: [...o.gone, c], said: name }
  if (f.wall) n.wall += f.wall; if (f.heal) n.life = Math.min(n.max, n.life + f.heal); if (f.warm) n.warm += f.warm; if (f.burn) n.foe.burn += f.burn; if (f.fan) n.foe.burn *= 2
  for (let k = 0; k < (f.times ?? 1) && f.hit && n.state === 'play'; k++) strike(n, f.hit + (f.melt ? n.foe.burn : 0))
  if (f.draw && n.state === 'play') draw(n, f.draw); return n
}
const next = f => f.acts[f.at % f.acts.length]
function rest(o) {
  if (o.state !== 'play') return o; const n = { ...o, foe: { ...o.foe }, gone: [...o.gone, ...o.hand], hand: [], turns: o.turns + 1 }, f = n.foe
  if (f.burn) { f.life -= f.burn; f.burn -= 1; if (f.life <= 0) { won(n); return n } }
  const [k, v] = next(f); f.wall = 0; f.at += 1
  if (k === 'wall') { f.wall = v; n.said = `It freezes over, ${v} ice` } else if (k === 'grow') { f.grow += v; n.said = `It grows colder by ${v}` }
  else { const all = (v + f.grow) * (k === 'twice' ? 2 : 1), hurt = Math.max(0, all - n.wall); n.life -= hurt; n.said = hurt ? `It costs you ${hurt}` : 'Your shelter holds'; if (n.life <= 0) { n.life = 0; n.state = 'over'; n.home = false; return n } }
  n.wall = 0; n.warm = 3; draw(n, 5); return n
}
const omen = f => { const [k, v] = next(f); return k === 'hit' ? `Strikes for ${v + f.grow}` : k === 'twice' ? `Strikes twice for ${v + f.grow}` : k === 'wall' ? `Freezes over, ${v}` : `Grows colder, ${v}` }

// Each of them is a cut piece of ice: a ring of facets, sharper and with more sides the further one goes. Its burn glows inside.
function Ice({ fight, f, size }) {
  const shape = useMemo(() => { const n = 7 + fight, P = Array.from({ length: n }, (_, i) => { const a = i / n * Math.PI * 2 - 1.57, r = 62 + 34 * Math.abs(Math.sin((i + 1) * (fight + 2) * 1.7)); return [100 + Math.cos(a) * r, 100 + Math.sin(a) * r] }), C = [100 + Math.sin(fight * 2) * 14, 92 + Math.cos(fight * 3) * 14]; return P.map((p, i) => { const q = P[(i + 1) % n], m = [(p[0] + q[0]) / 2 * 0.52 + C[0] * 0.48, (p[1] + q[1]) / 2 * 0.52 + C[1] * 0.48]; return [[p, q, m], [p, m, C], [q, m, C]] }).flat() }, [fight])
  const tone = ['#dff1fb', '#8dbfe0', '#5b8fbd', '#b9dcf0', '#3f6d9d', '#75a9d1', '#a5cfe9']
  return <Draw w={size} h={size} view={[200, 200]}>{shape.map((t, i) => <Poly key={i} closed points={t} fill={tone[(i * 5 + fight) % 7]} opacity={f.life > 0 ? 1 : 0.18} />)}{f.burn > 0 && [0.9, 0.6, 0.32].map((k, i) => <Path key={k} d={`M100 ${128}C${100 - 44 * k * Math.min(1, 0.4 + f.burn / 12)} 128 ${100 - 30 * k} ${104 - 20 * k} 100 ${128 - 92 * k * Math.min(1, 0.4 + f.burn / 12)}C${100 + 30 * k} ${104 - 20 * k} ${100 + 44 * k * Math.min(1, 0.4 + f.burn / 12)} 128 100 128Z`} fill={['#ff5a2b', '#ff9a4d', '#ffe0a0'][i]} />)}{f.wall > 0 && <Circle cx={100} cy={100} r={97} stroke="ice" strokeW={3} dash={[2, 7]} />}</Draw>
}

export default function Emberdeck() {
  const [saved, setG] = useSaved('climb', null), [rec, setRec] = useSaved('record', { best: 0, over: 0 }), first = useMemo(begin, []), g = saved ?? first, small = screen.narrow, f = g.foe
  const put = n => { if (n === g) return; setG(n); if (n.state === 'over' || n.fight + 1 > rec.best) setRec({ best: Math.max(rec.best, n.fight + 1), over: rec.over + (n.state === 'over' && n.home ? 1 : 0) }) }
  const end = () => (g.state === 'over' ? setG(begin()) : put(rest(g))), gain = c => put(meet({ ...g, fight: g.fight + 1, deck: c ? [...g.deck, c] : g.deck, life: c ? g.life : Math.min(g.max, g.life + 14) }))
  ;'123456789'.split('').forEach((k, i) => useKey(k, () => (g.state === 'pick' ? i < 3 ? gain(g.offer[i]) : i === 3 && gain(null) : put(play(g, i))))); useKey(['space', 'enter', 'e'], () => g.state !== 'pick' && end())
  const Bar = ({ v, max, color, w }) => <Row w={w} h={small ? 8 : 10} bg="raised" radius={5} clip><Col w={`${Math.max(0, v / max * 100)}%`} h="fill" bg={color} motion="smooth" /></Row>
  const ink = c => (CARDS[c][2].hit ? '#ff7a4d' : CARDS[c][2].burn || CARDS[c][2].fan ? '#ffc247' : '#9fd0ee')
  const Card = ({ c, i, onPress, on }) => small
    ? <Row w="fill" h={48} pad={[12, 0]} gap={12} bg="surface" radius={8} opacity={on ? 1 : 0.45} onPress={onPress} enter="fade"><Row w={28} h={28} radius={14} bg={ink(c)} justify="center"><Text size={17} weight={700} color="onAccent">{CARDS[c][1]}</Text></Row><Text size={18} weight={600}>{CARDS[c][0]}</Text><Text size={14} color="muted" grow align="right" lines={2} leading={1.15}>{words(CARDS[c][2])}</Text></Row>
    : <Col w={164} h={214} bg="surface" radius={8} pad={16} justify="between" opacity={on ? 1 : 0.45} hover={{ bg: 'raised' }} onPress={onPress} enter="rise" label={CARDS[c][0]}><Row w="fill" justify="between" align="start"><Text size={46} weight={700} leading={0.9} color={ink(c)}>{CARDS[c][1]}</Text><Text size={14} color="muted">{i + 1}</Text></Row><Col gap={5}><Text size={23} weight={600} leading={1.05}>{CARDS[c][0]}</Text><Text size={16} color="muted" leading={1.3}>{words(CARDS[c][2])}</Text></Col></Col>
  const way = <Row gap={small ? 5 : 8} label={`Stage ${g.fight + 1} of 8`}>{FOES.map((_, i) => <Col key={i} w={small ? 16 : 30} h={small ? 5 : 6} radius={3} bg={i < g.fight ? 'accent' : i === g.fight ? 'text' : 'raised'} />)}</Row>
  const foe = <Col gap={small ? 4 : 10} grow={small}>{!small && way}<Text size={small ? 30 : 68} weight={600} leading={1}>{FOES[g.fight][0]}</Text><Bar v={f.life} max={f.max} color="ice" w={small ? 'fill' : 380} /><Text size={small ? 15 : 19} color="muted">{`${Math.max(0, f.life)} of ${f.max}${f.wall ? `, ${f.wall} ice` : ''}${f.burn ? `, burn ${f.burn}` : ''}`}</Text>{g.state === 'play' && <Text size={small ? 19 : 28} weight={600} color={['hit', 'twice'].includes(next(f)[0]) ? 'bad' : 'ice'}>{omen(f)}</Text>}</Col>
  const me = <Col gap={small ? 4 : 8} w={small ? 'fill' : 300}><Row w="fill" justify="between" align="end"><Text size={small ? 34 : 54} weight={700} leading={1}>{g.life}</Text><Text size={small ? 17 : 21} weight={600} color={g.wall ? 'ice' : 'muted'}>{g.wall ? `${g.wall} shelter` : 'No shelter'}</Text></Row><Bar v={g.life} max={g.max} color="accent" w="fill" /><Row w="fill" justify="between"><Row gap={6}>{Array.from({ length: Math.max(3, g.warm) }, (_, i) => <Icon key={i} name="flame" size={small ? 18 : 24} color={i < g.warm ? 'accent' : 'line'} />)}</Row><Text size={15} color="muted">{`${g.pile.length} to draw, ${g.gone.length} played`}</Text></Row></Col>
  const over = g.state === 'over', hand = g.state === 'play' ? <>{g.hand.map((c, i) => <Card key={'c' + c[1]} c={c[0]} i={i} on={CARDS[c[0]][1] <= g.warm} onPress={() => put(play(g, i))} />)}</> : g.state === 'pick' ? <>{g.offer.map((c, i) => <Card key={'o' + c} c={c} i={i} on onPress={() => gain(c)} />)}</> : null
  const act = g.state === 'pick' ? <Button size="lg" onPress={() => gain(null)}>Rest instead, mend 14</Button> : <Button kind="primary" size="lg" onPress={end}>{over ? 'Set out again' : 'End turn'}</Button>
  const say = over ? (g.home ? `Over the pass in ${g.turns} turns, the fire still lit` : `The fire went out at ${FOES[g.fight][0]}`) : g.state === 'pick' ? 'Take one card along' : g.said
  if (small) return <Col w="fill" minH={screen.height} pad={[14, 16]} gap={12} justify="between"><Row w="fill" justify="between">{way}<Text size={14} color="muted">{rec.over ? `Over ${rec.over} times` : `Furthest ${Math.max(rec.best, g.fight + 1)}`}</Text></Row><Row w="fill" gap={14} align="center"><Ice fight={g.fight} f={f} size={150} />{foe}</Row>{me}<Text size={18} weight={600}>{say}</Text><Col w="fill" gap={7} minH={268} justify="end">{hand}</Col><Row w="fill" justify="end">{act}</Row></Col>
  return <Col w="fill" minH={screen.height} pad={[60, 40]} justify="between"><Row w="fill" justify="between" align="center"><Row gap={50} align="center"><Ice fight={g.fight} f={f} size={310} />{foe}</Row>{me}</Row><Row w="fill" justify="between" align="center"><Text size={26} weight={600}>{say}</Text><Text size={15} color="muted">{over ? (rec.over ? `Over the pass ${rec.over} times` : `Furthest so far: ${FOES[rec.best - 1]?.[0] ?? FOES[0][0]}`) : 'Number keys play a card, space ends the turn'}</Text></Row><Row w="fill" h={214} justify="between" align="end"><Row gap={12}>{hand}</Row>{act}</Row></Col>
}
