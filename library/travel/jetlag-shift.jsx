export const page = { title: 'Jet lag shift', icon: 'moon', about: 'Move your sleep a little each day', style: {
  dark: false, colors: { bg: '#f3ecfa', surface: '#ffffff', raised: '#e4d8f1', line: '#cdbde0', text: '#2a1745', muted: '#6d5a89', accent: '#5a2ea6', onAccent: '#ffffff', good: '#1b7357', warn: '#9a5b00', bad: '#b3264b' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 14, card: 20 } } }
export const samples = { './done': [] }
const wrap = h => ((h % 24) + 24) % 24, hm = h => { const m = Math.round(wrap(h) * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }
const zone = z => `UTC ${z < 0 ? '−' : '+'}${Math.abs(z)}`
const DAYS = 'Sun Mon Tue Wed Thu Fri Sat'.split(' ')

export default function Jetlag() {
  const done = useRecords('./done'), small = screen.narrow
  const [from, setFrom] = useSaved('from', 1)
  const [to, setTo] = useSaved('to', 9)
  const [bed, setBed] = useSaved('bed', 23)
  const [sleep, setSleep] = useSaved('sleep', 8)
  const [fly, setFly] = useSaved('fly', 4)
  const [early, setEarly] = useSaved('early', 3)
  // East: earlier each day, an hour at a time. West: later, an hour and a half. The shorter way round is taken.
  let shift = wrap(to - from); if (shift > 12) shift -= 24
  const east = shift > 0, step = east ? 1 : 1.5, before = Math.min(early, Math.ceil(Math.abs(shift) / step)), days = []
  for (let d = -before, moved = 0; d <= 12; d++) {
    if (d < 0 || d > 0) moved = Math.min(Math.abs(shift), moved + step)
    // Sleep in the time of the place where the day is spent.
    const there = d >= 0, start = there ? bed + shift - (east ? moved : -moved) : bed - (east ? moved : -moved), dawn = [start + sleep, start + sleep + 3], dusk = [start - 3, start]
    days.push({ d, start, seek: east ? dawn : dusk, shun: east ? dusk : dawn, left: Math.abs(shift) - moved, there })
    if (moved >= Math.abs(shift) && d >= 1) break
  }
  const last = days.at(-1).d, W = small ? screen.width - 32 : Math.min(1120, screen.width - 96), side = small ? 0 : 150, G = W - side, H = small ? 34 : 38, x = h => (wrap(h - 18)) / 24 * G
  const bar = (a, b) => { const p = x(a), q = p + (b - a) / 24 * G; return q > G ? [[p, G - p], [0, q - G]] : [[p, q - p]] }
  const knob = (label, value, set, min, max, show = v => v, st = 1) => <Row gap={4} w="hug" key={label}><Col w="hug" gap={0} minW={small ? 84 : 0}><Text size="sm" color="muted">{label}</Text><Text weight={600} size={17}>{show(value)}</Text></Col>
    <Button size="sm" kind="quiet" icon="minus" label={`${label}: less`} onPress={() => set(Math.max(min, value - st))} />
      <Button size="sm" kind="quiet" icon="plus" label={`${label}: more`} onPress={() => set(Math.min(max, value + st))} /></Row>
  return (
    <Col w="fill" align="center" pad={small ? [16, 22] : [48, 40]}>
      <Col w={W} gap={small ? 22 : 30}>
        <Row w="fill" align="end" gap={24} wrap={small}><Col grow gap={4} minW={small ? W : 0}><Text size={small ? 32 : 50} weight={600} leading={1.08}>{shift === 0 ? 'Same time there, sleep on' : `${Math.abs(shift)} hours ${east ? 'ahead' : 'behind'}. Settled ${last === 1 ? 'the day after you land' : `on day ${last} there`}`}</Text>
          <Text size={17} color="muted">{shift === 0 ? 'Nothing to shift.' : `Go to bed ${east ? 'an hour earlier' : 'an hour and a half later'} each day${before ? `, starting ${before} ${before === 1 ? 'day' : 'days'} before you fly` : ''}. Light at the right hour does most of the work.`}</Text></Col></Row>
        <Row w="fill" wrap gap={small ? 12 : 28} bg="surface" radius={20} pad={small ? 16 : [22, 14]}>
          {knob('Home', from, setFrom, -11, 13, zone)}{knob('There', to, setTo, -11, 13, zone)}{knob('Usual bedtime', bed, setBed, 19, 27, hm, .5)}{knob('Sleep', sleep, setSleep, 5, 10, v => `${v} h`, .5)}{knob('You fly in', fly, setFly, 0, 60, v => `${v} d`)}{knob('Start early', early, setEarly, 0, 5, v => `${v} d`)}
        </Row>
        <Col gap={small ? 10 : 6}>
          <Row w="fill">{!small && <Col w={side} />}<Draw w={G} h={18}>{[18, 21, 0, 3, 6, 9, 12, 15].map(h => <Label key={h} x={x(h) + 2} y={13} size={12} color="muted">{`${h}`.padStart(2, '0')}</Label>)}</Draw></Row>
          {days.map(p => { const id = `${from}>${to}:${p.d}`, ok = done.get(id), date = new Date(Date.parse(today(fly + p.d))), key = p.d === 0
            const Box = small ? Col : Row
            return (
              <Box key={p.d} w="fill" gap={small ? 4 : 0} enter="fade">
                <Row w={small ? 'fill' : side} gap={8} onPress={() => ok ? done.remove(id) : done.put(id, { on: today() })} label={`Day ${p.d} ${ok ? 'done' : 'to do'}`}>
                  <Stack w={20} h={20} radius={10} bg={ok ? 'accent' : undefined} border="accent" borderW={2} align="center" justify="center">{ok && <Icon name="check" size={12} color="onAccent" />}</Stack>
                  <Text weight={600} color={key ? 'accent' : 'text'}>{key ? 'Landing' : `${DAYS[date.getUTCDay()]} ${date.getUTCDate()}`}</Text>{small && <Space />}<Text color="muted" size="sm">{p.there ? 'there' : 'home'}</Text></Row>
                <Draw w={G} h={H} label={`Sleep ${hm(p.start)} to ${hm(p.start + sleep)}`}>
                  <Rect x={0} y={0} w={G} h={H} r={8} fill={key ? 'raised' : 'surface'} />
                  {shift !== 0 && p.left > 0 && bar(...p.seek).map(([a, w], i) => <Rect key={'s' + i} x={a} y={5} w={w} h={H - 10} r={6} fill="#ffc94d" />)}
                  {shift !== 0 && p.left > 0 && bar(...p.shun).map(([a, w], i) => <Rect key={'d' + i} x={a} y={H / 2 - 2} w={w} h={4} r={2} fill="muted" />)}
                  {bar(p.start, p.start + sleep).map(([a, w], i) => <Rect key={i} x={a} y={0} w={w} h={H} r={8} fill={{ from: '#5a2ea6', to: '#2a1745', angle: 90 }} />)}
                  {bar(p.start, p.start + sleep).slice(0, 1).map(([a, w]) => w > 60 && <Label key="l" x={a + 12} y={H / 2 + 5} size={small ? 13 : 15} weight={600} color="#ffffff">{hm(p.start)}{w > 120 ? ` – ${hm(p.start + sleep)}` : ''}</Label>)}
                </Draw>
              </Box>) })}
        </Col>
        <Row w="fill" wrap gap={20}>{[['Sleep', '#3e2175', 14], ['Get daylight', '#ffc94d', 14], ['Dark glasses, dim rooms', '#6d5a89', 4]].map(([t, c, h]) => <Row key={t} gap={8}><Col w={22} h={h} radius={4} bg={c} /><Text color="muted">{t}</Text></Row>)}</Row>
      </Col>
    </Col>
  )
}
