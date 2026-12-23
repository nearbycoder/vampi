// A round green screen: a beam goes about, and what it passes stays bright for a while.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Radar', about: 'A round green screen with a turning beam and bright marks', dark: true, tags: ['dark', 'science', 'computer', 'travel'],
  colors: { bg: '#04140c', surface: '#092117', raised: '#123626', line: '#1f5a40', text: '#d5ffe4', muted: '#86c7a0', accent: '#4dff97', onAccent: '#03170c', good: '#4dff97', warn: '#f2e05c', bad: '#ff9c86' },
  fonts: { body: 'mono', title: 'terminal' }, sizes: { xs: 11, sm: 12, md: 13, lg: 17, xl: 25, title: 40, hero: 68 }, weights: { title: 400, label: 500 },
  radius: { control: 4, card: 6, pill: 99 }, control: { h: 35, touch: 46, pad: 15 }, card: { bg: 'surface', border: 'line', pad: 17, shadow: null },
  chart: ['accent', '#f2e05c', '#5fd0ff', '#ff9c86', '#b6ffcf', '#2f9a62'], motion: 'none',
}
const at = (c, r, a) => [c + r * Math.cos(a * Math.PI / 180), c + r * Math.sin(a * Math.PI / 180)]
// Rings, a cross, ticks of degrees, and the light that the beam leaves behind it.
const Scope = ({ s, beam = -22 }) => { const c = s / 2, R = c - 2, p = (r, a) => at(c, r, a).map(v => v.toFixed(1)).join(' '); return <Draw w={s} h={s}><Circle cx={c} cy={c} r={R} fill={{ stops: ['#0d3a26', '#06190f'], round: true }} stroke="#4dff97" strokeW={1.5} />{Array.from({ length: 14 }, (_, i) => <Path key={i} d={`M${c} ${c}L${p(R, beam - i * 6)}A${R} ${R} 0 0 0 ${p(R, beam - i * 6 - 6.3)}Z`} fill="#4dff97" opacity={0.34 * (1 - i / 14) ** 1.6} />)}<Path d={[0.25, 0.5, 0.75].map(k => `M${c - R * k} ${c}a${R * k} ${R * k} 0 1 0 ${2 * R * k} 0a${R * k} ${R * k} 0 1 0 ${-2 * R * k} 0`).join('') + `M${c - R} ${c}H${c + R}M${c} ${c - R}V${c + R}`} stroke="#2f9a62" strokeW={0.9} /><Path d={Array.from({ length: 72 }, (_, i) => `M${p(R, i * 5)}L${p(R - (i % 6 ? 5 : 11), i * 5)}`).join('')} stroke="#4dff97" strokeW={1} /><Path d={`M${c} ${c}L${p(R, beam)}`} stroke="#c9ffdd" strokeW={2} /></Draw> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill"><Text font="terminal" size={22} leading={1} color="accent" grow>{title}</Text>{action}</Row>{children}</Col> }
const AT = [[0.36, -118], [0.66, -62], [0.62, 172], [0.7, 32], [0.48, 100], [0.8, 122]]
// The pages are marks on the screen, each with its name beside it. On a phone they are a list under it.
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const s = Math.min(w, 560), c = s / 2, list = pages.slice(0, 6), small = s < 480
  return <HomeSection title="Pages"><Col w="fill" gap={16} align="center"><Stack w={s} h={s}><Scope s={s} />{list.map((p, i) => { const [x, y] = at(c, AT[i][0] * c, AT[i][1]); return <Row key={p.id} x={Math.max(4, Math.min(s - (small ? 40 : 172), x - 14))} y={y - 16} w={small ? 32 : 168} h={32} gap={9} radius={4} hover={{ bg: '#4dff9733' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={30} h={30} radius={15} bg="#4dff97" align="center" justify="center" shadow={{ x: 0, y: 0, blur: 14, color: '#4dff97aa' }}><Icon name={p.icon ?? 'file'} size={16} color="#03170c" stroke={2.2} /></Stack>{!small && <Text size="sm" weight={600} lines={1} grow color="#e6fff0">{p.title}</Text>}</Row> })}</Stack>{small && <Col w="fill" gap={0}>{list.map(p => <Row key={p.id} w="fill" minH={46} gap={12} border="line" borders="b" label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Icon name={p.icon ?? 'file'} size={17} color="accent" /><Text lines={1} grow>{p.title}</Text></Row>)}</Col>}</Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 26 : 48, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 48}><Col w="fill" gap={18}><Text size={phone ? 41 : 'hero'} font="title" leading={1} color="accent">What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
