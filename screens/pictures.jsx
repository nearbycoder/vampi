import { bar } from 'kit/layout'

// Small pictures of pages, and what stands there until the code of one is here.
export const page = { title: 'Pictures', icon: 'image', about: 'Pages as they look, small' }
export const samples = { pages: [{ id: 'board', path: 'apps/board', title: 'Launch board' }, { id: 'metronome', path: 'apps/metronome', title: 'Metronome' }, { id: 'pulls', path: 'pages/pulls', title: 'Pull requests' }, { id: 'metrics', path: 'pages/metrics', title: 'Weekly metrics' }] }

const HERE = { bg: 'bg', surface: 'surface', text: 'text', muted: 'muted', accent: 'accent', line: 'line' }
const PARTS = [
  (o, m, u, top, wide) => [0.5, 0.36, 0.58, 0.42, 0.3].forEach((v, i) => { const y = top + i * 9 * u; o[i === 1 ? 'accent' : 'line'] += bar(m, y, 4 * u, 4 * u, u); o.muted += bar(m + 8 * u, y + 0.9 * u, wide * v, 2.2 * u, u) }),
  (o, m, u, top, wide, h) => [0.35, 0.6, 0.48, 0.8, 0.66, 0.95, 0.74].forEach((v, i) => { const high = v * (h - top - m); o[i === 5 ? 'accent' : 'line'] += bar(m + i * wide / 7, h - m - high, wide / 7 - 2 * u, high, u) }),
  (o, m, u, top, wide, h) => [0.12, 0.17, 0.1, 0.15, 0.12, 0.18].forEach((v, i) => { const x = m + (i % 3) * (wide + 3 * u) / 3, y = top + Math.floor(i / 3) * (h - top - m + 3 * u) / 2; o.surface += bar(x, y, (wide - 6 * u) / 3, (h - top - m - 3 * u) / 2, 1.6 * u); o[i ? 'muted' : 'accent'] += bar(x + 3 * u, y + 4 * u, wide * v, 2.2 * u, u) }),
]
// Stands for a page until its code is here: its colours, and a composition that is always the same for the same name.
export function Cover({ look = HERE, name = '', w, h }) {
  const c = { ...HERE, ...look }, m = w * 0.09, u = w / 100, kind = [...name].reduce((n, x) => n + x.charCodeAt(0), name.length) % 4
  const o = { surface: '', line: '', muted: '', text: bar(m, m, (w - 2 * m) * 0.34, 4.4 * u, u), accent: '' }, r = Math.min(w, h) * 0.24, y = h / 2 + 5 * u
  if (kind < 3) PARTS[kind](o, m, u, m + 13 * u, w - 2 * m, h); else o.text += bar(w / 2 - 7 * u, h / 2 + 3 * u, 14 * u, 4 * u, u)
  return (
    <Draw w={w} h={h} bg={c.bg}>
      {['surface', 'line', 'muted', 'text', 'accent'].map(k => o[k] && <Path key={k} d={o[k]} fill={c[k]} />)}
      {kind === 3 && <Circle cx={w / 2} cy={y} r={r} stroke={c.line} strokeW={3 * u} />}
      {kind === 3 && <Arc cx={w / 2} cy={y} r={r} from={-90} to={150} stroke={c.accent} strokeW={3 * u} />}
    </Draw>
  )
}

// A page as it looks, small. `of` is a row of `pages`.
export function Picture({ of, w, view = [960, 640], h }) {
  const s = useStyle(), high = h ?? Math.round(w * view[1] / view[0])
  return <Preview page={of.path ?? ''} w={w} h={high} view={view} radius="card" border="line" borderW={s.line} label={of.title}><Cover look={of.look} name={of.title} w={w} h={high} /></Preview>
}

// For looking at them by themselves.
export default function Pictures() {
  const cols = screen.narrow ? 2 : 4, w = Math.floor((screen.width - 48 - 16 * (cols - 1)) / cols)
  return <Grid w="fill" cols={cols} gap={16} pad={24}>{useRecords('pages').flatMap(p => [<Picture key={p.id} of={p} w={w} />, <Cover key={p.id + '-cover'} name={p.title} w={w} h={Math.round(w * 2 / 3)} />])}</Grid>
}
