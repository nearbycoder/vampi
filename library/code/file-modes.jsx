export const page = { title: 'File modes', icon: 'lock', about: 'Who may read, write and run, as octal and letters', style: {
  dark: false, colors: { bg: '#8d9196', surface: '#c6c6c6', raised: '#ffffff', line: '#7b7b7b', text: '#000000', muted: '#4a4a4a', accent: '#00007a', onAccent: '#ffffff' },
  fonts: { body: 'sans', title: 'sans' }, sizes: { xs: 12, sm: 13, md: 14, lg: 16, xl: 22, title: 26, hero: 44 }, radius: { control: 0, card: 0 } } }
export const samples = { './files': [
  { name: 'deploy.sh', m: 0o750 }, { name: 'id_ed25519', m: 0o600 }, { name: 'index.html', m: 0o644 }, { name: 'uploads', m: 0o2775, dir: true }, { name: 'tmp', m: 0o1777, dir: true }, { name: 'sudo', m: 0o4755 } ] }
const WHO = [['Owner', 'u', 6], ['Group', 'g', 3], ['Everyone', 'o', 0]], DO = [['Read', 'r', 4], ['Write', 'w', 2], ['Run', 'x', 1]], EXTRA = [[2048, 'Run as the owner', 's'], [1024, 'Run as the group', 's'], [512, 'Only owners delete', 't']]
const oct = m => (m > 511 ? m.toString(8) : m.toString(8).padStart(3, '0'))
const letters = m => WHO.map(([, , at], i) => { const b = m >> at & 7, x = m & EXTRA[i][0]; return (b & 4 ? 'r' : '-') + (b & 2 ? 'w' : '-') + (x ? (b & 1 ? EXTRA[i][2] : EXTRA[i][2].toUpperCase()) : b & 1 ? 'x' : '-') }).join('')
// Reads 755, 0644, rwxr-x---, -rw-r--r-- or u=rwx,g=rx,o=. Anything else gives null.
function parse(s) {
  const t = s.trim(); if (/^[0-7]{3,4}$/.test(t)) return parseInt(t, 8)
  const l = t.match(/^[-dl]?([r-][w-][xsS-][r-][w-][xsS-][r-][w-][xtT-])/)?.[1]
  if (l) return [...l].reduce((m, c, i) => c === '-' ? m : (i % 3 < 2 || /[xst]/.test(c) ? m | 1 << (8 - i) : m) | (/[st]/i.test(c) ? EXTRA[Math.floor(i / 3)][0] : 0), 0)
  if (!/^[ugo]=[rwx]*(,[ugo]=[rwx]*)*$/.test(t)) return null
  return t.split(',').reduce((m, p) => { const at = WHO.find(w => w[1] === p[0])[2]; return m & ~(7 << at) | DO.reduce((b, d) => b | (p.slice(2).includes(d[1]) ? d[2] : 0), 0) << at }, 0)
}
function risk(m, dir) {
  if (m & 2048 && m & 18) return 'Runs as its owner, and others can change it. Take their Write away.'
  if (m & 2 && !(m & 512)) return dir ? 'Anyone can delete files here. Turn on “Only owners delete”.' : 'Anyone on this machine can change this file.'
  if (dir && WHO.some(w => (m >> w[2] & 5) === 4)) return 'A folder that can be read but not run shows its names and nothing more.'
  return m & 7 ? 'Everyone can use this, but only those named can change it.' : m & 56 ? 'Private to the owner and the group.' : 'Private to the owner. Right for keys.'
}
// Two boxes, one inside the other, give the raised or the pressed edge.
const Bevel = ({ down, children, pad = 0, bg = 'surface', ...o }) => <Col border={down ? '#6a6a6a' : '#ffffff'} borders="tl" borderW={2} {...o}><Col w="fill" h={o.h ? 'fill' : undefined} grow={!!o.h} border={down ? '#ffffff' : '#5a5a5a'} borders="br" borderW={2} bg={bg} pad={pad} gap={o.gap} align={o.align} justify={o.justify}>{children}</Col></Col>
const Push = ({ children, onPress, w = 110 }) => <Bevel w={w} h={screen.narrow ? 42 : 32} align="center" justify="center" onPress={onPress} label={children}><Text size="sm" lines={1}>{children}</Text></Bevel>
const Window = ({ title, children, ...o }) => <Bevel {...o}><Row w="fill" h={30} bg="accent" pad={[10, 0]} gap={8}><Text grow size="sm" weight={700} color="onAccent" lines={1}>{title}</Text><Col w={16} h={16} bg="surface" align="center" justify="center"><Col w={8} h={2} bg="text" /></Col></Row>{children}</Bevel>
const Tick = ({ on, onPress, label, size = 22 }) => <Col minW={screen.narrow ? 60 : 80} minH={screen.narrow ? 44 : 34} align="center" justify="center" onPress={onPress} label={label}><Bevel down w={size} h={size} bg="raised" align="center" justify="center">{on && <Icon name="check" size={size - 6} stroke={3} />}</Bevel></Col>

export default function FileModes() {
  const n = screen.narrow, files = useRecords('./files')
  const [at, setAt] = useSaved('file', 's1')
  const [typed, setTyped] = useState(null)
  const [name, setName] = useState('')
  const f = files.get(at) ?? files[0], m = f?.m ?? 0o644, set = x => { setTyped(null); if (f) files.put(f.id, { m: x }) }
  const add = dir => { if (name.trim()) setAt(files.add({ name: name.trim(), m: dir ? 0o755 : 0o644, dir })); setName('') }, bad = typed !== null && typed.trim() && parse(typed) === null
  const line = `chmod ${oct(m)} ${/^[\w.\/-]+$/.test(f?.name ?? '') ? f.name : `'${f?.name ?? 'file'}'`}`
  return (
    <Row w="fill" minH={screen.height} pad={n ? 8 : 40} gap={n ? 12 : 24} align="center" justify="center" wrap={n}>
      <Window title="/srv/site" w={n ? '100%' : 380} h={n ? undefined : 560}>
        <Scroll w="fill" h={n ? 236 : 'fill'} bg="raised" pad={6} gap={0} border="#6a6a6a" borders="t">
          {files.map(q => { const on = q.id === f.id, ink = on ? 'onAccent' : 'text'; return <Row key={q.id} w="fill" minH={n ? 42 : 32} gap={10} pad={[8, 0]} bg={on ? 'accent' : undefined} onPress={() => { setAt(q.id); setTyped(null) }} label={q.name}><Icon name={q.dir ? 'folder' : 'file'} size={16} color={ink} /><Text grow lines={1} color={ink}>{q.name}</Text><Text mono size="xs" color={ink}>{q.dir ? 'd' : '-'}{letters(q.m)}</Text></Row> })}
          {!files.length && <Text color="muted" size="sm">This folder is empty. Add a file below.</Text>}
        </Scroll>
        <Col w="fill" pad={12} gap={10}><Bevel down w="fill" bg="raised" pad={[8, 7]}><Entry w="fill" size="sm" label="Name" placeholder="Name of a file or folder" value={name} onChange={setName} onEnter={() => add(false)} /></Bevel>
          <Row w="fill" gap={8}><Push w={92} onPress={() => add(false)}>Add file</Push><Push w={106} onPress={() => add(true)}>Add folder</Push><Space /><Push w={86} onPress={() => f && files.remove(f.id)}>Remove</Push></Row></Col>
      </Window>
      {f && <Window title={`${f.name}: who may do what`} w={n ? '100%' : 620} h={n ? undefined : 560}>
        <Col w="fill" pad={n ? 14 : 26} gap={n ? 18 : 22}>
          <Row w="fill" gap={16} align="end"><Bevel down w={n ? 132 : 190} bg="raised" pad={[12, 6]}><Entry w="fill" label="Octal or letters" size={n ? 34 : 50} font="mono" weight={700} color={bad ? '#a00000' : 'text'} value={typed ?? oct(m)} onChange={v => { const x = parse(v); setTyped(v); if (x !== null) files.put(f.id, { m: x }) }} /></Bevel>
            <Col grow gap={4}><Text font="mono" size={n ? 19 : 28} weight={700} lines={1}>{f.dir ? 'd' : '-'}{letters(m)}</Text><Text size="sm" color="muted">{bad ? 'Type three digits, or letters such as rwxr-x---' : 'Digits and letters both work in the box.'}</Text></Col></Row>
          <Col w="fill" border="#7b7b7b" pad={n ? 8 : 14} gap={2}>
            <Row w="fill" gap={0}><Text grow>{' '}</Text>{DO.map(d => <Text key={d[0]} minW={n ? 60 : 80} align="center" size="sm" weight={600}>{d[0]}</Text>)}<Text w={n ? 36 : 60} align="end" size="sm" color="muted">Digit</Text></Row>
            {WHO.map(([who, , s]) => <Row key={who} w="fill" gap={0}><Text grow lines={1}>{who}</Text>{DO.map(d => <Tick key={d[0]} on={!!(m >> s & d[2])} label={`${who} may ${d[0].toLowerCase()}`} onPress={() => set(m ^ d[2] << s)} />)}<Text w={n ? 36 : 60} align="end" font="mono" weight={700} size="lg">{m >> s & 7}</Text></Row>)}
          </Col>
          <Row w="fill" gap={n ? 0 : 12} wrap>{EXTRA.map(([b, k]) => <Row key={k} gap={2} onPress={() => set(m ^ b)} label={k} minH={34}><Bevel down w={20} h={20} bg="raised" align="center" justify="center">{!!(m & b) && <Icon name="check" size={13} stroke={3} />}</Bevel><Text size="sm">{`  ${k}`}</Text><Space w={12} /></Row>)}</Row>
          <Row w="fill" gap={12} align="start"><Icon name={m & 2 && !(m & 512) || m & 2048 && m & 18 ? 'alert' : 'info'} size={22} /><Text grow>{risk(m, f.dir)}</Text></Row>
          <Row w="fill" gap={8}><Bevel down grow bg="raised" pad={[10, 6]}><Text font="mono" size="sm" lines={1}>{line}</Text></Bevel><Push w={80} onPress={() => app.copy(line)}>Copy</Push></Row>
        </Col>
      </Window>}
    </Row>
  )
}
