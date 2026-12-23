export const page = { title: 'Milk teeth', icon: 'tooth', about: 'Which tooth is loose, which is out, and when', style: {
  dark: false, colors: { bg: '#fff4f1', surface: '#ffffff', raised: '#ffe2da', line: '#f3cabf', text: '#4a1f2b', muted: '#8f5b64', accent: '#d9566b', onAccent: '#ffffff', bad: '#a8321f' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 99, card: 26 }, sizes: { sm: 14, md: 16, lg: 19 } } }
// From the middle outwards. The months between which each one usually falls out.
const KINDS = [['Front tooth', 72, 96, 40, 50], ['Side cutter', 84, 108, 33, 46], ['Eye tooth', 108, 144, 35, 50], ['First molar', 108, 132, 46, 50], ['Second molar', 120, 144, 54, 54]]
export const samples = { './teeth': [{ kid: 'Juno', tooth: 'L0', state: 'out', on: today(-402), note: 'Bitten out by an apple' }, { kid: 'Juno', tooth: 'L-1', state: 'out', on: today(-371), note: '' }, { kid: 'Juno', tooth: 'U0', state: 'out', on: today(-160), note: 'At school, came home in a matchbox' }, { kid: 'Juno', tooth: 'U-1', state: 'out', on: today(-38), note: '' }, { kid: 'Juno', tooth: 'L1', state: 'loose', on: today(-5), note: '' }] }
const MON = 'January February March April May June July August September October November December'.split(' '), say = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]} ${d.slice(0, 4)}`
const kindOf = id => { const n = +id.slice(1);
  return n < 0 ? -n - 1 : n }, nameOf = id => `${id[0] === 'U' ? 'Upper' : 'Lower'} ${+id.slice(1) < 0 ? 'right' : 'left'} ${KINDS[kindOf(id)][0].toLowerCase()}`
const ALL = ['U', 'L'].flatMap(j => [-5, -4, -3, -2, -1, 0, 1, 2, 3, 4].map(n => j + n))
// Each jaw is half an oval; the teeth stand along it.
const place = id => { const n = +id.slice(1), k = kindOf(id), up = id[0] === 'U', turn = [9.5, 27, 43.5, 61.5, 82][k] * (n < 0 ? -1 : 1), a = (turn - 90) * Math.PI / 180, rx = up ? 172 : 158, ry = up ? 196 : 180
  return { x: 240 + Math.cos(a) * rx, y: up ? 236 + Math.sin(a) * ry : 324 - Math.sin(a) * ry, turn: up ? turn : 180 - turn, k } }
const shape = ({ x, y, turn, k }) => { const [, , , w, h] = KINDS[k], a = turn * Math.PI / 180, p = (u, v) => `${(x + u * Math.cos(a) - v * Math.sin(a)).toFixed(1)} ${(y + u * Math.sin(a) + v * Math.cos(a)).toFixed(1)}`, W = w / 2 * 0.92, H = h / 2 * 0.92, q = k === 2 ? 0.45 : 0.72
  return `M${p(-W * q, -H)}Q${p(0, -H * (k === 2 ? 1.5 : 1.12))} ${p(W * q, -H)}Q${p(W * 1.1, -H)} ${p(W, 0)}Q${p(W * 0.95, H)} ${p(W * 0.6, H)}Q${p(0, H * (k > 2 ? 0.86 : 1.16))} ${p(-W * 0.6, H)}Q${p(-W * 0.95, H)} ${p(-W, 0)}Q${p(-W * 1.1, -H)} ${p(-W * q, -H)}Z` }

export default function MilkTeeth() {
  const teeth = useRecords('./teeth')
  const [kids, setKids] = useSaved('kids', [{ name: 'Juno', born: `${+today().slice(0, 4) - 7}-03-14` }])
  const [who, setWho] = useState(0)
  const [id, setId] = useState('L1')
  const [name, setName] = useState(null)
  const kid = kids[who] ?? kids[0], mine = teeth.filter(t => t.kid === kid.name), of = t => mine.find(x => x.tooth === t), out = mine.filter(t => t.state === 'out').sort((a, b) => a.on < b.on ? 1 : -1), loose = mine.filter(t => t.state === 'loose')
  const months = Math.floor((Date.parse(today()) - Date.parse(kid.born)) / 26298e5), one = of(id), k = KINDS[kindOf(id)], next = ALL.filter(t => !of(t)).sort((a, b) => KINDS[kindOf(a)][1] - KINDS[kindOf(b)][1] || (a[0] === 'L' ? -1 : 1))[0]
  const set = v => one ? teeth.put(one.id, v) : teeth.add({ kid: kid.name, tooth: id, on: today(), note: '', ...v }), years = m => `${Math.floor(m / 12)}${m % 12 >= 6 ? '½' : ''}`
  const s = screen.narrow ? (screen.width - 16) / 480 : Math.min(1.24, (screen.height - 40) / 560)
  const Flow = screen.narrow ? Col : Row
  return (
    <Flow w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 14 : 56} pad={screen.narrow ? [8, 18] : [40, 20]}>
      <Draw w={480 * s} h={560 * s} view={[480, 560]} label="The mouth, from in front" cursor="pointer" onPress={e => { const x = e.x / e.w * 480, y = e.y / e.h * 560, t = ALL.map(i => [i, Math.hypot(place(i).x - x, place(i).y - y)]).sort((a, b) => a[1] - b[1])[0];
        if (t[1] < 44) setId(t[0]) }}>
        <Path d="M240 2C380 2 462 110 462 246H18C18 110 100 2 240 2Z" fill="#f4a59b" />
          <Path d="M240 558C370 558 446 458 446 314H34C34 458 110 558 240 558Z" fill="#f4a59b" />
        <Path d="M240 76C330 76 384 150 384 246H96C96 150 150 76 240 76Z" fill="#e2857f" />
          <Path d="M240 484C322 484 370 420 370 314H110C110 420 158 484 240 484Z" fill="#c85f68" />
          <Path d="M240 456C296 456 330 414 330 340Q240 316 150 340C150 414 184 456 240 456Z" fill="#ec8f90" />
            <Path d="M240 344V428" stroke="#d9757b" strokeW={3} />
        {ALL.map(t => { const p = place(t), r = of(t), gone = r?.state === 'out';
          return <Fragment key={t}><Path d={shape(p)} fill={gone ? '#b04a57' : '#fffdf6'} stroke={t === id ? '#4a1f2b' : gone ? '#b04a57' : '#f0d9c4'} strokeW={t === id ? 4 : 1.5} opacity={gone && t !== id ? 0.75 : 1} motion="smooth" />{r?.state === 'loose' && <Path d={`M${p.x - 7} ${p.y}q3.5 -8 7 0t7 0`} stroke="#d9566b" strokeW={3.5} />}</Fragment> })}
      </Draw>
      <Col w={screen.narrow ? 'fill' : 400} gap={22} pad={screen.narrow ? [12, 0] : 0}>
        <Row w="fill" gap={14}>{kids.map((c, i) => <Text key={c.name} size="lg" weight={800} opacity={i === who ? 1 : 0.4} onPress={() => setWho(i)}>{c.name}</Text>)}<Space />
          <Button size="sm" kind="quiet" icon="plus" label="Add a child" onPress={() => setName('')} /></Row>
        {name !== null && <Input focus placeholder="Name, then Enter" value={name} onChange={setName} onEnter={() => { if (name.trim() && !kids.some(c => c.name === name.trim())) { setKids([...kids, { name: name.trim(), born: `${+today().slice(0, 4) - 6}-06-15` }]);
          setWho(kids.length) } setName(null) }} />}
        <Text size={screen.narrow ? 32 : 46} weight={900} leading={1.05}>{out.length ? `${out.length} out${loose.length ? `, ${loose.length} loose` : ''}, ${20 - out.length} to go` : 'All twenty still in'}</Text>
        <Col w="fill" gap={12} pad={20} radius={26} bg="surface" border="line">
          <Text size="lg" weight={800}>{nameOf(id)}</Text>
          <Text color="muted">{one?.state === 'out' ? `Came out on ${say(one.on)}` : one ? `Loose since ${say(one.on)}` : `Usually falls out between ${years(k[1])} and ${years(k[2])} years`}</Text>
          {one && <Input value={one.note} onChange={note => set({ note })} placeholder="How it happened" />}
          <Row gap={8} wrap>{one?.state !== 'out' && <Button kind="primary" onPress={() => set({ state: 'out', on: today() })}>It came out</Button>}{!one && <Button onPress={() => set({ state: 'loose' })}>It is loose</Button>}{one && <Button kind="quiet" icon="undo" onPress={() => teeth.remove(one.id)}>Still firm</Button>}</Row>
        </Col>
        <Col w="fill" gap={8}>{out.slice(0, 3).map(t => <Row key={t.id} w="fill" gap={12} onPress={() => setId(t.tooth)}><Text grow lines={1}>{t.note || nameOf(t.tooth)}</Text>
          <Text color="muted">{say(t.on)}</Text></Row>)}</Col>
        <Row w="fill" gap={10}><Text grow color="muted" size="sm">{kid.name} is {years(months)}.{next ? ` Next is probably the ${nameOf(next).toLowerCase()}.` : ''}</Text>
          <Stepper value={+kid.born.slice(0, 4)} min={2000} max={+today().slice(0, 4)} onChange={y => setKids(kids.map((c, i) => i === who ? { ...c, born: y + c.born.slice(4) } : c))} /></Row>
      </Col>
    </Flow>
  )
}
