export const page = { title: 'Paper chain', icon: 'link', about: 'One link for each day to go, and one to tear off today', style: {
  dark: false, colors: { bg: '#fff4ee', surface: '#ffffff', raised: '#ffe2d6', line: '#f1c3b2', text: '#33181c', muted: '#87605f', accent: '#d92b3a', onAccent: '#ffffff' },
  fonts: { body: 'rounded', title: 'rounded' }, sizes: { xs: 12, sm: 14, md: 16, lg: 20, xl: 28 }, radius: { control: 999, card: 20 } } }
const PAPER = ['#d92b3a', '#f4a62a', '#1f8a78', '#f27aa0', '#2c5aa8', '#f6d14a']
export const samples = { './chains': [{ name: 'New Year at the lake', day: today(8), torn: today(-1), from: today(-22) }, { name: 'Ines comes home', day: today(31), torn: today(), from: today(-29) }, { name: 'The marathon', day: today(74), torn: today(-1), from: today(-46) }] }

const MONTHS = 'January February March April May June July August September October November December'.split(' '), DAYS = 'Sunday Monday Tuesday Wednesday Thursday Friday Saturday'.split(' '), nice = d => `${DAYS[new Date(Date.parse(d)).getUTCDay()]} ${+d.slice(8)} ${MONTHS[+d.slice(5, 7) - 1]}`
const days = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)
const read = t => { const now0 = today(), m = t.trim().match(/^(\d{1,2})\s+([A-Za-z]{3})[a-z]*(?:\s+(\d{4}))?$/), k = m && MONTHS.findIndex(x => x.slice(0, 3).toLowerCase() === m[2].toLowerCase()); if (!m || k < 0) return null; let d = new Date(Date.UTC(+(m[3] ?? now0.slice(0, 4)), k, +m[1])); if (d.getUTCDate() !== +m[1]) return null; if (!m[3] && d.toISOString().slice(0, 10) <= now0) d = new Date(Date.UTC(+now0.slice(0, 4) + 1, k, +m[1])); const s = d.toISOString().slice(0, 10); return s > now0 ? s : null }

export default function PaperChain() {
  const n = screen.narrow, chains = useRecords('./chains', { sort: 'day' }), t = today()
  const [open, setOpen] = useSaved('open', 's1')
  const [draft, setDraft] = useState(null)
  const c = chains.get(open) ?? chains[0], left = c ? Math.max(0, days(t, c.day)) : 0, ripe = c && c.torn < t && left > 0, links = left + (ripe ? 1 : 0), shown = Math.min(links, n ? 60 : 110)
  const tear = () => { if (ripe) chains.put(c.id, { torn: t }) }, day = draft && read(draft.day), keep = () => { if (day && draft.name.trim()) { setOpen(chains.add({ name: draft.name.trim(), day, torn: t, from: t })); setDraft(null) } }
  const W = n ? screen.width : screen.width - 340, H = n ? 470 : screen.height
  // The chain hangs in swags from side to side. Fewer days make larger links.
  const sheet = () => {
    const M = n ? 12 : 34; let rx = n ? 58 : 112, step, rowH, wide, rows
    for (; rx > 8; rx -= 1) { step = rx * 1.42; rowH = rx * 2.25; wide = W - 2 * (M + rowH / 2 + rx * 0.72); rows = Math.floor((H - 2 * M - rx * 1.7) / rowH) + 1; if (wide > rx && shown * step <= rows * wide + (rows - 1) * Math.PI * rowH / 2 + step) break }
    const R = rowH / 2, turn = Math.PI * R, sag = rx * 0.45, used = Math.ceil(shown * step / (wide + turn)), top = Math.max(M + rx, (H - (used - 1) * rowH) / 2 - (n ? 0 : 20))
    // One line runs across, round and back, and a link stands at every step along it, turned the way the line goes.
    const at = i => { const d = i * step + rx * 0.2, k = Math.floor(d / (wide + turn)), q = d - k * (wide + turn), way = k % 2 ? -1 : 1, x0 = way > 0 ? M + R + rx * 0.72 : W - M - R - rx * 0.72, y0 = top + k * rowH; if (q < wide) return { x: x0 + way * q, y: y0 + sag * Math.sin(q / wide * Math.PI), a: Math.atan2(sag * Math.PI / wide * Math.cos(q / wide * Math.PI), way) }; const g = (q - wide) / R; return { x: x0 + way * (wide + Math.sin(g) * R), y: y0 + R - Math.cos(g) * R, a: way > 0 ? g : Math.PI - g } }
    const arc = (p, from, to) => { const s = [], m = Math.max(6, Math.round((to - from) / 12)), ry = rx * 0.7; for (let q = 0; q <= m; q++) { const g = (from + (to - from) * q / m) * Math.PI / 180, ex = Math.cos(g) * rx, ey = Math.sin(g) * ry, x = p.x + ex * Math.cos(p.a) - ey * Math.sin(p.a), y = p.y + ex * Math.sin(p.a) + ey * Math.cos(p.a); s.push(`${q ? 'L' : 'M'}${x.toFixed(1)} ${y.toFixed(1)}`) } return s.join('') }
    // Links hang from the last day back to today, so that the loose end is the one to tear.
    const thick = rx * 0.34, ry = rx * 0.7, pts = Array.from({ length: shown }, (_, i) => at(i)), ink = i => PAPER[(shown - 1 - i) % PAPER.length]
    const strap = (d, i, w = thick) => <><Path d={d} stroke="#33181c" strokeW={w + 2.4} cap="butt" opacity={0.16} /><Path d={d} stroke={ink(i)} strokeW={w} cap="butt" /></>
    return (
      <>
        {pts.map((p, i) => <Fragment key={i}>{strap(arc(p, 0, 360) + 'Z', i)}
          <Path d={arc({ ...p, y: p.y - thick * 0.2 }, 200, 340)} stroke="#ffffff" strokeW={thick * 0.18} opacity={0.35} cap="butt" />
          {i > 0 && <Path d={arc(pts[i - 1], 14, 72)} stroke={ink(i - 1)} strokeW={thick} cap="butt" />}</Fragment>)}
        {ripe && pts.length > 0 && (() => { const p = pts.at(-1), q = pts.at(-2) ?? p; return <><Path d={`M${p.x - 4} ${p.y - ry - thick * 0.7}l5 ${thick * 0.45}l-6 ${thick * 0.4}l5 ${thick * 0.5}`} stroke="#ffffff" strokeW={2.5} /><Label x={p.x + (p.x - q.x) * 0.14} y={p.y + (p.y - q.y) * 0.14} anchor="center" base="middle" size={Math.max(12, rx * 0.29)} weight={700}>{rx > 22 ? 'Today' : ''}</Label></> })()}
      </>)
  }
  const Side = n ? Col : Row
  return (
    <Side w="fill" minH={screen.height} gap={0} align="stretch">
      {n && <Col pad={[20, 18, 0, 18]} gap={0}><Text size={21} weight={600}>{c?.name ?? 'No chain yet'}</Text><Text size={54} weight={700} leading={1.05} track={-2} color="accent">{left ? `${left} ${left === 1 ? 'day' : 'days'}` : 'Today'}</Text></Col>}
      <Draw w={W} h={H} label={ripe ? 'Tear off today’s link' : `${left} links left`} cursor={ripe ? 'pointer' : undefined} onPress={tear}>{sheet()}</Draw>
      <Col w={n ? 'fill' : 340} pad={n ? [6, 18, 28, 18] : [48, 44, 40, 0]} gap={22} justify="between">
        {!n && <Col gap={4}><Text size="xl" weight={600} leading={1.2}>{c?.name ?? 'No chain yet'}</Text><Text size={left > 99 ? 120 : 150} weight={700} leading={0.95} track={-7} color="accent">{left}</Text><Text size="lg">{left === 1 ? 'day' : 'days'} to go</Text></Col>}
        {c && <Col gap={12}><Text color="muted">{nice(c.day)}</Text>{left === 0 ? <Text size="lg" weight={700}>The day is here.</Text> : <Button kind="primary" size="lg" wide off={!ripe} onPress={tear}>{ripe ? 'Tear off today' : 'Torn off for today'}</Button>}</Col>}
        <Col gap={0}>
          {chains.map(x => { const on = x.id === c?.id, k = days(t, x.day); return <Row key={x.id} w="fill" minH={52} gap={12} border="line" borders="t" onPress={() => setOpen(x.id)} label={x.name}><Text w={44} size="xl" weight={700} color={on ? 'accent' : 'text'}>{Math.max(0, k)}</Text><Text grow weight={on ? 700 : 400} lines={2}>{x.name}</Text>{on && <Icon name="trash" size={16} color="muted" label={`Remove ${x.name}`} onPress={() => chains.remove(x.id)} />}</Row> })}
          {draft ? <Col gap={8} pad={[12, 0, 0, 0]} border="line" borders="t"><Input focus placeholder="What are you waiting for?" value={draft.name} onChange={name => setDraft({ ...draft, name })} /><Input placeholder="8 March" label="Day" value={draft.day} onChange={v => setDraft({ ...draft, day: v })} onEnter={keep} /><Row gap={8}><Button kind="primary" off={!day || !draft.name.trim()} onPress={keep}>{day ? `Fold ${days(t, day)} links` : 'Fold it'}</Button><Button kind="quiet" onPress={() => setDraft(null)}>Never mind</Button></Row></Col>
            : <Row w="fill" h={52} gap={12} border="line" borders="t" onPress={() => setDraft({ name: '', day: '' })} label="Another chain"><Icon name="plus" size={20} color="accent" /><Text weight={600}>Another chain</Text></Row>}
        </Col>
      </Col>
    </Side>
  )
}
