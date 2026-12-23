// Look: the style, and what the person changes in it. Every change shows at once, here and on every device.
import { SettingsColumn, SettingGroup, SettingRow, SettingActs, SettingAsk } from 'screens/settings-parts'

export const page = { title: 'Look', icon: 'palette', about: 'Style, colours, type, density, corners' }

const TEXTS = [{ value: 'small', label: 'Small', by: 0.93 }, { value: 'standard', label: 'Standard', by: 1 }, { value: 'large', label: 'Large', by: 1.14 }, { value: 'larger', label: 'Larger', by: 1.28 }]
const SPACES = [{ value: 'compact', label: 'Compact', by: 0.84 }, { value: 'standard', label: 'Standard', by: 1 }, { value: 'roomy', label: 'Roomy', by: 1.18 }]
const CORNERS = [{ value: 0, label: 'Square' }, { value: 4, label: 'Slight' }, { value: 8, label: 'Soft' }, { value: 14, label: 'Round' }]
const LINES = [{ value: 0, label: 'None' }, { value: 1, label: 'Fine' }, { value: 2, label: 'Strong' }]
const FONTS = ['sans', 'grotesk', 'geo', 'rounded', 'serif', 'slab', 'didone', 'display', 'black', 'condensed', 'type', 'mono']
const FONT_NAMES = { sans: 'Sans', grotesk: 'Grotesk', geo: 'Geometric', rounded: 'Rounded', serif: 'Serif', slab: 'Slab', didone: 'Didone', display: 'Display', black: 'Black', condensed: 'Condensed', type: 'Typewriter', mono: 'Mono' }
const ROLES = [
  ['accent', 'Accent', 'The main button, and what is chosen'], ['bg', 'Background', 'Behind everything'], ['surface', 'Surface', 'Cards and fields'], ['raised', 'Raised', 'Buttons, menus, what is under the pointer'],
  ['line', 'Lines', 'Borders and dividers'], ['text', 'Text', 'Words'], ['muted', 'Quiet text', 'Labels and explanations'], ['good', 'Good', 'Done, connected'], ['warn', 'Attention', 'Waits for you'], ['bad', 'Trouble', 'Failed, deleted'],
]

// ---- colours as numbers
const hex2 = n => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')
const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16))
const lightOf = h => { const [r, g, b] = rgbOf(h).map(v => { const x = v / 255; return x <= 0.03928 ? x / 12.92 : Math.pow((x + 0.055) / 1.055, 2.4) }); return 0.2126 * r + 0.7152 * g + 0.0722 * b }
export const contrastOf = (a, b) => { const x = lightOf(a), y = lightOf(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) }
const toHsv = h => { const [r, g, b] = rgbOf(h).map(v => v / 255), top = Math.max(r, g, b), d = top - Math.min(r, g, b); const hue = d === 0 ? 0 : top === r ? ((g - b) / d + 6) % 6 : top === g ? (b - r) / d + 2 : (r - g) / d + 4; return { h: hue * 60, s: top ? d / top : 0, v: top } }
const toHex = ({ h, s, v }) => { const f = n => { const k = (n + h / 60) % 6; return v - v * s * Math.max(0, Math.min(k, 4 - k, 1)) }; return '#' + hex2(f(5) * 255) + hex2(f(3) * 255) + hex2(f(1) * 255) }
const isHex = w => /^#[0-9a-f]{6}$/i.test(w)
const mix = (a, b) => { const o = { ...a }; for (const [k, v] of Object.entries(b ?? {})) o[k] = v && typeof v === 'object' && !Array.isArray(v) && a?.[k] && typeof a[k] === 'object' ? { ...a[k], ...v } : v; return o }

export const useLook = () => {
  const settings = useRecords('settings'), styles = useRecords('styles'), here = useStyle()
  const look = settings.get('look') ?? { style: 'night', over: {} }, chosen = styles.find(s => s.id === look.style) ?? styles[0], over = look.over ?? {}
  const base = chosen?.style ?? here, now = mix(base, over)
  const put = f => settings.put('look', { over: mix(over, f) })
  const drop = (...keys) => { const o = { ...over }; for (const k of keys) delete o[k]; settings.put('look', { over: o }) }
  return { styles, chosen, base, over, now, put, drop, choose: id => settings.put('look', { style: id, over: {} }), settings }
}

export default function SettingsLook() {
  const look = useLook(), changed = Object.keys(look.over).length > 0
  return (
    <SettingsColumn title="Look" about="One look for every page, on all of your devices. A page that brings its own style keeps it.">
      <LookPreview look={look} />
      <StylePick look={look} />
      <ColourRows look={look} />
      <TypeRows look={look} />
      <ShapeRows look={look} />
      {changed && <LookKeep look={look} />}
      <SettingGroup plain title="Ask for a style" about="An agent can write any look, down to how each button is drawn."><SettingAsk placeholder={screen.narrow ? 'Ink on cream …' : 'Warm paper, ink blue, narrow type …'} ask={w => `Make a new style and use it: ${w}`} button="Make it" /></SettingGroup>
    </SettingsColumn>
  )
}

// A piece of Vampi in the look as it is now.
export function LookPreview({ look }) {
  const c = look.now.colors, [on, setOn] = useState(true), [tab, setTab] = useState('Week')
  return (
    <Styled with={look.now}>
      <Col w="fill" bg="bg" color="text" border="line" borderW={Math.max(1, look.now.line)} radius="card" clip label="How it looks">
        <Row w="fill" gap={0} align="stretch">
          {!screen.narrow && (
            <Col w={148} gap={2} pad={12} border="line" borders="r">
              {[['home', 'Home'], ['chart', 'Spending'], ['check', 'Tasks'], ['calendar', 'Week']].map(([icon, title], i) => (
                <Row key={title} w="fill" h={look.now.control.h - 2} gap={9} pad={[8, 0]} radius="control" bg={i === 1 ? 'raised' : undefined}><Icon name={icon} size={16} color={i === 1 ? 'text' : 'muted'} /><Text size="sm" weight={500} color={i === 1 ? 'text' : 'muted'}>{title}</Text></Row>
              ))}
            </Col>
          )}
          <Col grow gap={14} pad={screen.narrow ? 14 : 18}>
            <Row w="fill" gap={8}>
              <Col grow gap={2}><Text size="xl" font="title" weight={look.now.weights.title} lines={1}>Spending</Text><Text size="sm" color="muted" lines={1}>December, so far</Text></Col>
              <Button kind="primary" icon="plus" size="sm">Add</Button>
            </Row>
            <Card gap={12}>
              <Row w="fill" gap={8}><Text weight={600} grow>€ 1,284</Text><Badge tone="good">12% less</Badge>{!screen.narrow && <Badge tone="warn">2 to check</Badge>}</Row>
              <Chart values={[42, 61, 38, 90, 55, 73, 48, 66, 30, 81, 52, 44]} axis={false} h={64} />
            </Card>
            <Row w="fill" gap={10} wrap={screen.narrow}><Choice size="sm" value={tab} options={['Week', 'Month']} onChange={setTab} /><Space /><Switch checked={on} onChange={setOn} label="An example of a switch" /><Button size="sm">Plain</Button><Button size="sm" kind="quiet">Quiet</Button></Row>
          </Col>
        </Row>
      </Col>
    </Styled>
  )
}

export function StylePick({ look }) {
  const [more, setMore] = useState(false), all = look.styles, most = screen.narrow ? 6 : 8, shown = more || all.length <= most ? all : all.slice(0, most)
  return (
    <SettingGroup plain title="Style" action={shown.length < all.length && <Button kind="quiet" size="sm" onPress={() => setMore(true)}>{`All ${all.length}`}</Button>}>
      {!all.length ? <Text size="sm" color="muted">The styles are not here yet.</Text> : (
        <Grid cols={screen.narrow ? 2 : 4} gap={12}>{shown.map(s => <StyleTile key={s.id} item={s} on={s.id === look.chosen?.id} onPress={() => look.choose(s.id)} />)}</Grid>
      )}
    </SettingGroup>
  )
}

export function StyleTile({ item, on, onPress }) {
  const s = useStyle(), its = item.style
  return (
    <Col w="fill" gap={8} onPress={onPress} label={`Style ${item.title}${on ? ', in use' : ''}`} tip={item.about}>
      <Styled with={its}>
        <Col w="fill" h={92} pad={12} gap={8} bg="bg" color="text" border={on ? s.colors.accent : its.colors.line} borderW={on ? 2 : 1} radius={Math.max(4, s.radius.card - 2)} clip>
          <Text size={20} font="title" weight={its.weights.title} leading={1}>Aa</Text>
          <Row w="fill" grow gap={6} align="end">
            <Row w={34} h={16} radius={Math.min(8, its.radius.control)} bg="accent" /><Row w={24} h={16} radius={Math.min(8, its.radius.control)} bg="raised" border="line" borderW={its.line} />
            <Space /><Col w={7} h={7} radius={4} bg="good" /><Col w={7} h={7} radius={4} bg="warn" /><Col w={7} h={7} radius={4} bg="bad" />
          </Row>
        </Col>
      </Styled>
      <Row w="fill" gap={6}><Text size="sm" weight={on ? 600 : 400} color={on ? 'text' : 'muted'} lines={1} grow>{item.title}</Text>{item.parts?.length > 0 && <Icon name="layers" size={13} color="muted" tip={`Draws its own ${item.parts.join(', ')}`} />}</Row>
    </Col>
  )
}

export function ColourRows({ look }) {
  const [open, setOpen] = useState(''), [all, setAll] = useState(false), c = look.now.colors, mine = look.over.colors
  const shown = all ? ROLES : ROLES.slice(0, 3)
  return (
    <SettingGroup title="Colours" action={mine && <Button kind="quiet" size="sm" icon="undo" onPress={() => look.drop('colors')}>{`As in ${look.chosen?.title}`}</Button>}>
      {shown.map(([id, title, about]) => (
        <SettingRow key={id} icon={<Swatch color={c[id]} />} title={title} about={about} open={open === id} onPress={() => setOpen(open === id ? '' : id)} label={`Change ${title.toLowerCase()}`}
          end={<ColourNote id={id} colors={c} changed={!!mine?.[id]} />}>
          <ColourPicker value={isHex(c[id] ?? '') ? c[id] : look.base.colors.text} onChange={v => look.put({ colors: { ...(mine ?? {}), [id]: v, ...(id === 'accent' ? { onAccent: contrastOf(v, look.base.colors.text) >= contrastOf(v, look.base.colors.bg) ? look.base.colors.text : look.base.colors.bg } : {}) } })} />
        </SettingRow>
      ))}
      {!all && <Row w="fill" h={44} gap={8} justify="center" onPress={() => setAll(true)} hover={{ bg: 'raised/60' }} label="Show all colours">{ROLES.slice(3).map(([id]) => <Col key={id} w={12} h={12} radius={6} bg={c[id]} border="line" />)}<Text size="sm" color="muted">{`${ROLES.length - 3} more`}</Text></Row>}
    </SettingGroup>
  )
}

export function Swatch({ color, size = 28 }) {
  const s = useStyle()
  return <Col w={size} h={size} radius={Math.min(s.radius.control, size / 2)} bg={color} border="line" borderW={1} motion="smooth" />
}

// What it is, and whether it can be read where it stands.
export function ColourNote({ id, colors: c, changed }) {
  const on = { text: c.bg, muted: c.bg, good: c.bg, warn: c.bg, bad: c.bg, accent: c.onAccent }[id], k = on && isHex(on) && isHex(c[id] ?? '') ? contrastOf(c[id], on) : null, low = k !== null && k < (id === 'text' || id === 'muted' ? 4.5 : 3)
  return (
    <Row gap={12}>
      {low && <Text size="sm" color="warn" lines={1}>{screen.narrow ? 'Hard to read' : `Hard to read, ${k.toFixed(1)} to 1`}</Text>}
      {!(low && screen.narrow) && <Text size="sm" mono color={changed ? 'text' : 'muted'} lines={1}>{c[id]}</Text>}
    </Row>
  )
}

export function ColourPicker({ value, onChange }) {
  const s = useStyle(), [at, setAt] = useState({ of: value, ...toHsv(value) }), [typed, setTyped] = useState(null)
  // The place on the field is kept, so that grey does not forget which colour it was.
  const now = at.of === value ? at : { of: value, ...toHsv(value) }, high = 132, part = (x, w) => Math.max(0, Math.min(1, x / Math.max(1, w)))
  const set = f => { const next = { ...now, ...f }, h = toHex(next); setAt({ ...next, of: h }); setTyped(null); onChange(h) }
  const pick = e => set({ s: part(e.x, e.w), v: 1 - part(e.y, e.h) }), turn = e => set({ h: Math.min(359.9, part(e.x, e.w) * 360) })
  const pure = h => toHex({ h: h % 360, s: 1, v: 1 }), white = toHex({ h: 0, s: 0, v: 1 }), black = toHex({ h: 0, s: 0, v: 0 })
  return (
    <Col w="fill" gap={12}>
      <Draw w="fill" h={high} radius="control" label="How strong and how light" cursor="crosshair" onPress={pick} onDrag={pick}>
        {({ w, h }) => (
          <>
            <Rect x={0} y={0} w={w} h={h} fill={{ from: white, to: pure(now.h), angle: 90 }} />
            <Rect x={0} y={0} w={w} h={h} fill={{ from: black + '00', to: black, angle: 180 }} />
            <Circle cx={Math.max(8, Math.min(w - 8, now.s * w))} cy={Math.max(8, Math.min(h - 8, (1 - now.v) * h))} r={7} fill={value} stroke={now.v > 0.6 && now.s < 0.5 ? black : white} strokeW={2} />
          </>
        )}
      </Draw>
      <Row w="fill" gap={12} wrap={screen.narrow}>
        <Draw w="fill" h={24} label="Which colour" cursor="pointer" onPress={turn} onDrag={turn} minW={180} grow>
          {({ w }) => (
            <>
              {[0, 60, 120, 180, 240, 300].map((h, i) => <Rect key={h} x={i * w / 6} y={7} w={w / 6 + 0.5} h={10} fill={{ from: pure(h), to: pure(h + 60), angle: 90 }} />)}
              <Circle cx={Math.max(8, Math.min(w - 8, now.h / 360 * w))} cy={12} r={8} fill={pure(now.h)} stroke={white} strokeW={2} />
            </>
          )}
        </Draw>
        <Input w={Math.max(112, Math.round(9.6 * useStyle().sizes.md))} value={typed ?? value} label="As a number" onChange={v => { const t = v.trim().toLowerCase(), h = t[0] === '#' ? t : '#' + t; setTyped(v); if (isHex(h)) { setAt({ of: h, ...toHsv(h) }); onChange(h) } }} />
      </Row>
      {typed !== null && !isHex(typed.trim()[0] === '#' ? typed.trim() : '#' + typed.trim()) && <Text size="sm" color="muted">Six letters or digits, like {value}</Text>}
    </Col>
  )
}

export function TypeRows({ look }) {
  const now = look.now, base = look.base, [open, setOpen] = useState(''), step = TEXTS.find(t => Math.round(base.sizes.md * t.by) === now.sizes.md)?.value
  const size = by => look.put({ sizes: Object.fromEntries(Object.entries(base.sizes).map(([k, v]) => [k, Math.max(11, Math.round(v * by))])) })
  return (
    <SettingGroup title="Type">
      <SettingRow title="Size" under end={<Choice size="sm" wide={screen.narrow} value={step} options={TEXTS} onChange={v => size(TEXTS.find(t => t.value === v).by)} />} />
      {[['title', 'Titles'], ['body', 'Everything else']].map(([k, title]) => (
        <SettingRow key={k} title={title} open={open === k} onPress={() => setOpen(open === k ? '' : k)} end={<Text font={now.fonts[k]} lines={1}>{FONT_NAMES[now.fonts[k]] ?? now.fonts[k]}</Text>}>
          <FontPick value={now.fonts[k]} onChange={f => look.put({ fonts: { ...(look.over.fonts ?? {}), [k]: f } })} />
        </SettingRow>
      ))}
    </SettingGroup>
  )
}

export function FontPick({ value, onChange }) {
  const s = useStyle()
  return (
    <Grid cols={screen.narrow ? 2 : 4} gap={6}>
      {FONTS.map(f => (
        <Row key={f} w="fill" h={s.control.h + 10} pad={[12, 0]} radius="control" bg={f === value ? 'raised' : undefined} border={f === value ? 'muted' : 'line'} borderW={1} hover={{ border: 'muted' }} onPress={() => onChange(f)} label={`Font ${FONT_NAMES[f]}`}>
          <Text font={f} lines={1} color={f === value ? 'text' : 'muted'}>{FONT_NAMES[f]}</Text>
        </Row>
      ))}
    </Grid>
  )
}

export function ShapeRows({ look }) {
  const { now, base } = look, space = SPACES.find(t => Math.round(base.control.h * t.by) === now.control.h)?.value
  const roomy = by => look.put({ control: { h: Math.round(base.control.h * by), pad: Math.round(base.control.pad * by), touch: Math.max(40, Math.round(base.control.touch * Math.max(1, by))) }, card: { ...(look.over.card ?? {}), pad: Math.round((base.card.pad ?? 18) * by) } })
  return (
    <SettingGroup title="Shape">
      <SettingRow title="Density" under end={<Choice size="sm" wide={screen.narrow} value={space} options={SPACES} onChange={v => roomy(SPACES.find(t => t.value === v).by)} />} />
      <SettingRow title="Corners" under end={<Choice size="sm" wide={screen.narrow} value={now.radius.control} options={CORNERS} onChange={r => look.put({ radius: { control: r, card: Math.round(r * 1.5) } })} />} />
      <SettingRow title="Lines" under end={<Choice size="sm" wide={screen.narrow} value={now.line} options={LINES} onChange={line => look.put({ line })} />} />
    </SettingGroup>
  )
}

export function LookKeep({ look }) {
  const [name, setName] = useState(''), t = look.chosen?.title ?? 'the style', id = name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''), taken = look.styles.some(s => s.id === id)
  const keep = () => { if (!id || taken) return; look.styles.put(id, { title: name.trim(), about: `Made from ${t}`, own: true, dark: look.chosen?.dark, style: look.now, parts: look.chosen?.parts ?? [] }); look.choose(id); setName('') }
  return (
    <SettingGroup title="Your changes" about={`Laid over ${t}. They are in use already.`}>
      <Col w="fill" gap={12} pad={16}>
        <Row w="fill" gap={8}><Input grow value={name} onChange={setName} onEnter={keep} placeholder="Name this style" /><Button onPress={keep} off={!id || taken}>Keep</Button></Row>
        {taken && id && <Text size="sm" color="warn">There is a style with that name already.</Text>}
        <SettingActs><Button kind="quiet" icon="undo" onPress={() => look.choose(look.chosen?.id ?? 'night')}>{`Back to ${t} as it was`}</Button></SettingActs>
      </Col>
    </SettingGroup>
  )
}

const C = (bg, surface, raised, line, text, muted, accent, onAccent, good, warn, bad) => ({ bg, surface, raised, line, text, muted, accent, onAccent, good, warn, bad })
// Styles come whole: what one leaves out is filled in from Night.
const WHOLE = { colors: C('#0c0b0b', '#131211', '#1c1a19', '#2a2726', '#eeebe9', '#9b9490', '#c61b36', '#ffffff', '#7fb394', '#d6a65a', '#ee7f76'), fonts: { body: 'sans', title: 'sans', mono: 'mono' }, sizes: { xs: 11, sm: 13, md: 14, lg: 16, xl: 20, title: 28, hero: 44 }, weights: { title: 600, label: 500 },
  radius: { control: 8, card: 12, pill: 999 }, control: { h: 34, touch: 44, pad: 14 }, card: { bg: 'surface', border: 'line', pad: 18, shadow: null }, line: 1 }
export const samples = {
  settings: [{ id: 'look', style: 'night', over: {} }],
  styles: [
    { id: 'night', title: 'Night', about: 'Near black, warm greys and one deep red', dark: true, style: {} },
    { id: 'slate', title: 'Slate', about: 'Blue greys', dark: true, style: { colors: C('#0d1014', '#13171c', '#1b2027', '#2b323b', '#e8ebef', '#939ca8', '#4573c4', '#ffffff', '#7ab59a', '#d3a75f', '#ec8078') } },
    { id: 'pine', title: 'Pine', about: 'Dark green', dark: true, style: { colors: C('#0b0f0d', '#111613', '#19201c', '#28322c', '#e8ece9', '#909c95', '#2f7d58', '#ffffff', '#83bd97', '#d2a95e', '#e98379') } },
    { id: 'paper', title: 'Paper', about: 'Warm white and ink', style: { colors: C('#faf8f5', '#ffffff', '#f0ece6', '#ddd6cd', '#231f1d', '#665e59', '#b5172f', '#ffffff', '#286442', '#7d5310', '#a92b25'), fonts: { body: 'sans', title: 'serif' } } },
    { id: 'fog', title: 'Fog', about: 'Cool white and blue', style: { colors: C('#f5f7f9', '#ffffff', '#e9edf1', '#d3dae1', '#1a2028', '#55606d', '#2d5fae', '#ffffff', '#1f6448', '#77540f', '#a62e2b'), radius: { control: 12, card: 18 } } },
    { id: 'ledger', title: 'Ledger', about: 'Ruled, square, typewritten', style: { colors: C('#f1f3e6', '#fafbf3', '#e2e7cf', '#2f4031', '#1c261d', '#56644f', '#1f5b3a', '#ffffff', '#1f5b3a', '#7a5200', '#9a2f1f'), fonts: { body: 'grotesk', title: 'type' }, radius: { control: 0, card: 0 }, line: 1 }, parts: ['Table', 'Button'] },
    { id: 'poster', title: 'Poster', about: 'Loud type on yellow', style: { colors: C('#f6c927', '#fbd94f', '#e9b90f', '#1a1708', '#1a1708', '#574b0e', '#1a1708', '#f6c927', '#27590e', '#7a3d00', '#a01414'), fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 }, line: 2 }, parts: ['Shell', 'Button'] },
    { id: 'terminal', title: 'Phosphor', about: 'Green on black', dark: true, style: { colors: C('#050805', '#0a100a', '#122012', '#1f3a1f', '#b9f5b9', '#6ea56e', '#39d353', '#041004', '#39d353', '#d6c25a', '#f0806a'), fonts: { body: 'mono', title: 'mono' }, radius: { control: 2, card: 2 } } },
    { id: 'dusk', title: 'Dusk', about: 'Plum and brass', dark: true, own: true, style: { colors: C('#141016', '#1b161e', '#261f2a', '#3a3040', '#efe8f0', '#a496a8', '#b98a3d', '#1a1206', '#83bd97', '#d9b26a', '#ec8078') } },
  ].map(s => ({ ...s, style: mix(WHOLE, s.style) })),
}
export const states = {
  'accent open': { press: ['Change accent'] },
  'larger, square and serif': { press: ['Large', 'Square', 'Roomy', 'Strong', 'Titles', 'Font Didone', 'Show all colours'] },
  'a hard colour': { records: { settings: [{ id: 'look', style: 'paper', over: { colors: { muted: '#998f83', accent: '#f0c05a', onAccent: '#ffffff' } } }] }, press: ['Show all colours', 'Change quiet text'] },
  poster: { press: ['All 9', 'Style Poster'] }, 'no styles': { records: { styles: [] } },
}
