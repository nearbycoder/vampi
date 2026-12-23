export const page = { title: 'Stair setter', icon: 'layers', about: 'Rise, going and pitch that feet agree with', style: {
  dark: false, colors: { bg: '#f4e6a6', surface: '#fbf3cc', raised: '#ead98c', line: '#c4b05c', text: '#26303c', muted: '#645c35', accent: '#c93a1e', onAccent: '#fff8dc', good: '#2f6a3f', bad: '#c93a1e' },
  fonts: { body: 'condensed', title: 'condensed' }, radius: { control: 0, card: 0 }, sizes: { sm: 15, md: 16, lg: 19 } } }
export const samples = { './stairs': [{ name: 'Loft', total: 2640, steps: 14, going: 245 }, { name: 'Garden steps', total: 620, steps: 4, going: 330 }] }

function Rule({ ok, name, value, wants }) {
  return (
    <Row w="fill" gap={12} pad={[0, 9]} border="line" borders="t">
      <Icon name={ok ? 'check' : 'close'} size={20} stroke={2.4} color={ok ? 'good' : 'bad'} />
      <Text size={18} grow>{name}</Text><Text size={18} weight={600} color={ok ? 'text' : 'bad'}>{value}</Text><Text color="muted" w={94} align="end">{wants}</Text>
    </Row>
  )
}
export default function StairSetter() {
  const kept = useRecords('./stairs'), n = screen.narrow
  const [total, setTotal] = useSaved('total', 2600), [steps, setSteps] = useSaved('steps', 14), [going, setGoing] = useSaved('going', 260), [name, setName] = useState('')
  const rise = total / steps, run = going * (steps - 1), pitch = Math.atan(rise / going) * 180 / Math.PI, blondel = 2 * rise + going, string = Math.hypot(run, total - rise)
  const rules = [[blondel >= 600 && blondel <= 640, 'Twice the rise plus the going', Math.round(blondel), '600 to 640'], [rise >= 150 && rise <= 200, 'Rise', rise.toFixed(1), '150 to 200'], [going >= 240 && going <= 355, 'Going', going, '240 to 355'], [pitch <= 42, 'Pitch', `${pitch.toFixed(1)}°`, 'up to 42°']]
  const bad = rules.filter(r => !r[0]).length
  const verdict = !bad ? 'An easy stair' : rise > 200 && pitch > 42 ? 'A ladder, nearly' : rise > 200 ? 'Too tall a step' : rise < 150 ? 'Too shallow a step' : going < 240 ? 'No room for a foot' : blondel > 640 ? 'A long stride' : 'A short stride'
  const best = () => { const k = Math.max(2, Math.round(total / 178)); setSteps(k); setGoing(Math.max(240, Math.min(355, Math.round((622 - 2 * total / k) / 5) * 5))) }
  const high = n ? 330 : screen.height - 40
  return (
    <Row w="fill" minH={screen.height} wrap={n} align="stretch">
      <Col grow minW={n ? screen.width : 0} pad={n ? [0, 12] : [0, 20]}>
        <Draw w="fill" h={high} cursor="grab" label="Stair in section. Drag the foot of it for the going" onDrag={e => { const u = Math.min((e.w - 40) / Math.max(run + 1500, 2600), (e.h - 70) / (total + 2250)), foot = (e.w - 20 - e.x) / u - 900; if (steps > 1) setGoing(Math.max(180, Math.min(400, Math.round(foot / (steps - 1) / 5) * 5))) }}>
          {({ w, h }) => {
            const u = Math.min((w - 40) / Math.max(run + 1500, 2600), (h - 70) / (total + 2250)), X = v => w - 20 - (900 + run - v) * u, Y = v => h - 40 - v * u
            let d = `M${X(0)} ${Y(0)}`; for (let i = 0; i < steps; i++) d += `V${Y(rise * (i + 1))}H${i === steps - 1 ? X(run + 900) : X(going * (i + 1))}`
            const k = Math.max(1, Math.floor(steps * .45)), px = X(going * (k - .5)), py = Y(rise * k), m = v => v * u, off = 250
            return <>
              <Path d={Array.from({ length: 5 }, (_, i) => `M0 ${h * (i + 1) / 6}H${w}`).join('')} stroke="#e6d68f" strokeW={1} />
              <Path d={`${d}V${Y(total - 260)}H${X(run + 60)}L${X(200)} ${Y(-0)}Z`} fill="text" />
              <Line x1={0} y1={Y(0)} x2={w} y2={Y(0)} stroke="text" strokeW={3} />
              <Path d={`M${X(-60)} ${Y(900 + rise)}L${X(run)} ${Y(total + 900)}H${X(run + 880)}`} stroke="text" strokeW={3.5} />
              <Path d={Array.from({ length: steps - 1 }, (_, i) => `M${X(going * (i + .4))} ${Y(rise * (i + 1))}V${Y(rise * (i + 1) + 900)}`).join('')} stroke="text" strokeW={1} />
              <Path d={`M${X(0)} ${Y(rise + 2000)}L${X(run)} ${Y(total + 2000)}`} stroke="accent" strokeW={1.5} dash={[7, 6]} /><Label x={X(run * .42)} y={Y(rise + 2000 + (total - rise) * .42) - 12} anchor="end" size={14} color="accent">2000 of headroom</Label>
              <Circle cx={px + m(70)} cy={py - m(1610)} r={m(115)} stroke="muted" strokeW={2} fill="bg" />
              <Path d={`M${px + m(60)} ${py - m(1480)}C${px - m(170)} ${py - m(1350)} ${px - m(120)} ${py - m(980)} ${px - m(40)} ${py - m(860)}L${px - m(60)} ${py - m(430)}L${px - m(20)} ${py}h${m(170)}M${px - m(40)} ${py - m(860)}L${px + m(210)} ${py - m(560)}L${px + m(170)} ${py - rise * u}h${m(180)}M${px + m(20)} ${py - m(1370)}L${px + m(60)} ${py - m(1130)}L${px + m(270)} ${py - m(1080)}`} stroke="muted" strokeW={3} />
              {(going * u > 14) && <><Path d={`M${X(going * (steps - 2))} ${Y(total + off)}v-10m0 5H${X(run)}m0 -5v10`} stroke="accent" strokeW={1.5} /><Label x={X(run - going / 2)} y={Y(total + off) - 15} anchor="center" size={15} weight={600} color="accent">{going}</Label></>}
              <Path d={`M${X(run + 900) - 8} ${Y(0)}h8m-4 0V${Y(total)}m-4 0h8`} stroke="accent" strokeW={1.5} /><Label x={X(run + 900) - 12} y={Y(total * .5)} anchor="end" size={17} weight={600} color="accent">{total}</Label>
              <Path d={`M${X(0)} ${Y(0) + 12}v8m0 -4H${X(run)}m0 -4v8`} stroke="accent" strokeW={1.5} /><Label x={X(run / 2)} y={Y(0) + 33} anchor="center" size={17} weight={600} color="accent">{`${run} on the floor`}</Label>
            </>
          }}
        </Draw>
      </Col>
      <Col w={n ? 'fill' : 400} pad={n ? [18, 20] : [34, 40]} gap={20} bg="surface">
        <Text size={n ? 48 : 60} weight={600} leading={.95} color={bad ? 'bad' : 'text'}>{verdict}</Text>
        <Col gap={0}>{rules.map(r => <Rule key={r[1]} ok={r[0]} name={r[1]} value={r[2]} wants={r[3]} />)}</Col>
        <Col gap={12}>
          <Row w="fill"><Text size={18} grow>Floor to floor, mm</Text><Stepper value={total} min={300} max={4200} step={10} onChange={setTotal} /></Row><Slider label="Floor to floor" value={total} min={300} max={4200} step={10} onChange={setTotal} />
          <Row w="fill"><Text size={18} grow>Steps up</Text><Stepper value={steps} min={2} max={24} onChange={setSteps} /></Row>
          <Row w="fill"><Text size={18} grow>Going of a tread, mm</Text><Stepper value={going} min={180} max={400} step={5} onChange={setGoing} /></Row>
        </Col>
        <Button kind="primary" size="lg" icon="ruler" wide onPress={best}>Set it by the rule</Button>
        <Text color="muted" leading={1.45}>String {Math.round(string)} mm along the slope. These are rules of thumb; your building code decides.</Text>
        <Col gap={0}>
          {kept.map(s => <Row key={s.id} w="fill" minH={42} gap={10} border="line" borders="t" onPress={() => { setTotal(s.total); setSteps(s.steps); setGoing(s.going) }} label={`Open ${s.name}`}><Text size={18} weight={600} grow>{s.name}</Text><Text color="muted">{s.steps} × {(s.total / s.steps).toFixed(0)}, going {s.going}</Text><Icon name="close" size={15} color="muted" label={`Remove ${s.name}`} onPress={() => kept.remove(s.id)} /></Row>)}
          <Row w="fill" gap={8} pad={[0, 10]}><Input grow placeholder="Keep this stair as" value={name} onChange={setName} /><Button icon="plus" label="Keep" onPress={() => { if (name.trim()) { kept.add({ name: name.trim(), total, steps, going }); setName('') } }} /></Row>
        </Col>
      </Col>
    </Row>
  )
}
