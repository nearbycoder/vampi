export const page = { title: 'Retry herd', icon: 'repeat', about: 'What happens when everyone tries again at once', style: {
  dark: false, colors: { bg: '#e6e2f5', surface: '#f4f1fc', raised: '#d6cff0', line: '#b8aee0', text: '#1e1446', muted: '#5f5488', accent: '#4b2ad1', onAccent: '#ffffff', bad: '#d4400f' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 13, md: 15, lg: 18, xl: 24, title: 32, hero: 60 }, radius: { control: 16, card: 0 } } }
const KIND = { None: 'Everyone waits the same time, so they all come back together.', Half: 'Half of the wait is certain, half is chance.', Full: 'Any moment between now and the wait. The herd spreads out most.', Stepping: 'Each wait is drawn from the last one, up to three times as long.' }
const FIRST = { wait: 200, grow: 2, cap: 5000, tries: 7, kind: 'None', herd: 60, down: 2500 }, time = v => v >= 1000 ? `${+(v / 1000).toFixed(v < 10000 ? 1 : 0)} s` : `${Math.round(v)} ms`
// Every caller fails near the start, waits, and tries again until the server is back or it gives up.
function run(o, seed) {
  let s = (seed * 7919 + 3) % 2147483647; const r = () => (s = s * 16807 % 2147483647) / 2147483647; r(); r()
  return Array.from({ length: o.herd }, () => { let t = r() * 60, last = o.wait; const calls = [t]
    for (let k = 0; k < o.tries && t < o.down; k++) { const top = Math.min(o.cap, o.wait * o.grow ** k), w = o.kind === 'Full' ? r() * top : o.kind === 'Half' ? top / 2 + r() * top / 2 : o.kind === 'Stepping' ? Math.min(o.cap, o.wait + r() * (last * 3 - o.wait)) : top; last = w; t += w; calls.push(t) } return { calls, ok: t >= o.down, end: t } }).sort((a, b) => a.end - b.end)
}
const js = o => { const top = `Math.min(${o.cap}, ${o.wait} * ${o.grow} ** n)`, w = o.kind === 'None' ? top : o.kind === 'Full' ? `Math.random() * ${top}` : o.kind === 'Half' ? `${top} * (0.5 + Math.random() / 2)` : `last = Math.min(${o.cap}, ${o.wait} + Math.random() * (last * 3 - ${o.wait}))`
  return `async function retry(call) {\n${o.kind === 'Stepping' ? `  let last = ${o.wait}\n` : ''}  for (let n = 0; ; n++) {\n    try { return await call() }\n    catch (error) {\n      if (n >= ${o.tries}) throw error\n      const wait = ${w}\n      await new Promise(done => setTimeout(done, wait))\n    }\n  }\n}` }

export default function RetryBackoff() {
  const n = screen.narrow
  const [o, setO] = useSaved('plan', FIRST)
  const [seed, setSeed] = useSaved('seed', 1)
  const [code, setCode] = useState(false)
  const set = f => setO({ ...o, ...f }), herd = useMemo(() => run(o, seed), [o, seed]), end = Math.max(o.down * 1.15, ...herd.map(c => c.end)) * 1.03, slot = end / (n ? 60 : 120), load = Array(n ? 61 : 121).fill(0); herd.forEach(c => c.calls.forEach(t => { load[Math.floor(t / slot)]++ }))
  // The busiest tenth of a second once the server is back: this is what may knock it over again.
  const later = herd.flatMap(c => c.calls.filter(t => t >= o.down)).sort((a, b) => a - b); let peak = 0, head = 0; later.forEach((t, i) => { while (t - later[head] > 100) head++; peak = Math.max(peak, i - head + 1) })
  const all = herd.reduce((a, c) => a + c.calls.length, 0), lost = herd.filter(c => !c.ok).length, share = Math.round(peak / o.herd * 100), last = Math.max(...herd.map(c => c.end)), H = n ? 330 : 400, LOAD = n ? 80 : 110
  const pull = e => set({ down: Math.max(100, Math.round(Math.min(0.97, e.x / e.w) * end / 50) * 50) })
  const Dial = ({ k, name, min, max, step, show }) => <Col w="fill" gap={2}><Row w="fill"><Text grow color="muted">{name}</Text><Text weight={600}>{show ? show(o[k]) : o[k]}</Text></Row><Slider label={name} value={o[k]} min={min} max={max} step={step} onChange={v => set({ [k]: v })} /></Col>
  return (
    <Col w="fill" minH={screen.height} gap={n ? 20 : 28} pad={n ? [0, 16] : [0, 36]}>
      <Row w="fill" pad={[n ? 16 : 48, 0]} gap={n ? 12 : 40} align="end" wrap={n}><Text w={n ? '100%' : undefined} grow={!n} size={n ? 28 : 42} weight={600} leading={1.08} track={-0.8}>{share >= 60 ? 'They all come back at once.' : share >= 30 ? 'They still come in waves.' : 'The herd is spread out.'}{lost ? ` ${lost} ${lost === 1 ? 'gives' : 'give'} up.` : ''}</Text>
        <Col w={n ? '100%' : 420} gap={10}><Row gap={8} wrap>{Object.keys(KIND).map(k => <Button key={k} size="sm" kind={k === o.kind ? 'primary' : 'outline'} onPress={() => set({ kind: k })}>{k === 'None' ? 'No chance' : k}</Button>)}</Row><Text color="muted" leading={1.45}>{KIND[o.kind]}</Text></Col></Row>
      <Draw w="fill" h={H + LOAD} label="Each line is one caller, each dot a try. Drag to say when the server is back" cursor="ew-resize" onDrag={pull} onPress={pull}>{({ w, h }) => { const X = t => t / end * w, step = (H - 30) / o.herd, R = Math.max(1.8, Math.min(5, step * 0.42)), Y = i => 26 + (i + 0.5) * step, dots = f => herd.map((c, i) => c.calls.map((t, k) => f(c, k) ? `M${(X(t) - R).toFixed(1)} ${Y(i).toFixed(1)}a${R} ${R} 0 1 0 ${2 * R} 0a${R} ${R} 0 1 0 ${-2 * R} 0` : '').join('')).join('') || 'M0 0', bw = X(slot), D = X(o.down)
        return <><Rect x={0} y={0} w={D} h={h} fill="raised" />{herd.map((c, i) => <Line key={i} x1={X(c.calls[0])} x2={X(c.end)} y1={Y(i)} y2={Y(i)} stroke={c.ok ? 'line' : 'bad'} strokeW={0.8} opacity={0.8} />)}
          <Path d={dots((c, k) => !(c.ok && k === c.calls.length - 1) && !(!c.ok && k === c.calls.length - 1))} fill="text" /><Path d={dots((c, k) => c.ok && k === c.calls.length - 1)} fill="accent" /><Path d={dots((c, k) => !c.ok && k === c.calls.length - 1)} fill="bad" />
          {load.map((v, i) => v > 0 && <Rect key={i} x={i * bw} y={h - Math.min(1, v / o.herd) * (LOAD - 16)} w={Math.max(1, bw - 1)} h={Math.min(1, v / o.herd) * (LOAD - 16)} fill={i * slot >= o.down ? 'accent' : 'text'} />)}<Rect x={0} y={h - 1} w={w} h={1} fill="text" />
          <Line x1={D} x2={D} y1={0} y2={h} stroke="accent" strokeW={3} /><Label x={D > w * 0.55 ? D - 10 : D + 10} y={17} anchor={D > w * 0.55 ? 'end' : 'start'} size={14} weight={600} color="accent">{`${n ? 'Back' : 'The server is back'} after ${time(o.down)}`}</Label></> }}</Draw>
      <Row w="fill" pad={[n ? 16 : 48, 0]} gap={n ? 24 : 56} align="start" wrap={n}>
        <Grid w={n ? '100%' : undefined} grow={!n} cols={n ? 1 : 2} gap={[36, 14]}><Dial k="wait" name="First wait" min={50} max={2000} step={50} show={time} /><Dial k="grow" name="Each wait grows by" min={1} max={4} step={0.25} show={v => `${v} times`} /><Dial k="cap" name="Never longer than" min={500} max={30000} step={500} show={time} /><Dial k="tries" name="Tries after the first" min={1} max={12} /><Dial k="herd" name="Callers" min={10} max={120} step={10} /><Row gap={8}><Button icon="refresh" onPress={() => setSeed(seed + 1)}>Other chances</Button><Button kind="quiet" onPress={() => setO(FIRST)}>Start again</Button></Row></Grid>
        <Col w={n ? '100%' : 420} gap={12}><Text leading={1.55}>{all} calls for {o.herd} callers. Once the server is back, the busiest tenth of a second brings {peak} calls, {share} % of the herd. {lost < o.herd ? `The last is served or gone after ${time(last)}.` : 'Nobody is served: allow more tries or longer waits.'}</Text>
          <Row gap={8}><Button size="sm" kind="outline" onPress={() => setCode(!code)}>{code ? 'Hide the code' : 'Show the code'}</Button><Button size="sm" kind="quiet" icon="copy" onPress={() => app.copy(js(o))}>Copy it</Button></Row>{code && <Text w="fill" mono size={12} leading={1.6} bg="surface">{js(o)}</Text>}</Col>
      </Row>
    </Col>
  )
}
