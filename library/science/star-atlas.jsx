export const page = { title: 'Star atlas', icon: 'star', about: 'The sky over your head, tonight or any night', style: {
  dark: false, colors: { bg: '#eceae4', surface: '#f8f7f3', raised: '#dedbd2', line: '#b7b2a4', text: '#17181c', muted: '#5d5b54', accent: '#2742a8', onAccent: '#ffffff' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 34, hero: 60 }, radius: { control: 3, card: 0 } } }

// Name, right ascension in hours, declination in degrees, magnitude. Unnamed stars hold the figures together.
const STARS = `Sirius 6.752 -16.7 -1.5;Canopus 6.399 -52.7 -.7;Arcturus 14.261 19.2 0;Rigil 14.66 -60.8 -.3;Vega 18.616 38.8 0;Capella 5.278 46 .1;Rigel 5.242 -8.2 .1;Procyon 7.655 5.2 .3;Betelgeuse 5.919 7.4 .5;Achernar 1.629 -57.2 .5;Hadar 14.064 -60.4 .6;Altair 19.846 8.9 .8;Aldebaran 4.599 16.5 .9;Antares 16.49 -26.4 1;Spica 13.42 -11.2 1;Pollux 7.755 28 1.1;Fomalhaut 22.961 -29.6 1.2;Deneb 20.69 45.3 1.2;Mimosa 12.795 -59.7 1.2;Regulus 10.14 12 1.4;Castor 7.577 31.9 1.6;Acrux 12.443 -63.1 .8;Gacrux 12.519 -57.1 1.6;Polaris 2.53 89.3 2;Bellatrix 5.419 6.3 1.6;. 5.679 -1.9 1.7;. 5.604 -1.2 1.7;. 5.533 -.3 2.2;Saiph 5.796 -9.7 2.1;Dubhe 11.062 61.8 1.8;. 11.031 56.4 2.4;. 11.897 53.7 2.4;. 12.257 57 3.3;. 12.9 56 1.8;Mizar 13.399 54.9 2.2;Alkaid 13.792 49.3 1.9;. .153 59.1 2.3;Schedar .675 56.5 2.2;. .945 60.7 2.4;. 1.43 60.2 2.7;. 1.907 63.7 3.4;Sadr 20.37 40.3 2.2;. 20.77 34 2.5;. 19.75 45.1 2.9;Albireo 19.512 28 3.1;Alpheratz .14 29.1 2.1;. 23.063 28.1 2.4;. 23.079 15.2 2.5;. .22 15.2 2.8;. 1.162 35.6 2.1;. 2.065 42.3 2.1;Denebola 11.818 14.6 2.1;. 10.333 19.8 2;. 11.235 20.5 2.6;. 9.764 23.8 3;. 16.006 -22.6 2.3;. 16.836 -34.3 2.3;. 17.622 -43 1.9;Shaula 17.56 -37.1 1.6;. 16.091 -19.8 2.6;. 5.438 28.6 1.7;. 5.992 44.9 1.9;. 5.995 37.2 2.6;. 4.95 33.2 2.7;. 6.629 16.4 1.9;. 6.378 22.5 2.9;Kochab 14.845 74.2 2.1;. 15.345 71.8 3;. 19.771 10.6 2.7;. 12.253 -58.7 2.8;Mirfak 3.405 49.9 1.8;Algol 3.136 41 2.1;Alphecca 15.578 26.7 2.2;. 14.75 27.1 2.4;. 13.911 18.4 2.7;Alcyone 3.791 24.1 2.9;. 7.14 -26.4 1.8;. 6.378 -18 2;. 6.977 -29 1.5;. 2.12 23.5 2;. 1.911 20.8 2.6`
  .split(';').map(s => { const [name, ra, dec, mag] = s.split(' '); return { name: name === '.' ? '' : name, ra: +ra, dec: +dec, mag: +mag } })
const FIGURES = [['Orion', [8, 24, 27, 6, 28, 25, 8], [27, 26, 25]], ['The Plough', [29, 30, 31, 32, 29], [32, 33, 34, 35]], ['Cassiopeia', [36, 37, 38, 39, 40]], ['Cygnus', [17, 41, 44], [42, 41, 43]], ['Pegasus', [45, 46, 47, 48, 45, 49, 50]], ['Leo', [19, 52, 53, 51, 19], [52, 54]],
  ['Scorpius', [59, 13, 56, 57, 58], [55, 13]], ['Auriga', [5, 61, 62, 60, 63, 5]], ['Gemini', [20, 65], [15, 64], [20, 15]], ['The Cross', [21, 22], [18, 69]], ['Boötes', [74, 2, 73]], ['Great Dog', [77, 0, 78, 76]], ['Aries', [79, 80]], ['Perseus', [70, 71]]]
const RAD = Math.PI / 180, MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')

export default function StarAtlas() {
  const n = screen.narrow
  const [lat, setLat] = useSaved('latitude', 48)
  const [hour, setHour] = useSaved('hour', 22)
  const [day, setDay] = useState(0)
  const [picked, setPicked] = useState(8)
  const last = useRef(0)
  const noon = Date.parse(today()) / 864e5 + day, d = noon - 10957.5 + hour / 24 // days since the start of 2000, by the Sun's own time
  const turn = (((18.69737 + 24.0657098244 * d) % 24) + 24) % 24
  const sky = STARS.map(s => {
    const H = (turn - s.ra) * 15 * RAD, dec = s.dec * RAD, f = lat * RAD
    const up = Math.sin(dec) * Math.sin(f) + Math.cos(dec) * Math.cos(f) * Math.cos(H), alt = Math.asin(Math.max(-1, Math.min(1, up)))
    const az = Math.atan2(-Math.cos(dec) * Math.sin(H), Math.sin(dec) * Math.cos(f) - Math.cos(dec) * Math.sin(f) * Math.cos(H)), r = Math.tan((Math.PI / 2 - alt) / 2)
    return { ...s, alt: alt / RAD, az: (az / RAD + 360) % 360, x: -Math.sin(az) * r, y: -Math.cos(az) * r }
  })
  const high = n ? 392 : screen.height, date = new Date(noon * 864e5), star = sky[picked], over = sky.filter(s => s.alt > 0 && s.name)
  const spin = e => { const a = Math.atan2(e.y - e.h / 2, e.x - e.w / 2) / RAD; if (e.phase !== 'start') { const h = hour - ((a - last.current + 540) % 360 - 180) / 15 * (lat < 0 ? -1 : 1), fix = Math.round(((h % 24) + 24) % 24 * 20) / 20; setHour(fix >= 24 ? 0 : fix) } last.current = a }
  const chart = ({ w, h }) => {
    const R = Math.min(w, h) / 2 - 30, cx = w / 2, cy = h / 2, P = s => [cx + s.x * R, cy + s.y * R], pole = Math.tan((90 - Math.abs(lat)) / 2 * RAD) * (lat < 0 ? 1 : -1)
    const joins = FIGURES.flatMap(([, ...l]) => l.flatMap(c => c.slice(1).map((b, i) => [sky[c[i]], sky[b]]))).filter(([a, b]) => a.alt > 0 && b.alt > 0)
    return (
      <>
        <Circle cx={cx} cy={cy} r={R + 14} stroke="text" strokeW={1} /><Circle cx={cx} cy={cy} r={R} fill="surface" stroke="text" strokeW={2.5} />
        <Path d={Array.from({ length: 72 }, (_, i) => { const a = i * 5 * RAD, q = R + (i % 6 ? 6 : 14); return `M${cx + Math.cos(a) * R} ${cy + Math.sin(a) * R}L${cx + Math.cos(a) * q} ${cy + Math.sin(a) * q}` }).join('')} stroke="text" strokeW={0.9} />
        {[30, 60].map(a => <Circle key={a} cx={cx} cy={cy} r={R * Math.tan((90 - a) / 2 * RAD)} stroke="line" strokeW={0.8} dash={[2, 5]} />)}
        <Path d={`M${cx - 5} ${cy + pole * R}h10M${cx} ${cy + pole * R - 5}v10`} stroke="accent" strokeW={1.4} />
        <Path d={joins.map(([a, b]) => `M${P(a).map(v => v.toFixed(1)).join(' ')}L${P(b).map(v => v.toFixed(1)).join(' ')}`).join('') || 'M0 0'} stroke="accent" strokeW={1} opacity={0.75} />
        {sky.map((s, i) => s.alt > 0 && <Circle key={i} cx={P(s)[0]} cy={P(s)[1]} r={Math.max(1.5, 5.6 - s.mag * 1.25) * (n ? 0.75 : 1)} fill="text" stroke="surface" strokeW={1} onPress={() => s.name && setPicked(i)} />)}
        {FIGURES.map(([name, l]) => { const p = l.map(i => sky[i]); if (p.some(s => s.alt < 6) || (n && p.length < 5)) return null; const x = p.reduce((s, q) => s + q.x, 0) / p.length, y = Math.max(...p.map(q => q.y)); return <Label key={name} x={cx + x * R} y={cy + y * R + 19} anchor="center" size={n ? 11 : 13} italic color="accent">{name}</Label> })}
        {star.alt > 0 && <><Circle cx={P(star)[0]} cy={P(star)[1]} r={12} stroke="text" strokeW={1.4} /><Label x={P(star)[0] + 17} y={P(star)[1]} base="middle" size={14} weight={600}>{star.name}</Label></>}
        {[['N', 0, -1], ['E', -1, 0], ['S', 0, 1], ['W', 1, 0]].map(([l, x, y]) => <Label key={l} x={cx + x * (R + 23)} y={cy + y * (R + 23)} anchor="center" base="middle" size={14} weight={700}>{l}</Label>)}
      </>
    )
  }
  const face = ['north', 'north-east', 'east', 'south-east', 'south', 'south-west', 'west', 'north-west'][Math.round(star.az / 45) % 8]
  const clock = `${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.round(hour % 1 * 60)).padStart(2, '0')}`
  return (
    <Row w="fill" minH={screen.height} gap={0} align={n ? 'start' : 'center'} wrap={n}>
      <Col w={n ? '100%' : undefined} grow={!n}><Draw w="fill" h={high} label="Sky: drag around the middle to turn it" cursor="grab" onDrag={spin}>{chart}</Draw></Col>
      <Col w={n ? '100%' : 380} pad={n ? [18, 10] : [0, 40, 0, 10]} gap={24}>
        <Row w="fill" align="end"><Text grow size={n ? 56 : 80} font="didone" leading={0.95}>{clock}</Text><Col gap={0} align="end"><Text size="lg">{date.getUTCDate()} {MONTHS[date.getUTCMonth()]}</Text><Text color="muted">{day === 0 ? 'tonight' : `${Math.abs(day)} ${Math.abs(day) === 1 ? 'day' : 'days'} ${day > 0 ? 'on' : 'ago'}`}</Text></Col></Row>
        <Col w="fill" gap={6}><Slider label="Hour" min={0} max={23.95} step={0.05} value={hour} onChange={setHour} /><Row w="fill"><Text grow size="sm" color="muted">Hour of the night</Text>{day !== 0 && <Text size="sm" color="accent" onPress={() => setDay(0)}>Back to today</Text>}</Row>
          <Slider label="Day" min={-183} max={183} value={day} onChange={setDay} /><Text size="sm" color="muted">Day of the year</Text>
          <Slider label="Latitude" min={-70} max={80} value={lat} onChange={setLat} /><Row w="fill"><Text grow size="sm" color="muted">Where you stand</Text><Text size="sm">{Math.abs(lat)}° {lat < 0 ? 'south' : 'north'}</Text></Row></Col>
        <Col w="fill" gap={4} pad={[16, 0, 0, 0]} border="text" borders="t"><Text size="title" font="didone" leading={1.1}>{star.name}</Text>
          <Text leading={1.5}>{star.alt > 0 ? `Look ${face}, ${Math.round(star.alt)}° above the horizon.` : 'Below the horizon at this hour.'} Magnitude {star.mag.toFixed(1)}.</Text></Col>
        <Col w="fill" gap={8}><Text size="sm" color="muted">{over.length} named stars are up</Text><Row w="fill" gap={12} wrap>{over.sort((a, b) => a.mag - b.mag).slice(0, 12).map(s => <Text key={s.name} color={s.name === star.name ? 'accent' : 'text'} underline={s.name === star.name} onPress={() => setPicked(STARS.findIndex(q => q.name === s.name))}>{s.name}</Text>)}</Row></Col>
      </Col>
    </Row>
  )
}
