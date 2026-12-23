// What a heat camera sees: cold is violet, warm is orange, and the hottest thing is nearly white.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Heat camera', about: 'Cold violet to glowing yellow, with a scale at the edge', dark: true, tags: ['dark', 'science', 'colourful', 'loud'],
  colors: { bg: '#12062e', surface: '#1f0b47', raised: '#341263', line: '#57208a', text: '#fff6d8', muted: '#cba6e6', accent: '#ffc31f', onAccent: '#2a0730', good: '#a6f0c0', warn: '#ffd45e', bad: '#ff9f9a' },
  fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 13, lg: 16, xl: 21, title: 28, hero: 46 }, weights: { title: 500, label: 600 },
  radius: { control: 4, card: 4, pill: 99 }, control: { h: 35, touch: 46, pad: 15 }, card: { bg: 'surface', border: 'surface', pad: 17, shadow: null },
  chart: ['accent', '#ff7a2f', '#e0336e', '#9a2bb0', '#5a2fd0', '#fff6d8'], motion: 'none',
}
const HEAT = ['#2b0f63', '#4d1689', '#7d1c94', '#b02386', '#dc3a62', '#f5653a', '#fd9626', '#ffc832', '#fff3b0']
// One warm thing: rings of falling heat around it, bent a little.
const blob = (cx, cy, r, k, sx = 1) => 'M' + Array.from({ length: 40 }, (_, i) => { const a = i / 40 * 6.2832, q = r * (1 + 0.14 * Math.sin(a * 2 + k) + 0.08 * Math.sin(a * 3 + k * 2)); return `${(cx + q * sx * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}` }).join('L') + 'Z'
const Warm = ({ cx, cy, r, k, sx, from = 0, to = 9 }) => HEAT.slice(from, to).map((c, i, l) => <Path key={i} d={blob(cx, cy, r * (1 - i / l.length), k + i * 0.05, sx)} fill={c} />)
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 12 * (cols - 1)) / cols), high = Math.round(each * 0.66)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={12}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} radius={4} bg="surface" clip hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={each} h={high} bg="#1c0849" align="center" justify="center" clip><Draw w={each} h={high}><Warm cx={each / 2} cy={high / 2} r={high * (0.98 - i * 0.05)} k={i * 1.3} sx={1.2} to={9 - Math.floor(i / 2)} /></Draw><Icon name={p.icon ?? 'file'} size={34} stroke={2.2} color="#2a0730" /></Stack><Row w="fill" h={40} gap={8} pad={[12, 0]}><Text size="sm" weight={600} lines={1} grow>{p.title}</Text><Text size="xs" color="accent">{`${(38.4 - i * 2.3).toFixed(1)}°`}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 52, w = Math.min(1020, screen.width - 2 * pad), W = screen.width, high = phone ? 200 : 250
  return <Col w="fill" align="center" gap={0}><Stack w="fill" h={high} bg="#1c0849" clip><Draw w={W} h={high}><Warm cx={W * 0.2} cy={high * 0.8} r={high * 0.7} k={1} sx={1.5} to={6} /><Warm cx={W * 0.62} cy={high * 0.52} r={high * 0.92} k={2.4} sx={1.7} /><Path d={`M${W * 0.62 - 16} ${high * 0.52}h32M${W * 0.62} ${high * 0.52 - 16}v32`} stroke="#2a0730" strokeW={2} /></Draw><Col x={W - (phone ? 26 : 44)} y={18} w={12} h={high - 36} bg={{ stops: ['#fff3b0', ['#fd9626', 0.2], ['#dc3a62', 0.45], ['#7d1c94', 0.7], '#12062e'], angle: 180 }} border="#fff6d8" /></Stack><Col w="fill" align="center" pad={[phone ? 26 : 38, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 50}><Col w="fill" gap={20}><Text size={phone ? 27 : 'hero'} font="title" weight={500} leading={1.15} track={-1}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
