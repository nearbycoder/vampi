// Folded paper: flat facets, one a shade darker than the next, and a corner turned over on everything.
import { Input as Line } from 'kit/controls'
import { Sidebar as Side, Rail as Thin, PhoneTabs as Feet } from 'screens/shell'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Folded paper', about: 'Flat facets of coloured paper with sharp folds', dark: false, tags: ['light', 'paper', 'craft', 'geometric'],
  colors: { bg: '#eef1f2', surface: '#ffffff', raised: '#dde4e7', line: '#c2ccd1', text: '#1f2f3a', muted: '#4d5c67', accent: '#c53c27', onAccent: '#ffffff', good: '#1f6b57', warn: '#83530b', bad: '#9a2a1e' },
  fonts: { body: 'geo', title: 'geo' }, sizes: { xs: 12, sm: 14, md: 15, lg: 19, xl: 26, title: 40, hero: 64 }, weights: { title: 600, label: 600 },
  radius: { control: 0, card: 0, pill: 0 }, control: { h: 40, touch: 48, pad: 20 }, card: { bg: 'surface', border: 'surface', pad: 20, shadow: null },
  chart: ['accent', '#2f7f95', '#f0b13c', '#7a5aa6', '#5fa777', '#94a5ae'],
}
const SIDE = { dark: true, colors: { bg: '#a8321f', surface: '#ac3c2a', raised: '#b14735', line: '#c27062', text: '#ffffff', muted: '#f6e8e5', accent: '#ffffff', onAccent: '#a8321f', good: '#d3f3df', warn: '#ffe9c0', bad: '#ffe7e2' } }
export function Sidebar(p) { return <Styled with={SIDE}><Col w={p.w} h="fill" gap={0} bg="bg" color="text"><Side {...p} /></Col></Styled> }
export function Rail(p) { return <Styled with={SIDE}><Col w={56} h="fill" gap={0} bg="bg" color="text"><Thin {...p} /></Col></Styled> }
export function PhoneTabs(p) { return <Styled with={SIDE}><Feet {...p} /></Styled> }
const PAPERS = [['#f0705a', '#d5452f', '#b03420', '#f9a08e'], ['#4fa3b8', '#2f7f95', '#1f6072', '#8fcbd9'], ['#f8c95e', '#eaa92c', '#c4871a', '#fce0a0'], ['#9a7cc4', '#7a5aa6', '#5c4085', '#c3aee0'], ['#83c096', '#5fa777', '#458459', '#b5dcc1'], ['#5f7f9e', '#42617f', '#2d4761', '#9db6cc']]
// Triangles between points of a square of 100: which three, and in which shade.
const FOLDS = [['0 0 100 0 38 46', 0], ['0 0 38 46 0 100', 1], ['100 0 100 60 38 46', 3], ['0 100 38 46 64 100', 2], ['38 46 100 60 64 100', 1], ['100 60 100 100 64 100', 0]]
const Fold = ({ i, w, h, flip }) => <Draw w={w} h={h}>{FOLDS.map(([p, k], n) => { const q = p.split(' ').map(Number); return <Path key={n} d={`M${[0, 2, 4].map(a => `${(flip ? 100 - q[a] : q[a]) * w / 100} ${q[a + 1] * h / 100}`).join('L')}Z`} fill={PAPERS[i % 6][k]} stroke={PAPERS[i % 6][k]} strokeW={0.3} /> })}</Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 18 * (cols - 1)) / cols), high = Math.round(each * 0.64)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={18}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} bg="surface" hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Fold i={i} w={each} h={high} flip={i % 2} /><Stack w="fill" h={52}><Row w="fill" h={52} gap={9} pad={[0, 26, 0, 14]}><Icon name={p.icon ?? 'file'} size={16} color="muted" /><Text size="sm" weight={600} lines={1} grow>{p.title}</Text></Row><Draw x={each - 20} y={32} w={20} h={20}><Path d="M0 20L20 0V20Z" fill="bg" /><Path d="M0 20L20 0H0Z" fill={PAPERS[i % 6][3]} /></Draw></Stack></Col>)}</Grid></HomeSection>
}
// A long folded band, cut to a slant below.
const Sheet_ = ({ w, h }) => { const n = Math.max(4, Math.round(w / 200)), s = w / n, C = PAPERS[0], y = i => h * (i % 2 ? 0.98 : 0.74), t = i => (i + 0.35 + (i % 3) * 0.14) * s; return <Draw w={w} h={h}><Rect x={0} y={0} w={w} h={h * 0.7} fill={C[1]} />{Array.from({ length: n }, (_, i) => <Path key={i} d={`M${i * s} 0H${(i + 1) * s}L${t(i)} ${h * 0.5}Z`} fill={C[i % 2 ? 0 : 1]} />)}{Array.from({ length: n }, (_, i) => <Path key={'b' + i} d={`M${i * s} 0L${t(i)} ${h * 0.5}L${i * s} ${y(i)}Z`} fill={C[i % 2 ? 1 : 0]} />)}{Array.from({ length: n }, (_, i) => <Path key={'c' + i} d={`M${(i + 1) * s} 0L${t(i)} ${h * 0.5}L${(i + 1) * s} ${y(i + 1)}Z`} fill={C[i % 2 ? 3 : 2]} />)}{Array.from({ length: n }, (_, i) => <Path key={'d' + i} d={`M${i * s} ${y(i)}L${t(i)} ${h * 0.5}L${(i + 1) * s} ${y(i + 1)}Z`} fill={C[i % 2 ? 2 : 1]} />)}</Draw> }
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 48, w = Math.min(1040, screen.width - 2 * pad), high = phone ? 110 : 170
  return <Col w="fill" align="center" gap={0}><Sheet_ w={screen.width} h={high} /><Col w="fill" align="center" pad={[phone ? 22 : 34, pad, 64, pad]}><Col w={w} gap={phone ? 32 : 50}><Col w="fill" gap={22}><Text size={phone ? 35 : 'hero'} font="title" weight={600} leading={1.05} track={-1}>What do you want to make?</Text>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Col>
}
