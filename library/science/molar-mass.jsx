export const page = { title: 'Molar mass', icon: 'atom', about: 'Weigh a formula, element by element' }
export const samples = { './compounds': [{ f: 'CuSO4·5H2O', name: 'Blue vitriol' }, { f: 'C8H10N4O2', name: 'Caffeine' }, { f: 'NaCl', name: 'Table salt' }, { f: 'Ca(OH)2', name: 'Slaked lime' }] }

// Standard atomic weights, in order of atomic number. Whole numbers are the longest-lived isotope.
const MASS = 'H1.008 He4.0026 Li6.94 Be9.0122 B10.81 C12.011 N14.007 O15.999 F18.998 Ne20.18 Na22.99 Mg24.305 Al26.982 Si28.085 P30.974 S32.06 Cl35.45 Ar39.95 K39.098 Ca40.078 Sc44.956 Ti47.867 V50.942 Cr51.996 Mn54.938 Fe55.845 Co58.933 Ni58.693 Cu63.546 Zn65.38 Ga69.723 Ge72.63 As74.922 Se78.971 Br79.904 Kr83.798 Rb85.468 Sr87.62 Y88.906 Zr91.224 Nb92.906 Mo95.95 Tc97 Ru101.07 Rh102.91 Pd106.42 Ag107.87 Cd112.41 In114.82 Sn118.71 Sb121.76 Te127.6 I126.9 Xe131.29 Cs132.91 Ba137.33 La138.91 Ce140.12 Pr140.91 Nd144.24 Pm145 Sm150.36 Eu151.96 Gd157.25 Tb158.93 Dy162.5 Ho164.93 Er167.26 Tm168.93 Yb173.05 Lu174.97 Hf178.49 Ta180.95 W183.84 Re186.21 Os190.23 Ir192.22 Pt195.08 Au196.97 Hg200.59 Tl204.38 Pb207.2 Bi208.98 Po209 At210 Rn222 Fr223 Ra226 Ac227 Th232.04 Pa231.04 U238.03 Np237 Pu244 Am243 Cm247 Bk247 Cf251 Es252 Fm257 Md258 No259 Lr266 Rf267 Db268 Sg269 Bh270 Hs269 Mt278 Ds281 Rg282 Cn285 Nh286 Fl290 Mc290 Lv293 Ts294 Og294'.split(' ').map(s => { const [, el, m] = s.match(/([A-Za-z]+)([\d.]+)/); return [el, Number(m)] })
const OF = Object.fromEntries(MASS), LAST = [2, 10, 18, 36, 54, 86, 118]
// Row and column in the table. The two long rows of f metals stand below it.
function place(z) {
  const p = LAST.findIndex(l => z <= l), i = z - (p ? LAST[p - 1] : 0), size = LAST[p] - (p ? LAST[p - 1] : 0)
  if (p > 4 && i > 2 && i < 17) return [p + 2.35, i]
  return [p, i <= (p ? 2 : 1) ? i - 1 : 17 - (size - i)]
}
const TABLE = MASS.map(([el], i) => { const [r, c] = place(i + 1); return { el, r, c } })
const PADS = [...'1234567890'].map((k, i) => ({ k, r: 1.1, c: i + 2, w: 1 })).concat([{ k: '(', r: 2.1, c: 2, w: 2 }, { k: ')', r: 2.1, c: 4, w: 2 }, { k: '·', r: 2.1, c: 6, w: 2 }, { k: 'back', r: 2.1, c: 8, w: 4 }])

// "CuSO4·5H2O" gives { Cu: 1, S: 1, O: 9, H: 10 }, or says what is wrong.
function parse(words) {
  const sum = {}
  for (const piece of words.replace(/\s/g, '').split(/[·.*]/)) {
    const [, many, rest] = piece.match(/^(\d*)(.*)$/), back = [{}]
    if (!rest) return { error: 'Something is missing after the dot.' }
    for (const [all, el, n, open, m] of rest.matchAll(/([A-Z][a-z]?)(\d*)|([(\[])|[)\]](\d*)|./g)) {
      if (el) { if (!OF[el]) return { error: `There is no element ${el}.` }; back.at(-1)[el] = (back.at(-1)[el] ?? 0) + Number(n || 1) }
      else if (open) back.push({})
      else if (/^[)\]]/.test(all)) { if (back.length < 2) return { error: 'A bracket closes that never opened.' }; for (const [k, v] of Object.entries(back.pop())) back.at(-1)[k] = (back.at(-1)[k] ?? 0) + v * Number(m || 1) }
      else return { error: /[a-z]/.test(all) ? `An element starts with a capital: ${all.toUpperCase()}.` : `"${all}" has no place there.` }
    }
    if (back.length > 1) return { error: 'A bracket is still open.' }
    for (const [k, v] of Object.entries(back[0])) sum[k] = (sum[k] ?? 0) + v * Number(many || 1)
  }
  return { sum }
}
const mass = f => { const { sum } = parse(f); return sum ? Object.entries(sum).reduce((a, [k, v]) => a + OF[k] * v, 0) : 0 }
const Formula = ({ f, size, color }) => <Row align="end" gap={0}>{f.split(/((?<=[A-Za-z)\]])\d+)/).filter(Boolean).map((s, i) => { const low = i % 2 === 1; return <Text key={i} size={low ? size * 0.6 : size} weight={600} color={color} leading={low ? 1 : 1.15}>{s}</Text> })}</Row>

export default function MolarMass() {
  const n = screen.narrow, kept = useRecords('./compounds')
  const [f, setF] = useSaved('formula', 'CuSO4·5H2O')
  const [grams, setGrams] = useSaved('grams', 25)
  const [typing, setTyping] = useState(null)
  const [name, setName] = useState('')
  const { sum, error } = f.trim() ? parse(f) : {}, M = sum ? mass(f) : 0, parts = Object.entries(sum ?? {}).map(([el, k]) => ({ el, k, share: OF[el] * k / M })).sort((a, b) => b.share - a.share), known = kept.find(k => k.f === f)
  const cw = w => w / 18, rh = n ? 30 : 44, find = e => { const c = e.x / cw(e.w), r = e.y / rh, on = q => c >= q.c && c < q.c + (q.w ?? 1) && r >= q.r && r < q.r + 1; return PADS.find(on) ?? TABLE.find(on) }
  const press = e => { const q = find(e); if (q) setF(q.k === 'back' ? f.slice(0, -1) : f + (q.el ?? q.k)) }
  const table = ({ w }) => {
    const u = cw(w), g = n ? 1 : 2, box = (q, W = 1) => `M${(q.c * u + g).toFixed(1)} ${q.r * rh + g}h${(u * W - g * 2).toFixed(1)}v${rh - g * 2}h${(-u * W + g * 2).toFixed(1)}Z`, mine = TABLE.filter(q => sum?.[q.el])
    return (
      <>
        <Path d={TABLE.filter(q => !sum?.[q.el]).map(q => box(q)).join('')} fill="raised" />{mine.length > 0 && <Path d={mine.map(q => box(q)).join('')} fill="accent" />}
        <Path d={PADS.map(q => box(q, q.w)).join('')} stroke="line" strokeW={1} />
        {TABLE.map(q => <Label key={q.el} x={(q.c + 0.5) * u} y={(q.r + 0.5) * rh} anchor="center" base="middle" size={n ? 11 : 16} weight={sum?.[q.el] ? 700 : 500} color={sum?.[q.el] ? 'onAccent' : 'text'}>{q.el}</Label>)}
        {PADS.map(q => <Label key={q.k} x={(q.c + q.w / 2) * u} y={(q.r + 0.5) * rh} anchor="center" base="middle" size={n ? 12 : 16} color="muted">{q.k}</Label>)}
      </>
    )
  }
  const read = { g: +grams.toPrecision(5), mol: M ? +(grams / M).toPrecision(4) : 0 }
  const type = (k, w) => { setTyping({ k, w }); const v = Number(w.replace(',', '.')); if (w.trim() && isFinite(v) && v >= 0) setGrams(k === 'g' ? v : v * M) }
  const Amount = k => <Row key={k} grow minW={n ? 150 : 0} gap={8} align="end" border="line" borders="b" pad={[0, 0, 6, 0]}><Entry grow size={n ? 28 : 34} weight={600} label={k === 'g' ? 'Grams' : 'Moles'} value={typing?.k === k ? typing.w : String(read[k])} onChange={w => type(k, w)} /><Text size="lg" color="muted">{k}</Text></Row>
  const count = grams / (M || 1) * 6.02214076, e = count > 0 ? Math.floor(Math.log10(count)) : 0
  const keep = () => { if (name.trim() && sum) kept.add({ f, name: name.trim() }); setName('') }
  return (
    <Col w="fill" align="center" pad={n ? [14, 20] : [44, 36]}>
      <Col w={Math.min(1060, screen.width - (n ? 28 : 88))} gap={n ? 20 : 26}>
        <Row w="fill" gap={24} align="end" wrap={n}>
          <Col grow minW={n ? 340 : 0} gap={4}>{sum ? <Formula f={f} size={n ? 38 : 60} /> : <Text size={n ? 38 : 60} weight={600} leading={1.15} color={f ? 'bad' : 'muted'}>{f || 'Pick elements'}</Text>}<Text color={error ? 'bad' : 'muted'}>{error ?? known?.name ?? (sum ? 'Not named yet' : 'Press them in the table, or write below.')}</Text></Col>
          <Col gap={0} align={n ? 'start' : 'end'}><Text size={n ? 38 : 60} weight={700} leading={1.15} track={-1}>{M ? M.toFixed(2) : '0'}</Text><Text color="muted">grams a mole</Text></Col>
        </Row>
        <Draw w="fill" h={rh * 9.35 + 2} label="Periodic table: press an element" cursor="pointer" onPress={press}>{table}</Draw>
        <Row w="fill" gap={n ? 22 : 48} align="start" wrap={n}>
          <Col grow minW={n ? 340 : 0} gap={10}>
            <Row w="fill" gap={8}><Input placeholder="Ca(OH)2" label="Formula" value={f} onChange={setF} /><Button kind="outline" icon="trash" label="Clear" off={!f} onPress={() => setF('')} /></Row>
            {parts.map(q => <Row key={q.el} w="fill" gap={12}><Text w={52} weight={600}>{q.el} {q.k > 1 ? q.k : ''}</Text><Col grow h={8} bg="raised"><Col w={`${q.share * 100}%`} h={8} bg="accent" motion="smooth" /></Col><Text w={58} align="end">{(q.share * 100).toFixed(1)} %</Text></Row>)}
          </Col>
          <Col grow minW={n ? 340 : 0} gap={14}>
            <Row w="fill" gap={20}>{Amount('g')}{Amount('mol')}</Row>
            <Text color="muted">{M && count > 0 ? `${(count / 10 ** e).toFixed(2)} × 10 to the ${e + 23} formula units.` : 'Write an amount to turn grams into moles.'}</Text>
            <Col w="fill" gap={0} border="line" borders="t">
              {kept.map(k => <Row key={k.id} w="fill" minH={38} gap={10} border="line" borders="b" onPress={() => { setF(k.f); setTyping(null) }}><Text grow lines={1} weight={k === known ? 700 : 400}>{k.name}</Text><Text color="muted">{mass(k.f).toFixed(2)}</Text><Icon name="trash" size={14} color="muted" label="Remove" onPress={() => kept.remove(k.id)} /></Row>)}
              {sum && !known && <Row w="fill" pad={[10, 0, 0, 0]}><Input placeholder="Name it to keep it" value={name} onChange={setName} onEnter={keep} end={<Icon name="plus" size={16} label="Keep" onPress={keep} />} /></Row>}
            </Col>
          </Col>
        </Row>
      </Col>
    </Col>
  )
}
