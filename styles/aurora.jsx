// Northern lights over snow: green curtains that hang from the dark and end in violet.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'
import { Sidebar as Side, Rail as Thin } from 'screens/shell'
import { Card as Slab } from 'kit/layout'

export const style = {
  title: 'Northern lights', about: 'Green and violet curtains of light above dark snow', dark: true, tags: ['dark', 'nature', 'cold', 'calm'],
  colors: { bg: '#07141c', surface: '#0f212b', raised: '#1b3440', line: '#2f505d', text: '#eefaf6', muted: '#a3bfc0', accent: '#74f0b4', onAccent: '#04231a', good: '#8df0b8', warn: '#f7ce7a', bad: '#ffa6a6' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 27, title: 42, hero: 68 }, weights: { title: 200, label: 500 },
  radius: { control: 12, card: 16, pill: 99 }, control: { h: 39, touch: 48, pad: 19 }, card: { bg: 'surface', border: 'surface', pad: 20, shadow: null },
  chart: ['accent', '#a98bff', '#5fc9e8', '#f7ce7a', '#e88bc0', '#eefaf6'], motion: 'smooth',
}
// A curtain hangs along a wave: it goes out upwards, ends sharp below, and rays of different strength stand in it.
const Curtain = ({ w, h, y, k, ink, tall, n = 90 }) => { const s = w / n, f = i => y + Math.sin(i / n * 7 * k + k * 2) * h * 0.11 + Math.sin(i / n * 15 + k) * h * 0.025, strip = i => `M${(i * s).toFixed(1)} ${f(i).toFixed(1)}L${((i + 1) * s + 0.4).toFixed(1)} ${f(i + 1).toFixed(1)}V${(f(i + 1) - tall * h).toFixed(1)}H${(i * s).toFixed(1)}Z`, all = q => Array.from({ length: n }, (_, i) => q(i) ? strip(i) : '').join(''); return <><Path d={all(() => true)} fill={ink} opacity={0.6} /><Path d={all(i => (i * 7 + Math.floor(i / 5)) % 4 < 2)} fill={ink} opacity={0.5} /><Path d={all(i => i * 11 % 7 < 2)} fill={ink} opacity={0.55} /></> }
const Sky = ({ w, h }) => <Draw w={w} h={h}><Path d={Array.from({ length: 60 }, (_, i) => `M${(i * i * 71 + i * 397) % w} ${(i * i * 13 + i * 89) % Math.round(h * 0.6)}h1.5`).join('')} stroke="#eefaf6" strokeW={1.5} opacity={0.7} /><Curtain w={w} h={h} y={h * 0.5} k={0.8} tall={0.42} ink={{ stops: ['#7a5cff00', ['#7a5cff00', 0.32], ['#8a6cff88', 0.62], '#5fd6c0bb'], angle: 180 }} /><Curtain w={w} h={h} y={h * 0.68} k={1.3} tall={0.5} ink={{ stops: ['#8f6cff00', ['#8f6cff00', 0.3], ['#7f7cff77', 0.52], ['#3fe09acc', 0.82], '#b6ffd8ee'], angle: 180 }} /><Path d={`M0 ${h}V${h * 0.86}L${w * 0.09} ${h * 0.78}L${w * 0.17} ${h * 0.85}L${w * 0.3} ${h * 0.7}L${w * 0.41} ${h * 0.83}L${w * 0.52} ${h * 0.77}L${w * 0.66} ${h * 0.88}L${w * 0.8} ${h * 0.72}L${w * 0.9} ${h * 0.83}L${w} ${h * 0.76}V${h}Z`} fill="#0d212b" /></Draw>
const DARK = { stops: ['#3a2a78', ['#1f4a6b', 0.35], ['#0f5a4c', 0.65], '#07141c'], angle: 180 }, over = { colors: { raised: '#ffffff1f', line: '#ffffff33', muted: '#d3e4e2' } }
export function Sidebar(p) { return <Styled with={over}><Col w={p.w} h="fill" gap={0} bg={DARK}><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={over}><Col w={56} h="fill" gap={0} bg={DARK}><Thin {...p} /></Col></Styled> }
export function Card(p) { return <Slab bg="#ffffff10" border="#ffffff1c" {...p} /> }
// A small picture of a page, or its sign until that is there.
const Shot = ({ p, w, h, ...rest }) => <Preview page={p.path} w={w} h={h} view={screen.narrow ? [390, Math.round(390 * h / w)] : [960, Math.round(960 * h / w)]} label={p.title} {...rest}><Stack w={w} h={h} bg="raised" align="center" justify="center"><Icon name={p.icon ?? 'file'} size={Math.min(34, Math.round(h * 0.34))} color="muted" stroke={1.4} /></Stack></Preview>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.6), C = ['#74f0b4', '#a98bff', '#5fc9e8', '#74f0b4', '#e88bc0', '#5fc9e8']
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={[18, 22]}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={each} h={high} radius={14} clip><Shot p={p} w={each} h={high} /></Stack><Col w={each} h={22} align="center"><Col w={each - 36} h={3} radius={2} bg={C[i]} shadow={{ x: 0, y: 5, blur: 16, spread: 1, color: C[i] + 'b0' }} /></Col><Text size="sm" weight={500} lines={1} pad={[4, 0]}>{p.title}</Text></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 56, w = Math.min(1020, screen.width - 2 * pad), high = phone ? 220 : 300
  return <Col w="fill" align="center" gap={0}><Stack w="fill" h={high} bg={{ from: '#040b12', to: '#0c2a33', angle: 180 }}><Sky w={screen.width} h={high} /></Stack><Col w="fill" align="center" bg={{ from: '#0d212b', to: '#07141c', angle: 180 }} pad={[phone ? 20 : 26, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 54}><Col w="fill" gap={22}><Text size={phone ? 37 : 'hero'} font="title" weight={200} leading={1.05} track={-1}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
