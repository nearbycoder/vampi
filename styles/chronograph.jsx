// The dial of a good watch: matt slate, fine ticks, small dials in the large one, hands that glow pale green.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Watch dial', about: 'Matt slate, fine ticks and hands that glow pale green', dark: true, tags: ['dark', 'elegant', 'cold', 'geometric'],
  colors: { bg: '#20272c', surface: '#2a3238', raised: '#38424a', line: '#50606a', text: '#f3f6f3', muted: '#b1bec3', accent: '#c8f2bd', onAccent: '#13221a', good: '#a4e6b0', warn: '#f5c878', bad: '#ffbaac' },
  fonts: { body: 'sans', title: 'geo' }, sizes: { xs: 11, sm: 13, md: 14, lg: 17, xl: 24, title: 34, hero: 54 }, weights: { title: 400, label: 500 },
  radius: { control: 99, card: 12, pill: 99 }, control: { h: 36, touch: 46, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  chart: ['accent', '#ff8b5c', '#9fc4d6', '#f5c878', '#f3f6f3', '#7f929c'], motion: 'smooth',
}
const SIDE = { dark: true, colors: { bg: '#0f1316', surface: '#1a1e21', raised: '#262a2c', line: '#535758', text: '#f3f6f3', muted: '#c1c4c2', accent: '#c8f2bd', onAccent: '#13221a', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const tick = (c, r, a, l) => { const t = a * Math.PI / 180, x = Math.cos(t), y = Math.sin(t); return `M${(c + r * x).toFixed(1)} ${(c + r * y).toFixed(1)}L${(c + (r - l) * x).toFixed(1)} ${(c + (r - l) * y).toFixed(1)}` }
const ticks = (c, r, n, l, skip) => Array.from({ length: n }, (_, i) => skip && i % skip === 0 ? '' : tick(c, r, i * 360 / n, l)).join('')
// A hand: long point, short tail. `a` in degrees, 0 is up.
const hand = (c, r, a, t) => { const q = (a - 90) * Math.PI / 180, x = Math.cos(q), y = Math.sin(q); return `M${c + r * x} ${c + r * y}L${c + t * y} ${c - t * x}L${c - r * 0.2 * x} ${c - r * 0.2 * y}L${c - t * y} ${c + t * x}Z` }
const Dial = ({ s, a, icon }) => { const c = s / 2; return <Stack w={s} h={s} align="center"><Draw w={s} h={s}><Circle cx={c} cy={c} r={c - 1} fill={{ stops: ['#2a3238', ['#1a2024', 0.8], '#151a1e'], round: true }} stroke="#6d7f8a" strokeW={1.5} /><Path d={ticks(c, c - 6, 60, 4, 5)} stroke="#8d9da5" strokeW={0.8} /><Path d={ticks(c, c - 6, 12, 9)} stroke="#f3f6f3" strokeW={1.8} />{[0.62, 0.42].map(k => <Circle key={k} cx={c} cy={c} r={c * k} stroke="#ffffff" strokeW={0.5} opacity={0.12} />)}<Path d={hand(c, c * 0.74, a, 3.4)} fill="#c8f2bd" /><Path d={hand(c, c * 0.5, a * 0.4 + 200, 3.8)} fill="#f3f6f3" /><Circle cx={c} cy={c} r={4.5} fill="#ff8b5c" /></Draw>{icon && <Col x={c - 12} y={s * 0.22} w={24}><Icon name={icon} size={24} color="#f3f6f3" /></Col>}</Stack> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), s = Math.min(160, each - 8), AT = [140, 128, 215, 112, 236, 160]
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[18, 26]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} align="center" gap={12} hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Dial s={s} a={AT[i]} icon={p.icon ?? 'file'} /><Text weight={500} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
// The edge of a very large dial rises behind the words.
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 52, w = Math.min(1000, screen.width - 2 * pad), W = screen.width, R = Math.max(W * 0.62, 420), H = phone ? 300 : 420, arc = (n, l, r, skip) => Array.from({ length: n }, (_, i) => { if (skip && i % skip === 0) return ''; const a = (180 + i * 180 / n) * Math.PI / 180, x = Math.cos(a), y = Math.sin(a); return `M${(W / 2 + r * x).toFixed(1)} ${(R + 16 + r * y).toFixed(1)}L${(W / 2 + (r - l) * x).toFixed(1)} ${(R + 16 + (r - l) * y).toFixed(1)}` }).join('')
  return <Stack w="fill"><Draw w={W} h={H}><Path d={arc(240, 9, R, 5)} stroke="#8d9da5" strokeW={1} /><Path d={arc(48, 18, R, 4)} stroke="#f3f6f3" strokeW={1.6} /><Path d={arc(12, 30, R)} stroke="#c8f2bd" strokeW={5} />{[60, 70, 80, 90, 100, 120, 140].map((n, i) => { if (i % 4 === 1 || i === 5) return null; const a = (225 + i * 15 - 0.001) * Math.PI / 180, r = R - (phone ? 44 : 52); return <Label key={n} x={W / 2 + r * Math.cos(a)} y={R + 16 + r * Math.sin(a)} anchor="center" base="middle" size={phone ? 12 : 16} color="#aebbc0">{`${n}`}</Label> })}</Draw><Col w="fill" align="center" pad={[phone ? 104 : 142, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 54}><Col w="fill" gap={24} align="center"><Text size={phone ? 32 : 'hero'} font="title" weight={300} leading={1.1} align="center">What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
