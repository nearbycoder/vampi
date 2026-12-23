// Shapes cut from painted paper with scissors and pinned loosely on a white wall.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Paper cuts', about: 'Leaves and waves cut from painted paper on a white wall', dark: false, tags: ['light', 'paper', 'colourful', 'craft'],
  colors: { bg: '#fdfcf8', surface: '#ffffff', raised: '#eeefe9', line: '#d5d8d3', text: '#14204d', muted: '#555e80', accent: '#2443c9', onAccent: '#ffffff', good: '#1d6b45', warn: '#82510a', bad: '#a62a1d' },
  fonts: { body: 'sans', title: 'grotesk' }, sizes: { xs: 12, sm: 13, md: 14, lg: 18, xl: 26, title: 42, hero: 76 }, weights: { title: 700, label: 600 },
  radius: { control: [16, 11, 18, 12], card: [18, 12, 22, 14], pill: 99 }, control: { h: 38, touch: 48, pad: 18 }, card: { bg: 'raised', border: 'raised', pad: 20, shadow: null },
  chart: ['accent', '#f2593a', '#f5b82e', '#2f9d6a', '#f08cb0', '#14204d'],
}
const SIDE = { dark: false, colors: { bg: '#f7c03c', surface: '#ecb83d', raised: '#e0b03e', line: '#b39041', text: '#14204d', muted: '#464349', accent: '#14204d', onAccent: '#fff6dc', good: '#174f33', warn: '#603c08', bad: '#821e15' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const PAINT = ['#2443c9', '#f2593a', '#2f9d6a', '#f5b82e', '#e8659a', '#17a0a8']
// A frond: lobes left and right of a stem, each a little different. It fills a square of 100.
const frond = (n, wide, k) => { const y = i => 96 - i * 88 / n, r = i => wide * Math.sin((i + 0.8) / (n + 0.6) * Math.PI) + 5; let up = 'M46 98', down = ''; for (let i = 0; i < n; i++) { const a = r(i), t = 3 + (i * k % 3); up += `C${46 - a * 0.5} ${y(i)} ${46 - a} ${y(i) + 5} ${46 - a} ${y(i) - 5}C${46 - a} ${y(i) - 13} ${42 - a * 0.4} ${y(i) - 7 - t} 45 ${y(i) - 7}`; down = `C${58 + a * 0.4} ${y(i) - 7 - t} ${54 + a} ${y(i) - 13} ${54 + a} ${y(i) - 5}C${54 + a} ${y(i) + 5} ${54 + a * 0.5} ${y(i)} 54 ${y(i) + (i ? 5 : 2)}` + down } return `${up}Q50 ${y(n - 1) - 18} 55 ${y(n - 1) - 7}${down}Z` }
const CUTS = [frond(6, 34, 5), 'M8 60C2 30 30 4 52 12C70 2 98 20 92 44C104 66 80 92 60 86C44 104 12 92 8 60ZM40 42C30 48 36 66 50 62C66 66 70 44 58 40C52 34 44 36 40 42Z', frond(4, 38, 7), 'M4 34Q18 8 32 32T60 32T96 26Q90 50 96 56Q82 82 66 60T38 62T6 70Q14 50 4 34Z', frond(8, 28, 4), 'M50 4C58 22 66 26 88 18C80 40 84 48 98 60C76 62 70 70 68 94C54 78 46 78 30 96C30 74 24 66 2 60C18 48 20 40 12 18C32 26 42 22 50 4Z']
const Cut = ({ i, size, color, turn = 0, ...rest }) => <Draw w={size} h={size} view={[100, 100]} {...rest}><Path d={CUTS[i % 6]} fill={color} turn={turn} evenodd /></Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols), high = Math.round(each * 0.86), GROUND = ['#f9d9df', '#d6e6f7', '#fbe9b8', '#dff0e2', '#fadccb', '#dfe0f7']
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[16, 20]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={9} hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={each} h={high} bg={GROUND[i]} radius={[3, 8, 2, 6]} align="center" justify="center" clip><Cut i={i} size={high * 0.84} color={PAINT[i]} turn={i % 2 ? 9 : -12} /></Stack><Row w="fill" gap={8} pad={[2, 0]}><Icon name={p.icon ?? 'file'} size={16} color="muted" /><Text weight={600} lines={1} grow>{p.title}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 52, w = Math.min(1040, screen.width - 2 * pad), W = screen.width
  return <Stack w="fill" clip>{phone ? <><Cut i={0} size={118} x={W - 116} y={4} color={PAINT[0]} turn={24} /><Cut i={3} size={96} x={W - 220} y={8} color={PAINT[1]} /></> : <><Cut i={0} size={250} x={W - 250} y={10} color={PAINT[0]} turn={16} /><Cut i={4} size={200} x={W - 440} y={-20} color={PAINT[2]} turn={-28} /><Cut i={5} size={92} x={W - 480} y={150} color={PAINT[3]} /><Cut i={3} size={170} x={W - 330} y={160} color={PAINT[1]} turn={-8} /></>}<Col w="fill" align="center" pad={[phone ? 112 : 72, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 54}><Col w="fill" gap={phone ? 20 : 44}><Text size={phone ? 40 : 'hero'} font="title" weight={700} leading={1} track={phone ? -1.4 : -3} maxW={phone ? undefined : 560}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
