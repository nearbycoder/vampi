export const page = { title: 'Skill Dots', icon: 'puzzle', about: 'Who can do what, and what hangs on one person', style: {
  dark: true, colors: { bg: '#23323d', surface: '#2b3d4a', raised: '#344956', line: '#41586a', text: '#f0ece2', muted: '#9fb3bf', accent: '#ff9f7a', onAccent: '#23221f', bad: '#ff9f7a' },
  fonts: { body: 'geo', title: 'geo' }, radius: { control: 20, card: 12 } } }
const WHO = ['Ivo', 'Maren', 'Tunde', 'Chiara', 'Pim', 'Rosa']
export const samples = { './skills': [['Set type by hand', '400200'], ['Run the big press', '034010'], ['Mix colours', '232401'], ['Bind in cloth', '000142'], ['Sharpen blades', '300010'], ['Talk to customers', '143223'], ['Do the accounts', '004000'], ['Drive the van', '330434']].map(([name, s], order) => ({ name, order, by: Object.fromEntries(WHO.map((w, i) => [w, +s[i]])) })) }
const WORD = ['Not at all', 'Has seen it', 'With help', 'Alone', 'Can teach it']

export default function SkillDots() {
  const skills = useRecords('./skills').by('order'), small = screen.narrow
  const [team, setTeam] = useSaved('team', WHO), [away, setAway] = useState([]), [name, setName] = useState(''), [person, setPerson] = useState('')
  const lv = (s, w) => s.by[w] ?? 0, able = s => team.filter(w => !away.includes(w) && lv(s, w) >= 3), lost = skills.filter(s => !able(s).length), thin = skills.filter(s => able(s).length === 1)
  const W = screen.width - (small ? 20 : 104), side = small ? 0 : 230, end = small ? 0 : 190, cw = (W - side - end) / Math.max(1, team.length), rh = small ? 74 : Math.max(58, Math.min(72, (screen.height - 260) / Math.max(1, skills.length))), max = Math.min(cw, small ? 48 : rh) / 2 - 3
  const add = () => { if (name.trim() && !skills.some(s => s.name === name.trim())) skills.add({ name: name.trim(), order: (skills.at(-1)?.order ?? 0) + 1, by: {} }); setName('') }
  const join = () => { const p = person.trim(); if (p && !team.includes(p) && team.length < 9) setTeam([...team, p]); setPerson('') }
  // The one closest to being able is the one to teach.
  const teach = s => [...team].filter(w => !away.includes(w) && lv(s, w) < 3 && lv(s, w) > 0).sort((a, b) => lv(s, b) - lv(s, a))[0]
  return (
    <Col w="fill" minH={screen.height} pad={small ? [10, 20] : [52, 36]} gap={small ? 16 : 20}>
      <Col gap={4} pad={small ? [6, 0] : 0}><Text size={small ? 26 : 36} weight={600} leading={1.1}>{lost.length ? `Nobody can ${lost[0].name.toLowerCase()}${lost.length > 1 ? `, and ${lost.length - 1} more` : ''}` : thin.length ? `${thin.length} ${thin.length > 1 ? 'skills hang' : 'skill hangs'} on one person` : 'Every skill has two pairs of hands'}</Text><Text size={15} color="muted">{away.length ? `Without ${away.join(' and ')}.` : 'Press a name to see what happens when they are away.'} Press a dot to let it grow.</Text></Col>
      <Col w={W} gap={0}>
        <Row w="fill" h={44}><Col w={side} />{team.map(w => { const off = away.includes(w); return <Row key={w} w={cw} h="fill" justify="center" onPress={() => setAway(off ? away.filter(x => x !== w) : [...away, w])} label={`${w} ${off ? 'is back' : 'is away'}`}><Text size={small ? 14 : 17} weight={600} strike={off} color={off ? 'muted' : 'text'} lines={1}>{w}</Text></Row> })}</Row>
        {skills.map(s => {
          const n = able(s).length, t = teach(s), say = n > 1 ? '' : n ? `Only ${able(s)[0]}${t ? `. Teach ${t}` : ''}` : t ? `Teach ${t}` : 'Find someone'
          return (
            <Col key={s.id} w="fill" h={rh} border="line" borders="t" gap={0}>
              {small && <Row w="fill" h={26} gap={8} pad={[6, 6, 6, 0]}><Text grow size={15} weight={600} lines={1}>{s.name}</Text><Text size={13} color="bad">{say}</Text><Icon name="close" size={14} color="muted" label={`Remove ${s.name}`} onPress={() => skills.remove(s.id)} /></Row>}
              <Row w="fill" h="fill">
                {!small && <Text w={side} size={18} weight={500} lines={1}>{s.name}</Text>}
                {team.map(w => {
                  const v = lv(s, w), off = away.includes(w), solo = !off && v >= 3 && n === 1, r = [2.5, 0.34, 0.56, 0.8, 1][v]
                  return <Draw key={w} w={cw} h={small ? 46 : rh - 1} onPress={() => skills.put(s.id, { by: { ...s.by, [w]: (v + 1) % 5 } })} label={`${w}, ${s.name}: ${WORD[v]}`} opacity={off ? 0.18 : 1} cursor="pointer"><Circle cx={cw / 2} cy={(small ? 46 : rh) / 2} r={v ? r * max : r} fill={!v ? 'line' : v < 3 ? 'raised' : solo ? 'accent' : 'text'} stroke={v && v < 3 ? 'muted' : undefined} strokeW={1.5} motion="spring" />{v === 4 && <Circle cx={cw / 2} cy={(small ? 46 : rh) / 2} r={max * 0.24} fill="bg" />}</Draw>
                })}
                {!small && <Row w={end} pad={[16, 0, 0, 0]} gap={8}><Text grow size={15} color="bad" lines={2} leading={1.2}>{say}</Text><Icon name="close" size={14} color="muted" label={`Remove ${s.name}`} onPress={() => skills.remove(s.id)} /></Row>}
              </Row>
            </Col>
          )
        })}
      </Col>
      <Row w="fill" gap={10} wrap>
        <Input w={small ? 175 : 220} placeholder="Add a skill" value={name} onChange={setName} onEnter={add} /><Input w={small ? 175 : 180} placeholder="Add a person" value={person} onChange={setPerson} onEnter={join} />
        {away.length > 0 && <Button kind="danger" onPress={() => { setTeam(team.filter(w => !away.includes(w))); setAway([]) }}>{`${away.join(', ')} left for good`}</Button>}
        {!small && <><Space /><Row gap={14}>{[['With help', 'raised', 8], ['Alone', 'text', 11], ['The only one', 'accent', 11]].map(([l, c, r]) => <Row key={l} gap={7}><Col w={r * 2} h={r * 2} radius={r} bg={c} border={c === 'raised' ? 'muted' : c} /><Text size={14} color="muted">{l}</Text></Row>)}</Row></>}
      </Row>
    </Col>
  )
}
