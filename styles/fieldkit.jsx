// Sand canvas with brass eyelets; the pages are olive and leather pouches with an orange tag.
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'
import { Input as Line } from 'kit/controls'

export const style = {
  title: 'Canvas bag', about: 'Sand canvas, buckled pouches, brass eyelets and orange tags', dark: false, tags: ['light', 'craft', 'travel', 'warm'],
  colors: { bg: '#dac9a0', surface: '#ebdfc0', raised: '#cdb988', line: '#a8935f', text: '#28220f', muted: '#483f24', accent: '#8f3506', onAccent: '#fff7e8', good: '#27501c', warn: '#633c00', bad: '#701e12' },
  fonts: { body: 'type', title: 'condensed' }, sizes: { xs: 11, sm: 13, md: 14, lg: 18, xl: 28, title: 44, hero: 84 }, weights: { title: 600, label: 700 },
  radius: { control: 5, card: 6, pill: 99 }, control: { h: 37, touch: 47, pad: 15 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: { y: 2, blur: 0, color: '#8a764580' } },
  chart: ['accent', '#5b6b2f', '#d2a54c', '#3f6f6a', '#7a5a2c', '#28220f'], motion: 'none',
}
const SIDE = { dark: true, colors: { bg: '#1f210e', surface: '#2a2b18', raised: '#353622', line: '#605f4b', text: '#f6f0da', muted: '#c7c2ad', accent: '#ff9b45', onAccent: '#261203', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const Weave = ({ w, h, o = 0.2 }) => <Draw w={w} h={h}><Path d={Array.from({ length: Math.ceil(h / 5) }, (_, i) => `M0 ${i * 5}H${w}`).join('')} stroke="#22240f" strokeW={1} opacity={o} /></Draw>
const Eyelet = ({ s = 16 }) => <Stack w={s} h={s} radius={s} bg="#d2a54c" align="center" justify="center"><Col w={s * 0.46} h={s * 0.46} radius={s} bg="#22240f" /></Stack>
// A pouch: a flap with a strap and a buckle, the tag with its name below.
// Typewriter letters are wide: a long hint is set smaller, so that all of it is there.
export function Input(p) { const n = (p.placeholder ?? '').length; return <Line {...(n > 17 ? { size: n > 30 ? 10.5 : n > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = 190, C = ['#5f6b35', '#8a5a2b', '#3f5f55', '#75683a', '#4b5a2c', '#7a4326']
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={18}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} radius={[6, 6, 16, 16]} bg={C[i]} clip shadow={{ y: 5, blur: 0, color: '#6b5a30aa' }} hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Weave w={each} h={high} /><Draw w={each} h={high}><Path d={`M0 0H${each}V${high * 0.46}Q${each / 2} ${high * 0.62} 0 ${high * 0.46}Z`} fill="#000000" opacity={0.16} /><Path d={`M5 0V${high * 0.44}Q${each / 2} ${high * 0.58} ${each - 5} ${high * 0.44}V0`} stroke="#e6dfb8" strokeW={1.3} dash={[6, 4]} opacity={0.7} /><Rect x={each / 2 - 13} y={0} w={26} h={high * 0.68} fill="#22240f" opacity={0.55} /><Rect x={each / 2 - 19} y={high * 0.42} w={38} h={26} r={4} stroke="#d2a54c" strokeW={4} /></Draw><Stack x={14} y={14} w={42} h={42} radius={21} bg="#22240f99" align="center" justify="center"><Icon name={p.icon ?? 'file'} size={22} color="#f6f0da" /></Stack><Row x={10} y={high - 46} w={each - 20} h={34} gap={8} pad={[9, 0]} radius={4} bg="#ff9b45"><Text font="condensed" upper weight={700} size={18} track={0.6} lines={1} grow color="#261203">{p.title}</Text><Col w={9} h={9} radius={5} bg="#3a3d28" /></Row></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, high = phone ? 56 : 78, n = Math.floor(W / (phone ? 62 : 104))
  return <Stack w="fill"><Weave w={W} h={phone ? 420 : 460} o={0.07} /><Stack w="fill" h={high} bg="#22240f"><Draw w={W} h={high}><Path d={`M0 6H${W}M0 ${high - 6}H${W}`} stroke="#e6dfb8" strokeW={1.4} dash={[7, 5]} opacity={0.75} /></Draw>{Array.from({ length: n }, (_, i) => <Col key={i} x={(i + 0.5) * W / n - 11} y={high / 2 - 11} w={22}><Eyelet s={22} /></Col>)}</Stack><Col w="fill" align="center" pad={[high + (phone ? 24 : 42), pad, 64, pad]}><Col w={w} gap={phone ? 34 : 50}><Col w="fill" gap={20}><Text size={phone ? 45 : 'hero'} font="title" weight={600} upper leading={0.98} track={1}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
