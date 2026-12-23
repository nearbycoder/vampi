// Sheet music: five lines, black notes, and a row of keys along the top.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'
import { ago } from 'kit/words'

export const style = {
  title: 'Sheet music', about: 'Five fine lines, black notes and a row of piano keys', dark: false, tags: ['light', 'music', 'elegant', 'calm'],
  colors: { bg: '#fdfbf5', surface: '#ffffff', raised: '#f0ebdf', line: '#cfc7b6', text: '#141214', muted: '#5f5856', accent: '#7b1f45', onAccent: '#ffffff', good: '#2b6548', warn: '#7c520d', bad: '#9f2828' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 27, title: 42, hero: 68 }, weights: { title: 400, label: 600 },
  radius: { control: 99, card: 2, pill: 99 }, control: { h: 37, touch: 47, pad: 19 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null },
  chart: ['accent', '#141214', '#b98a3e', '#5b7f8c', '#8d8378', '#c98a9f'],
}
const SIDE = { dark: true, colors: { bg: '#151315', surface: '#211f21', raised: '#2c2b2c', line: '#5b5a5b', text: '#ffffff', muted: '#cccbcc', accent: '#ffffff', onAccent: '#151315', good: '#8fe0b0', warn: '#ffd58a', bad: '#ffb4a8' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const Keys = ({ w, h }) => { const k = Math.max(26, h * 0.3), n = Math.ceil(w / k); return <Draw w={w} h={h}><Rect x={0} y={0} w={w} h={h} fill="#ffffff" /><Path d={Array.from({ length: n + 1 }, (_, i) => `M${i * k} 0V${h}`).join('') + `M0 ${h}H${w}`} stroke="#141214" strokeW={1.2} /><Path d={Array.from({ length: n }, (_, i) => [0, 1, 3, 4, 5].includes(i % 7) ? `M${(i + 1) * k - k * 0.3} 0h${k * 0.6}v${h * 0.62}h${-k * 0.6}Z` : '').join('')} fill="#141214" /></Draw> }
// Six notes in two groups under a beam: head, stem and beam, on five lines 9 apart.
const NOTE = [5, 3, 4, 1, 2, 0]
const Bar = ({ w, i, on }) => { const y = v => 22 + v * 7, x = k => 30 + k * (w - 70) / 3, up = 14 + (i % 3) * 3, v = [0, 1, 2, 3].map(k => 2 + (NOTE[(i + k) % 6] + k * i) % 5); return <Draw w={w} h={72}><Path d={[0, 1, 2, 3, 4].map(k => `M0 ${y(k * 1.3)}H${w}`).join('') + `M${w - 0.6} ${y(0)}V${y(5.2)}`} stroke="muted" strokeW={0.9} />{v.map((n, k) => <Path key={k} d={`M${x(k) - 6} ${y(n)}a6.4 4.6 -20 1 0 12.4 -3a6.4 4.6 -20 1 0 -12.4 3Z`} fill={on} />)}<Path d={v.map((n, k) => `M${x(k) + 6} ${y(n) - 2}V${up - 10 + k * 1.5}`).join('')} stroke={on} strokeW={1.5} /><Path d={`M${x(0) + 5.3} ${up - 11}L${x(3) + 6.7} ${up - 6.5}v5L${x(0) + 5.3} ${up - 6}Z`} fill={on} /></Draw> }
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const phone = screen.narrow, name = phone ? 0 : 230
  return <HomeSection title="Pages"><Col w="fill" gap={phone ? 14 : 10}>{pages.slice(0, 6).map((p, i) => { const words = <><Text font="didone" size={phone ? 22 : 25} lines={1} grow={phone}>{p.title}</Text></>; return phone ? <Col key={p.id} w="fill" gap={2} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Row w="fill">{words}<Text size="sm" italic color="muted">{ago(p.opened_ms)}</Text></Row><Bar w={w} i={i} on="text" /></Col> : <Row key={p.id} w="fill" h={76} gap={0} hover={{ color: 'accent' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Col w={name} gap={0} pad={[0, 0, 0, 0]}>{words}<Text size="sm" italic color="muted">{ago(p.opened_ms)}</Text></Col><Bar w={w - name} i={i} on="text" /></Row> })}</Col></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 60, w = Math.min(1000, screen.width - 2 * pad)
  return <Col w="fill" align="center" gap={0}><Keys w={screen.width} h={phone ? 84 : 128} /><Col w="fill" h={5} bg="accent" /><Col w="fill" align="center" pad={[phone ? 28 : 48, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 54}><Col w="fill" gap={24}><Text size={phone ? 37 : 'hero'} font="title" weight={400} italic leading={1.06}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
