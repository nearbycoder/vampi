// A walking map: brown contours, green woods, blue water and a red path from place to place.
import { Input as Line } from 'kit/controls'
import { useHome, AskBox, SetUp, HomeSection, NowList, RecentChats, Start } from 'screens/home'

export const style = {
  title: 'Contour map', about: 'Brown height lines, pale woods and a red path', dark: false, tags: ['light', 'travel', 'nature', 'science'],
  colors: { bg: '#f4f6e9', surface: '#fcfdf6', raised: '#dfe8cc', line: '#c3cda9', text: '#2a3326', muted: '#535c49', accent: '#b8381f', onAccent: '#ffffff', good: '#2f6a37', warn: '#7d540c', bad: '#9c301b' },
  fonts: { body: 'sans', title: 'condensed' }, sizes: { xs: 11, sm: 13, md: 14, lg: 18, xl: 26, title: 40, hero: 72 }, weights: { title: 600, label: 600 },
  radius: { control: 5, card: 5, pill: 99 }, control: { h: 36, touch: 46, pad: 16 }, card: { bg: 'surface', border: 'line', pad: 17, shadow: null },
  chart: ['accent', '#a9793f', '#4f8f52', '#3f86ad', '#d9a13a', '#7a8570'],
}
// Height lines round a top: the same bent ring again and again, a little smaller and moved.
const ring = (cx, cy, r, k, sx = 1.3) => 'M' + Array.from({ length: 48 }, (_, i) => { const a = i / 48 * 6.2832, q = r * (1 + 0.16 * Math.sin(a * 2 + k) + 0.09 * Math.sin(a * 3 - k * 1.7) + 0.05 * Math.sin(a * 5 + k * 2)); return `${(cx + q * sx * Math.cos(a)).toFixed(1)} ${(cy + q * Math.sin(a)).toFixed(1)}` }).join('L') + 'Z'
const Hill = ({ cx, cy, r, k, n = 10 }) => <><Path d={ring(cx, cy, r, k)} fill="#d5e6b9" opacity={0.6} /><Path d={ring(cx, cy, r * 0.62, k + 0.3)} fill="#eee4bd" opacity={0.75} /><Path d={Array.from({ length: n }, (_, i) => i % 4 ? ring(cx + i * 1.6, cy - i * 1.2, r * (1 - i / n), k + i * 0.06) : '').join('')} stroke="#b98a52" strokeW={0.8} /><Path d={Array.from({ length: n }, (_, i) => i % 4 ? '' : ring(cx + i * 1.6, cy - i * 1.2, r * (1 - i / n), k + i * 0.06)).join('')} stroke="#a06c34" strokeW={1.5} /></>
// A long hint is set smaller, so that all of it is there.
export function Input(p) { return <Line {...((p.placeholder ?? '').length > 17 ? { size: p.placeholder.length > 22 ? 'xs' : 'sm' } : {})} {...p} /> }
export function RecentPages({ pages, w }) {
  const cols = w > 560 ? 3 : 2, each = Math.floor((w - 14 * (cols - 1)) / cols), high = Math.round(each * 0.64)
  return <HomeSection title="Pages"><Grid w="fill" cols={cols} gap={14}>{pages.slice(0, 6).map((p, i) => <Col key={p.id} w={each} gap={0} radius={5} bg="surface" border="line" clip hover={{ bg: 'raised' }} label={`Open ${p.title}`} onPress={() => app.open(p.id)}><Stack w={each - 2} h={high} bg="#eef3dd"><Draw w={each - 2} h={high}><Hill cx={each * (0.36 + (i * 5 % 4) * 0.09)} cy={high * (0.44 + (i % 3) * 0.07)} r={high * (0.62 + (i % 2) * 0.14)} k={i * 1.7} n={9} />{i % 3 === 1 && <Path d={`M${each} ${high * 0.5}Q${each * 0.8} ${high * 0.66} ${each * 0.86} ${high}H${each}Z`} fill="#a9d3e6" />}<Path d={`M0 ${high * 0.86}Q${each * 0.24} ${high * 0.9} ${each * 0.4} ${high * 0.62}T${each} ${high * 0.3}`} stroke="#b8381f" strokeW={2} dash={[7, 4]} /></Draw><Stack x={each / 2 - 18} y={high / 2 - 18} w={36} h={36} radius={18} bg="surface" border="accent" borderW={2} align="center" justify="center"><Icon name={p.icon ?? 'file'} size={17} color="accent" stroke={2.2} /></Stack></Stack><Row w="fill" h={40} gap={8} pad={[12, 0]} border="line" borders="t"><Text size="sm" weight={600} lines={1} grow>{p.title}</Text><Text size="xs" color="muted">{`${412 + i * 137} m`}</Text></Row></Col>)}</Grid></HomeSection>
}
// What waits and what was last open, beside the pages or under them.
function Rest({ h, w }) {
  const two = w >= 860, left = two ? w - 364 : w, some = h.asks.length + h.working.length + h.trouble.length > 0
  const now_ = some && <NowList asks={h.asks} busy={h.working} trouble={h.trouble} />, chats = h.chats.length > 0 && <RecentChats chats={h.chats.slice(0, 6)} />
  if (!h.pages.length) return <><Start onPick={h.able && h.setWords} w={w} />{now_}{chats}</>
  return two ? <Row w="fill" gap={44} align="start"><Col w={left}><RecentPages pages={h.pages} w={left} /></Col><Col w={320} gap={34}>{now_}{chats}</Col></Row> : <>{now_}<RecentPages pages={h.pages} w={w} />{chats}</>
}
export function Home() {
  const h = useHome(), phone = screen.narrow, pad = phone ? 16 : 52, w = Math.min(1040, screen.width - 2 * pad), W = screen.width, high = phone ? 330 : 430
  return <Stack w="fill"><Draw w={W} h={high}><Path d={`M0 ${high * 0.62}Q${W * 0.2} ${high * 0.5} ${W * 0.32} ${high * 0.74}T${W * 0.6} ${high}H0Z`} fill="#b7dbea" /><Hill cx={W * 0.78} cy={high * 0.42} r={high * 0.56} k={0.6} n={16} /><Hill cx={W * 0.16} cy={high * 0.12} r={high * 0.36} k={2.4} n={10} /><Path d={`M${W * 0.05} ${high}C${W * 0.3} ${high * 0.7} ${W * 0.42} ${high * 0.3} ${W * 0.62} ${high * 0.36}S${W * 0.86} ${high * 0.2} ${W} ${high * 0.08}`} stroke="#b8381f" strokeW={2.4} dash={[10, 6]} /><Path d={`M${W * 0.79} ${high * 0.32}l7 12h-14Z`} fill="#2a3326" /></Draw><Col w="fill" align="center" pad={[phone ? 40 : 90, pad, 64, pad]}><Col w={w} gap={phone ? 34 : 56}><Col w="fill" gap={22}><Row w="hug" bg="surface" pad={phone ? [12, 8] : [20, 10]} border="text" borderW={1.5}><Text size={phone ? 37 : 'hero'} font="title" weight={600} leading={1.04}>What do you want to make?</Text></Row>{h.able ? <AskBox words={h.words} onChange={h.setWords} onSend={h.send} /> : <SetUp agents={h.agents} />}</Col><Rest h={h} w={w} /></Col></Col></Stack>
}
