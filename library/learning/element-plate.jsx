export const page = { title: 'Plate of the elements', icon: 'atom', about: 'All 118, learned one at a time', style: {
  dark: false, colors: { bg: '#efe6d2', surface: '#f7f0df', raised: '#e4d8bd', line: '#b8a983', text: '#2c2416', muted: '#7a6b4c', accent: '#8c2f1b', onAccent: '#fdf6e6' },
  fonts: { body: 'serif', title: 'didone' }, radius: { control: 0, card: 0 }, sizes: { md: 15 } } }

const ALL = `H Hydrogen,He Helium,Li Lithium,Be Beryllium,B Boron,C Carbon,N Nitrogen,O Oxygen,F Fluorine,Ne Neon,Na Sodium,Mg Magnesium,Al Aluminium,Si Silicon,P Phosphorus,S Sulfur,Cl Chlorine,Ar Argon,K Potassium,Ca Calcium,Sc Scandium,Ti Titanium,V Vanadium,Cr Chromium,Mn Manganese,Fe Iron,Co Cobalt,Ni Nickel,Cu Copper,Zn Zinc,Ga Gallium,Ge Germanium,As Arsenic,Se Selenium,Br Bromine,Kr Krypton,Rb Rubidium,Sr Strontium,Y Yttrium,Zr Zirconium,Nb Niobium,Mo Molybdenum,Tc Technetium,Ru Ruthenium,Rh Rhodium,Pd Palladium,Ag Silver,Cd Cadmium,In Indium,Sn Tin,Sb Antimony,Te Tellurium,I Iodine,Xe Xenon,Cs Caesium,Ba Barium,La Lanthanum,Ce Cerium,Pr Praseodymium,Nd Neodymium,Pm Promethium,Sm Samarium,Eu Europium,Gd Gadolinium,Tb Terbium,Dy Dysprosium,Ho Holmium,Er Erbium,Tm Thulium,Yb Ytterbium,Lu Lutetium,Hf Hafnium,Ta Tantalum,W Tungsten,Re Rhenium,Os Osmium,Ir Iridium,Pt Platinum,Au Gold,Hg Mercury,Tl Thallium,Pb Lead,Bi Bismuth,Po Polonium,At Astatine,Rn Radon,Fr Francium,Ra Radium,Ac Actinium,Th Thorium,Pa Protactinium,U Uranium,Np Neptunium,Pu Plutonium,Am Americium,Cm Curium,Bk Berkelium,Cf Californium,Es Einsteinium,Fm Fermium,Md Mendelevium,No Nobelium,Lr Lawrencium,Rf Rutherfordium,Db Dubnium,Sg Seaborgium,Bh Bohrium,Hs Hassium,Mt Meitnerium,Ds Darmstadtium,Rg Roentgenium,Cn Copernicium,Nh Nihonium,Fl Flerovium,Mc Moscovium,Lv Livermorium,Ts Tennessine,Og Oganesson`.split(',').map((s, i) => { const [sym, name] = s.split(' '); return { z: i + 1, sym, name, ...place(i + 1) } })

function place(z) {
  const start = [1, 3, 11, 19, 37, 55, 87], p = start.filter(s => z >= s).length, i = z - start[p - 1]
  if (p === 1) return { col: i ? 18 : 1, row: 1 }
  if (p < 4) return { col: i < 2 ? i + 1 : i + 11, row: p }
  if (p < 6) return { col: i + 1, row: p }
  return i < 2 ? { col: i + 1, row: p } : i < 17 ? { col: i + 1, row: p + 2.4, f: true } : { col: i - 13, row: p }
}
const KINDS = [
  ['Alkali metals', '#c96f4a', e => e.col === 1 && e.z > 1], ['Alkaline earth metals', '#d9a05b', e => e.col === 2], ['Lanthanides', '#a7b58a', e => e.f && e.z < 72], ['Actinides', '#8aa39b', e => e.f],
  ['Noble gases', '#8b9dbb', e => e.col === 18 && e.z < 118], ['Halogens', '#b7a0c0', e => e.col === 17 && e.z < 117], ['Metalloids', '#c2b04f', e => [5, 14, 32, 33, 51, 52].includes(e.z)],
  ['Other nonmetals', '#d8c08a', e => [1, 6, 7, 8, 15, 16, 34].includes(e.z)], ['Unknown chemistry', '#cfc5ad', e => e.z > 108 && e.z !== 112], ['Transition metals', '#c9b79a', e => e.col > 2 && e.col < 13], ['Other metals', '#b0a48f', () => true]]
const kindOf = e => KINDS.find(k => k[2](e))
const COMMON = [1, 2, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 22, 24, 25, 26, 27, 28, 29, 30, 33, 35, 36, 47, 50, 51, 53, 54, 55, 56, 74, 78, 79, 80, 82, 83, 86, 88, 90, 92, 94]

export default function ElementPlate() {
  const [known, setKnown] = useSaved('known', [1, 2, 6, 7, 8, 26, 79])
  const [at, setAt] = useState(74)
  const [quiz, setQuiz] = useState(null)
  const [say, setSay] = useState('')
  const cell = screen.narrow ? 38 : Math.min(62, (screen.width - 96) / 18), e = ALL[at - 1], goal = quiz && ALL[quiz - 1], kind = kindOf(e)
  const ask = l => { const left = COMMON.filter(z => !l.includes(z)), from = left.length ? left : ALL.map(x => x.z).filter(z => !l.includes(z)); setQuiz(from.length ? from[Math.floor(Math.random() * from.length)] : null) }
  const press = z => {
    setAt(z)
    if (!quiz) return
    if (z === quiz) { const l = [...new Set([...known, z])]; setKnown(l); setSay(`${goal.name} it is`); ask(l) } else setSay(`That is ${ALL[z - 1].name}`)
  }
  const plate = (
    <Stack w={cell * 18} h={cell * 9.4}>
      {ALL.map(x => {
        const on = known.includes(x.z), show = !quiz || on
        return <Stack key={x.z} x={(x.col - 1) * cell} y={(x.row - 1) * cell} w={cell} h={cell} bg={kindOf(x)[1] + (on ? '' : '/28')} border="text" borderW={x.z === at && !quiz ? 2.5 : 0.5} align="center" justify="center" onPress={() => press(x.z)} label={quiz ? x.sym : x.name}>
          {cell > 50 && <Text x={5} y={3} size={11} color={on ? 'text' : 'muted'}>{x.z}</Text>}
          <Text size={cell > 50 ? 23 : 16} font="didone" weight={on ? 700 : 400} opacity={show ? 1 : 0.9}>{x.sym}</Text>
        </Stack>
      })}
      {!screen.narrow && <Col x={cell * 2.4} y={0} w={cell * 9.4} h={cell * 2.8} gap={2} justify="center">
        {goal ? <>
          <Text italic color="muted" size="lg">Find</Text>
          <Text font="title" size={64} leading={1}>{goal.name}</Text>
          <Text italic color={say.startsWith('That') ? 'accent' : 'muted'} size="lg">{say || 'Tap its symbol on the plate'}</Text>
        </> : <Facts e={e} kind={kind} />}
      </Col>}
    </Stack>
  )
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={screen.narrow ? 16 : 26} pad={screen.narrow ? [16, 20] : [24, 28]}>
      <Row w={Math.min(cell * 18, screen.width - 32)} gap={12} wrap={screen.narrow}>
        <Text grow minW={200} upper track={3} size="sm">Table of the elements</Text>
        <Text size="sm" italic color="muted">{known.length} of 118 inked</Text>
        <Button size="sm" kind={quiz ? 'plain' : 'primary'} onPress={() => { setSay(''); quiz ? setQuiz(null) : ask(known) }}>{quiz ? 'Stop' : 'Test me'}</Button>
      </Row>
      {screen.narrow && (goal ? <Col w="fill" gap={2} minH={118}><Text italic color="muted">Find</Text><Text font="title" size={46} leading={1.05}>{goal.name}</Text><Text italic color="accent">{say || 'Slide the plate and tap its symbol'}</Text></Col> : <Col w="fill" minH={118}><Facts e={e} kind={kind} /></Col>)}
      {screen.narrow ? <Scroll dir="x" w="fill" h={cell * 9.4 + 4}>{plate}</Scroll> : plate}
      <Row w={Math.min(cell * 18, screen.width - 32)} gap={18} wrap>
        {KINDS.map(k => <Row key={k[0]} w="hug" gap={7}><Col w={12} h={12} bg={k[1]} border="text" borderW={0.5} /><Text size="sm" italic>{k[0]}</Text></Row>)}
      </Row>
    </Col>
  )
}

function Facts({ e, kind }) {
  return <Row gap={20}>
    <Text font="title" size={screen.narrow ? 76 : 112} leading={0.95}>{e.sym}</Text>
    <Col gap={2}><Text font="title" size={screen.narrow ? 24 : 34} leading={1.1}>{e.name}</Text><Text italic color="muted">Number {e.z}, {e.f ? '' : `group ${e.col}, `}period {e.f ? (e.z < 72 ? 6 : 7) : e.row}</Text><Text italic color="muted">{kind[0]}</Text></Col>
  </Row>
}
