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

export function Stat({ label, value, about, trend, icon, ...rest }) {
  return (
    <Card gap={6} {...rest}>
      <Row w="fill" gap={8}>
        <Text size="sm" color="muted" grow>{label}</Text>
        {icon && <Icon name={icon} size={16} color="muted" />}
      </Row>
      <Text size="title" font="title" weight={600} leading={1.1} lines={1}>{value}</Text>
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

// columns: [{ key, title, w, align, show: row => anything }]
export function Table({ columns, rows, onRow, empty = 'Nothing here yet' }) {
  const shown = screen.narrow ? columns.filter(c => !c.wideOnly) : columns
  const cell = c => ({ w: typeof c.w === 'number' ? c.w : undefined, grow: typeof c.w === 'number' ? undefined : c.w ?? 1, justify: c.align })
  return (
    <Col w="fill" gap={0}>
      <Row w="fill" gap={12} pad={[12, 8]} border="line" borders="b">
        {shown.map(c => <Row key={c.key} {...cell(c)}><Text size="sm" color="muted" lines={1}>{c.title}</Text></Row>)}
      </Row>
      {rows.map((r, i) => (
        <Row key={r.id ?? i} w="fill" gap={12} pad={[12, 10]} border="line" borders="b" onPress={onRow ? () => onRow(r) : undefined} hover={onRow ? { bg: 'raised' } : undefined}>
          {shown.map(c => {
            const { show } = c, v = show ? show(r) : r[c.key]
            return <Row key={c.key} {...cell(c)}>{typeof v === 'object' && v !== null ? v : <Text lines={1}>{String(v ?? '')}</Text>}</Row>
          })}
        </Row>
      ))}
      {rows.length === 0 && <Empty title={empty} />}
    </Col>
  )
}

const short = n => Math.abs(n) >= 1e6 ? +(n / 1e6).toFixed(1) + 'M' : Math.abs(n) >= 1e4 ? Math.round(n / 1e3) + 'k' : Math.abs(n) >= 1e3 ? +(n / 1e3).toFixed(1) + 'k' : String(+n.toFixed(1))

// values: numbers, or several lists of them as series: [{ name, values }]. Bars start at 0; a line whose values lie close together starts at the least, or at `from`.
export function Chart({ kind = 'bar', values = [], labels = [], series, h = 180, axis = true, from, color, format = short }) {
  const { chart } = useStyle()
  const sets = series ?? [{ values, color }]
  const all = sets.flatMap(s => s.values), most = Math.max(...all), least = Math.min(...all), base = from ?? (kind !== 'bar' && least > 0 && most - least < most / 2 ? least : 0), top = Math.max(most, base), low = Math.min(least, base), span = top - low || 1
  const n = Math.max(...sets.map(s => s.values.length), 1)
  return (
    <Draw w="fill" h={h}>
      {({ w }) => {
        const left = axis ? 36 : 0, foot = labels.length ? 20 : 4, high = h - foot - 8, wide = w - left
        const y = v => 8 + high * (1 - (v - low) / span)
        const every = Math.max(1, Math.ceil(n / Math.max(1, Math.floor(wide / 46))))
        const x = i => kind === 'bar' ? left + (i + 0.5) * wide / n : left + (n < 2 ? wide / 2 : 4 + i * (wide - 8) / (n - 1))
        return (
          <>
            {axis && [0, 0.5, 1].map(p => (
              <Fragment key={p}>
                <Line x1={left} x2={w} y1={y(low + span * p)} y2={y(low + span * p)} stroke="line" strokeW={1} />
                <Label x={left - 8} y={y(low + span * p)} anchor="end" base="middle" size={11} color="muted">{format(low + span * p)}</Label>
              </Fragment>
            ))}
            {sets.map((s, k) => {
              const ink = s.color ?? chart[k % chart.length]
              if (kind === 'bar') {
                const each = Math.min(38, wide / n * 0.68) / sets.length
                return s.values.map((v, i) => <Rect key={k + ':' + i} x={x(i) - each * sets.length / 2 + each * k} y={Math.min(y(v), y(0))} w={Math.max(1, each - 1)} h={Math.max(1, Math.abs(y(v) - y(0)))} r={Math.min(4, each / 3)} fill={ink} motion="smooth" />)
              }
              const line = s.values.map((v, i) => (i ? 'L' : 'M') + x(i).toFixed(1) + ' ' + y(v).toFixed(1)).join('')
              return (
                <Fragment key={k}>
                  {kind === 'area' && s.values.length > 1 && <Path d={line + 'L' + x(s.values.length - 1).toFixed(1) + ' ' + y(low) + 'L' + x(0).toFixed(1) + ' ' + y(low) + 'Z'} fill={{ from: ink + (ink[0] === '#' ? '' : '/35'), to: ink[0] === '#' ? ink + '00' : ink + '/0' }} opacity={ink[0] === '#' ? 0.35 : 1} />}
                  <Path d={line} stroke={ink} strokeW={2} />
                </Fragment>
              )
            })}
            {labels.map((l, i) => i % every === 0 && <Label key={i} x={x(i)} y={h - 4} anchor="center" size={11} color="muted">{l}</Label>)}
          </>
        )
      }}
    </Draw>
  )
}

export function Spark({ values, w = 96, h = 28, color = 'accent' }) {
  const top = Math.max(...values), low = Math.min(...values), span = top - low || 1
  return (
    <Draw w={w} h={h}>
      <Path d={values.map((v, i) => (i ? 'L' : 'M') + (2 + i * (w - 4) / Math.max(1, values.length - 1)).toFixed(1) + ' ' + (2 + (h - 4) * (1 - (v - low) / span)).toFixed(1)).join('')} stroke={color} strokeW={1.8} />
    </Draw>
  )
}

// parts: [{ value, label, color }]
export function Pie({ parts, size = 140, thick = 22, children }) {
  const { chart } = useStyle()
  const sum = parts.reduce((a, p) => a + p.value, 0) || 1, r = (size - thick) / 2
  let from = -90
  return (
    <Stack w={size} h={size} align="center" justify="center">
      <Draw w={size} h={size} x={0} y={0}>
        {parts.map((p, i) => {
          const a = from, b = from + 360 * p.value / sum
          from = b
          return p.value > 0 && <Arc key={p.label ?? i} cx={size / 2} cy={size / 2} r={r} from={a} to={Math.min(b, a + 359.9)} stroke={p.color ?? chart[i % chart.length]} strokeW={thick} cap="butt" />
        })}
      </Draw>
      {children}
    </Stack>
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
