export const page = { title: 'Flag rollout', icon: 'flag', about: 'Feature flags, and exactly who gets them', style: {
  dark: true, colors: { bg: '#1d1420', surface: '#281c2c', raised: '#35263a', line: '#4c3a52', text: '#f7ecf0', muted: '#b9a3b8', accent: '#ff8fa3', onAccent: '#2a0d18', good: '#ffd38a' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 80 }, radius: { control: 17, card: 18 } } }
export const samples = { './flags': [
  { key: 'new-checkout', about: 'One page instead of three steps', on: true, part: 25, plans: [], people: ['u-1042'] }, { key: 'dark-reports', about: 'Reports follow the dark style', on: true, part: 100, plans: ['Team'], people: [] },
  { key: 'fast-search', about: 'Reads the new index', on: true, part: 5, plans: [], people: ['u-1007', 'u-1300'] }, { key: 'invoice-by-mail', about: 'Waiting for the tax office', on: false, part: 50, plans: [], people: [] } ] }
const PLANS = ['Free', 'Team', 'Firm'], COUNT = 1000
// FNV-1a, so a person always falls in the same place for the same flag, on any machine.
function hash(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h + (h << 1) + (h << 4) + (h << 7) + (h << 8) + (h << 24)) >>> 0 } h ^= h >>> 15; h = (h + (h << 9)) >>> 0; h ^= h >>> 7; return h >>> 0 }
const place = (key, id) => hash(`${key}:${id}`) % 10000 / 100, planOf = id => PLANS[hash(`plan:${id}`) % 10 < 6 ? 0 : hash(`plan:${id}`) % 10 < 9 ? 1 : 2]
const gets = (f, id, plan) => !f.on ? ['no', 'the flag is off'] : f.people.includes(id) ? ['yes', 'named by hand'] : f.plans.length && !f.plans.includes(plan) ? ['no', `only for ${f.plans.join(' and ')}`] : place(f.key, id) < f.part ? ['yes', `place ${place(f.key, id).toFixed(2)} is under ${f.part}`] : ['no', `place ${place(f.key, id).toFixed(2)} is not under ${f.part}`]
const IDS = Array.from({ length: COUNT }, (_, i) => `u-${1000 + i}`)
const Toggle = ({ on, onPress, label }) => <Stack w={42} h={24} radius={12} bg={on ? 'accent' : 'line'} motion="smooth" label={label} onPress={onPress}><Col x={on ? 21 : 3} y={3} w={18} h={18} radius={9} bg={on ? 'onAccent' : 'muted'} motion="spring" /></Stack>

export default function FlagRollout() {
  const n = screen.narrow, flags = useRecords('./flags')
  const [at, setAt] = useSaved('at', 's1')
  const [who, setWho] = useSaved('who', 'u-1042')
  const [name, setName] = useState('')
  const f = flags.get(at) ?? flags[0], put = x => flags.put(f.id, x), key = f?.key
  // Where each of the thousand stands does not depend on the slider, so it is worked out once.
  const spots = useMemo(() => key ? IDS.map(id => [id, place(key, id), planOf(id)]) : [], [key])
  const has = f ? spots.map(([id, p, plan]) => f.on && (f.people.includes(id) || ((!f.plans.length || f.plans.includes(plan)) && p < f.part))) : [], many = has.filter(Boolean).length, id = who.trim(), plan = planOf(id), across = n ? 25 : 50, down = COUNT / across, seat = IDS.indexOf(id)
  const add = () => { const k = name.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); if (k && !flags.some(x => x.key === k)) setAt(flags.add({ key: k, about: '', on: false, part: 0, plans: [], people: [] })); setName('') }
  const pick = e => { const i = Math.floor(e.y / e.h * down) * across + Math.min(across - 1, Math.floor(e.x / e.w * across)); if (IDS[i]) setWho(IDS[i]) }
  const code = f && [f.people.length && `  if ([${f.people.map(p => `'${p}'`).join(', ')}].includes(user.id)) return true`, f.plans.length && `  if (![${f.plans.map(p => `'${p}'`).join(', ')}].includes(user.plan)) return false`].filter(Boolean)
  return (
    <Row w="fill" minH={screen.height} pad={n ? 14 : 32} gap={n ? 20 : 36} align="start" wrap={n}>
      <Col w={n ? '100%' : 290} gap={8}>
        {flags.map(x => <Row key={x.id} w="fill" gap={12} pad={[16, 12]} radius={18} bg={x.id === f?.id ? 'raised' : 'surface'}><Col grow gap={2} label={x.key} onPress={() => setAt(x.id)}><Text weight={600} lines={1}>{x.key}</Text><Text size="sm" color="muted" lines={1}>{x.on ? `${x.part} %${x.plans.length ? ` of ${x.plans.join(', ')}` : ''}` : 'off'}</Text></Col><Toggle on={x.on} label={`Switch ${x.key}`} onPress={() => flags.put(x.id, { on: !x.on })} /></Row>)}
        <Input placeholder="Name a new flag" value={name} onChange={setName} onEnter={add} end={<Icon name="plus" size={16} color="accent" label="Add flag" onPress={add} />} />
        <Col w="fill" gap={8} pad={[18, 4, 0, 4]}><Text size="sm" color="muted">What one person gets</Text><Input icon="user" label="Person" placeholder="u-1042" value={who} onChange={setWho} />
          {id && flags.map(x => { const [a, why] = gets(x, id, plan); return <Row key={x.id} w="fill" gap={10} align="start" pad={[0, 3]}><Icon name={a === 'yes' ? 'check' : 'minus'} size={16} color={a === 'yes' ? 'good' : 'muted'} /><Col grow><Text lines={1} color={a === 'yes' ? 'text' : 'muted'}>{x.key}</Text><Text size="xs" color="muted">{why}</Text></Col></Row> })}{id && <Text size="xs" color="muted">Plan: {plan}</Text>}</Col>
      </Col>
      {f ? <Col w={n ? '100%' : undefined} grow={!n} gap={n ? 16 : 20}>
        <Row w="fill" gap={n ? 10 : 24} align="end" wrap={n}><Text size={n ? 64 : 96} weight={600} leading={0.85} track={-3} color={f.on ? 'accent' : 'muted'}>{f.part} %</Text><Col grow gap={2} minW={n ? 340 : 0}><Text size="xl" weight={600}>{f.key}</Text><Entry w="fill" label="What it does" placeholder="What does it change?" value={f.about} onChange={v => put({ about: v })} pad={0} color="muted" /></Col><Button kind="quiet" icon="trash" label="Remove flag" onPress={() => flags.remove(f.id)} /></Row>
        <Slider label="Share" value={f.part} onChange={v => put({ part: v })} />
        <Draw w="fill" h={n ? 40 * 14 : 20 * 17} label="A thousand people: press one" cursor="pointer" onPress={pick}>{({ w, h }) => { const u = w / across, v = h / down, r = Math.min(u, v) * 0.36, dots = want => spots.map((_, i) => has[i] === want ? `M${((i % across + 0.5) * u - r).toFixed(1)} ${((Math.floor(i / across) + 0.5) * v).toFixed(1)}a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(2 * r).toFixed(1)} 0a${r.toFixed(1)} ${r.toFixed(1)} 0 1 0 ${(-2 * r).toFixed(1)} 0` : '').join('') || 'M0 0'
          return <><Path d={dots(false)} fill="raised" /><Path d={dots(true)} fill="accent" />{seat >= 0 && <Circle cx={(seat % across + 0.5) * u} cy={(Math.floor(seat / across) + 0.5) * v} r={r + 4} stroke="good" strokeW={2.5} />}</> }}</Draw>
        <Row w="fill" gap={n ? 12 : 20} wrap><Text weight={500}>{many} of {COUNT} people have it</Text>{!n && <Space />}<Text color="muted">Only for</Text>{PLANS.map(p => <Button key={p} size="sm" kind={f.plans.includes(p) ? 'primary' : 'outline'} onPress={() => put({ plans: f.plans.includes(p) ? f.plans.filter(x => x !== p) : [...f.plans, p] })}>{p}</Button>)}<Button size="sm" kind="outline" icon={f.people.includes(id) ? 'check' : 'user'} off={!id} onPress={() => put({ people: f.people.includes(id) ? f.people.filter(x => x !== id) : [...f.people, id] })}>{f.people.includes(id) ? `${id} is named` : `Always give it to ${id || 'nobody'}`}</Button></Row>
        <Text w="fill" mono size={13} color="muted" leading={1.6}>{[`// ${f.key}: ${f.on ? 'on' : 'off'}`, 'function allowed(user) {', ...(f.on ? [...code, `  return place('${f.key}', user.id) < ${f.part}`] : ['  return false']), '}'].join('\n')}</Text>
      </Col> : <Col w={n ? '100%' : undefined} grow={!n}><Empty icon="flag" title="No flags yet">Name one and it starts switched off.</Empty></Col>}
    </Row>
  )
}
