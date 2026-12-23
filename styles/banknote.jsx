// Engraved like money: fine turned lines, green and rose inks, numbers in the corners.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Banknote', about: 'Fine turned lines in green and rose, engraved like money', dark: false, tags: ['light', 'print', 'elegant', 'vintage'],
  colors: { bg: '#eaf0e2', surface: '#f6f9ef', raised: '#d6e2cd', line: '#9db79c', text: '#16332a', muted: '#435b50', accent: '#1c5e47', onAccent: '#f6f9ef', good: '#1c5e47', warn: '#7a4d0c', bad: '#902631' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 40, hero: 62 }, weights: { title: 600, label: 600 },
  radius: { control: 2, card: 2, pill: 2 }, control: { h: 37, touch: 47, pad: 18 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  chart: ['accent', '#b5606b', '#6d8f4e', '#c39a4a', '#4f7f94', '#16332a'],
}
// A turned rosette: a wheel that rolls in a wheel, drawn without lifting the pen. It fills a square of 200.
const turn = (petals, deep, twist) => Array.from({ length: 361 }, (_, i) => { const a = i * Math.PI / 180 * twist, r = 96 - deep + deep * Math.cos(a * petals / twist); return `${i ? 'L' : 'M'}${(100 + r * Math.cos(a)).toFixed(1)} ${(100 + r * Math.sin(a)).toFixed(1)}` }).join('')
const ROSES = [turn(32, 34, 5), turn(27, 26, 4), turn(40, 44, 7), turn(22, 38, 3), turn(35, 22, 6), turn(18, 46, 5)]
const Rose = ({ d, size, color, x, y }) => <Draw x={x} y={y} w={size} h={size} view={[200, 200]}><Path d={d} stroke={color} strokeW={200 / size * 0.7} /></Draw>
const Waves = ({ w, h, color }) => <Draw w={w} h={h}><Path d={Array.from({ length: Math.ceil(h / 7) }, (_, j) => `M0 ${j * 7}` + Array.from({ length: Math.ceil(w / 60) }, () => 'q15 -9 30 0t30 0').join('')).join('')} stroke={color} strokeW={0.8} /></Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 2 : 1, each = Math.floor((w - 18 * (cols - 1)) / cols), high = screen.narrow ? 118 : 140
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={18}>{pages.slice(0, 6).map((p, i) => { const ink = i % 2 ? '#8f3b48' : '#1c5e47'; return <Stack key={p.id} w={each} h={high} bg={i % 2 ? '#f8ebe6' : '#eef5e6'} border={ink} borderW={1.5} clip hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Waves w={each} h={high} color={ink + '30'} /><Col x={5} y={5} w={each - 13} h={high - 13} border={ink + '90'} /><Rose d={ROSES[i]} size={high - 8} x={each - high - 6} y={2} color={ink + 'c0'} /><Col x={each - high / 2 - 28} y={high / 2 - 24} w={44} h={44} radius={22} bg={i % 2 ? '#f8ebe6' : '#eef5e6'} align="center" justify="center"><Icon name={p.icon ?? 'file'} size={22} color={ink} /></Col><Col w={each - high - 10} h={high} pad={[18, 16]} justify="between"><Text font="didone" size={34} weight={700} leading={1} color={ink}>{[5, 10, 20, 50, 100, 500][i]}</Text><Text font="didone" size="lg" weight={600} lines={2} leading={1.1} color="#16332a">{p.title}</Text></Col></Stack> })}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 44, w = Math.min(1060, screen.width - 2 * pad)
  return <Stack w="fill"><Waves w={screen.width} h={phone ? 300 : 400} color="line/70" />{!phone && <><Rose d={ROSES[0]} size={330} x={screen.width - 380} y={-60} color="accent/60" /><Rose d={ROSES[3]} size={210} x={screen.width - 320} y={0} color="#b5606b" /></>}<Col w="fill" align="center" pad={[phone ? 34 : 64, pad, 64, pad]}><Col w={w} gap={phone ? 32 : 52}><Col w="fill" gap={22}><Text size={phone ? 36 : 'hero'} font="title" weight={600} leading={1.05} maxW={phone ? undefined : 480}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
