// A table: plum cloth, a wooden cushion around it, and a numbered ball for every page.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Billiards', about: 'Plum cloth in a wooden frame, a numbered ball for every page', dark: true, tags: ['dark', 'sport', 'warm', 'playful'],
  colors: { bg: '#4a1a3b', surface: '#58244a', raised: '#69315a', line: '#875075', text: '#fff4e6', muted: '#ead2de', accent: '#f4c244', onAccent: '#2b0f20', good: '#a5e3b4', warn: '#f8ca5a', bad: '#ffc5b9' },
  fonts: { body: 'sans', title: 'slab' }, sizes: { xs: 12, sm: 13, md: 14, lg: 18, xl: 24, title: 36, hero: 60 }, weights: { title: 600, label: 600 },
  radius: { control: 99, card: 16, pill: 99 }, control: { h: 36, touch: 46, pad: 18 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: { y: 3, blur: 10, color: '#1c061566' } },
  chart: ['accent', '#5fa8e8', '#ef6a4c', '#7fd18f', '#b98cf0', '#fff4e6'], motion: 'spring',
}
const BALLS = ['#f0b429', '#2a63c4', '#d8392b', '#6a3aa8', '#e8762b', '#1f7a4a', '#8a2130', '#1b1b1f']
// The lower half of a rack is solid, the rest has a stripe.
const Ball = ({ n, size, icon }) => { const c = BALLS[n % 8], striped = n > 2; return <Stack w={size} h={size} radius={size} clip bg={striped ? '#fbf3e4' : c} shadow={{ y: 8, blur: 14, color: '#1c061588' }} align="center" justify="center">{striped && <Row w={size} h={size * 0.62} bg={c}><Space /></Row>}<Stack w={size * 0.5} h={size * 0.5} radius={size} bg="#fbf3e4" align="center" justify="center"><Icon name={icon} size={size * 0.27} color="#241018" stroke={2} /></Stack><Col x={0} y={0} w={size} h={size} radius={size} bg={{ stops: ['#ffffffb0', ['#ffffff00', 0.24], ['#00000000', 0.6], '#00000070'], round: 0.95, at: [0.34, 0.2] }} /></Stack> }
export function PageSheet({ w }) { return <Outlet w={w} h="fill" radius={18} border="#7c4a26" borderW={10} shadow={{ y: 2, blur: 0, color: '#3d2010' }} /> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 20 * (cols - 1)) / cols), size = Math.min(132, each - 30)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[20, 28]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} align="center" gap={14} pad={[6, 8]} radius={20} hover={{ bg: 'surface' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Ball n={i} size={size} icon={p.icon ?? 'file'} /><Text font="slab" weight={600} lines={1}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1000, screen.width - 2 * pad)
  return <Col w="fill" align="center" bg={{ stops: ['#7d3467', ['#5e2650', 0.45], '#4a1a3b'], round: 0.8, at: [0.5, 0.1] }} pad={[phone ? 28 : 64, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 52}><Col w="fill" gap={24} align={phone ? 'start' : 'center'}><Text size={phone ? 33 : 'hero'} font="title" weight={600} leading={1.08}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
