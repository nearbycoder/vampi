// A laboratory notebook: orange millimetre paper, curves in blue ink, values at the axes.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Graph paper', about: 'Orange millimetre paper with curves in blue ink', dark: false, tags: ['light', 'science', 'paper', 'geometric'],
  colors: { bg: '#fffaf4', surface: '#fffefb', raised: '#fbe9dc', line: '#eeb397', text: '#1b2c63', muted: '#555c84', accent: '#1f3fa6', onAccent: '#ffffff', good: '#1f6b4a', warn: '#86500b', bad: '#a32c1c' },
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 11, sm: 13, md: 14, lg: 18, xl: 24, title: 34, hero: 54 }, weights: { title: 600, label: 500 },
  radius: { control: 2, card: 0, pill: 99 }, control: { h: 36, touch: 46, pad: 16 }, card: { bg: 'surface', border: 'accent', pad: 18, shadow: null },
  chart: ['accent', '#d8502f', '#2f8a6a', '#e3a13a', '#7d5fc0', '#8a93b8'], motion: 'none',
}
const SIDE = { dark: false, colors: { bg: '#f8d5c0', surface: '#edcdbb', raised: '#e2c4b7', line: '#b6a2a4', text: '#1b2c63', muted: '#4c5177', accent: '#1f3fa6', onAccent: '#ffffff', good: '#1b5f3d', warn: '#734808', bad: '#9c2418' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const rule = (w, h, s, skip) => Array.from({ length: Math.floor(w / s) + 1 }, (_, i) => i % skip ? `M${i * s} 0V${h}` : '').join('') + Array.from({ length: Math.floor(h / s) + 1 }, (_, i) => i % skip ? `M0 ${i * s}H${w}` : '').join('')
const Paper = ({ w, h }) => <Draw w={w} h={h}><Path d={rule(w, h, 8, 5)} stroke="#f8dccb" strokeW={0.7} /><Path d={rule(w, h, 40, 99) + `M0 0V${h}M0 0H${w}`} stroke="#f0b99e" strokeW={1} /></Draw>
const CURVES = [x => 0.5 + 0.38 * Math.sin(x * 9) * Math.exp(-x * 1.6), x => 1 / (1 + Math.exp(-(x - 0.5) * 11)) * 0.8 + 0.1, x => 0.12 + 0.78 * Math.exp(-(((x - 0.48) * 5) ** 2)), x => 0.1 + 0.8 * x * x, x => 0.5 + 0.3 * Math.sin(x * 19) * x, x => 0.9 - 0.75 * Math.sqrt(x)]
// One measurement: axes, the curve, and the points it was drawn through.
const Plot = ({ i, w, h }) => { const f = CURVES[i % 6], X = x => 26 + x * (w - 44), Y = v => h - 20 - v * (h - 36), off = k => Math.sin(k * 5 + i) * 0.045; return <Draw w={w} h={h}><Path d={rule(w, h, 8, 5)} stroke="#f8dccb" strokeW={0.7} /><Path d={rule(w, h, 40, 99)} stroke="#f0b99e" strokeW={1} /><Path d={`M26 10V${h - 20}H${w - 10}M22 16L26 8L30 16M${w - 16} ${h - 24}L${w - 8} ${h - 20}L${w - 16} ${h - 16}`} stroke="#1b2c63" strokeW={1.4} /><Path d={Array.from({ length: 41 }, (_, k) => `${k ? 'L' : 'M'}${X(k / 40).toFixed(1)} ${Y(f(k / 40)).toFixed(1)}`).join('')} stroke="#1f3fa6" strokeW={2.2} />{Array.from({ length: 9 }, (_, k) => <Circle key={k} cx={X((k + 0.5) / 9)} cy={Y(f((k + 0.5) / 9) + off(k))} r={3} fill="#fffefb" stroke="#d8502f" strokeW={1.6} />)}</Draw> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 16 * (cols - 1)) / cols), high = Math.round(each * 0.62)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={16}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} bg="surface" border="accent" hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Plot i={i} w={each - 2} h={high} /><Row w="fill" h={40} gap={8} pad={[12, 0]} bg="surface" border="accent" borders="t"><Icon name={p.icon ?? 'file'} size={15} color="accent" /><Text size="sm" weight={600} lines={1} grow>{p.title}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 56, w = Math.min(1040, screen.width - 2 * pad), high = phone ? 400 : 420, W = screen.width
  return <Stack w="fill"><Paper w={W} h={high} /><Draw w={W} h={high}><Path d={Array.from({ length: 91 }, (_, k) => `${k ? 'L' : 'M'}${(k / 90 * W).toFixed(1)} ${(high * 0.19 - Math.sin(k / 90 * 26) * high * 0.13 * Math.exp(-k / 38)).toFixed(1)}`).join('')} stroke="#d8502f" strokeW={2} /><Path d={`M0 ${high * 0.19}H${W}`} stroke="#1b2c63" strokeW={1} dash={[6, 5]} /></Draw><Col w="fill" align="center" pad={[phone ? 130 : 160, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 64}><Col w="fill" gap={20}><Row w="hug" bg="bg" pad={[0, 4]}><Text size={phone ? 31 : 'hero'} font="title" weight={600} track={-1.2} leading={1.08}>What do you want to make?</Text></Row>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
