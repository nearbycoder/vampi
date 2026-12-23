export const page = { title: 'Moveable feasts', icon: 'calendar', about: 'Easter in any year and every day that moves with it', style: {
  dark: false, colors: { bg: '#f3e7cc', surface: '#faf2df', raised: '#e8d7b1', line: '#c4a970', text: '#2c1b12', muted: '#74593c', accent: '#6b1f4a', onAccent: '#faf2df' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 30 }, radius: { control: 2, card: 2 } } }
export const samples = { './own': [{ name: 'Order the lamb', off: -12 }, { name: 'Egg hunt at Marta’s', off: 0 }, { name: 'Open the summer house', off: 40 }] }

const DAY = 864e5, GOLD = '#b8862b', BLUE = '#23508a', GREEN = '#3f6b3a', MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' ')
// Gregorian reckoning after Butcher; the Julian one after Meeus, carried into the present calendar.
const west = y => { const a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), n = h + l - 7 * m + 114; return Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1) }
const east = y => { const d = (19 * (y % 19) + 15) % 30, e = (2 * (y % 4) + 4 * (y % 7) - d + 34) % 7, n = d + e + 114; return Date.UTC(y, Math.floor(n / 31) - 1, n % 31 + 1) + (Math.floor(y / 100) - Math.floor(y / 400) - 2) * DAY }
const FEASTS = [[-47, 'Shrove Tuesday', GREEN], [-46, 'Ash Wednesday', '#6b1f4a'], [-7, 'Palm Sunday', '#a32a2a'], [-3, 'Maundy Thursday', '#6b1f4a'], [-2, 'Good Friday', '#2c1b12'], [0, 'Easter Day', GOLD], [1, 'Easter Monday', GOLD], [39, 'Ascension', GOLD], [49, 'Pentecost', '#a32a2a'], [56, 'Trinity Sunday', GOLD], [60, 'Corpus Christi', GOLD]]
const EAST = [[-48, 'Clean Monday', '#6b1f4a'], [-7, 'Palm Sunday', GREEN], [-3, 'Holy Thursday', '#6b1f4a'], [-2, 'Holy Friday', '#2c1b12'], [0, 'Pascha', GOLD], [1, 'Bright Monday', GOLD], [39, 'Ascension', GOLD], [49, 'Pentecost', GREEN], [56, 'All Saints', GOLD]]
const nice = t => { const d = new Date(t); return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]}` }

export default function MoveableFeasts() {
  const n = screen.narrow, own = useRecords('./own'), t = Date.parse(today()), Y = +today().slice(0, 4), [orth, setOrth] = useSaved('eastern', false), easter = orth ? east : west
  const [year, setYear] = useState(t > easter(Y) + 60 * DAY ? Y + 1 : Y)
  const [name, setName] = useState('')
  const [by, setBy] = useState('')
  const E = easter(year), d = new Date(E), away = Math.round((E - t) / DAY), num = by.trim() === '' ? null : Number(by.trim().replace('+', '')), ok = name.trim() && num !== null && Number.isInteger(num) && Math.abs(num) < 200
  const add = () => { if (ok) { own.add({ name: name.trim(), off: num }); setName(''); setBy('') } }
  const all = [...(orth ? EAST : FEASTS).map(([off, w, c]) => ({ off, name: w, c })), ...own.map(o => ({ ...o, c: BLUE }))].sort((a, b) => a.off - b.off || (a.id ? 1 : -1)), next = all.find(f => E + f.off * DAY >= t)
  // Fifty years, each with its Easter, on the thirty-five days it may fall on.
  const Y1 = year - (n ? 12 : 25), many = n ? 25 : 51, low = orth ? 12 : 0, spot = y => (easter(y) - Date.UTC(y, 2, 22)) / DAY - low
  const pick = e => { const k = Math.floor((e.x - 8) / (e.w - 16) * many); if (k >= 0 && k < many) setYear(Y1 + k) }
  const plot = ({ w, h }) => { const u = (w - 16) / many, y = s => 14 + s / 35 * (h - 42), x = k => 8 + (k + 0.5) * u; return <>
    {[10, 40].map((s, i) => { const v = s - low - 0; return v > 0 && v < 36 ? <Fragment key={s}><Line x1={8} x2={w - 8} y1={y(v)} y2={y(v)} stroke="line" strokeW={1} /><Label x={w - 8} y={y(v) - 5} anchor="end" size={12} color="muted">{i ? '1 May' : '1 April'}</Label></Fragment> : null })}
    <Path d={Array.from({ length: many }, (_, k) => `${k ? 'L' : 'M'}${x(k)} ${y(spot(Y1 + k))}`).join('')} stroke={GOLD} strokeW={1.5} />
    {Array.from({ length: many }, (_, k) => { const on = Y1 + k === year, py = y(spot(Y1 + k)); return <Poly key={k} closed points={[[x(k), py - (on ? 13 : 5.5)], [x(k) + (on ? 13 : 5.5), py], [x(k), py + (on ? 13 : 5.5)], [x(k) - (on ? 13 : 5.5), py]]} fill={on ? 'accent' : Y1 + k < Y ? '#cdb27a' : GOLD} /> })}
    {Array.from({ length: many }, (_, k) => (Y1 + k) % 10 === 0 || Y1 + k === year ? ((Y1 + k !== year && Math.abs(Y1 + k - year) * u < 36) ? null : <Label key={k} x={Math.max(24, Math.min(w - 24, x(k)))} y={h - 6} anchor="center" size={13} weight={Y1 + k === year ? 700 : 400} color={Y1 + k === year ? 'accent' : 'muted'}>{Y1 + k}</Label>) : null)}</> }
  // The great initial: the day in a gilded square, with a vine that grows round it.
  const S = n ? 168 : 300, vine = Array.from({ length: 4 }, (_, k) => { const a = k * 90 * Math.PI / 180, rot = (x, y) => { const p = x - 50, q = y - 50; return `${(50 + p * Math.cos(a) - q * Math.sin(a)).toFixed(1)} ${(50 + p * Math.sin(a) + q * Math.cos(a)).toFixed(1)}` }; return `M${rot(6, 14)}C${rot(18, 4)} ${rot(26, 16)} ${rot(38, 9)}S${rot(56, 4)} ${rot(64, 10)}S${rot(82, 14)} ${rot(86, 6)}` }).join(''), dots = Array.from({ length: 28 }, (_, i) => { const k = Math.floor(i / 7), v = 11 + (i % 7) * 13; return k === 0 ? [v, 7.5] : k === 1 ? [92.5, v] : k === 2 ? [100 - v, 92.5] : [7.5, 100 - v] })
  const initial = <Stack w={S} h={S} align="center" justify="center"><Draw x={0} y={0} w={S} h={S} view={[100, 100]}><Rect x={0} y={0} w={100} h={100} fill={GOLD} /><Rect x={2} y={2} w={96} h={96} fill={BLUE} /><Path d={vine} stroke="#e7c873" strokeW={1.1} cap="round" />{dots.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={1.7} fill={['#d9534a', '#7fae6a', '#e7c873'][i % 3]} />)}<Rect x={15} y={15} w={70} h={70} fill={GOLD} /><Rect x={16.5} y={16.5} w={67} h={67} fill="accent" /></Draw><Text font="serif" size={n ? 84 : 150} weight={600} leading={1.1} color="#f3d98b">{d.getUTCDate()}</Text></Stack>
  const Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} pad={n ? [18, 20] : [52, 44]} gap={n ? 22 : 60} align="start">
      <Col grow={!n} w={n ? '100%' : undefined} gap={n ? 18 : 26}>
        <Row w="fill" gap={n ? 16 : 30}>{initial}<Col grow gap={n ? 2 : 6}><Text size={n ? 34 : 62} leading={1.05} color="accent">{MONTHS[d.getUTCMonth()]}</Text><Row gap={6}><Button kind="quiet" icon="chevron-left" label="Year before" off={year < 1601} onPress={() => setYear(year - 1)} /><Text size={n ? 24 : 34}>{year}</Text><Button kind="quiet" icon="chevron-right" label="Year after" off={year > 2998} onPress={() => setYear(year + 1)} /></Row><Text color="muted" italic>{away === 0 ? 'Easter is today' : away > 0 ? `Easter, in ${away} days` : 'Easter, now past'}</Text></Col></Row>
        <Draw w="fill" h={n ? 170 : Math.max(210, screen.height - 510)} label="Easter in the years around: press a year" cursor="pointer" onPress={pick} onDrag={pick}>{plot}</Draw>
        <Row w="fill" gap={12} wrap><Choice value={orth ? 'e' : 'w'} options={[{ value: 'w', label: 'Western' }, { value: 'e', label: 'Orthodox' }]} onChange={v => setOrth(v === 'e')} /><Text color="muted" size="sm">{west(year) === east(year) ? 'Both fall together this year' : `The other is on ${nice(orth ? west(year) : east(year))}`}</Text></Row>
      </Col>
      <Col w={n ? '100%' : 440} gap={0}>
        {all.map(f => { const at = E + f.off * DAY, on = f === next; return <Row key={f.id ?? f.name} w="fill" minH={n ? 42 : 40} gap={12} border="line" borders="b"><Draw w={10} h={10} view={[10, 10]}><Poly closed points={[[5, 0], [10, 5], [5, 10], [0, 5]]} fill={f.c} /></Draw><Text grow italic={!!f.id} weight={f.off === 0 && !f.id ? 700 : 400} color={at < t ? 'muted' : 'text'}>{f.name}{on ? <Text color="accent">, next</Text> : ''}</Text><Text size="sm" color="muted">{DAYS[new Date(at).getUTCDay()].slice(0, 3)}</Text><Text w={104} align="end" color={at < t ? 'muted' : 'text'}>{nice(at)}</Text>{f.id ? <Icon name="close" size={14} color="muted" label={`Remove ${f.name}`} onPress={() => own.remove(f.id)} /> : <Col w={14} h={1} />}</Row> })}
        <Row w="fill" gap={8} pad={[14, 0, 0, 0]}><Input grow label="A day of your own" placeholder="Bake the simnel cake" value={name} onChange={setName} /><Input w={104} label="Days from Easter" placeholder="-14 days" value={by} onChange={setBy} onEnter={add} /><Button kind="primary" icon="plus" label="Add the day" off={!ok} onPress={add} /></Row>
      </Col>
    </Side>
  )
}
