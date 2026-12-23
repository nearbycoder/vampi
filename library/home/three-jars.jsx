export const page = { title: 'Three jars', icon: 'coins', about: 'Pocket money: save, spend and give', style: {
  dark: false, colors: { bg: '#ffd84d', surface: '#fff6d6', raised: '#ffe78a', line: '#1f1b10', text: '#1f1b10', muted: '#6b5a1c', accent: '#1f1b10', onAccent: '#ffd84d', bad: '#b3261a' },
  fonts: { body: 'rounded', title: 'rounded' }, radius: { control: 16, card: 22 }, line: 2, sizes: { sm: 14, md: 16 } } }
export const samples = { './moves': [
  { kid: 'Ella', jar: 'save', sum: 34.5, on: today(-40), why: 'Birthday from Grandpa' }, { kid: 'Ella', jar: 'spend', sum: 6, on: today(-40), why: 'Pocket money' }, { kid: 'Ella', jar: 'give', sum: 4.5, on: today(-40), why: 'Pocket money' }, { kid: 'Ella', jar: 'spend', sum: -2.8, on: today(-12), why: 'Stickers' }, { kid: 'Ella', jar: 'save', sum: 7.5, on: today(-9), why: 'Pocket money' },
  { kid: 'Jonas', jar: 'save', sum: 11, on: today(-30), why: 'Pocket money' }, { kid: 'Jonas', jar: 'spend', sum: 9.4, on: today(-30), why: 'Pocket money' }, { kid: 'Jonas', jar: 'give', sum: 2, on: today(-30), why: 'Pocket money' }] }
const JARS = { save: ['Save', '#2f7ec2', '#8cc3ef'], spend: ['Spend', '#e2542f', '#f6a58c'], give: ['Give', '#2f8f5b', '#8fd0a9'] }
const KIDS = { Ella: { week: 5, split: [50, 40, 10], goal: 'Roller skates', cost: 59 }, Jonas: { week: 3, split: [40, 50, 10], goal: 'Model fire boat', cost: 35 } }
const money = n => (n < 0 ? '−' : '') + '€' + Math.abs(n).toFixed(2)

// A jar filled with coins up to the goal, or up to twenty when there is none.
function Jar({ sum, color, soft, goal, w, h }) {
  const r = w * 0.066, foot = h - 14, per = 6, mark = h * 0.27, full = Math.floor((foot - mark) / r / 1.62) * per, n = Math.min(full + 6, Math.ceil(Math.max(0, sum) / (goal || 20) * full))
  return (
    <Draw w={w} h={h}>
      <Path d={`M${w * 0.2} 26V38Q8 46 8 72V${h - 28}Q8 ${h - 6} 30 ${h - 6}H${w - 30}Q${w - 8} ${h - 6} ${w - 8} ${h - 28}V72Q${w - 8} 46 ${w * 0.8} 38V26Z`} fill="#fffdf2" stroke="text" strokeW={3.5} />
      {Array.from({ length: n }, (_, i) => { const row = Math.floor(i / per), k = i % per; return <Circle key={i} cx={22 + r + (k + (row % 2) * 0.5) * (w - 44 - r * 2) / (per - 0.5)} cy={foot - r - row * r * 1.62} r={r} fill={(i * 7 + row) % 3 ? soft : color} stroke="text" strokeW={1.6} /> })}
      {goal > 0 && <><Line x1={8} x2={w - 8} y1={mark} y2={mark} stroke="text" strokeW={2} dash={[5, 6]} /><Label x={w - 16} y={mark - 7} anchor="end" size={13} weight={700}>{money(goal)}</Label></>}
      <Rect x={w * 0.14} y={6} w={w * 0.72} h={22} r={6} fill={color} stroke="text" strokeW={3.5} />
    </Draw>
  )
}

const Flow = screen.narrow ? Col : Row, BIG = screen.narrow ? 'md' : 'lg'
export default function ThreeJars() {
  const moves = useRecords('./moves', { sort: '-on' })
  const [kids, setKids] = useSaved('kids', KIDS)
  const [kid, setKid] = useState('Ella')
  const [act, setAct] = useState(null)
  const [set, setSet] = useState(false)
  const me = kids[kid] ?? { week: 0, split: [50, 40, 10] }, mine = moves.filter(m => m.kid === kid), has = jar => mine.filter(m => m.jar === jar).reduce((a, m) => a + m.sum, 0)
  const paid = mine.some(m => m.why === 'Pocket money' && m.on > today(-7)), left = me.cost - has('save'), weeks = Math.ceil(left / (me.week * me.split[0] / 100 || 1)), keep = v => setKids({ ...kids, [kid]: { ...me, ...v } })
  const pay = () => Object.keys(JARS).forEach((jar, i) => moves.add({ kid, jar, sum: +(me.week * me.split[i] / 100).toFixed(2), on: today(), why: 'Pocket money' }))
  const save = () => { const v = Math.abs(parseFloat(String(act.sum).replace(',', '.'))) || 0; if (v) { moves.add({ kid, jar: act.jar, sum: act.out ? -Math.min(v, has(act.jar)) : v, on: today(), why: act.why.trim() || (act.out ? 'Taken out' : 'Put in') }); setAct(null) } }
  const jw = screen.narrow ? (screen.width - 48) / 3 : 210, jh = screen.narrow ? 190 : 292
  return (
    <Col w="fill" minH={screen.height} align="center" gap={screen.narrow ? 20 : 22} pad={screen.narrow ? [14, 18] : [48, 36]}>
      <Row w="fill" maxW={1080} gap={screen.narrow ? 12 : 26}>
        {Object.keys(kids).map(k => <Text key={k} size={screen.narrow ? 27 : 46} weight={900} leading={1.1} opacity={k === kid ? 1 : 0.32} onPress={() => setKid(k)}>{k}</Text>)}
        <Space />
        <Button size={BIG} kind="primary" icon={paid ? 'check' : 'coins'} off={paid} onPress={pay}>{paid ? 'Paid this week' : `Pay ${money(me.week)}`}</Button><Button size={BIG} kind="outline" icon="sliders" label="Change the rules" onPress={() => setSet(true)} />
      </Row>
      <Row w="fill" maxW={1080} justify="center" align="start" gap={screen.narrow ? 6 : 80} pad={[screen.narrow ? 6 : 18, 0, 0, 0]}>
        {Object.entries(JARS).map(([k, [name, color, soft]]) => (
          <Col key={k} w={jw} gap={6} align="center">
            <Col onPress={() => setAct({ jar: k, out: k !== 'save', sum: '', why: '' })} label={`${name}, ${money(has(k))}`} hover={{ opacity: 0.85 }}><Jar sum={has(k)} color={color} soft={soft} goal={k === 'save' && me.cost} w={jw} h={jh} /></Col>
            <Text size={screen.narrow ? 24 : 38} weight={900} leading={1.1}>{money(has(k))}</Text><Text weight={700}>{name}</Text>
          </Col>
        ))}
      </Row>
      <Flow w="fill" maxW={1080} gap={screen.narrow ? 14 : 60} align="start">
        <Col w={screen.narrow ? 'fill' : 380} gap={4}>
          <Text size={22} weight={800} leading={1.2}>{!me.goal ? 'Saving for nothing yet' : left <= 0 ? `${me.goal}: there is enough` : `${me.goal} in ${weeks} ${weeks === 1 ? 'week' : 'weeks'}`}</Text>
          {me.goal && left > 0 && <Text color="muted">{money(left)} to go, with {money(me.week * me.split[0] / 100)} a week in the first jar.</Text>}
        </Col>
        <Col w="fill" gap={0}>
          {mine.slice(0, 4).map(m => <Row key={m.id} w="fill" h={36} gap={10}><Col w={12} h={12} radius={6} bg={JARS[m.jar][1]} border="text" borderW={2} /><Text grow lines={1}>{m.why}</Text><Text weight={800}>{money(m.sum)}</Text><Icon name="undo" size={16} color="muted" label={`Undo ${m.why}`} onPress={() => moves.remove(m.id)} /></Row>)}
          {!mine.length && <Text color="muted">Nothing has gone in or out yet.</Text>}
        </Col>
      </Flow>
      {act && (
        <Dialog title={`${JARS[act.jar][0]} jar, ${money(has(act.jar))}`} onClose={() => setAct(null)} actions={<Button kind="primary" onPress={save}>{act.out ? 'Take it out' : 'Put it in'}</Button>}>
          <Choice wide value={act.out} options={[{ value: false, label: 'Put in' }, { value: true, label: 'Take out' }]} onChange={out => setAct({ ...act, out })} />
          <Row w="fill" gap={8}><Text size={36} weight={900}>€</Text><Input grow focus h={60} size={32} weight={900} type="number" value={act.sum} onChange={sum => setAct({ ...act, sum })} placeholder="0.00" /></Row>
          <Input value={act.why} onChange={why => setAct({ ...act, why })} onEnter={save} placeholder={act.out ? 'What was it for?' : 'Where is it from?'} />
        </Dialog>
      )}
      {set && (
        <Dialog title={`${kid}’s rules`} onClose={() => setSet(false)}>
          <Row w="fill"><Text grow>Every week</Text><Stepper value={me.week} min={0.5} max={50} step={0.5} onChange={week => keep({ week })} /></Row>
          {Object.values(JARS).slice(0, 2).map(([n, c], i) => <Col key={n} w="fill" gap={2}><Row w="fill"><Text grow>{n}</Text><Text weight={800}>{me.split[i]}%</Text></Row><Slider label={n} step={5} value={me.split[i]} color={c} onChange={v => { const s = [...me.split]; s[i] = Math.min(v, 100 - s[1 - i]); s[2] = 100 - s[0] - s[1]; keep({ split: s }) }} /></Col>)}
          <Text color="muted">{me.split[2]}% is left for giving.</Text>
          <Row w="fill" gap={8} align="end"><Field grow label="Saving for" value={me.goal ?? ''} onChange={goal => keep({ goal })} placeholder="A kite" /><Field w={96} label="Costs, €" type="number" value={String(me.cost ?? '')} onChange={v => keep({ cost: +v || 0 })} /></Row>
        </Dialog>
      )}
    </Col>
  )
}
