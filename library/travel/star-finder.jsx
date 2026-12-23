export const page = { title: 'Star finder', icon: 'telescope', about: 'The night sky for your latitude and hour', style: {
  dark: true, colors: { bg: '#070b1c', surface: '#0e1530', raised: '#182147', line: '#2b376b', text: '#f4ead0', muted: '#9aa3cc', accent: '#ffcf6b', onAccent: '#241a00' },
  fonts: { body: 'serif', title: 'serif' },
    sizes: { sm: 14, md: 15 }, radius: { control: 18, card: 12 } } }
export const samples = { './seen': [{ id: 'Vega', on: '2026-08-12' },
  { id: 'Arcturus', on: '2026-06-03' }] }
// Hours of right ascension, degrees of declination, brightness.
const RAW = `Sirius 6.75 -16.7 -1.5|Canopus 6.4 -52.7 -.7|Arcturus 14.26 19.2 0|Rigil 14.66 -60.8 -.3|Vega 18.62 38.8 0|Capella 5.28 46 .1|Rigel 5.24 -8.2 .1|Procyon 7.66 5.2 .3|Achernar 1.63 -57.2 .5|Betelgeuse 5.92 7.4 .5|Hadar 14.06 -60.4 .6|Altair 19.85 8.9 .8|Acrux 12.44 -63.1 .8|Aldebaran 4.6 16.5 .9|Antares 16.49 -26.4 1|Spica 13.42 -11.2 1|Pollux 7.76 28 1.1|Fomalhaut 22.96 -29.6 1.2|Deneb 20.69 45.3 1.3|Mimosa 12.8 -59.7 1.3|Regulus 10.14 12 1.4|Castor 7.58 31.9 1.6|Gacrux 12.52 -57.1 1.6|Bellatrix 5.42 6.3 1.6|Elnath 5.44 28.6 1.7|Alnilam 5.6 -1.2 1.7|Alnitak 5.68 -1.9 1.8|Mintaka 5.53 -.3 2.2|Saiph 5.8 -9.7 2.1|Dubhe 11.06 61.8 1.8|Merak 11.03 56.4 2.4|Phecda 11.9 53.7 2.4|Megrez 12.26 57 3.3|Alioth 12.9 56 1.8|Mizar 13.4 54.9 2.2|Alkaid 13.79 49.3 1.9|Polaris 2.53 89.3 2|Kochab 14.85 74.2 2.1|Pherkad 15.35 71.8 3|Caph .15 59.1 2.3|Schedar .68 56.5 2.2|Navi .95 60.7 2.5|Ruchbah 1.43 60.2 2.7|Segin 1.91 63.7 3.4|Mirfak 3.41 49.9 1.8|Algol 3.14 41 2.1|Alpheratz .14 29.1 2.1|Mirach 1.16 35.6 2.1|Almach 2.06 42.3 2.1|Scheat 23.06 28.1 2.4|Markab 23.08 15.2 2.5|Algenib .22 15.2 2.8|Hamal 2.12 23.5 2|Diphda .73 -18 2|Alcyone 3.79 24.1 2.9|Menkalinan 5.99 44.9 1.9|Alhena 6.63 16.4 1.9|Adhara 6.98 -29 1.5|Wezen 7.14 -26.4 1.8|Mirzam 6.38 -18 2|Alphard 9.46 -8.7 2|Algieba 10.33 19.8 2|Denebola 11.82 14.6 2.1|Alphecca 15.58 26.7 2.2|Rasalhague 17.58 12.6 2.1|Sadr 20.37 40.3 2.2|Aljanah 20.77 34 2.5|Fawaris 19.75 45.1 2.9|Albireo 19.51 28 3|Sheliak 18.83 33.4 3.5|Sulafat 18.98 32.7 3.3|Tarazed 19.77 10.6 2.7|Shaula 17.56 -37.1 1.6|Sargas 17.62 -43 1.9|Dschubba 16 -22.6 2.3|Kaus 18.4 -34.4 1.8|Nunki 18.92 -26.3 2|Izar 14.75 27.1 2.4|Menkar 3.04 4.1 2.5|Enif 21.74 9.9 2.4|Alnair 22.14 -47 1.7|Imai 12.25 -58.7 2.8`
const STARS = RAW.split('|').map(s => { const [name, ra, dec, mag] = s.split(' '); return { name, ra: +ra, dec: +dec, mag: +mag } }),
  OF = Object.fromEntries(STARS.map(s => [s.name, s]))
const FIGURES = { Orion: 'Betelgeuse Bellatrix Mintaka Alnilam Alnitak Saiph Rigel Mintaka|Betelgeuse Alnitak', Plough: 'Alkaid Mizar Alioth Megrez Phecda Merak Dubhe Megrez', Cassiopeia: 'Caph Schedar Navi Ruchbah Segin', Cygnus: 'Deneb Sadr Albireo|Fawaris Sadr Aljanah', Lyra: 'Vega Sheliak Sulafat Vega', Gemini: 'Castor Pollux Alhena', Pegasus: 'Alpheratz Scheat Markab Algenib Alpheratz|Markab Enif', Andromeda: 'Alpheratz Mirach Almach', Leo: 'Regulus Algieba Denebola Regulus', Scorpius: 'Dschubba Antares Sargas Shaula', Crux: 'Acrux Gacrux|Mimosa Imai', Perseus: 'Mirfak Algol', Auriga: 'Capella Menkalinan Elnath', 'Canis Major': 'Mirzam Sirius Wezen Adhara', Boötes: 'Arcturus Izar', Aquila: 'Tarazed Altair', 'Ursa Minor': 'Kochab Pherkad' }
const LINES = Object.entries(FIGURES).flatMap(([n, f]) => f.split('|').map(l => [n, l.split(' ')])), RAD = Math.PI / 180

export default function Stars() {
  const seen = useRecords('./seen'), small = screen.narrow
  const [lat, setLat] = useSaved('lat', 48)
  const [hour, setHour] = useSaved('hour', 21)
  const [ahead, setAhead] = useState(0)
  const [pick, setPick] = useState('Betelgeuse')
  const [grab, setGrab] = useState(0)
  const D = small ? screen.width - 24 : Math.min(screen.height - 56, screen.width - 460), R = D / 2 - 18
  // Star time where local clock time is sun time: right to within the half hour a time zone is off.
  const days = Date.parse(today(ahead)) / 864e5 - 10957.5,
    lst = ((18.697 + 24.06570982 * (days + .5) - 12 + hour * 1.0027379) % 24 + 24) % 24
  const spot = s => { const h = (lst - s.ra) * 15 * RAD, d = s.dec * RAD, l = lat * RAD, up = Math.sin(d) * Math.sin(l) + Math.cos(d) * Math.cos(l) * Math.cos(h),
    alt = Math.asin(Math.max(-1, Math.min(1, up)))
    const az = Math.atan2(-Math.cos(d) * Math.sin(h),
      Math.sin(d) * Math.cos(l) - Math.cos(d) * Math.sin(l) * Math.cos(h)),
      r = R * Math.tan((Math.PI / 2 - alt) / 2); return { x: D / 2 - Math.sin(az) * r, y: D / 2 - Math.cos(az) * r, alt: alt / RAD, az: (az / RAD + 360) % 360 } }
  const at = Object.fromEntries(STARS.map(s => [s.name, spot(s)])),
    star = OF[pick], me = at[pick], up = me.alt > 0, note = seen.get(pick)
  const turn = e => { if (e.phase === 'start') setGrab(hour); else setHour(((grab + e.dx / D * 12) % 24 + 24) % 24) }
  const tap = e => { const near = STARS.filter(s => at[s.name].alt > 0).map(s => [Math.hypot(at[s.name].x - e.x, at[s.name].y - e.y), s.name]).sort((a, b) => a[0] - b[0])[0]; if (near && near[0] < 40) setPick(near[1]) }
  const clock = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor(hour % 1 * 60)).padStart(2, '0')}`,
    WAY = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(me.az / 45) % 8]
  const group = LINES.find(([, l]) => l.includes(pick))?.[0]
  const pot = (label, value, about, body) => <Col gap={6}><Row w="fill"><Text color="muted" grow>{label}</Text>
    <Text weight={600}>{value}</Text></Row>{body}{about}</Col>
  return (
    <Row w="fill" minH={screen.height} wrap={small} justify="center" gap={small ? 20 : 56} pad={small ? 12 : 28}>
      <Draw w={D} h={D} onDrag={turn} onPress={tap} label="Sky. Drag to turn the hours" cursor="grab">
        <Circle cx={D / 2} cy={D / 2} r={R} fill={{ from: '#101a45', to: '#0a1030' }} stroke="line" strokeW={2} />
        {[30, 60].map(a => <Circle key={a} cx={D / 2} cy={D / 2} r={R * Math.tan((90 - a) / 2 * RAD)} stroke="line/70" strokeW={1} dash={[2, 6]} />)}
        {LINES.map(([n, l], i) => l.slice(1).map((b, j) => { const p = at[l[j]], q = at[b]; return p.alt > 0 && q.alt > 0 && <Line key={i + '-' + j} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={n === group ? 'accent' : 'muted'} opacity={n === group ? 0.8 : 0.35} strokeW={1.2} /> }))}
        {STARS.filter(s => at[s.name].alt > 0).map(s => <Circle key={s.name} cx={at[s.name].x} cy={at[s.name].y} r={Math.max(1.6, 4.6 - s.mag * 1.05)} fill={seen.get(s.name) ? 'accent' : 'text'} />)}
        {STARS.filter(s => at[s.name].alt > 6 && s.mag < (small ? .9 : 1.45) && s.name !== pick).map(s => <Label key={s.name} x={at[s.name].x + 9} y={at[s.name].y + 4} size={12} color="muted">{s.name}</Label>)}
        {up && <><Circle cx={me.x} cy={me.y} r={13} stroke="accent" strokeW={1.5} />
          <Label x={me.x + 19} y={me.y + 5} size={15} weight={600} color="accent">{pick}</Label></>}
        {[['N', 0, -1], ['S', 0, 1], ['E', -1, 0], ['W', 1, 0]].map(([l, x, y]) => <Label key={l} x={D / 2 + x * (R + 10)} y={D / 2 + y * (R + 10)} anchor="center" base="middle" size={13} weight={600} color="muted">{l}</Label>)}
      </Draw>
      <Col w={small ? 'fill' : 320} gap={26} pad={small ? [0, 10, 30, 10] : 0}>
        <Col gap={8}><Text size={small ? 42 : 54} leading={1} italic>{pick}</Text>
          <Text size={17} leading={1.5} color="muted">{group ? `In ${group}. ` : ''}{up ? `Look ${WAY}, ${Math.round(me.alt)} degrees up${me.alt > 60 ? ', almost overhead' : me.alt < 15 ? ', low on the horizon' : ''}.` : `Below the horizon at this hour.`} Magnitude {star.mag}.</Text>
          <Row pad={[0, 6]} gap={12}><Button kind={note ? 'primary' : 'outline'} icon={note ? 'check' : 'eye'} onPress={() => note ? seen.remove(pick) : seen.put(pick, { on: today() })}>{note ? `Seen ${note.on}` : 'I have seen it'}</Button>
            <Text color="muted">{seen.length} of {STARS.length}</Text></Row></Col>
        <Col gap={18}>{pot('Hour', clock, null, <Slider label="Hour" value={hour} max={23.9} step={0.1} onChange={setHour} />)}{pot('Night of', today(ahead), null, <Slider label="Days ahead" value={ahead} max={364} onChange={setAhead} />)}{pot('Latitude', `${Math.abs(lat)}° ${lat < 0 ? 'south' : 'north'}`, null, <Slider label="Latitude" value={lat} min={-70} max={70} onChange={setLat} />)}</Col>
      </Col>
    </Row>
  )
}
