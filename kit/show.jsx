// What shows a value: badges, numbers, people, tables and charts.

export function Badge({ tone, icon, children, color, ...rest }) {
  const ink = color ?? { good: 'good', warn: 'warn', bad: 'bad', accent: 'accent' }[tone] ?? 'muted'
  return (
    <Row w="hug" h={22} pad={[8, 0]} gap={5} radius="pill" bg={tone || color ? ink + '/15' : 'raised'} {...rest}>
      {icon && <Icon name={icon} size={12} color={ink} />}
      <Text size="xs" weight={600} color={ink} lines={1}>{children}</Text>
    </Row>
  )
}

const KEYS = { mod: ['Ctrl', 'Cmd'], alt: ['Alt', 'Option'], shift: ['Shift', 'Shift'], esc: ['Esc', 'Esc'], left: ['Left', 'Left'], right: ['Right', 'Right'], up: ['Up', 'Up'], down: ['Down', 'Down'], enter: ['Enter', 'Return'] }
// `<Kbd>mod K</Kbd>` says Ctrl or Cmd, whichever this machine has. `plain` leaves out the box.
export function Kbd({ children, plain }) {
  const s = useStyle(), words = String(children).split(' ').map(k => KEYS[k]?.[app.mac ? 1 : 0] ?? k).join(' ')
  if (plain) return <Text size="xs" color="muted" lines={1}>{words}</Text>
  return <Row w="hug" h={20} pad={[6, 0]} radius={Math.min(5, s.radius.control)} bg="raised" border="line"><Text size="xs" color="muted" lines={1}>{words}</Text></Row>
}

export function Avatar({ name = '?', size = 32, src, color = 'accent' }) {
  const letters = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('')
  return src ? <Image src={src} w={size} h={size} radius={size / 2} label={name} /> : (
    <Stack w={size} h={size} radius={size / 2} bg={color.includes('/') || color[0] === '#' ? color : color + '/20'} align="center" justify="center" label={name}>
      <Text size={Math.round(size * 0.36)} weight={600} color={color[0] === '#' ? '#ffffff' : 'text'}>{letters}</Text>
    </Stack>
  )
}

export function Stat({ label, value, about, trend, icon, values, color, ...rest }) {
  const hasSpark = Array.isArray(values) && values.length > 0
  const sparkColor = color ?? (trend !== undefined ? (trend >= 0 ? 'good' : 'bad') : 'accent')
  return (
    <Card gap={6} color={!hasSpark ? color : undefined} {...rest}>
      <Row w="fill" gap={8}>
        <Text size="sm" color="muted" grow>{label}</Text>
        {icon && <Icon name={icon} size={16} color="muted" />}
      </Row>
      <Text size="title" font="title" weight={600} leading={1.1} lines={1}>{value}</Text>
      {hasSpark && <Spark values={values} w="fill" h={24} color={sparkColor} />}
      {(about || trend !== undefined) && (
        <Row gap={6}>
          {trend !== undefined && <Text size="sm" weight={500} color={trend >= 0 ? 'good' : 'bad'}>{(trend >= 0 ? '+' : '') + trend + '%'}</Text>}
          {about && <Text size="sm" color="muted" lines={1}>{about}</Text>}
        </Row>
      )}
    </Card>
  )
}

export function Progress({ value = 0, color = 'accent', h = 6 }) {
  const at = Math.max(0, Math.min(1, value))
  return (
    <Draw w="fill" h={h}>
      {({ w }) => (
        <>
          <Rect x={0} y={0} w={w} h={h} r={h / 2} fill="text/15" />
          {at > 0 && <Rect x={0} y={0} w={Math.max(h, w * at)} h={h} r={h / 2} fill={color} motion="smooth" />}
        </>
      )}
    </Draw>
  )
}

export function Ring({ value = 0, size = 96, thick = 9, color = 'accent', children }) {
  const at = Math.max(0, Math.min(1, value)), r = (size - thick) / 2
  return (
    <Stack w={size} h={size} align="center" justify="center">
      <Draw w={size} h={size} x={0} y={0}>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke="text/15" strokeW={thick} />
        {at > 0 && <Arc cx={size / 2} cy={size / 2} r={r} from={-90} to={-90 + Math.min(359.9, 360 * at)} stroke={color} strokeW={thick} motion="smooth" />}
      </Draw>
      {children ?? <Text weight={600} size={Math.round(size / 5)}>{Math.round(at * 100) + '%'}</Text>}
    </Stack>
  )
}

export function Spinner({ size = 18, color = 'muted' }) { return <Icon name="spinner" size={size} color={color} spin /> }

function compareCellValues(a, b) {
  const na = typeof a === 'number' ? a : (typeof a === 'string' && a.trim() !== '' ? Number(a) : NaN)
  const nb = typeof b === 'number' ? b : (typeof b === 'string' && b.trim() !== '' ? Number(b) : NaN)
  if (Number.isFinite(na) && Number.isFinite(nb)) return na - nb
  if (typeof a === 'boolean' && typeof b === 'boolean') return (a ? 1 : 0) - (b ? 1 : 0)
  return String(a).localeCompare(String(b), undefined, { numeric: true, sensitivity: 'base' })
}

// columns: [{ key, title, w, align, sort, sortBy, show: row => anything }]
export function Table({ columns = [], rows = [], onRow, empty = 'Nothing here yet', sortable = false, defaultSort = null }) {
  const [sort, setSort] = useState(() => {
    if (!defaultSort) return null
    if (typeof defaultSort === 'string') return { key: defaultSort, dir: 'asc' }
    return defaultSort.key ? { key: defaultSort.key, dir: defaultSort.dir === 'desc' ? 'desc' : 'asc' } : null
  })
  const shown = screen.narrow ? columns.filter(c => !c.wideOnly) : columns
  const cell = c => ({ w: typeof c.w === 'number' ? c.w : undefined, grow: typeof c.w === 'number' ? undefined : c.w ?? 1, justify: c.align })
  const isSortable = c => c.sort !== false && (Boolean(sortable) || Boolean(c.sort))
  const toggleSort = c => setSort(prev => prev?.key === c.key ? { key: c.key, dir: prev.dir === 'asc' ? 'desc' : 'asc' } : { key: c.key, dir: 'asc' })

  const activeCol = sort ? columns.find(c => c.key === sort.key && isSortable(c)) : null
  const ordered = activeCol && rows.length > 1
    ? (() => {
        const { sort: sortFn, sortBy, key } = activeCol
        return rows.slice().sort((a, b) => {
          if (typeof sortFn === 'function') {
            const cmp = sortFn(a, b)
            return sort.dir === 'desc' ? -cmp : cmp
          }
          const va = sortBy ? sortBy(a) : a?.[key]
          const vb = sortBy ? sortBy(b) : b?.[key]
          if (va == null && vb == null) return 0
          if (va == null) return 1
          if (vb == null) return -1
          const cmp = compareCellValues(va, vb)
          return sort.dir === 'desc' ? -cmp : cmp
        })
      })()
    : rows

  return (
    <Col w="fill" gap={0}>
      <Row w="fill" gap={12} pad={[12, 8]} border="line" borders="b">
        {shown.map(c => {
          const canSort = isSortable(c)
          const active = canSort && sort?.key === c.key
          if (!canSort) return <Row key={c.key} {...cell(c)}><Text size="sm" color="muted" lines={1}>{c.title}</Text></Row>
          return (
            <Row key={c.key} {...cell(c)} gap={4} cursor="pointer" radius="control" hover={{ bg: 'raised' }}
              label={active ? `Sort by ${c.title} (${sort.dir === 'asc' ? 'ascending' : 'descending'})` : `Sort by ${c.title}`}
              onPress={() => toggleSort(c)}>
              <Text size="sm" color={active ? 'text' : 'muted'} weight={active ? 600 : undefined} lines={1}>{c.title}</Text>
              <Icon name={active && sort.dir === 'asc' ? 'chevron-up' : 'chevron-down'} size={13} color={active ? 'accent' : 'muted'} opacity={active ? 1 : 0.4} />
            </Row>
          )
        })}
      </Row>
      {ordered.map((r, i) => (
        <Row key={r?.id ?? i} w="fill" gap={12} pad={[12, 10]} border="line" borders="b" onPress={onRow ? () => onRow(r) : undefined} hover={onRow ? { bg: 'raised' } : undefined}>
          {shown.map(c => {
            const { show } = c, v = show ? show(r) : r?.[c.key]
            return <Row key={c.key} {...cell(c)}>{typeof v === 'object' && v !== null ? v : <Text lines={1}>{String(v ?? '')}</Text>}</Row>
          })}
        </Row>
      ))}
      {rows.length === 0 && (typeof empty === 'object' && empty !== null ? empty : <Empty title={empty} />)}
    </Col>
  )
}

const finite = (v, fallback = 0) => { const n = Number(v); return Number.isFinite(n) ? (n === 0 ? 0 : n) : fallback }
const fx = v => finite(v, 0).toFixed(1)
const short = n => {
  const v = finite(n, 0)
  const clean = Math.abs(v) < 1e-9 ? 0 : v
  return Math.abs(clean) >= 1e6 ? +(clean / 1e6).toFixed(1) + 'M' : Math.abs(clean) >= 1e4 ? Math.round(clean / 1e3) + 'k' : Math.abs(clean) >= 1e3 ? +(clean / 1e3).toFixed(1) + 'k' : String(+clean.toFixed(1))
}

// values: numbers, or several lists of them as series: [{ name, values }]. Bars start at 0; a line whose values lie close together starts at the least, or at `from`.
export function Chart({ kind = 'bar', values = [], labels = [], series, h = 180, axis = true, from, color, format = short, empty = 'No data' }) {
  const { chart } = useStyle()
  const rawSets = Array.isArray(series) ? series : [{ values: Array.isArray(values) ? values : [], color }]
  const sets = rawSets.map(s => ({ ...s, values: Array.isArray(s?.values) ? s.values.map(v => finite(v, 0)) : [] }))
  const all = sets.flatMap(s => s.values)
  const safeH = Math.max(40, finite(h, 180))

  if (all.length === 0) {
    return (
      <Draw w="fill" h={safeH}>
        {({ w }) => {
          const sw = Math.max(40, finite(w, 240))
          return (
            <>
              <Line x1={0} x2={sw} y1={safeH - 12} y2={safeH - 12} stroke="line" strokeW={1} />
              <Label x={sw / 2} y={safeH / 2} anchor="center" base="middle" size={12} color="muted">{empty}</Label>
            </>
          )
        }}
      </Draw>
    )
  }

  let most = all[0], least = all[0]
  for (let i = 1; i < all.length; i++) {
    if (all[i] > most) most = all[i]
    if (all[i] < least) least = all[i]
  }
  const hasFrom = from !== undefined && Number.isFinite(Number(from))
  const base = hasFrom ? Number(from) : (kind !== 'bar' && least > 0 && most - least < most / 2 ? least : 0)
  const top = Math.max(most, base), low = Math.min(least, base)
  const span = top - low > 0 ? top - low : 1
  const n = Math.max(...sets.map(s => s.values.length), 1)
  const zeroVal = Math.max(low, Math.min(top, 0))

  return (
    <Draw w="fill" h={safeH}>
      {({ w }) => {
        const sw = Math.max(40, finite(w, 240))
        const left = axis ? 36 : 0, foot = labels.length ? 20 : 4, high = Math.max(1, safeH - foot - 8), wide = Math.max(1, sw - left)
        const y = v => 8 + high * (1 - (finite(v, 0) - low) / span)
        const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(wide / 46))))
        const x = i => kind === 'bar' ? left + (i + 0.5) * wide / n : left + (n < 2 ? wide / 2 : 4 + i * Math.max(0, wide - 8) / (n - 1))
        const yZero = y(zeroVal)
        return (
          <>
            {axis && [0, 0.5, 1].map(p => (
              <Fragment key={p}>
                <Line x1={left} x2={sw} y1={y(low + span * p)} y2={y(low + span * p)} stroke="line" strokeW={1} />
                <Label x={left - 8} y={y(low + span * p)} anchor="end" base="middle" size={11} color="muted">{format(low + span * p)}</Label>
              </Fragment>
            ))}
            {low < 0 && top > 0 && <Line x1={left} x2={sw} y1={yZero} y2={yZero} stroke="muted/40" strokeW={1} />}
            {sets.map((s, k) => {
              if (!s.values.length) return null
              const ink = s.color ?? chart[k % chart.length]
              if (kind === 'bar') {
                const each = Math.max(2, Math.min(38, wide / n * 0.68) / Math.max(1, sets.length))
                return s.values.map((v, i) => {
                  const yv = y(v)
                  return <Rect key={k + ':' + i} x={x(i) - each * sets.length / 2 + each * k} y={Math.min(yv, yZero)} w={Math.max(1, each - 1)} h={Math.max(1, Math.abs(yv - yZero))} r={Math.min(4, each / 3)} fill={ink} motion="smooth" />
                })
              }
              if (s.values.length === 1) {
                const px = x(0), py = y(s.values[0])
                return (
                  <Fragment key={k}>
                    {kind === 'area' && <Line x1={px} x2={px} y1={py} y2={yZero} stroke={ink} strokeW={2} opacity={0.35} />}
                    <Circle cx={px} cy={py} r={4} fill={ink} />
                  </Fragment>
                )
              }
              const line = s.values.map((v, i) => (i ? 'L' : 'M') + fx(x(i)) + ' ' + fx(y(v))).join('')
              return (
                <Fragment key={k}>
                  {kind === 'area' && <Path d={line + 'L' + fx(x(s.values.length - 1)) + ' ' + fx(yZero) + 'L' + fx(x(0)) + ' ' + fx(yZero) + 'Z'} fill={{ from: ink + (ink[0] === '#' ? '' : '/35'), to: ink[0] === '#' ? ink + '00' : ink + '/0' }} opacity={ink[0] === '#' ? 0.35 : 1} />}
                  <Path d={line} stroke={ink} strokeW={2} />
                </Fragment>
              )
            })}
            {labels.map((l, i) => i % every === 0 && <Label key={i} x={x(i)} y={safeH - 4} anchor="center" size={11} color="muted">{l}</Label>)}
          </>
        )
      }}
    </Draw>
  )
}

export function Spark({ values = [], w = 96, h = 28, color = 'accent' }) {
  const pts = Array.isArray(values) ? values.map(v => finite(v, 0)) : []
  const safeH = Math.max(8, finite(h, 28))
  return (
    <Draw w={w} h={safeH}>
      {({ w: dw }) => {
        const sw = Math.max(8, finite(dw, typeof w === 'number' ? w : 96))
        if (pts.length === 0) return <Line x1={2} x2={sw - 2} y1={safeH / 2} y2={safeH / 2} stroke="line" strokeW={1.2} />
        if (pts.length === 1) return <Circle cx={sw / 2} cy={safeH / 2} r={2.5} fill={color} />
        let top = pts[0], low = pts[0]
        for (let i = 1; i < pts.length; i++) {
          if (pts[i] > top) top = pts[i]
          if (pts[i] < low) low = pts[i]
        }
        const flat = top === low
        const span = flat ? 1 : top - low
        const d = pts.map((v, i) => {
          const px = 2 + i * Math.max(0, sw - 4) / (pts.length - 1)
          const py = flat ? safeH / 2 : 2 + (safeH - 4) * (1 - (v - low) / span)
          return (i ? 'L' : 'M') + fx(px) + ' ' + fx(py)
        }).join('')
        return <Path d={d} stroke={color} strokeW={1.8} />
      }}
    </Draw>
  )
}

// parts: [{ value, label, color }]
export function Pie({ parts = [], size = 140, thick = 22, labels = true, children }) {
  const { chart } = useStyle()
  const safeSize = Math.max(24, finite(size, 140))
  const safeThick = Math.max(2, Math.min(safeSize / 2 - 1, finite(thick, 22)))
  const r = Math.max(1, (safeSize - safeThick) / 2)
  const items = (Array.isArray(parts) ? parts : []).map((p, i) => ({
    label: p?.label,
    color: p?.color ?? chart[i % chart.length],
    val: Math.max(0, finite(p?.value, 0)),
  }))
  const total = items.reduce((a, p) => a + p.val, 0)
  const slices = items.map(p => ({ ...p, pct: total > 0 ? Math.round((p.val / total) * 100) : 0 }))
  const lead = slices.reduce((best, p) => (!best || p.val > best.val ? p : best), null)
  const showLegend = labels !== false && slices.some(p => p.label !== undefined && p.label !== null && String(p.label).length > 0)

  let from = -90
  const ring = (
    <Stack w={safeSize} h={safeSize} align="center" justify="center">
      <Draw w={safeSize} h={safeSize} x={0} y={0}>
        {total <= 0 ? (
          <Circle cx={safeSize / 2} cy={safeSize / 2} r={r} stroke="text/15" strokeW={safeThick} />
        ) : (
          slices.map((p, i) => {
            if (p.val <= 0) return null
            const a = from, sweep = 360 * p.val / total, b = a + sweep
            from = b
            return <Arc key={p.label ?? i} cx={safeSize / 2} cy={safeSize / 2} r={r} from={a} to={Math.min(b, a + 359.9)} stroke={p.color} strokeW={safeThick} cap="butt" />
          })
        )}
      </Draw>
      {children !== undefined ? children : (
        <Col w="hug" align="center" gap={0}>
          <Text weight={600} size={Math.max(12, Math.round(safeSize / 6))} color={total > 0 ? 'text' : 'muted'}>
            {total > 0 && lead ? `${lead.pct}%` : '0%'}
          </Text>
          {safeSize >= 100 && (
            <Text size="xs" color="muted" lines={1} maxW={Math.max(40, safeSize - safeThick * 2 - 12)}>
              {total > 0 && lead?.label ? lead.label : total > 0 ? 'Top' : 'No data'}
            </Text>
          )}
        </Col>
      )}
    </Stack>
  )

  if (!showLegend) return ring
  return (
    <Col w="hug" align="center" gap={10}>
      {ring}
      <Row wrap gap={10} justify="center" maxW={Math.max(safeSize + 100, 260)}>
        {slices.map((p, i) => (
          <Row key={p.label ?? i} w="hug" gap={5}>
            <Dot tone={p.color} size={8} />
            <Text size="xs" color="muted" lines={1}>{p.label ?? `Part ${i + 1}`}</Text>
            <Text size="xs" weight={600} lines={1}>{`${p.pct}%`}</Text>
          </Row>
        ))}
      </Row>
    </Col>
  )
}

// The mark of Vampi: a V of two fangs.
export function Logo({ size = 20, color = 'accent' }) {
  return (
    <Draw w={size} h={size} view={[96, 96]} label="Vampi">
      <Path d="M3 7L35 17.4A190 190 0 0 0 46.3 90A165 165 0 0 1 3 7ZM93 7L61 17.4A190 190 0 0 1 49.7 90A165 165 0 0 0 93 7Z" fill={color} />
    </Draw>
  )
}

// A small light: something is on, waits or went wrong.
export function Dot({ tone = 'accent', size = 6, label }) { return <Col w={size} h={size} radius={size / 2} bg={tone} label={label} /> }
