export const page = { title: 'Budget Columns', icon: 'coins', about: 'A project budget where width is the plan and height is the spending', style: {
  dark: false, colors: { bg: '#fbe6d3', surface: '#fff4ea', raised: '#f2d5bd', line: '#d9b79b', text: '#2a1d17', muted: '#7d6251', accent: '#0d5c63', onAccent: '#fff4ea', bad: '#a3123a' },
  fonts: { body: 'sans', title: 'didone' }, radius: { control: 0, card: 0 } } }
export const samples = { './phases': [
  { name: 'Drawings', plan: 42000, spent: 40300, owed: 0, order: 1 }, { name: 'Foundations', plan: 68000, spent: 74100, owed: 3200, order: 2 }, { name: 'Frame and roof', plan: 121000, spent: 58200, owed: 41000, order: 3 }, { name: 'Services', plan: 57000, spent: 9400, owed: 22000, order: 4 }, { name: 'Finishes', plan: 49000, spent: 0, owed: 6100, order: 5 }, { name: 'In reserve', plan: 23000, spent: 0, owed: 0, order: 6 },
] }
const money = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','), k = n => n >= 1000 ? `${Math.round(n / 1000)}k` : String(n)

export default function BudgetColumns() {
  const phases = useRecords('./phases').by('order'), small = screen.narrow
  const [sel, setSel] = useState(null), [f, setF] = useState(null), [amount, setAmount] = useState('')
  const plan = phases.reduce((n, p) => n + p.plan, 0) || 1, spent = phases.reduce((n, p) => n + p.spent, 0), owed = phases.reduce((n, p) => n + p.owed, 0), left = plan - spent - owed
  const worst = [...phases].sort((a, b) => (b.spent + b.owed - b.plan) - (a.spent + a.owed - a.plan))[0], over = worst ? worst.spent + worst.owed - worst.plan : 0, one = phases.get(sel)
  const W = Math.min(screen.width, 1240) - (small ? 32 : 112), H = small ? 330 : 390, top = 1.25, Y = v => 26 + (H - 26) * (1 - Math.min(top, v) / top), gap = 3, free = W - gap * (phases.length - 1)
  let x = 0; const cols = phases.map(p => { const w = Math.max(small ? 16 : 24, free * p.plan / plan), c = { p, x, w }; x += w + gap; return c })
  const pick = e => { const c = cols.find(c => e.x >= c.x && e.x <= c.x + c.w); setSel(c ? c.p.id : null) }
  const book = key => { const n = parseFloat(amount); if (n > 0 && one) phases.put(one.id, key === 'pay' ? { spent: one.spent + n, owed: Math.max(0, one.owed - n) } : { [key]: one[key] + n }); setAmount('') }
  const save = () => { if (!f.name.trim() || !(+f.plan > 0)) return; if (f.id) phases.put(f.id, { name: f.name.trim(), plan: +f.plan }); else setSel(phases.add({ name: f.name.trim(), plan: +f.plan, spent: 0, owed: 0, order: (phases.at(-1)?.order ?? 0) + 1 })); setF(null) }
  return (
    <Col w="fill" minH={screen.height} align="center" pad={small ? [16, 22] : [56, 36]} gap={small ? 20 : 26}>
      <Col w={W} gap={8} border="text" borders="t" borderW={4} pad={[0, 14, 0, 0]}>
        <Text font="didone" size={small ? 31 : 50} weight={500} leading={1.06} track={-0.6}>{over > 0 ? `${worst.name} ${worst.name.endsWith('s') ? 'run' : 'runs'} ${money(over)} over` : left < 0 ? `The whole is ${money(-left)} over` : 'Every part is within its budget'}</Text>
        <Text size={small ? 15 : 17} color="muted" leading={1.45}>{money(spent)} is spent and {money(owed)} promised out of {money(plan)}. {left >= 0 ? `${money(left)} is still free.` : ''}</Text>
      </Col>
      <Draw w={W} h={H} onPress={pick} cursor="pointer" label="Budget by phase">
        {[0.5, 1].map(v => <Fragment key={v}><Line x1={0} x2={W} y1={Y(v)} y2={Y(v)} stroke={v === 1 ? 'text' : 'line'} strokeW={v === 1 ? 2 : 1} /></Fragment>)}
        {cols.map(({ p, x, w }) => {
          const s = p.spent / p.plan, o = p.owed / p.plan, on = sel === p.id, wide = w > 92
          return (
            <Fragment key={p.id}>
              <Rect x={x} y={Y(1)} w={w} h={H - Y(1)} fill={on ? 'surface' : 'raised'} />
              <Rect x={x} y={Y(s + o)} w={w} h={Y(0) - Y(s + o)} fill="accent" opacity={0.35} motion="smooth" />
              <Rect x={x} y={Y(s)} w={w} h={Y(0) - Y(s)} fill="accent" motion="smooth" />
              {s + o > 1 && <Rect x={x} y={Y(s + o)} w={w} h={Y(1) - Y(s + o)} fill="bad" motion="smooth" />}
              {wide && <Label x={x + 10} y={H - 12} size={small ? 14 : 22} font="didone" color={s > 0.12 ? 'onAccent' : 'text'}>{`${Math.round((s + o) * 100)}%`}</Label>}
              {!small && w > p.name.length * 8 && <Label x={x} y={14} size={14} weight={600} color={on ? 'accent' : 'text'}>{p.name}</Label>}
              {on && <Rect x={x + 1} y={Y(Math.max(1, s + o)) + 1} w={w - 2} h={Y(0) - Y(Math.max(1, s + o)) - 2} stroke="text" strokeW={2.5} />}
            </Fragment>
          )
        })}
        <Line x1={0} x2={W} y1={Y(1)} y2={Y(1)} stroke="text" strokeW={2} />
      </Draw>
      {one ? (
        <Row key={one.id} w={W} gap={12} wrap={small} border="line" borders="t" pad={[0, 14, 0, 0]}>
          <Col grow gap={2} minW={small ? W : 200}><Text font="didone" size={25}>{one.name}</Text><Text color="muted" size={14}>{money(one.spent)} spent, {money(one.owed)} promised of {money(one.plan)}</Text></Col>
          <Input w={small ? W : 130} type="number" placeholder="Amount" value={amount} onChange={setAmount} onEnter={() => book('spent')} />
          <Button kind="primary" onPress={() => book('pay')}>Pay it</Button><Button kind="outline" onPress={() => book('owed')}>Promise it</Button><Button kind="quiet" icon="edit" label="Change the plan" onPress={() => setF({ id: one.id, name: one.name, plan: String(one.plan) })} />
        </Row>
      ) : (
        <Grid w={W} cols={small ? 1 : 3} gap={small ? 0 : [32, 0]}>
          {phases.map(p => <Row key={p.id} w="fill" h={42} gap={10} border="line" borders="t" onPress={() => setSel(p.id)} label={p.name}><Text grow lines={1} size={15}>{p.name}</Text><Text size={15} weight={600} color={p.spent + p.owed > p.plan ? 'bad' : 'text'}>{k(p.plan - p.spent - p.owed)}</Text></Row>)}
        </Grid>
      )}
      <Row w={W} gap={8}><Text size={14} color="muted" grow>{one ? 'Press beside the columns to see all.' : small ? 'What is still free in each part.' : 'What is still free in each part. Dark is spent, light is promised, the black line is the plan.'}</Text><Button kind="outline" size="sm" icon="plus" onPress={() => setF({ name: '', plan: '' })}>Part</Button></Row>
      {f && <Dialog title={f.id ? 'Change this part' : 'A new part'} onClose={() => setF(null)} actions={<>{f.id && <Button kind="danger" onPress={() => { phases.remove(f.id); setF(null); setSel(null) }}>Remove</Button>}<Button kind="primary" onPress={save}>Save</Button></>}><Field label="Name" value={f.name} onChange={name => setF({ ...f, name })} /><Field label="Planned" type="number" value={f.plan} onChange={plan => setF({ ...f, plan })} onEnter={save} /></Dialog>}
    </Col>
  )
}
