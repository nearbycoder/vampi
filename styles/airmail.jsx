// A letter by air: thin blue paper, a red and blue edge, stamps with teeth, and a postmark across the corner.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox as Box, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Air mail', about: 'Thin blue paper, a striped edge and a stamp for every page', dark: false, tags: ['light', 'paper', 'travel', 'vintage'],
  colors: { bg: '#dbe7ef', surface: '#f8fbfc', raised: '#c8d9e4', line: '#a9c0cf', text: '#1a2747', muted: '#41516d', accent: '#c21f30', onAccent: '#ffffff', good: '#1c6044', warn: '#7c4a00', bad: '#901522' },
  fonts: { body: 'serif', title: 'serif' }, sizes: { xs: 12, sm: 14, md: 14, lg: 19, xl: 25, title: 40, hero: 58 }, weights: { title: 600, label: 700 },
  radius: { control: 3, card: 4, pill: 99 }, control: { h: 37, touch: 47, pad: 16 }, card: { bg: 'surface', border: 'surface', pad: 18, shadow: { y: 2, blur: 8, color: '#1a274722' } },
  shadow: { card: { y: 2, blur: 8, color: '#1a274722' }, pop: { y: 14, blur: 40, color: '#1a274744' } }, chart: ['accent', '#1f4b99', '#d99a2b', '#3d8a6d', '#8a5a9e', '#6f86a3'],
}
const RED = '#c9283a', BLUE = '#1f4b99', INKS = ['#1f4b99', '#a83a2a', '#2c6e57', '#7a5210', '#6b3f86', '#22627c']
// Slanted stripes, red and blue by turns.
const Edge = ({ w, h = 10 }) => <Draw w={w} h={h}>{[0, 1].map(k => <Path key={k} d={Array.from({ length: Math.ceil(w / 52) + 1 }, (_, i) => `M${i * 52 + k * 26} 0h14l-${h} ${h}h-14z`).join('')} fill={k ? BLUE : RED} />)}</Draw>
// The outline of a stamp: small bites along all four sides.
const teeth = (w, h, r = 4) => { const n = Math.round(w / 12), m = Math.round(h / 12), a = w / n, b = h / m, bite = (x, y, s) => `l${x * 0.2} ${y * 0.2}a${r} ${r} 0 0 ${s} ${x * 0.6} ${y * 0.6}l${x * 0.2} ${y * 0.2}`; return `M0 0${bite(a, 0, 0).repeat(n)}${bite(0, b, 0).repeat(m)}${bite(-a, 0, 0).repeat(n)}${bite(0, -b, 0).repeat(m)}Z` }
const Postmark = ({ w = 190 }) => <Draw w={w} h={96} view={[190, 96]} label="Postmark"><Circle cx={48} cy={48} r={44} stroke="text/60" strokeW={2} /><Circle cx={48} cy={48} r={29} stroke="text/60" strokeW={1.5} /><Label x={48} y={53} anchor="center" size={13} weight={700} color="text/80">{today().slice(5)}</Label>{[24, 36, 48, 60, 72].map(y => <Path key={y} d={`M94 ${y}q12 -7 24 0t24 0t24 0t24 0`} stroke="text/60" strokeW={1.8} />)}</Draw>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function AskBox(p) { const phone = screen.narrow, w = phone ? screen.width - 32 : Math.min(1040, screen.width - 80); return <Col w="fill" gap={0} bg="surface" radius={4} shadow="card" clip><Edge w={w} /><Styled with={{ card: { shadow: null }, colors: { line: '#f8fbfc' } }}><Box {...p} /></Styled><Edge w={w} /></Col> }
export function RecentPages({ pages, w }) {
  const cols = w > 620 ? 3 : 2, each = Math.floor((w - 22 * (cols - 1)) / cols), high = Math.round(each * 0.78)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={22}>{pages.slice(0, 6).map((p, i) => <Stack key={p.id} w={each} h={high} hover={{ opacity: 0.86 }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Draw w={each} h={high}><Path d={teeth(each, high)} fill="#fdfdfb" /></Draw><Col x={11} y={11} w={each - 22} h={high - 22} bg={INKS[i % 6]} pad={[13, 11]} justify="between"><Row w="fill" align="start"><Icon name={p.icon ?? 'file'} size={Math.round(high * 0.3)} stroke={1.3} color="#ffffff" /><Space /><Text font="serif" size={22} weight={700} color="#ffffff">{(i + 1) * 10}</Text></Row><Text font="serif" weight={600} lines={1} color="#ffffff">{p.title}</Text></Col></Stack>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 40, w = Math.min(1040, screen.width - 2 * pad)
  return <Col w="fill" align="center" pad={[phone ? 24 : 48, pad, 64, pad]}><Col w={w} gap={phone ? 30 : 42}><Col w="fill" gap={18}><Row w="fill" gap={20}><Text grow size={phone ? 34 : 'hero'} font="title" italic weight={500} leading={1.06}>What do you want to make?</Text>{!phone && <Postmark w={210} />}</Row>{h.able ? <Box words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col>
}
