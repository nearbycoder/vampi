export const page = { title: 'Garden birds', icon: 'feather', about: 'An hour at the window: who came, and how many at once', style: {
  dark: false, colors: { bg: '#e8f0ef', surface: '#f8fbfa', raised: '#d5e2e0', line: '#a9bfbc', text: '#1d2f33', muted: '#55696c', accent: '#1d2f33', onAccent: '#f8fbfa', bad: '#a8321f' },
  fonts: { body: 'serif', title: 'serif' }, radius: { control: 3, card: 0 }, sizes: { sm: 14, md: 16, lg: 19 } } }
// name, latin, back, breast, cap, wing, beak, size, length of the tail, mark
const BIRDS = [
  ['Robin', 'Erithacus rubecula', '#8a7a5c', '#e2703a', '#8a7a5c', '#6f6148', '#3a3228', 0.86, 0.8, 'face'], ['Blackbird', 'Turdus merula', '#26282b', '#2f3236', '#26282b', '#1b1d1f', '#f0a52b', 1.1, 1.25, ''], ['Blue tit', 'Cyanistes caeruleus', '#7d9a6a', '#f0d85a', '#3f7fc0', '#4a86bd', '#33383c', 0.78, 0.8, 'mask'],
  ['Great tit', 'Parus major', '#7f9458', '#f0d24a', '#1f2427', '#5f7f96', '#26292c', 0.9, 0.95, 'tie'], ['House sparrow', 'Passer domesticus', '#9a6a42', '#cfc8ba', '#7b7a76', '#7c5130', '#3a3530', 0.88, 0.85, 'bib'], ['Goldfinch', 'Carduelis carduelis', '#c39a6b', '#f0e4d0', '#c8322b', '#22201d', '#e6cdb0', 0.8, 0.85, 'bar'],
  ['Magpie', 'Pica pica', '#1c2230', '#f6f6f2', '#1c2230', '#28507a', '#1c1e22', 1.22, 2.1, 'half'], ['Woodpigeon', 'Columba palumbus', '#8e9bab', '#c79aa6', '#7f8fa3', '#76849a', '#e79a4a', 1.26, 1.1, 'neck']]
export const samples = { './counts': [[-60, [2, 3, 4, 2, 6, 0, 1, 2]], [-29, [1, 2, 5, 3, 9, 4, 2, 2]], [-9, [2, 4, 6, 2, 7, 11, 2, 3]]].map(([d, n]) => ({ on: today(d), mins: 60, n: Object.fromEntries(BIRDS.map((b, i) => [b[0], n[i]])) })) }
const MON = 'January February March April May June July August September October November December'.split(' '), say = d => `${+d.slice(8)} ${MON[+d.slice(5, 7) - 1]}`

function Bird({ b: [, , back, breast, cap, wing, beak, z, tail, mark], w, h }) {
  const s = z * 0.92, p = (x, y) => `${(100 + (x - 100) * s).toFixed(1)} ${(134 + (y - 134) * s).toFixed(1)}`, r = v => v * s, at = (x, y) => ({ cx: 100 + (x - 100) * s, cy: 134 + (y - 134) * s })
  return (
    <Draw w={w} h={h} view={[200, 150]}>
      <Path d={`M10 141Q90 130 196 139`} stroke="#7a6a55" strokeW={5} /><Path d="M150 137q14 -10 26 -10q-6 12 -26 10Z" fill="#8fae8e" />
      <Path d={`M${p(94, 116)}L${p(92, 137)}M${p(108, 116)}L${p(108, 136)}`} stroke={beak === '#1c1e22' ? '#1c1e22' : '#6b5a48'} strokeW={2.6} />
      <Path d={`M${p(70, 96)}L${p(66 - 34 * tail, 104 + 13 * tail)}L${p(70 - 34 * tail, 114 + 14 * tail)}L${p(84, 112)}Z`} fill={wing} />
      <Path d={`M${p(62, 100)}Q${p(66, 60)} ${p(104, 56)}Q${p(104, 34)} ${p(126, 34)}Q${p(147, 36)} ${p(146, 58)}Q${p(148, 116)} ${p(102, 120)}Q${p(72, 120)} ${p(62, 100)}Z`} fill={back} />
      <Path d={`M${p(142, 52)}Q${p(150, 112)} ${p(104, 119)}Q${p(88, 119)} ${p(82, 113)}Q${p(118, 104)} ${p(118, 66)}Q${p(128, 60)} ${p(142, 52)}Z`} fill={breast} />
      <Path d={`M${p(107, 52)}Q${p(106, 33)} ${p(126, 33)}Q${p(143, 34)} ${p(146, 50)}Q${p(126, 42)} ${p(107, 52)}Z`} fill={cap} />
      {mark === 'face' && <Path d={`M${p(146, 48)}Q${p(130, 42)} ${p(124, 58)}Q${p(122, 74)} ${p(140, 80)}Z`} fill={breast} />}
      {(mark === 'mask' || mark === 'tie') && <Path d={`M${p(114, 54)}Q${p(128, 44)} ${p(145, 54)}Q${p(140, 70)} ${p(122, 68)}Z`} fill="#fbfbf6" />}{mark === 'mask' && <Path d={`M${p(110, 53)}L${p(145, 53)}`} stroke="#1f3550" strokeW={3.5} />}
      {mark === 'tie' && <Path d={`M${p(140, 66)}Q${p(138, 100)} ${p(112, 116)}`} stroke="#1f2427" strokeW={8} />}{mark === 'bib' && <Path d={`M${p(146, 56)}Q${p(130, 62)} ${p(132, 80)}Q${p(146, 80)} ${p(146, 56)}Z`} fill="#26221f" />}
      {mark === 'half' && <Path d={`M${p(146, 48)}Q${p(152, 80)} ${p(120, 84)}L${p(104, 54)}Z`} fill={back} />}{mark === 'neck' && <Path d={`M${p(110, 64)}q${r(8)} ${r(8)} ${r(16)} ${r(4)}`} stroke="#fbfbf6" strokeW={6} />}
      <Path d={`M${p(112, 72)}Q${p(92, 60)} ${p(76, 80)}Q${p(58, 100)} ${p(48, 108)}Q${p(92, 116)} ${p(112, 72)}Z`} fill={wing} />{mark === 'bar' && <Path d={`M${p(104, 84)}L${p(72, 101)}`} stroke="#f2c42f" strokeW={7} />}{mark === 'half' && <Path d={`M${p(106, 76)}Q${p(92, 72)} ${p(80, 84)}`} stroke="#f6f6f2" strokeW={8} />}
      <Path d={`M${p(145, 47)}L${p(mark === 'neck' ? 158 : 162, 54)}L${p(145, 57)}Z`} fill={beak} /><Circle {...at(133, 49)} r={r(3.4)} fill={back === '#26282b' ? '#f0a52b' : '#15181a'} /><Circle {...at(133.6, 48.6)} r={r(1.8)} fill="#15181a" />
    </Draw>
  )
}

export default function GardenBirds() {
  const counts = useRecords('./counts', { sort: '-on' })
  const [n, setN] = useSaved('n', {})
  const [began, setBegan] = useSaved('began', 0)
  const t = useNow(1000), live = began > 0, left = live ? Math.max(0, 3600 - (t - began) / 1000) : 3600, last = counts[0], best = name => Math.max(0, ...counts.map(c => c.n[name] ?? 0)), sum = o => Object.values(o).reduce((a, b) => a + b, 0)
  const tap = (name, d = 1) => { if (!live) setBegan(t); setN({ ...n, [name]: Math.max(0, (n[name] ?? 0) + d) }) }
  const stop = () => { if (sum(n)) counts.add({ on: today(), mins: Math.max(1, Math.round((3600 - left) / 60)), n }); setN({}); setBegan(0) }
  const cols = screen.narrow ? 2 : 4, bw = screen.narrow ? (screen.width - 40) / 2 : Math.min(270, (screen.width - 100) / 4), news = Object.keys(n).filter(k => n[k] > best(k) && counts.length)
  return (
    <Col w="fill" minH={screen.height} align="center" justify="between" gap={18} pad={screen.narrow ? [14, 20] : [48, 34]}>
      <Row w="fill" maxW={1100} gap={16} align="end">
        <Col grow gap={2}><Text size={screen.narrow ? 34 : 54} weight={400} leading={1.05} track={-1}>{live ? `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}` : 'One hour at the window'}</Text>
          <Text color="muted">{live ? left ? `${sum(n)} birds so far. ${news.length ? `Most ever: ${news.join(', ').toLowerCase()}.` : 'Count the most you see at one time.'}` : 'The hour is over. Write it down.' : 'Tap a bird when it lands. Count the most you see at one time.'}</Text></Col>
        {live && <Row gap={8}><Button kind="quiet" onPress={() => { setN({}); setBegan(0) }}>Drop it</Button><Button kind="primary" onPress={stop}>Write it down</Button></Row>}
      </Row>
      <Grid cols={cols} gap={[0, screen.narrow ? 14 : 12]} w={bw * cols}>
        {BIRDS.map(b => { const k = n[b[0]] ?? 0
          return (
            <Col key={b[0]} align="center" gap={0}>
              <Stack w={bw} h={bw * 0.72} align="center" justify="center" onPress={() => tap(b[0])} label={`One more ${b[0].toLowerCase()}`} hover={{ opacity: 0.8 }}><Bird b={b} w={bw * 0.94} h={bw * 0.7} />{k > 0 && <Row x={12} y={6} gap={2}><Text size={screen.narrow ? 34 : 44} weight={600} leading={1}>{k}</Text></Row>}</Stack>
              <Row w="fill" justify="center" gap={6}><Text weight={600}>{b[0]}</Text>{k > 0 && <Icon name="minus" size={18} color="muted" label={`One ${b[0].toLowerCase()} less`} onPress={() => tap(b[0], -1)} />}</Row><Text size="sm" italic color="muted" align="center">{b[1]}</Text>
            </Col>
          )
        })}
      </Grid>
      <Col w="fill" maxW={1100} gap={0}>
        {counts.slice(0, 3).map(c => { const top = Object.entries(c.n).sort((a, b) => b[1] - a[1]).filter(([, v]) => v)
          return <Row key={c.id} w="fill" minH={44} gap={18} border="line" borders="t"><Text weight={600} w={screen.narrow ? 104 : 130}>{say(c.on)}</Text><Text w={76}>{sum(c.n)} birds</Text><Text grow lines={1} color="muted">{top.map(([k, v]) => `${v} ${k.toLowerCase()}`).join(', ')}</Text><Button size="sm" kind="quiet" icon="trash" label={`Remove ${say(c.on)}`} onPress={() => counts.remove(c.id)} /></Row> })}
        {!last && <Text color="muted">No hour written down yet.</Text>}
      </Col>
    </Col>
  )
}
