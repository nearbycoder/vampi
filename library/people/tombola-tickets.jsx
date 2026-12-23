export const page = { title: 'Tombola', icon: 'tag', about: 'Raffle tickets in three colours, sold from the book and drawn against the prizes', style: {
  dark: true, colors: { bg: '#2237a8', surface: '#2d44bd', raised: '#3850cf', line: '#5a70e0', text: '#ffffff', muted: '#c6cffa', accent: '#ffffff', onAccent: '#1b2c88', good: '#ffffff', bad: '#ffc2c2' },
  fonts: { body: 'slab', title: 'slab' }, radius: { control: 4, card: 4 }, sizes: { md: 16, sm: 14 } } }
const BOOKS = { pink: ['#f9a8c0', '#8d1440'], yellow: ['#ffe07a', '#7a4a00'], green: ['#a5e0b4', '#0f5130'] }, PRICE = [[5, 4], [1, 1]]
const SOLD = [['Mrs Okafor', 'pink', 5], ['Leif', 'yellow', 1], ['The baker', 'pink', 5], ['Soraya', 'green', 5], ['Tomek and Ana', 'yellow', 5], ['Leif', 'yellow', 1], ['Aunt Pru', 'green', 5], ['Kahu', 'pink', 1], ['Dr Moreau', 'green', 5], ['Soraya', 'pink', 5]]
const book = () => { const next = { pink: 101, yellow: 101, green: 101 }; return SOLD.map(([who, tone, n], at) => { const from = next[tone]; next[tone] += n; return { who, tone, from, n, paid: PRICE.find(p => p[0] === n)[1], at } }) }
export const samples = { './sales': book(), './prizes': [['A ham', 'yellow 104'], ['Two seats at the Rialto', 'green 109'], ['Wool blanket', ''], ['Basket of quinces', ''], ['Bicycle, repaired', '']].map(([name, won], at) => ({ name, won, at })) }

// A ticket with its perforated edges. The number is printed the way a ticket has it: large, a little apart.
function Ticket({ tone, no, w, who, quiet, onPress, label }) {
  const [bg, ink] = BOOKS[tone] ?? BOOKS.pink, h = Math.round(w * .5), n = 9
  return (
    <Stack w={w} h={h} onPress={onPress} label={label} hover={onPress && { opacity: .9 }}>
      <Draw w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill={bg} />{Array.from({ length: n }, (_, i) => [0, w].map(x => <Circle key={i + ' ' + x} cx={x} cy={(i + .5) * h / n} r={h / n * .3} fill="#2237a8" />))}<Rect x={w * .07} y={h * .12} w={w * .86} h={h * .76} stroke={ink} strokeW={1.5} /><Line x1={w * .24} y1={h * .12} x2={w * .24} y2={h * .88} stroke={ink} strokeW={1.5} dash={[3, 4]} />{[.28, .39, .5, .61, .72].map(y => <Line key={y} x1={w * .115} y1={h * y} x2={w * .195} y2={h * y} stroke={ink} strokeW={2} />)}</Draw>
      <Col x={w * .25} y={0} w={w * .68} h={h} align="center" justify="center" gap={0}><Text size={h * (who ? .42 : .48)} weight={700} leading={1.05} color={ink} track={1}>{no}</Text>{who ? <Text size={Math.max(12, h * .13)} color={ink} lines={1}>{who}</Text> : null}{quiet ? <Text size={Math.max(12, h * .13)} color={ink} lines={1}>{quiet}</Text> : null}</Col>
    </Stack>)
}

export default function Tombola() {
  const sales = useRecords('./sales', { sort: '-at' }), prizes = useRecords('./prizes', { sort: 'at' }), small = screen.narrow
  const [who, setWho] = useState('')
  const [tone, setTone] = useState('pink')
  const [last, setLast] = useState('green 109')
  const [prize, setPrize] = useState('')
  const next = t => Math.max(100, ...sales.filter(s => s.tone === t).map(s => s.from + s.n - 1)) + 1, tickets = sales.flatMap(s => Array.from({ length: s.n }, (_, i) => `${s.tone} ${s.from + i}`)), owner = k => { const [t, n] = k.split(' '); return sales.find(s => s.tone === t && +n >= s.from && +n < s.from + s.n)?.who ?? 'Nobody' }
  const won = prizes.filter(p => p.won), left = tickets.filter(t => !won.some(p => p.won === t)), upcoming = prizes.find(p => !p.won), take = sales.reduce((n, s) => n + s.paid, 0), started = won.length > 0
  const sell = ([n, paid]) => { if (!who.trim()) { app.notify('Who buys?'); return } sales.add({ who: who.trim(), tone, from: next(tone), n, paid, at: (sales[0]?.at ?? 0) + 1 }); app.notify(`${tone} ${next(tone)}${n > 1 ? ` to ${next(tone) + n - 1}` : ''} for ${who.trim()}`); setWho('') }
  const pull = () => { const t = left[Math.floor(Math.random() * left.length)]; if (!t || !upcoming) return; prizes.put(upcoming.id, { won: t }); setLast(t) }
  const again = p => { prizes.put(p.id, { won: '' }); if (last === p.won) setLast('') }
  const add = () => { if (!prize.trim()) return; prizes.add({ name: prize.trim(), won: '', at: (prizes.at(-1)?.at ?? 0) + 1 }); setPrize('') }
  const cur = prizes.find(p => p.won && p.won === last), W = small ? screen.width - 32 : Math.min(560, screen.width - 560), tw = Math.floor((W - 20) / 3), [ct, cn] = cur ? last.split(' ') : [tone, next(tone)], Frame = small ? Col : Row
  return (
    <Frame w="fill" minH={screen.height} align={small ? 'start' : 'center'} justify="center" gap={small ? 24 : 72} pad={small ? [16, 18] : [48, 30]}>
      <Col w={W} gap={small ? 14 : 20}>
        <Text size={small ? 27 : 38} weight={700} leading={1.14}>{cur ? `${cur.name} for ${owner(last)}` : upcoming ? `Next: ${upcoming.name}` : 'Every prize has gone'}</Text>
        <Ticket tone={ct} no={cn} w={W} who={cur ? owner(last) : ''} quiet={cur ? '' : 'next in the book'} />
        <Row gap={10} wrap><Button size="lg" h={52} kind="primary" off={!left.length || !upcoming} onPress={pull}>{upcoming ? `Draw for: ${upcoming.name}` : 'All drawn'}</Button>{cur && <Button size="lg" h={52} kind="outline" onPress={() => again(cur)}>Not here, back in</Button>}</Row>
        <Row w="fill" gap={10}>{Object.keys(BOOKS).map(t => <Col key={t} gap={5}><Ticket tone={t} no={next(t)} w={tw} onPress={() => { setTone(t); setLast('') }} label={`Sell from the ${t} book`} /><Col w={tw} h={4} bg={t === tone ? 'text' : 'bg'} /></Col>)}</Row>
        <Row w="fill" gap={8} wrap={small}><Input grow={!small} w={small ? '100%' : undefined} h={44} placeholder={`Who buys ${tone}?`} value={who} onChange={setWho} onEnter={() => sell(PRICE[1])} />{[...PRICE].reverse().map(p => <Button key={p[0]} h={44} kind="outline" onPress={() => sell(p)}>{p[0] === 1 ? 'One for 1' : `${p[0]} for ${p[1]}`}</Button>)}</Row>
      </Col>
      <Col w={small ? 'fill' : 400} gap={24}>
        <Row w="fill" gap={24}>{[[tickets.length, 'tickets sold'], [take, 'in the tin']].map(([n, t]) => <Col key={t} gap={0}><Text size={small ? 38 : 46} weight={700} leading={1.1}>{n}</Text><Text color="muted">{t}</Text></Col>)}</Row>
        <Col w="fill" gap={0}>{prizes.map(p => <Row key={p.id} w="fill" minH={50} gap={10} border="line" borders="t"><Text grow lines={1} weight={p === upcoming ? 700 : 400}>{p.name}</Text>{p.won ? <Row h={34} pad={[10, 0]} bg={BOOKS[p.won.split(' ')[0]]?.[0] ?? '#ffffff'} onPress={() => setLast(p.won)} label={`${p.name}, won by ${owner(p.won)}`}><Text size={14} weight={700} color={BOOKS[p.won.split(' ')[0]]?.[1] ?? '#1b2c88'} lines={1}>{p.won.split(' ')[1]} {owner(p.won)}</Text></Row> : <Button kind="quiet" icon="close" size="sm" label={`Take ${p.name} off the table`} onPress={() => prizes.remove(p.id)} />}</Row>)}<Input w="fill" h={44} icon="plus" placeholder="Another prize" value={prize} onChange={setPrize} onEnter={add} /></Col>
        <Col w="fill" gap={4}><Text weight={700}>Last sold</Text>{sales.slice(0, 4).map(s => <Row key={s.id} w="fill" minH={34} gap={10}><Col w={12} h={12} bg={BOOKS[s.tone]?.[0] ?? '#ffffff'} /><Text grow lines={1}>{s.who}</Text><Text color="muted">{s.from}{s.n > 1 ? ` to ${s.from + s.n - 1}` : ''}</Text>{s === sales[0] && !started && <Button kind="quiet" size="sm" icon="undo" label="Undo the last sale" onPress={() => sales.remove(s.id)} />}</Row>)}{!sales.length && <Text color="muted">The books are full.</Text>}</Col>
      </Col>
    </Frame>)
}
