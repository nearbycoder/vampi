// A sheet of drawings: thin ink, hatched shadows, parts with numbers and lines that lead to them.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection as Plain, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Patent drawing', about: 'Thin ink figures with hatched shadows and numbered parts', dark: false, tags: ['light', 'science', 'vintage', 'paper'],
  colors: { bg: '#fbfaf6', surface: '#fbfaf6', raised: '#ecebe4', line: '#8d8b84', text: '#17171a', muted: '#55545a', accent: '#17171a', onAccent: '#fbfaf6', good: '#25603f', warn: '#744d08', bad: '#9b2620' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 23, title: 32, hero: 46 }, weights: { title: 600, label: 600 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 36, touch: 46, pad: 17 }, card: { bg: 'bg', border: 'text', pad: 17, shadow: null },
  chart: ['accent', '#8d8b84', '#b8b5ab', '#55545a', '#9b2620', '#d6d3c8'], motion: 'none',
}
export function PageSheet({ w }) { return <Outlet w={w} h="fill" border="text" borderW={1.5} /> }
export function HomeSection({ title, ...p }) { return <Plain title={<Text font="serif" italic size="lg" color="text">{title}</Text>} {...p} /> }
const hatch = (x, y, w, h, s = 5) => Array.from({ length: Math.floor((w + h) / s) }, (_, i) => { const a = i * s, x1 = Math.min(a, w), y1 = Math.max(0, a - w), x2 = Math.max(0, a - h), y2 = Math.min(a, h); return `M${x + x1} ${y + y1}L${x + x2} ${y + y2}` }).join('')
const put = (x, y) => `${x.toFixed(1)} ${y.toFixed(1)}`, turn = (a, rx, ry, x = 50, y = 50) => put(x + rx * Math.cos(a * Math.PI / 180), y + ry * Math.sin(a * Math.PI / 180)), many = (from, to, by, f) => Array.from({ length: Math.floor((to - from) / by) + 1 }, (_, i) => f(from + i * by)).join('')
const HEX = [0, 60, 120, 180, 240, 300]
// Six bodies on a square of 100: a block, a drum, a nut, a cone, a wheel and a ball. Thick lines first, then the shadow.
const BODIES = [
  ['M18 34h48v48h-48ZM18 34l16 -16h48v48l-16 16M66 34l16 -16', many(0, 44, 4, i => `M66 ${38 + i}l16 -16`)],
  ['M18 26a32 10 0 1 0 64 0a32 10 0 1 0 -64 0M18 26V76a32 10 0 0 0 64 0V26M38 26a12 4 0 1 0 24 0a12 4 0 1 0 -24 0', many(8, 76, 6, a => `M${turn(a, 32, 10, 50, 26)}L${turn(a, 32, 10, 50, 76)}`)],
  [HEX.map((a, i) => (i ? 'L' : 'M') + turn(a, 38, 17, 50, 34)).join('') + 'Z' + [0, 60, 120, 180].map((a, i) => (i ? 'L' : 'M') + turn(a, 38, 17, 50, 66)).join('') + [0, 60, 120, 180].map(a => `M${turn(a, 38, 17, 50, 34)}V${66 + 17 * Math.sin(a * Math.PI / 180)}`).join('') + 'M33 34a17 7.5 0 1 0 34 0a17 7.5 0 1 0 -34 0', many(3, 29, 3, i => `M${put(69 + i * 0.633, 48.7 - i * 0.49)}v32`) + many(20, 160, 12, a => `M${turn(a, 17, 7.5, 50, 34)}V${put(34 - 7.5 * Math.sin(a * Math.PI / 180), 0).split(' ')[0]}`)],
  ['M50 10L16 76a34 11 0 0 0 68 0Z', many(6, 80, 6, a => `M${put(50 + 34 * Math.cos(a * Math.PI / 180) * 0.12, 10 + 0.12 * (66 + 11 * Math.sin(a * Math.PI / 180)))}L${turn(a, 34, 11, 50, 76)}`)],
  [HEX.flatMap(a => [a, a + 30]).map((a, i) => (i ? 'L' : 'M') + turn(a - 8, 32, 32) + 'L' + turn(a - 5, 40, 40) + 'L' + turn(a + 5, 40, 40) + 'L' + turn(a + 8, 32, 32)).join('') + 'ZM26 50a24 24 0 1 0 48 0a24 24 0 1 0 -48 0M41 50a9 9 0 1 0 18 0a9 9 0 1 0 -18 0' + HEX.map(a => `M${turn(a, 9, 9)}L${turn(a, 24, 24)}`).join(''), many(-60, 118, 4, a => `M${turn(a, 24, 24)}L${turn(a, 31, 31)}`)],
  ['M16 50a34 34 0 1 0 68 0a34 34 0 1 0 -68 0', many(13, 32, 3, r => `M50 16A${r} 34 0 0 1 50 84`)]]
// A body with two numbers, each led to it by a bent line.
const Figure = ({ w, h, n }) => { const s = Math.min(h, w * 0.62), x = (w - s) / 2, k = s / 100; return <Stack w={w} h={h}><Draw x={x} w={s} h={s} view={[100, 100]}><Path d={BODIES[(n - 1) % 6][1]} stroke="text" strokeW={0.7 / k} /><Path d={BODIES[(n - 1) % 6][0]} stroke="text" strokeW={1.7 / k} /></Draw><Draw w={w} h={h}><Path d={`M${x + s * 0.24} ${s * 0.66}C${x + s * 0.08} ${s * 0.6} ${x + s * 0.12} ${s * 0.86} ${x - 4} ${s * 0.88}M${x + s * 0.74} ${s * 0.3}C${x + s * 0.9} ${s * 0.26} ${x + s * 0.86} ${s * 0.08} ${x + s + 2} ${s * 0.08}`} stroke="text" strokeW={1} /><Label x={x - 8} y={s * 0.88 + 4} anchor="end" size={12} color="text">{`${n}0`}</Label><Label x={x + s + 6} y={s * 0.08 + 4} size={12} color="text">{`${n}2`}</Label></Draw></Stack> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor(w / cols), high = Math.round(each * 0.66)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[0, 20]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={2} align="center" hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Figure w={each} h={high} n={i + 1} /><Text italic size="lg" leading={1.1}>{`Fig. ${i + 1}`}</Text><Row w="fill" justify="center" gap={7} pad={[8, 6]}><Icon name={p.icon ?? 'file'} size={14} /><Text size="sm" weight={600} lines={1}>{p.title}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 60, w = Math.min(980, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 26 : 44, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 48}><Col w="fill" gap={20} align="center"><Draw w={w} h={phone ? 26 : 34}>{s => <Path d={`M0 ${s.h / 2}H${s.w * 0.36}M${s.w * 0.64} ${s.h / 2}H${s.w}` + hatch(s.w * 0.38, 4, s.w * 0.24, s.h - 8, 6) + `M${s.w * 0.38} 4h${s.w * 0.24}v${s.h - 8}h${-s.w * 0.24}Z`} stroke="text" strokeW={1} />}</Draw><Text size={phone ? 30 : 'hero'} font="title" weight={600} leading={1.12} align="center">What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
