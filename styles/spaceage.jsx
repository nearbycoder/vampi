// The future as it was drawn in 1968: moulded shells, round windows, orange on teal.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Space age', about: 'Moulded cream windows, orange and teal, planets outside', dark: true, tags: ['dark', 'vintage', 'playful', 'travel'],
  colors: { bg: '#0c4149', surface: '#125059', raised: '#1b626c', line: '#33818b', text: '#fff6e4', muted: '#d2e5e3', accent: '#ff8a4c', onAccent: '#2b0e02', good: '#a9efc4', warn: '#ffd27a', bad: '#ffe7e1' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 42, hero: 70 }, weights: { title: 800, label: 600 },
  radius: { control: 99, card: 30, pill: 99 }, control: { h: 40, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'surface', pad: 22, shadow: null },
  chart: ['accent', '#ffd27a', '#7fd6cf', '#fff6e4', '#e8576b', '#a9efc4'], motion: 'spring',
}
const SIDE = { dark: false, colors: { bg: '#ff9457', surface: '#f48d53', raised: '#ea874f', line: '#bf6c3e', text: '#2b0e02', muted: '#552814', accent: '#0c4149', onAccent: '#fff6e4', good: '#133e27', warn: '#4b2f08', bad: '#661711' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const SKY = ['#0a1d33', '#2a0f33', '#0a2a2f', '#33160c', '#10103a', '#0b2b20'], P = ['#ff8a4c', '#e8576b', '#7fd6cf', '#ffd27a', '#a98be8', '#8fd38a']
// A window in a moulded frame; a planet with its shade and, for some, a ring.
const Window_ = ({ i, w, h, icon }) => { const r = h * 0.3, cx = w * (i % 2 ? 0.62 : 0.36), cy = h * 0.52; return <Stack w={w} h={h} radius={h * 0.36} bg={SKY[i]} border="#fff1d8" borderW={10} clip shadow={{ y: 5, blur: 0, color: '#06262b' }}><Draw w={w - 20} h={h - 20}><Path d={Array.from({ length: 16 }, (_, k) => `M${(k * 71 + i * 29) % w} ${(k * 43 + i * 17) % h}h2`).join('')} stroke="#fff6e4" strokeW={2} opacity={0.8} /><Circle cx={cx} cy={cy} r={r} fill={P[i]} /><Path d={`M${cx + r * 0.5} ${cy - r * 0.866}A${r} ${r} 0 0 1 ${cx - r * 0.5} ${cy + r * 0.866}A${r * 1.3} ${r * 1.3} 0 0 0 ${cx + r * 0.5} ${cy - r * 0.866}Z`} fill="#00000055" />{i % 3 === 0 && <Path d={`M${cx - r * 1.7} ${cy + r * 0.5}Q${cx + r * 0.2} ${cy + r * 0.9} ${cx + r * 1.7} ${cy - r * 0.5}`} stroke="#fff1d8" strokeW={4} cap="round" />}</Draw><Stack x={i % 2 ? 16 : w - 72} y={(h - 60) / 2} w={40} h={40} radius={20} bg="#fff1d8" align="center" justify="center"><Icon name={icon} size={20} color="#0c4149" stroke={2.2} /></Stack></Stack> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.7)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[18, 22]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} align="center" gap={12} hover={{ opacity: 0.88 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Window_ i={i} w={each} h={high} icon={p.icon ?? 'file'} /><Text weight={600} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, R = phone ? 170 : 400
  return <Stack w="fill"><Draw w={W} h={phone ? 300 : 420}>{[['#ff8a4c', 0], ['#ffd27a', 1], ['#fff1d8', 2], ['#33818b', 3]].map(([c, k]) => <Circle key={k} cx={W + (phone ? 30 : 0)} cy={phone ? -40 : -60} r={R - k * R * 0.13} fill={c} />)}<Circle cx={W + (phone ? 30 : 0)} cy={phone ? -40 : -60} r={R * 0.48} fill="bg" /></Draw><Col w="fill" align="center" pad={[phone ? 132 : 84, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 54}><Col w="fill" gap={26}><Text size={phone ? 38 : 'hero'} font="title" weight={800} leading={1.02} track={-1.5} maxW={phone ? undefined : 560}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
