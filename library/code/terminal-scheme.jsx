export const page = { title: 'Terminal scheme', icon: 'terminal', about: 'Sixteen colours tried on a real session', style: { fonts: { body: 'mono', title: 'mono' }, sizes: { xs: 11, sm: 12, md: 13, lg: 15, xl: 20, title: 26, hero: 40 }, radius: { control: 3, card: 6 } } }
const NAMES = ['black', 'red', 'green', 'yellow', 'blue', 'magenta', 'cyan', 'white'], mk = s => s.split(' ').map(c => '#' + c)
export const samples = { './schemes': [
  { name: 'Harbour', bg: '#0e1a24', fg: '#c9d6df', c: mk('1b2b38 e06c67 7fb685 e3b45f 5b9bd5 b78ac9 58b5b8 c9d6df 4b6273 ff8f87 a0d6a5 ffd085 86bdf0 d6acea 83dadb f3f8fb') },
  { name: 'Oat paper', bg: '#f6f0e1', fg: '#3b352a', c: mk('3b352a b23a2e 4f7a28 9a6a00 2f5f9e 8a3f7c 1f7a78 d9cfb8 6f6652 cf4a3c 5f8f33 b27d0a 3f76bd a5539a 2c918e fffaf0') },
  { name: 'Violet hour', bg: '#1d1530', fg: '#e6dcf5', c: mk('30264a ff6f91 8ce0a4 ffd479 8aa6ff d78bff 74e0e6 e6dcf5 6d5f91 ff9bb2 b3f0c3 ffe3a6 b0c3ff e6b5ff a2eff2 ffffff') },
  { name: 'Old green', bg: '#071207', fg: '#7fe08a', c: mk('0d220e d0705a 58d468 b8d455 4fa3a0 9a9a5a 5fd4b0 a8eab0 3f7a46 f0937c 8cf59a d8f07c 74c9c5 c0c07c 8cf0d0 e4ffe8') } ] }
const lum = h => { const [r, g, b] = [1, 3, 5].map(i => { const v = parseInt(h.slice(i, i + 2), 16) / 255; return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4 }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }, ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const toHsl = h => { const [r, g, b] = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255), M = Math.max(r, g, b), m = Math.min(r, g, b), l = (M + m) / 2, d = M - m; return [Math.round((!d ? 0 : M === r ? ((g - b) / d + 6) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) * 60), d ? Math.round(d / (1 - Math.abs(2 * l - 1)) * 100) : 0, Math.round(l * 100)] }
const fromHsl = ([h, s, l]) => '#' + [0, 8, 4].map(n => { const k = (n + h / 30) % 12, a = s / 100 * Math.min(l, 100 - l) / 100; return Math.round(255 * (l / 100 - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)))).toString(16).padStart(2, '0') }).join('')
// Lines of a session. A part is [colour, words]: 0 to 15, or -1 for the plain text.
const SESSION = [[[10, 'mira@harbour'], [-1, ' '], [12, '~/shop'], [-1, ' '], [5, 'main'], [-1, ' $ git status --short']], [[2, 'A  '], [-1, 'src/pages/cart.jsx']], [[1, ' M '], [-1, 'src/money.js']], [[8, '?? notes.txt']], [], [[10, 'mira@harbour'], [-1, ' '], [12, '~/shop'], [-1, ' '], [5, 'main'], [-1, ' $ git diff src/money.js']], [[6, '@@ -12,3 +12,3 @@'], [-1, ' export function total(lines)']], [[1, '-  return lines.map(l => round(l.sum))']], [[2, '+  return round(sum(lines))']], [], [[10, 'mira@harbour'], [-1, ' '], [12, '~/shop'], [-1, ' $ npm test']], [[2, '  ok  '], [-1, 'adds two lines '], [8, '(3 ms)']], [[9, '  fail'], [-1, ' rounds once '], [8, '(12 ms)']], [[3, '       expected 12.35, got '], [11, '12.34']], [], [[12, 'dist/'], [-1, '  '], [14, 'link.js'], [-1, '  '], [10, 'run.sh'], [-1, '  README.md  '], [13, 'logo.png']]]

export default function TerminalScheme() {
  const n = screen.narrow, all = useRecords('./schemes')
  const [at, setAt] = useSaved('at', 's1')
  const [pick, setPick] = useState(4)
  const [as, setAs] = useState('Alacritty')
  const s = all.get(at) ?? all[0]
  if (!s) return <Empty icon="terminal" title="No schemes are left" action={<Button onPress={() => all.add({ name: 'Plain', bg: '#101010', fg: '#dddddd', c: mk('222222 d05050 50a050 c0a040 5080d0 a060b0 40a0a0 dddddd 666666 f07070 70c070 e0c060 70a0f0 c080d0 60c0c0 ffffff') })}>Begin a plain one</Button>} />
  const key = pick < 0 ? 'fg' : pick === 16 ? 'bg' : null, now1 = key ? s[key] : s.c[pick], put = h => all.put(s.id, key ? { [key]: h } : { c: s.c.map((v, i) => i === pick ? h : v) }), hsl = toHsl(now1), dark = lum(s.bg) < 0.2, title = i => i < 0 ? 'text' : i === 16 ? 'background' : `${i > 7 ? 'bright ' : ''}${NAMES[i % 8]}`
  const weak = s.c.map((c, i) => [i, ratio(c, s.bg)]).filter(([i, r]) => r < (i === 8 ? 2.5 : 3.5) && i !== (dark ? 0 : 7) && i !== (dark ? 0 : 15)), ink = lum(s.bg) > 0.2 ? '#000000' : '#ffffff', readable = c => ratio(c, s.bg) < 3 ? s.fg : c
  const OUT = { Alacritty: () => `[colors.primary]\nbackground = "${s.bg}"\nforeground = "${s.fg}"\n\n${[0, 8].map(o => `[colors.${o ? 'bright' : 'normal'}]\n${NAMES.map((k, i) => `${k} = "${s.c[i + o]}"`).join('\n')}`).join('\n\n')}`, Kitty: () => `background ${s.bg}\nforeground ${s.fg}\n${s.c.map((c, i) => `color${i} ${c}`).join('\n')}`, 'VS Code': () => JSON.stringify(Object.fromEntries([['terminal.background', s.bg], ['terminal.foreground', s.fg], ...s.c.map((c, i) => [`terminal.ansi${i > 7 ? 'Bright' : ''}${NAMES[i % 8][0].toUpperCase()}${NAMES[i % 8].slice(1)}`, c])]), null, 2) }
  const Bar = ({ k, max, name }) => { const move = e => put(fromHsl(hsl.map((v, i) => i === k ? Math.round(Math.max(0, Math.min(1, e.x / e.w)) * max) : v))); return <Row w="fill" gap={12}><Text w={76} size="sm" color="muted">{name}</Text><Draw grow h={n ? 34 : 24} label={name} cursor="pointer" onPress={move} onDrag={move}>{({ w, h }) => <>{Array.from({ length: 24 }, (_, i) => <Rect key={i} x={i * w / 24} y={4} w={w / 24 + 1} h={h - 8} fill={fromHsl(hsl.map((v, j) => j === k ? (i + 0.5) / 24 * max : v))} />)}<Rect x={hsl[k] / max * (w - 5)} y={0} w={5} h={h} fill={ink} /></>}</Draw><Text w={34} align="end" size="sm">{hsl[k]}</Text></Row> }
  return (
    <Styled with={{ colors: { bg: s.bg, surface: s.bg, raised: ink + '1c', line: ink + '33', text: s.fg, muted: s.fg + 'bb', accent: s.fg, onAccent: s.bg } }}>
      <Row w="fill" minH={screen.height} bg={s.bg} color={s.fg} align="stretch" gap={0} wrap={n}>
        <Col w={n ? '100%' : undefined} grow={!n} pad={n ? 16 : [44, 36]} gap={n ? 18 : 28} justify="between">
          <Row w="fill" gap={n ? 14 : 22} wrap>{all.map(x => <Text key={x.id} size={n ? 14 : 16} weight={x.id === s.id ? 700 : 400} color={x.id === s.id ? 'text' : 'muted'} underline={x.id === s.id} label={x.name} onPress={() => setAt(x.id)}>{x.name}</Text>)}<Icon name="plus" size={16} color="muted" label="Copy this scheme to change it" onPress={() => setAt(all.add({ name: `${s.name} 2`, bg: s.bg, fg: s.fg, c: s.c }))} /></Row>
          <Col w="fill" gap={0}>{SESSION.map((l, i) => <Text key={i} mono size={n ? 12.5 : 16} leading={1.65}>{l.length ? l.map(([c, w], k) => <Text key={k} mono size={n ? 12.5 : 16} color={c < 0 ? s.fg : s.c[c]} label={title(c)} onPress={() => setPick(c)}>{w}</Text>) : ' '}</Text>)}</Col>
          <Col w="fill" gap={0}>{[0, 8].map(o => <Row key={o} w="fill" gap={0}>{NAMES.map((_, i) => { const on = pick === i + o; return <Stack key={i} grow h={n ? 46 : 58} bg={s.c[i + o]} border={on ? ink : s.c[i + o]} borderW={4} align="center" justify="center" label={title(i + o)} onPress={() => setPick(i + o)}><Text size="xs" weight={700} color={lum(s.c[i + o]) > 0.2 ? '#000000' : '#ffffff'}>{ratio(s.c[i + o], s.bg).toFixed(1)}</Text></Stack> })}</Row>)}</Col>
        </Col>
        <Col w={n ? '100%' : 400} pad={n ? 16 : [30, 36]} gap={18} border="line" borders={n ? 't' : 'l'}>
          <Row w="fill" gap={8}><Entry grow label="Name of the scheme" size="xl" weight={700} color="text" value={s.name} onChange={v => all.put(s.id, { name: v })} pad={0} /><Button kind="quiet" icon="trash" label="Remove scheme" onPress={() => all.remove(s.id)} /></Row>
          <Row w="fill" gap={12}><Col w={54} h={54} radius={4} bg={now1} border="line" /><Col grow gap={2}><Text weight={700}>{title(pick)}</Text><Text size="sm" color="muted">{pick === 16 ? `${ratio(s.fg, s.bg).toFixed(1)} against the text` : `${ratio(now1, s.bg).toFixed(1)} against the background`}</Text></Col><Entry w={92} align="end" label="Hex" value={now1} onChange={v => /^#[\da-f]{6}$/i.test(v.trim()) && put(v.trim().toLowerCase())} border="line" pad={[8, 6]} color="text" /></Row>
          <Bar k={0} max={360} name="Hue" /><Bar k={1} max={100} name="Strength" /><Bar k={2} max={100} name="Lightness" />
          <Row gap={8}><Button size="sm" kind={pick === 16 ? 'primary' : 'outline'} onPress={() => setPick(16)}>Background</Button><Button size="sm" kind={pick < 0 ? 'primary' : 'outline'} onPress={() => setPick(-1)}>Text</Button></Row>
          <Text size="sm" color="muted" leading={1.55}>{weak.length ? `Hard to read on this background: ${weak.map(([i, r]) => `${title(i)} (${r.toFixed(1)})`).join(', ')}.` : 'Every colour can be read on this background.'}</Text><Space />
          <Row w="fill" gap={8} wrap>{Object.keys(OUT).map(k => <Button key={k} size="sm" kind={k === as ? 'primary' : 'outline'} onPress={() => setAs(k)}>{k}</Button>)}<Button size="sm" kind="quiet" icon="copy" onPress={() => app.copy(OUT[as]())}>Copy</Button></Row>
          <Text w="fill" mono size={11.5} leading={1.55} lines={n ? 8 : 10} color="muted">{OUT[as]()}</Text>
        </Col>
      </Row>
    </Styled>
  )
}
