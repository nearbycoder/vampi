export const page = { title: 'Talking circle', icon: 'message', about: 'Who has the word, for how long, and who has hardly spoken' }
export const samples = { './members': [['Yasmin', 412], ['Gustav', 655], ['Olamide', 188], ['Pernille', 74], ['Arturo', 301], ['Shreya', 246], ['Dmitri', 22]].map(([name, secs], at) => ({ name, secs, at })) }
const clock = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`

export default function Circle1() {
  const members = useRecords('./members', { sort: 'at' }), small = screen.narrow
  const [talk, setTalk] = useSaved('talk', null)
  const [limit, setLimit] = useSaved('limit', 3)
  const [name, setName] = useState('')
  const t = useNow(talk ? 500 : 60000), turn = talk ? Math.max(0, (t - talk.since) / 1000) : 0, n = members.length
  const of = m => m.secs + (talk?.id === m.id ? turn : 0), total = members.reduce((s, m) => s + of(m), 0), fair = n ? total / n : 0, most = Math.max(60, fair * 1.6, ...members.map(of)), who = members.get(talk?.id)
  const quiet = [...members].filter(m => m !== who && of(m) < fair / 2).sort((a, b) => of(a) - of(b)), top = [...members].sort((a, b) => of(b) - of(a)).slice(0, 2), share = total ? Math.round(top.reduce((s, m) => s + of(m), 0) / total * 100) : 0
  const stop = () => { if (who) members.put(who.id, { secs: Math.round(who.secs + (now() - talk.since) / 1000) }); setTalk(null) }
  const give = m => { const same = who === m; stop(); if (!same) setTalk({ id: m.id, since: now() }) }
  const add = () => { if (!name.trim()) return; members.add({ name: name.trim(), secs: 0, at: (members.at(-1)?.at ?? 0) + 1 }); setName('') }
  useKey('space', () => (who ? stop() : quiet[0] && give(quiet[0])))
  const S = small ? screen.width - 24 : Math.min(720, screen.height - 60, screen.width - 440), c = S / 2, R = c - (small ? 62 : 84), r0 = R * .36, step = 360 / Math.max(1, n), over = turn > limit * 60
  const at = (deg, r) => [c + Math.cos((deg - 90) * Math.PI / 180) * r, c + Math.sin((deg - 90) * Math.PI / 180) * r].map(v => v.toFixed(1)).join(' ')
  const wedge = (i, r) => { const g = n > 1 ? 1.6 : .1, a = i * step - step / 2 + g, b = (i + 1) * step - step / 2 - g, big = b - a > 180 ? 1 : 0; return `M${at(a, r0)}L${at(a, r)}A${r} ${r} 0 ${big} 1 ${at(b, r)}L${at(b, r0)}A${r0} ${r0} 0 ${big} 0 ${at(a, r0)}Z` }
  const rad = m => r0 + 6 + (R - r0 - 6) * of(m) / most, press = e => { const x = e.x - c, y = e.y - c; if (!n) return; if (Math.hypot(x, y) < r0) { stop(); return } const m = members[Math.floor((((Math.atan2(y, x) * 180 / Math.PI + 90 + step / 2) % 360) + 360) % 360 / step) % n]; if (m) give(m) }
  const Frame = small ? Col : Row
  return (
    <Frame w="fill" minH={screen.height} align="center" justify="center" gap={small ? 14 : 56} pad={small ? [12, 16] : [40, 24]}>
      <Stack w={S} h={S}>
        <Draw w={S} h={S} onPress={press} label="The circle. Press a part to give that person the word, the middle for silence">
          {members.map((m, i) => <Path key={m.id} d={wedge(i, R)} fill="surface" />)}
          {members.map((m, i) => <Path key={m.id} d={wedge(i, rad(m))} fill={m === who ? (over ? 'bad' : 'accent') : quiet.includes(m) ? 'warn' : 'text'} opacity={m === who || quiet.includes(m) ? 1 : .75} />)}
          {total > 0 && <Circle cx={c} cy={c} r={r0 + 6 + (R - r0 - 6) * fair / most} stroke="muted" strokeW={1.5} dash={[3, 5]} />}
                  </Draw>
        {members.map((m, i) => { const a = (i * step - 90) * Math.PI / 180, x = Math.cos(a), y = Math.sin(a); const mid = Math.abs(x) < .3, w = mid ? 120 : c - Math.abs(x) * (R + 10); return <Col key={m.id} x={mid ? c + x * R - 60 : x > 0 ? S - w : 0} y={c + y * (R + 16) - 12} w={w} align={mid ? 'center' : x > 0 ? 'start' : 'end'}><Text size={small ? 13 : 16} weight={m === who ? 700 : 500} color={m === who ? 'text' : 'muted'} lines={1}>{m.name}</Text></Col> })}
        <Col x={c - r0} y={c - r0} w={r0 * 2} h={r0 * 2} align="center" justify="center" gap={0}><Text size={small ? 28 : 46} weight={600} leading={1.1} color={over ? 'bad' : 'text'}>{who ? clock(turn) : clock(total)}</Text><Text size={small ? 12 : 14} color="muted">{who ? 'this turn' : 'in all'}</Text></Col>
      </Stack>
      <Col w={small ? 'fill' : 330} gap={small ? 14 : 22}>
        <Col gap={4}><Text size={small ? 27 : 38} weight={600} leading={1.12}>{who ? (over ? `${who.name}, please finish` : `${who.name} has the word`) : n ? 'Nobody is speaking' : 'Who sits in the circle?'}</Text>
          <Text color="muted" leading={1.5}>{n < 2 || !total ? 'Press a name when somebody begins.' : quiet.length ? `${quiet.map(m => m.name).join(' and ')} ${quiet.length > 1 ? 'have' : 'has'} hardly spoken. ` : 'Everybody has had a fair part. '}{n > 2 && total > 0 && `${top.map(m => m.name).join(' and ')} had ${share}% of the time.`}</Text></Col>
        <Row gap={8} wrap>{(quiet.length ? quiet.slice(0, 2) : []).map(m => <Button key={m.id} size="lg" kind="primary" onPress={() => give(m)}>Ask {m.name}</Button>)}<Button size="lg" kind="outline" off={!who} onPress={stop}>Silence</Button></Row>
        <Row w="fill" gap={10}><Text grow color="muted">Longest turn, in minutes</Text><Stepper value={limit} min={1} max={20} onChange={setLimit} /></Row>
        <Col w="fill" gap={8}><Input w="fill" icon="plus" placeholder="Somebody joins" value={name} onChange={setName} onEnter={add} /><Row gap={8} wrap><Button h={small ? 44 : 36} off={!total} onPress={() => { setTalk(null); members.forEach(m => members.put(m.id, { secs: 0 })) }}>New meeting</Button>{who && <Button h={small ? 44 : 36} kind="quiet" onPress={() => { setTalk(null); members.remove(who.id) }}>{who.name} leaves</Button>}</Row></Col>
      </Col>
    </Frame>)
}
