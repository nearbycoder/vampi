export const page = { title: 'Colour notation', icon: 'palette', about: 'One colour, written every way code wants it', style: {
  fonts: { body: 'grotesk', title: 'grotesk' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 24, title: 32, hero: 120 }, radius: { control: 6, card: 0 } } }
export const samples = { './kept': [{ hex: '#e4572e' }, { hex: '#17726a' }, { hex: '#f2c14e' }, { hex: '#27304d' }, { hex: '#d8cfe6' }, { hex: '#8fb339' }] }
const lin = v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4, gam = v => v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), hexOf = c => '#' + c.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')
function toOk(hex) {
  const [r, g, b] = rgbOf(hex).map(v => lin(v / 255)), l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s, C = Math.hypot(A, B)
  return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, C, C < 0.002 ? 0 : (Math.atan2(B, A) * 180 / Math.PI + 360) % 360]
}
function raw([L, C, H]) {
  const a = C * Math.cos(H * Math.PI / 180), b = C * Math.sin(H * Math.PI / 180), l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3, m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3, s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s]
}
const inside = c => raw(c).every(v => v > -0.0005 && v < 1.0005)
// A colour a screen cannot show loses chroma until it can.
function fromOk([L, C, H]) { let c = C; if (!inside([L, C, H])) { let lo = 0, hi = C; for (let i = 0; i < 14; i++) { c = (lo + hi) / 2; if (inside([L, c, H])) lo = c; else hi = c } c = lo } return hexOf(raw([L, c, H]).map(v => gam(Math.max(0, Math.min(1, v))) * 255)) }
function toHsl(hex) { const [r, g, b] = rgbOf(hex).map(v => v / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m, h = !d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [h * 60, d ? d / (1 - Math.abs(2 * l - 1)) * 100 : 0, l * 100] }
const fromHsl = (h, s, l) => hexOf([0, 8, 4].map(n => { const k = (n + h / 30) % 12, a = s * Math.min(l, 1 - l); return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))) }))
function parse(w) {
  const t = w.trim().toLowerCase(), v = (t.replace(/^[a-z]+\d*\(?/, '').match(/-?[\d.]+%?/g) ?? []).map(x => x.endsWith('%') ? parseFloat(x) / 100 : +x), h = t.match(/^(?:#|0x)?([\da-f]{3}|[\da-f]{6}|[\da-f]{8})$/)?.[1]
  if (h) return '#' + (h.length === 3 ? [...h].map(c => c + c).join('') : t.startsWith('0x') && h.length === 8 ? h.slice(2) : h.slice(0, 6))
  if (v.length < 3 || v.some(isNaN)) return null
  if (t.startsWith('oklch')) return fromOk([Math.max(0, Math.min(1, v[0])), Math.max(0, Math.min(0.4, v[1])), v[2]])
  if (t.startsWith('hsl')) return fromHsl((v[0] % 360 + 360) % 360, ...[v[1], v[2]].map(x => Math.min(1, x > 1 ? x / 100 : x)))
  return /^(rgb|vec|\d|\[|\()/.test(t) ? hexOf(v.slice(0, 3).map(x => /^vec|%/.test(t) || (/\./.test(t) && v.slice(0, 3).every(y => y <= 1)) ? x * 255 : x)) : null
}
const lum = h => { const [r, g, b] = rgbOf(h).map(v => lin(v / 255)); return 0.2126 * r + 0.7152 * g + 0.0722 * b }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }

function Strip({ name, max, at, say, colour, ink, onChange }) {
  const move = e => onChange(Math.max(0, Math.min(1, e.x / e.w)) * max)
  return <Col grow w={screen.narrow ? '100%' : undefined} gap={8}><Row w="fill"><Text grow size="sm">{name}</Text><Text size="sm" weight={600}>{say}</Text></Row>
    <Draw w="fill" h={screen.narrow ? 46 : 56} label={name} cursor="pointer" onPress={move} onDrag={move}>{({ w, h }) => <>{Array.from({ length: 48 }, (_, i) => <Rect key={i} x={i * w / 48} y={0} w={w / 48 + 1} h={h} fill={colour((i + 0.5) / 48 * max)} />)}<Rect x={0.75} y={0.75} w={w - 1.5} h={h - 1.5} stroke={ink} strokeW={1.5} /><Rect x={Math.max(3, Math.min(w - 11, at / max * w - 4))} y={-2} w={8} h={h + 4} fill={ink} /></>}</Draw></Col>
}

export default function ColourNotation() {
  const n = screen.narrow, kept = useRecords('./kept')
  const [ok, setOk] = useSaved('colour', toOk('#e4572e'))
  const [words, setWords] = useState('')
  const hex = fromOk(ok), ink = ratio(hex, '#101010') > ratio(hex, '#ffffff') ? '#101010' : '#ffffff', [L, C, H] = ok, [r, g, b] = rgbOf(hex), [h, s, l] = toHsl(hex), f = v => (v / 255).toFixed(3), got = parse(words)
  const type = v => { setWords(v); const c = parse(v); if (c) setOk(toOk(c)) }, R = Math.round
  const ways = [['CSS rgb', `rgb(${r} ${g} ${b})`], ['CSS hsl', `hsl(${R(h)} ${R(s)}% ${R(l)}%)`], ['CSS oklch', `oklch(${(L * 100).toFixed(1)}% ${toOk(hex)[1].toFixed(3)} ${H.toFixed(1)})`], ['Android', `0xFF${hex.slice(1).toUpperCase()}`], ['Swift', `Color(red: ${f(r)}, green: ${f(g)}, blue: ${f(b)})`], ['Shader', `vec3(${f(r)}, ${f(g)}, ${f(b)})`], ['Terminal', `\\e[38;2;${r};${g};${b}m`], ['Integer', String(r * 65536 + g * 256 + b)]]
  return (
    <Styled with={{ colors: { bg: hex, surface: hex, raised: ink + '22', line: ink, text: ink, muted: ink, accent: ink, onAccent: hex } }}>
      <Col w="fill" minH={screen.height} bg={hex} color={ink} pad={n ? 18 : [48, 40]} gap={n ? 24 : 30} justify="between">
        <Row w="fill" gap={24} align="end" wrap={n}>
          <Text grow minW={n ? 340 : 0} size={n ? 78 : 170} weight={700} leading={0.95} track={n ? -3 : -8} lines={1} color={ink} label="Copy hex" onPress={() => app.copy(hex)}>{hex}</Text>
          <Col w={n ? '100%' : 290} gap={6}><Entry w="fill" label="Any notation" placeholder="Type any notation" color={ink} value={words} onChange={type} border={ink} borderW={1.5} pad={[12, 10]} /><Text size="sm" color={ink}>{words && !got ? 'Not a colour yet. Try hsl(12 78% 54%)' : `${ratio(hex, '#ffffff').toFixed(1)} against white, ${ratio(hex, '#000000').toFixed(1)} against black`}</Text></Col>
        </Row>
        <Row w="fill" gap={n ? 16 : 24} wrap={n}>
          <Strip name="Lightness" max={1} at={L} say={`${R(L * 100)} %`} colour={v => fromOk([v, C, H])} ink={ink} onChange={v => setOk([v, C, H])} />
          <Strip name="Chroma" max={0.33} at={C} say={C.toFixed(3)} colour={v => fromOk([L, v, H])} ink={ink} onChange={v => setOk([L, v, H])} />
          <Strip name="Hue" max={360} at={H} say={`${R(H)}°`} colour={v => fromOk([L, Math.max(C, 0.06), v])} ink={ink} onChange={v => setOk([L, C, v])} />
        </Row>
        <Grid cols={n ? 1 : 4} gap={[24, 0]}>{ways.map(([k, v]) => <Col key={k} gap={2} pad={[0, 10]} border={ink} borders="t" borderW={1.5} label={`Copy ${k}`} onPress={() => app.copy(v)}><Text size="sm" color={ink}>{k}</Text><Text font="mono" size={14} weight={500} color={ink}>{v}</Text></Col>)}</Grid>
        <Row w="fill" gap={0} align="end">
          {kept.map(k => <Col key={k.id} grow h={n ? 56 : 72} bg={k.hex} border={ink} borderW={k.hex === hex ? 3 : 0} label={k.hex} onPress={() => { setOk(toOk(k.hex)); setWords('') }} />)}
          <Row h={n ? 56 : 72} gap={0}><Button kind="quiet" icon="plus" label="Keep this colour" onPress={() => { if (!kept.some(k => k.hex === hex) && kept.length < 12) kept.add({ hex }) }} /><Button kind="quiet" icon="trash" label="Remove this colour" off={!kept.some(k => k.hex === hex)} onPress={() => kept.remove(kept.find(k => k.hex === hex).id)} /></Row>
        </Row>
      </Col>
    </Styled>
  )
}
