// Down through the water: light at the top, black at the bottom, a scale of metres along the edge.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'
import { Card as Slab } from 'kit/layout'

export const style = {
  title: 'Deep sea', about: 'From lit water at the top to black at the bottom', dark: true, tags: ['dark', 'cold', 'nature', 'calm'],
  colors: { bg: '#05202d', surface: '#0b3244', raised: '#14465b', line: '#2a6277', text: '#eafafc', muted: '#a6cdd6', accent: '#ffd36e', onAccent: '#08222e', good: '#7ee2b8', warn: '#ffc56e', bad: '#ffb5ab' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 44, hero: 72 }, weights: { title: 500, label: 500 },
  radius: { control: 20, card: 22, pill: 99 }, control: { h: 38, touch: 48, pad: 19 }, card: { bg: 'surface', border: 'line', pad: 20, shadow: null },
  chart: ['accent', '#5fd6e3', '#7ee2b8', '#ffa193', '#9fb4ff', '#eafafc'],
}
const WATER = { stops: ['#0d6178', ['#0a4a61', 0.2], ['#073246', 0.48], '#03131c'], angle: 180 }
// Rays from above and a wave at the top.
const Light = ({ w, h }) => <Draw w={w} h={h}><Path d={`M${w * 0.5} 0L${w * 0.3} ${h}L${w * 0.46} ${h}L${w * 0.57} 0ZM${w * 0.66} 0L${w * 0.6} ${h}L${w * 0.82} ${h}L${w * 0.75} 0ZM${w * 0.84} 0L${w * 0.94} ${h}L${w * 1.12} ${h}L${w * 0.9} 0Z`} fill={{ from: '#bff5ff2e', to: '#bff5ff00', angle: 180 }} /><Path d={`M0 0V16${Array.from({ length: Math.ceil(w / 80) }, (_, i) => `Q${i * 80 + 20} 30 ${i * 80 + 40} 16T${i * 80 + 80} 16`).join('')}V0Z`} fill="#c9f6fb" opacity={0.35} /></Draw>
const Depth = ({ h }) => <Draw w={58} h={h}><Path d={Array.from({ length: Math.floor(h / 16) }, (_, i) => `M58 ${i * 16 + 8}h${i % 5 ? -7 : -16}`).join('')} stroke="text/45" strokeW={1.2} />{Array.from({ length: Math.floor(h / 160) }, (_, i) => <Label key={i} x={36} y={i * 160 + 88} base="middle" anchor="end" size={11} color="text/75">{`${i * 40 + 20}`}</Label>)}</Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function Card(p) { return <Slab bg="#ffffff14" border="#ffffff26" {...p} /> }
// A small picture of a page, or its sign until that is there.
const Shot = ({ p, w, h, ...rest }) => <Preview page={p.path} w={w} h={h} view={screen.narrow ? [390, Math.round(390 * h / w)] : [960, Math.round(960 * h / w)]} label={p.title} {...rest}><Stack w={w} h={h} bg="raised" align="center" justify="center"><Icon name={p.icon ?? 'file'} size={Math.min(34, Math.round(h * 0.34))} color="muted" stroke={1.4} /></Stack></Preview>
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.62)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={18}>{pages.slice(0, 6).map(p => <Col key={p.id} w={each} gap={0} radius={24} bg="#ffffff14" border="#ffffff26" hover={{ bg: '#ffffff24' }} clip label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Shot p={p} w={each - 2} h={high} /><Row w="fill" gap={8} pad={[16, 12]}><Icon name={p.icon ?? 'file'} size={15} color="accent" /><Text size="sm" weight={500} lines={1} grow>{p.title}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 18 : 64, w = Math.min(1040, screen.width - 2 * pad), high = 660
  return <Stack w="fill" bg={WATER}><Light w={screen.width} h={phone ? 460 : 640} />{!phone && <Col x={screen.width - 62} y={0} w={58}><Depth h={high} /></Col>}<Col w="fill" align="center" pad={[phone ? 48 : 96, pad, 80, pad]}><Col w={w} gap={phone ? 36 : 64}><Col w="fill" gap={24}><Text size={phone ? 36 : 'hero'} weight={300} leading={1.05} font="title">What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
