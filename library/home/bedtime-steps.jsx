export const page = { title: 'Bedtime steps', icon: 'moon', about: 'One thing at a time, until the light goes out', style: {
  dark: true, colors: { bg: '#141a3c', surface: '#1f2752', raised: '#2b3566', line: '#404b82', text: '#fdf3dc', muted: '#aeb5dd', accent: '#ffd479', onAccent: '#1b2045', bad: '#ff9d8a' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 99, card: 28 }, sizes: { sm: 15, md: 17, lg: 21 } } }
const FIRST = [['Tidy up', 'toys', 5], ['Bath', 'bath', 12], ['Pyjamas', 'shirt', 4], ['Brush teeth', 'brush', 3], ['Wee', 'loo', 3], ['Story', 'book', 12], ['Light out', 'lamp', 1]].map(([name, art, mins]) => ({ name, art, mins }))
const NAMES = { toys: 'Blocks', bath: 'Bath', shirt: 'Pyjamas', brush: 'Toothbrush', loo: 'Toilet', book: 'Book', lamp: 'Lamp', cup: 'Cup', bear: 'Bear' }
export const samples = { './nights': [-6, -5, -3, -2, -1].map(d => ({ id: today(d), mins: 38 - d })) }
const STARS = Array.from({ length: 46 }, (_, i) => [(i * 61.8) % 100, (i * i * 7.3 + i * 23) % 64, 0.7 + (i % 4) * 0.5])

function Art({ kind, size }) {
  const y = '#ffd479', c = '#fdf3dc', b = '#7fb2f0', r = '#f08a6c', d = '#141a3c'
  const all = {
    toys: <><Rect x={26} y={104} w={52} h={52} r={8} fill={r} /><Rect x={84} y={104} w={52} h={52} r={8} fill={b} /><Path d="M54 98L82 50L110 98Z" fill={y} /><Circle cx={156} cy={134} r={22} fill={c} /><Path d="M136 126q20 14 40 0" stroke={r} strokeW={6} /></>,
    bath: <><Path d="M22 96H178Q176 146 144 150H56Q24 146 22 96Z" fill={c} /><Path d="M52 150v12M148 150v12" stroke={c} strokeW={9} /><Path d="M40 96V48Q40 30 58 30T74 46" stroke={b} strokeW={8} /><Circle cx={70} cy={86} r={15} fill={b} /><Circle cx={95} cy={80} r={20} fill={c} /><Circle cx={124} cy={86} r={15} fill={b} /></>,
    shirt: <><Path d="M66 34L34 50L16 104L44 114L56 88V162H144V88L156 114L184 104L166 50L134 34Q100 62 66 34Z" fill={b} /><Path d="M100 56V162" stroke={d} strokeW={3} /><Path d="M110 82h.1M110 108h.1M110 134h.1" stroke={c} strokeW={9} /><Path d="M76 100l4 8l9 1l-7 6l2 9l-8 -5l-8 5l2 -9l-7 -6l9 -1Z" fill={y} /></>,
    brush: <><Rect x={24} y={92} w={152} h={18} r={9} fill={r} /><Path d="M126 92V66H168V92Z" fill={c} /><Path d="M124 62Q128 44 146 50Q160 38 172 60Z" fill={b} /></>,
    loo: <><Rect x={118} y={38} w={44} h={58} r={8} fill={c} /><Path d="M40 96H160Q158 132 124 138L128 164H74L78 138Q42 132 40 96Z" fill={c} /><Rect x={34} y={88} w={128} h={13} r={6} fill={b} /></>,
    book: <><Path d="M100 60Q66 40 24 50V146Q66 136 100 154Q134 136 176 146V50Q134 40 100 60Z" fill={c} /><Path d="M100 60V154" stroke="#c9b98f" strokeW={3} /><Path d="M150 74a20 20 0 1 0 4 34a24 24 0 0 1 -4 -34Z" fill={y} /></>,
    lamp: <><Path d="M70 40H130L150 96H50Z" fill={y} /><Path d="M100 96V146" stroke={c} strokeW={8} /><Rect x={66} y={146} w={68} h={12} r={6} fill={c} /><Path d="M50 104L30 160M150 104L170 160" stroke="#ffd47955" strokeW={5} /></>,
    cup: <><Path d="M52 58H132L124 154H60Z" fill={b} /><Path d="M130 78Q166 78 160 106T126 124" stroke={b} strokeW={10} /><Rect x={52} y={58} w={80} h={14} fill={c} /></>,
    bear: <><Circle cx={62} cy={58} r={20} fill="#c98f5c" /><Circle cx={138} cy={58} r={20} fill="#c98f5c" /><Circle cx={100} cy={96} r={54} fill="#d9a06b" /><Circle cx={100} cy={116} r={22} fill={c} /><Circle cx={80} cy={88} r={6} fill={d} /><Circle cx={120} cy={88} r={6} fill={d} /></> }
  return <Draw w={size} h={size} view={[200, 180]}>{all[kind]}</Draw>
}

export default function BedtimeSteps() {
  const nights = useRecords('./nights')
  const [steps, setSteps] = useSaved('steps', FIRST)
  const [bed, setBed] = useSaved('bed', 19.5)
  const [run, setRun] = useSaved('run', { on: '', at: 0, began: 0, since: 0 })
  const [edit, setEdit] = useState(false)
  const [name, setName] = useState('')
  const t = useNow(1000), tonight = run.on === today() ? run : { on: today(), at: 0, began: 0, since: 0 }, at = Math.min(tonight.at, steps.length), step = steps[at], over = at >= steps.length
  const all = steps.reduce((a, s) => a + s.mins, 0), rest = steps.slice(at).reduce((a, s) => a + s.mins, 0), clock = h => `${Math.floor(h)}:${String(Math.round(h % 1 * 60) % 60).padStart(2, '0')}`
  const left = step && tonight.since ? step.mins * 60 - (t - tonight.since) / 1000 : step ? step.mins * 60 : 0, say = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`
  const next = () => { const began = tonight.began || t; if (at + 1 >= steps.length) nights.put(today(), { mins: Math.max(1, Math.round((t - began) / 6e4)) }); setRun({ on: today(), at: at + 1, began, since: t }) }
  const back = () => { if (over) nights.remove(today()); setRun({ ...tonight, at: Math.max(0, at - 1), since: t }) }
  let streak = nights.get(today()) ? 1 : 0; for (let d = 1; nights.get(today(-d)); d++) streak++
  const w = screen.width, h = screen.height, f = steps.length ? at / steps.length : 1, mx = w * (0.1 + 0.8 * f), my = h * (screen.narrow ? 0.2 : 0.3) - Math.sin(f * Math.PI) * h * (screen.narrow ? 0.1 : 0.2)
  const set = (i, v) => setSteps(steps.map((s, k) => k === i ? { ...s, ...v } : s)), swap = i => setSteps(steps.map((s, k) => k === i ? steps[i - 1] : k === i - 1 ? steps[i] : s))
  return (
    <Stack w="fill" h={h} align="center" justify="end">
      <Draw x={0} y={0} w={w} h={h}>
        {STARS.map(([x, y, r], i) => <Circle key={i} cx={x / 100 * w} cy={y / 100 * h} r={r} fill="text" opacity={0.25 + 0.75 * (i / 46 < f ? 1 : 0.2)} motion="smooth" />)}
        <Circle cx={mx} cy={my} r={screen.narrow ? 25 : 42} fill="accent" motion="smooth" /><Circle cx={mx + (screen.narrow ? 11 : 19)} cy={my - (screen.narrow ? 6 : 10)} r={screen.narrow ? 21 : 35} fill="bg" motion="smooth" />
        <Path d={`M0 ${h * 0.8}Q${w * 0.3} ${h * 0.7} ${w * 0.6} ${h * 0.79}T${w} ${h * 0.76}V${h}H0Z`} fill="surface" />
      </Draw>
      <Col w="fill" h={h} align="center" justify="end" gap={screen.narrow ? 14 : 12} pad={screen.narrow ? [16, 26] : [40, 34]}>
        {over ? <><Text size={screen.narrow ? 44 : 84} weight={900} leading={1} align="center">Sleep well</Text><Text size="lg" color="muted" align="center">{streak > 1 ? `${streak} nights in a row, all of it done.` : 'All done.'}</Text><Space h={screen.narrow ? 120 : 110} /></>
          : <Col key={at} w="fill" align="center" gap={screen.narrow ? 12 : 6} enter="rise"><Art kind={step.art} size={screen.narrow ? 220 : 270} /><Text size={screen.narrow ? 46 : 84} weight={900} leading={1} align="center">{step.name}</Text>
            <Text size="lg" color={left < 0 ? 'accent' : 'muted'}>{!tonight.since ? `${step.mins} minutes` : left > 0 ? `${say(left)} left` : 'Time to move on'}</Text></Col>}
        <Row gap={12} justify="center">{at > 0 && <Button size="lg" h={68} minW={68} icon="arrow-left" label="One back" onPress={back} />}{!over && <Button size="lg" h={68} pad={[screen.narrow ? 54 : 84, 0]} kind="primary" onPress={next}>Done</Button>}</Row>
        <Row gap={screen.narrow ? 5 : 10} justify="center">{steps.map((s, i) => <Stack key={i} w={Math.min(58, (w - 40) / steps.length - 6)} h={Math.min(58, (w - 40) / steps.length - 6)} radius={99} bg={i < at ? 'accent' : 'raised'} align="center" justify="center" motion="spring" label={s.name}>{i < at ? <Icon name="check" size={20} color="onAccent" /> : <Art kind={s.art} size={Math.min(42, (w - 40) / steps.length - 16)} />}</Stack>)}</Row>
        <Row w="fill" justify="center" gap={12} onPress={() => setEdit(true)} label="Change the evening"><Text color="muted" align="center">{over ? 'Change' : `Start by ${clock(bed - all / 60)} for ${clock(bed)}. ${rest} minutes left.`}</Text><Icon name="edit" size={16} color="muted" /></Row>
      </Col>
      {edit && (
        <Sheet title="The evening" onClose={() => setEdit(false)} w={430}>
          <Row w="fill"><Text grow>Light out at {clock(bed)}</Text><Button size="sm" icon="minus" label="Earlier" onPress={() => setBed(Math.max(16, bed - 0.25))} /><Button size="sm" icon="plus" label="Later" onPress={() => setBed(Math.min(23, bed + 0.25))} /></Row>
          {steps.map((s, i) => <Col key={i} w="fill" gap={6} border="line" borders="t" pad={[0, 10]}><Row w="fill" gap={6}><Entry grow weight={700} value={s.name} onChange={v => set(i, { name: v })} label={`Step ${i + 1}`} /><Button size="sm" kind="quiet" icon="arrow-up" label={`${s.name} earlier`} off={!i} onPress={() => swap(i)} /><Button size="sm" kind="quiet" icon="trash" label={`Remove ${s.name}`} onPress={() => setSteps(steps.filter((_, k) => k !== i))} /></Row>
            <Row w="fill"><Select value={s.art} options={Object.entries(NAMES).map(([value, label]) => ({ value, label }))} onChange={art => set(i, { art })} /><Space /><Stepper value={s.mins} min={1} max={60} onChange={mins => set(i, { mins })} /></Row></Col>)}
          <Input placeholder="One more" value={name} onChange={setName} onEnter={() => { if (name.trim()) setSteps([...steps, { name: name.trim(), art: 'bear', mins: 5 }]); setName('') }} />
        </Sheet>
      )}
    </Stack>
  )
}
