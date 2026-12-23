export const page = { title: 'League race', icon: 'trending-up', about: 'The table as it moved, round by round' }
const TEAMS = ['Ashdown', 'Bellwater', 'Corran', 'Dunmore', 'Eastfold', 'Fenwick']
// Everyone meets everyone twice: the circle method, then the same again away.
const HALF = Array.from({ length: 5 }, (_, r) => { const l = [0, ...Array.from({ length: 5 }, (_, i) => (i + r) % 5 + 1)]; return [0, 1, 2].map(i => (r + i) % 2 ? [l[i], l[5 - i]] : [l[5 - i], l[i]]) })
const FIX = [...HALF, ...HALF.map(r => r.map(([a, b]) => [b, a]))]
const START = [[[1, 2], [0, 0], [3, 1]], [[2, 2], [1, 0], [0, 1]], [[1, 1], [2, 0], [2, 3]], [[0, 2], [1, 1], [4, 1]], [[2, 1], [0, 3], [1, 1]], [[1, 0], [2, 2], [0, 2]]]
const tableAfter = (scores, n) => {
  const t = TEAMS.map((_, i) => ({ i, p: 0, w: 0, d: 0, l: 0, f: 0, a: 0, pts: 0 }))
  FIX.slice(0, n).forEach((round, r) => round.forEach(([a, b], g) => { const s = scores[r]?.[g]; if (!s) return; [[a, s[0], s[1]], [b, s[1], s[0]]].forEach(([k, f, x]) => { const m = t[k]; m.p++; m.f += f; m.a += x; if (f > x) { m.w++; m.pts += 3 } else if (f === x) { m.d++; m.pts++ } else m.l++ }) }))
  return t.sort((a, b) => b.pts - a.pts || (b.f - b.a) - (a.f - a.a) || b.f - a.f || a.i - b.i)
}

export default function LeagueRace() {
  const [names, setNames] = useSaved('names', TEAMS)
  const [scores, setScores] = useSaved('scores', START)
  const [round, setRound] = useState(6)
  const [who, setWho] = useSaved('who', 4)
  const small = screen.narrow, played = scores.reduce((a, r, i) => (r?.some(Boolean) ? i + 1 : a), 0), tables = Array.from({ length: 11 }, (_, n) => tableAfter(scores, n)), last = tables[played], W = small ? screen.width - 32 : 660, H = small ? 260 : 400, left = 26, right = small ? 86 : 124
  const X = n => left + n * (W - left - right) / 10, Y = p => 24 + p * (H - 58) / 5, me = last.find(t => t.i === who), place = last.indexOf(me) + 1
  const put = (g, k, d) => { const s = scores[round]?.[g] ?? [0, 0], next = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map(r => (r === round ? [0, 1, 2].map(j => (j === g ? s.map((v, q) => (q === k ? Math.max(0, v + d) : v)) : scores[r]?.[j] ?? null)) : scores[r] ?? null)); setScores(next) }
  const togo = 10 - me.p, need = last[place === 1 ? 1 : 0], best = me.pts + togo * 3
  const say = togo === 0 ? `Finished ${place === 1 ? 'as champions' : `in place ${place}`}.` : place === 1 ? `${me.pts - need.pts} ahead of ${names[need.i]} with ${togo} to play.` : best < need.pts ? `Can no longer catch ${names[need.i]}.` : `${need.pts - me.pts} behind ${names[need.i]} with ${togo} to play.`
  const race = (
    <Draw w={W} h={H} label="Places after every round. Tap a round" cursor="pointer" onPress={e => { const x = e.x / e.w * W; if (x > W - right + 8) { const p = Math.round((e.y / e.h * H - 24) / (H - 58) * 5); if (last[p]) setWho(last[p].i) } else setRound(Math.max(0, Math.min(9, Math.round((x - left) / (W - left - right) * 10) - 1))) }}>
      <Rect x={X(round + 1) - (X(1) - X(0)) / 2} y={0} w={X(1) - X(0)} h={H} fill="raised" />
      {[0, 1, 2, 3, 4, 5].map(p => <Label key={p} x={4} y={Y(p)} base="middle" size={13} color="muted">{p + 1}</Label>)}
      {TEAMS.map((_, i) => i).sort((a, b) => (a === who) - (b === who)).map(i => { const at = Array.from({ length: played }, (_, n) => [X(n + 1), Y(tables[n + 1].findIndex(t => t.i === i))]), on = i === who, d = at.map(([x, y], k) => (k ? `C${(x + at[k - 1][0]) / 2} ${at[k - 1][1]} ${(x + at[k - 1][0]) / 2} ${y} ${x} ${y}` : `M${x} ${y}`)).join(''); return <Fragment key={i}>
        {at.length > 0 && <Path d={d} stroke={on ? 'accent' : 'muted'} strokeW={on ? 6 : 2.5} opacity={on ? 1 : 0.45} />}
        {at.map(([x, y], k) => <Circle key={k} cx={x} cy={y} r={on ? 7 : 4} fill={on ? 'accent' : 'muted'} />)}
        {at.length > 0 && <Label x={W - right + 14} y={at.at(-1)[1]} base="middle" size={small ? 14 : 17} weight={on ? 700 : 400} color={on ? 'text' : 'muted'}>{names[i].slice(0, 12)}</Label>}</Fragment> })}
      {Array.from({ length: 10 }, (_, n) => <Label key={n} x={X(n + 1)} y={H - 8} anchor="center" size={12} weight={n === round ? 700 : 400} color={n === round ? 'text' : 'muted'}>{n + 1}</Label>)}
    </Draw>
  )
  const Two = small ? Col : Row
  return (
    <Col w="fill" minH={screen.height} justify="center" gap={small ? 24 : 40} pad={small ? [16, 20] : [56, 36]}>
      <Row w="fill" gap={small ? 14 : 26} align="end"><Text size={small ? 84 : 140} weight={700} leading={0.9} track={-5}>{place}</Text><Col grow gap={0} pad={[0, small ? 2 : 10]}><Entry value={names[who]} onChange={v => setNames(names.map((n, k) => (k === who ? v : n)))} label="Team name" size={small ? 24 : 34} weight={600} h={small ? 34 : 46} /><Text color="muted">{say}</Text></Col></Row>
      <Two w="fill" gap={small ? 26 : 56} align="start">
        {race}
        <Col grow={!small} gap={0} w={small ? 'fill' : undefined}>
          <Row w="fill" pad={[0, 0, 10, 0]}><Text weight={600} size="lg" grow>Round {round + 1}</Text>{scores[round] && <Button size="sm" kind="quiet" onPress={() => setScores(scores.map((s, i) => (i === round ? null : s)))}>Not played</Button>}</Row>
          {FIX[round].map(([a, b], g) => { const s = scores[round]?.[g]; return <Col key={g} gap={4} border="line" borders="t" pad={[0, 10]}>{[a, b].map((t, k) => <Row key={t} w="fill" h={34} gap={6}><Text grow lines={1} weight={s && s[k] > s[1 - k] ? 700 : 400} onPress={() => setWho(t)}>{names[t]}</Text><Button size="sm" kind="quiet" icon="minus" label={`One less for ${names[t]}`} onPress={() => put(g, k, -1)} /><Text w={24} align="center" size="lg" weight={600}>{s ? s[k] : '–'}</Text><Button size="sm" kind="quiet" icon="plus" label={`Goal for ${names[t]}`} onPress={() => put(g, k, 1)} /></Row>)}</Col> })}
        </Col>
      </Two>
      <Grid cols={small ? 2 : 6} gap={small ? [20, 10] : 20}>{last.map((t, i) => <Col key={t.i} gap={2} border={t.i === who ? 'accent' : 'line'} borderW={t.i === who ? 3 : 1} borders="t" pad={[0, 10]} onPress={() => setWho(t.i)} label={names[t.i]}><Text size="sm" color="muted" lines={1}>{i + 1}. {names[t.i]}</Text><Text size={26} weight={700} leading={1.1}>{t.pts}</Text><Text size="sm" color="muted">{`${t.w} won, ${t.d} drawn, ${t.f - t.a >= 0 ? '+' : '−'}${Math.abs(t.f - t.a)}`}</Text></Col>)}</Grid>
    </Col>
  )
}
