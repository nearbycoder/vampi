// A beam that draws lines on black glass: outlines only, mountains made of triangles, corners that glow.
import { useHome, AskBox, SetUp, NowList, RecentChats, Start } from 'screens/home'
import { Button as Key, Input as Line } from 'kit/controls'

export const style = {
  title: 'Vector screen', about: 'Bright lines in blue, violet and pink on black glass', dark: true, tags: ['dark', 'computer', 'geometric', 'vintage'],
  colors: { bg: '#010507', surface: '#03090c', raised: '#0b1d23', line: '#21616d', text: '#d9fbff', muted: '#82b6bf', accent: '#5ff2ff', onAccent: '#00161a', good: '#7dffb0', warn: '#ffe071', bad: '#ff9aa0' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 11, sm: 13, md: 14, lg: 18, xl: 26, title: 36, hero: 58 }, weights: { title: 300, label: 400 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 36, touch: 46, pad: 17 }, card: { bg: 'bg', border: 'accent', pad: 18, shadow: null },
  chart: ['accent', '#7dffb0', '#ffe071', '#ff7ab8', '#8fa9ff', '#d9fbff'], motion: 'none',
}
export function PageSheet({ w }) { return <Outlet w={w} h="fill" border="accent" borderW={1.5} shadow={{ x: 0, y: 0, blur: 12, color: '#5ff2ff66' }} /> }
export function Button({ kind = 'plain', ...p }) { return <Key kind={kind} {...(p.off || kind === 'quiet' ? {} : { bg: 'bg', color: kind === 'danger' ? 'bad' : kind === 'primary' ? 'accent' : 'text', border: kind === 'danger' ? 'bad' : kind === 'primary' ? 'accent' : 'muted', hover: { bg: 'accent', color: 'onAccent' }, shadow: kind === 'primary' ? { x: 0, y: 0, blur: 14, color: '#5ff2ff66' } : undefined })} {...p} /> }
// Ridges one behind the other: the nearer hides the farther, as on a screen that draws with a beam.
const Land = ({ w, h }) => { const n = 9, cols = 34, top = (i, j) => (0.25 + 0.75 * Math.abs(Math.sin(i * 0.52 + j * 1.9) * Math.cos(i * 0.23 - j * 0.7))) * (i % 2 ? 1 : 0.55), P = (i, j) => { const t = j / (n - 1), s = 1 + t * 0.9, mid = 1 - 0.75 * Math.exp(-(((i / cols - 0.5) * 5) ** 2)); return [w / 2 + (i / cols - 0.5) * w * s * 1.04, h * (0.5 + 0.5 * t * t) - top(i, j) * h * 0.46 * (1 - t * 0.75) * mid] }, at = q => q.map(v => v.toFixed(1)).join(' ')
  return <Draw w={w} h={h}><Path d={Array.from({ length: 34 }, (_, i) => `M${(i * 397) % w} ${(i * 61) % Math.round(h * 0.4)}h1.6`).join('')} stroke="#d9fbff" strokeW={1.6} />{Array.from({ length: n }, (_, j) => <Path key={j} d={'M' + Array.from({ length: cols + 1 }, (_, i) => at(P(i, j))).join('L') + (j < n - 1 ? Array.from({ length: cols + 1 }, (_, i) => `M${at(P(i, j))}L${at(P(i, j + 1))}`).join('') : '')} stroke={j < 3 ? '#ff7ab8' : j < 5 ? '#a99bff' : '#5ff2ff'} strokeW={1.4} opacity={0.6 + 0.4 * j / n} />)}</Draw> }
export function HomeSection({ title, action, children, gap = 14 }) { return <Col w="fill" gap={gap}><Row w="fill" gap={12}><Text size="sm" upper track={2} color="accent">{title}</Text><Col grow h={1} bg="line" />{action}</Row>{children}</Col> }
const cut = (w, h, c = 16) => `M${c} 0.75H${w - 0.75}V${h - c}L${w - c} ${h - 0.75}H0.75V${c}Z`
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols), high = 128, C = ['#5ff2ff', '#7dffb0', '#ffe071', '#ff8fc4', '#a3b6ff', '#5ff2ff']
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={each} h={high}><Path d={cut(each, high)} stroke={C[i]} strokeW={7} opacity={0.24} /><Path d={cut(each, high)} stroke={C[i]} strokeW={1.8} /></Draw><Col w={each} h={high} pad={18} justify="between"><Icon name={p.icon ?? 'file'} size={34} stroke={1} color={C[i]} /><Text lines={1}>{p.title}</Text></Col></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 52, w = Math.min(1040, screen.width - 2 * pad), high = phone ? 210 : 280
  return <Col w="fill" align="center" gap={0}><Land w={screen.width} h={high} /><Col w="fill" align="center" pad={[phone ? 22 : 30, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 50}><Col w="fill" gap={20}><Text size={phone ? 32 : 'hero'} font="title" weight={300} upper track={phone ? 0 : 1} leading={1.08}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
