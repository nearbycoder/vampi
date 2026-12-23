export const page = { title: 'Lenses', icon: 'glasses', about: 'Days left in each lens, and your numbers', style: {
  dark: false, colors: { bg: '#d9e9f2', surface: '#ecf5fa', raised: '#c4dae7', line: '#a3c3d5', text: '#0b2d42', muted: '#43677c', accent: '#0b2d42', onAccent: '#ecf5fa', warn: '#b4530f' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 24, card: 24 } } }

export const samples = { './lenses': [{ id: 'R', wears: 30, used: 11, opened: today(-13), last: today(-1), spare: 4 }, { id: 'L', wears: 30, used: 26, opened: today(-31), last: today(-1), spare: 3 }] }
const START = { R: { sph: -2.25, cyl: -0.5, axis: 170 }, L: { sph: -2.75, cyl: 0, axis: 0 } }
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
const short = d => d ? `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}` : 'never'
const power = n => (n > 0 ? '+' : n < 0 ? '−' : '') + Math.abs(n).toFixed(2)

function Lens({ lens, size, side, onPress }) {
  const c = size / 2, left = Math.max(0, lens.wears - lens.used), low = left <= 5, worn = lens.last === today()
  const ring = Array.from({ length: lens.wears }, (_, i) => { const a = (i / lens.wears * 360 - 90) * Math.PI / 180; return [c + Math.cos(a) * (c - 14), c + Math.sin(a) * (c - 14)] })
  return (
    <Stack w={size} h={size} align="center" justify="center" onPress={onPress} label={`${side} lens, ${left} days left`}>
      <Draw x={0} y={0} w={size} h={size}>
        <Circle cx={c} cy={c} r={c - 32} fill={{ from: '#ffffff', to: '#b9d8e9', angle: 145 }} stroke="#8fb6cc" strokeW={1.2} />
        <Circle cx={c} cy={c} r={(c - 32) * 0.84} stroke="#ffffff" strokeW={2} opacity={0.9} />
        <Arc cx={c} cy={c} r={(c - 32) * 0.92} from={200} to={262} stroke="#ffffff" strokeW={7} />
        {ring.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={size > 300 ? 5 : 3} fill={i < lens.used ? 'line' : low ? 'warn' : 'accent'} motion="smooth" />)}
      </Draw>
      <Col align="center" gap={0}>
        <Text weight={500} color="muted" size={size > 300 ? 16 : 13}>{side}</Text>
        <Text size={size * 0.34} weight={300} leading={0.95} color={low ? 'warn' : 'text'}>{left}</Text>
        <Text size={size > 300 ? 15 : 12} color="muted">{left === 1 ? 'day left' : 'days left'}</Text>
        {worn && <Icon name="check" size={18} color="accent" />}
      </Col>
    </Stack>
  )
}

export default function Lenses() {
  const lenses = useRecords('./lenses')
  const [rx, setRx] = useSaved('glasses', START)
  const [open, setOpen] = useState(null)
  const get = id => ({ wears: 30, used: 0, opened: today(), last: '', spare: 0, ...lenses.get(id), id })
  const wear = id => { const l = get(id), worn = l.last === today(); lenses.put(id, worn ? { used: Math.max(0, l.used - 1), last: '' } : { used: Math.min(l.wears, l.used + 1), last: today() }) }
  const both = ['R', 'L'].every(id => get(id).last === today()), size = screen.narrow ? (screen.width - 36) / 2 : Math.min(400, screen.height - 330)
  const one = open && get(open)
  const step = (id, k, by) => setRx({ ...rx, [id]: { ...rx[id], [k]: k === 'axis' ? (rx[id].axis + by + 180) % 180 : Math.max(-12, Math.min(12, rx[id][k] + by)) } })
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 26 : 34} pad={screen.narrow ? [14, 24] : [56, 36]}>
      <Row w="hug" gap={screen.narrow ? 6 : 50}>
        {['R', 'L'].map(id => <Lens key={id} lens={get(id)} size={size} side={id === 'R' ? 'Right' : 'Left'} onPress={() => setOpen(id)} />)}
      </Row>
      <Col w="hug" gap={8} align="center">
        <Button size="lg" kind={both ? 'outline' : 'primary'} icon={both ? 'check' : 'eye'} onPress={() => (both ? ['R', 'L'] : ['R', 'L'].filter(id => get(id).last !== today())).forEach(wear)}>{both ? 'Worn today' : 'Wearing them today'}</Button>
        <Text color="muted" size="sm">Press a lens to change it</Text>
      </Col>
      <Col w={Math.min(860, screen.width - 28)} gap={0} pad={[14, 0, 0, 0]} border="line" borders="t">
        <Grid cols={screen.narrow ? [54, 'fill', 'fill', 'fill'] : [120, 'fill', 'fill', 'fill']} gap={10}>
          <Text size="sm" weight={600}>Glasses</Text>{['Sphere', 'Cylinder', 'Axis'].map(t => <Text key={t} size="sm" color="muted" align="center" w="fill">{t}</Text>)}
        </Grid>
        {['R', 'L'].map(id => (
          <Grid key={id} cols={screen.narrow ? [54, 'fill', 'fill', 'fill'] : [120, 'fill', 'fill', 'fill']} gap={10} align="center" pad={[0, 6]}>
            <Text weight={500} size="lg">{id === 'R' ? 'Right' : 'Left'}</Text>
            {[['sph', 0.25], ['cyl', 0.25], ['axis', 5]].map(([k, by]) => (
              <Row key={k} w="fill" justify="center" gap={screen.narrow ? 0 : 8}>
                {!screen.narrow && <Button size="sm" kind="quiet" icon="minus" label={`Less ${k} ${id}`} onPress={() => step(id, k, -by)} />}
                <Text size={screen.narrow ? 20 : 28} weight={300} w={screen.narrow ? undefined : 92} align="center" onPress={screen.narrow ? () => step(id, k, k === 'axis' ? by : -by) : undefined} label={`${k} ${id}`}>{k === 'axis' ? `${rx[id].axis}°` : power(rx[id][k])}</Text>
                {!screen.narrow && <Button size="sm" kind="quiet" icon="plus" label={`More ${k} ${id}`} onPress={() => step(id, k, by)} />}
              </Row>))}
          </Grid>))}
        {screen.narrow && <Row w="fill" pad={[0, 8]}><Text size="sm" color="muted" grow>Press a number to step it on</Text><Button size="sm" kind="quiet" onPress={() => setRx(START)}>Set back</Button></Row>}
      </Col>
      {one && (
        <Dialog title={`${open === 'R' ? 'Right' : 'Left'} lens`} onClose={() => setOpen(null)} actions={<Button kind="primary" off={!one.spare} icon="refresh" onPress={() => { lenses.put(open, { used: 0, opened: today(), last: '', spare: one.spare - 1, wears: one.wears }); setOpen(null) }}>{one.spare ? 'Open a new one' : 'No spares left'}</Button>}>
          <Text>Opened {short(one.opened)}, worn {one.used} of {one.wears} days.</Text>
          <Row w="fill"><Text grow>Worn today</Text><Switch label="Worn today" checked={one.last === today()} onChange={() => wear(open)} /></Row>
          <Row w="fill"><Text grow>Spares in the box</Text><Stepper value={one.spare} onChange={spare => lenses.put(open, { spare })} /></Row>
          <Row w="fill"><Text grow>Lasts for</Text><Choice size="sm" value={one.wears} options={[14, 30, 60].map(value => ({ value, label: `${value} days` }))} onChange={wears => lenses.put(open, { wears, used: Math.min(one.used, wears) })} /></Row>
        </Dialog>
      )}
    </Col>
  )
}
