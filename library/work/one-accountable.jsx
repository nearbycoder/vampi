export const page = { title: 'One Accountable', icon: 'users', about: 'Who does, answers for, advises and hears of each job', style: {
  dark: false, colors: { bg: '#f4f4f2', surface: '#ffffff', raised: '#e6e6e2', line: '#111111', text: '#111111', muted: '#73736e', accent: '#e30613', onAccent: '#ffffff', bad: '#9c1c1c' },
  fonts: { body: 'sans', title: 'sans' }, radius: { control: 0, card: 0 } } }
const TEAM = ['Ada', 'Bo', 'Cleo', 'Dag', 'Esra']
export const samples = { './jobs': [['Choose the paper', 'ARC I'], ['Sign the contract', 'IA CR'], ['Set the type', 'A RCI'], ['Read the proofs', ' CRRA'], ['Book the press', 'A  A '], ['Post the copies', 'I R  '], ['Answer the critics', 'ACI R']].map(([name, s], order) => ({ name, order, does: Object.fromEntries(TEAM.map((t, i) => [t, s[i]]).filter(([, l]) => l && l !== ' ')) })) }
const NEXT = { R: 'A', A: 'C', C: 'I' }, WORD = { R: 'does it', A: 'answers for it', C: 'is asked', I: 'is told' }

export default function OneAccountable() {
  const jobs = useRecords('./jobs').by('order'), small = screen.narrow
  const [team, setTeam] = useSaved('team', TEAM), [name, setName] = useState(''), [person, setPerson] = useState(''), [who, setWho] = useState(null)
  const wrong = j => { const l = Object.entries(j.does).filter(([t]) => team.includes(t)).map(x => x[1]), a = l.filter(x => x === 'A').length; return a === 0 ? 'Nobody answers for it' : a > 1 ? `${a} answer for it` : l.includes('R') ? '' : 'Nobody does it' }
  const bad = jobs.filter(wrong), turn = (j, t) => { const does = { ...j.does }, l = does[t]; if (!l) does[t] = 'R'; else if (NEXT[l]) does[t] = NEXT[l]; else delete does[t]; jobs.put(j.id, { does }) }
  const add = () => { if (name.trim() && !jobs.some(j => j.name === name.trim())) jobs.add({ name: name.trim(), does: {}, order: (jobs.at(-1)?.order ?? 0) + 1 }); setName('') }
  const join = () => { const p = person.trim(); if (p && !team.includes(p) && team.length < 7) setTeam([...team, p]); setPerson('') }
  const W = screen.width - (small ? 24 : 88), side = small ? 0 : 330, cw = (W - side) / Math.max(1, team.length), rh = small ? 58 : Math.max(58, Math.min(84, (screen.height - 330) / Math.max(1, jobs.length)))
  return (
    <Col w="fill" minH={screen.height} pad={small ? [12, 20] : [44, 36]} gap={small ? 18 : 26}>
      <Row w="fill" gap={24} align="end" wrap={small}>
        <Text size={small ? 28 : 44} weight={700} leading={1} track={-1.2} grow minW={small ? W : 300} color={bad.length ? 'accent' : 'text'}>{!jobs.length ? 'No jobs yet' : bad.length ? `${bad.length} ${bad.length === 1 ? 'job has' : 'jobs have'} a gap` : 'Every job has one name on it'}</Text>
        <Row gap={small ? 12 : 22} wrap>{Object.entries(WORD).map(([l, w]) => <Row key={l} gap={6}><Text size={17} weight={800} color={l === 'A' ? 'accent' : 'text'}>{l}</Text><Text size={14} color="muted">{w}</Text></Row>)}</Row>
      </Row>
      <Col w={W} gap={0}>
        <Row w="fill" h={44} gap={0}>
          <Row w={side} />
          {team.map(t => <Row key={t} w={cw} h="fill" justify={small ? 'center' : 'start'} onPress={() => setWho(who === t ? null : t)} label={t}><Text size={small ? 15 : 17} weight={700} color={who === t ? 'accent' : 'text'} lines={1}>{t}</Text></Row>)}
        </Row>
        {jobs.map(j => {
          const w = wrong(j)
          return (
            <Col key={j.id} w="fill" border="line" borders="t" borderW={2} gap={0}>
              {small && <Row w="fill" pad={[0, 10, 0, 0]} gap={8}><Text size={16} weight={600} grow lines={1}>{j.name}</Text>{w !== '' && <Text size={13} color="accent">{w}</Text>}<Icon name="close" size={15} color="muted" label={`Remove ${j.name}`} onPress={() => jobs.remove(j.id)} /></Row>}
              <Row w="fill" h={rh} gap={0}>
                {!small && <Row w={side} gap={10} pad={[0, 0, 0, 0]}><Col grow gap={2}><Text size={19} weight={600} lines={1}>{j.name}</Text>{w !== '' && <Text size={13} color="accent">{w}</Text>}</Col><Icon name="close" size={15} color="muted" label={`Remove ${j.name}`} onPress={() => jobs.remove(j.id)} /><Col w={22} /></Row>}
                {team.map(t => { const l = j.does[t]; return <Row key={t} w={cw} h="fill" justify={small ? 'center' : 'start'} onPress={() => turn(j, t)} hover={{ bg: 'raised' }} label={`${t}, ${j.name}: ${l ? WORD[l] : 'nothing'}`} opacity={who && who !== t ? 0.16 : 1}><Text size={small ? 38 : rh * 0.82} weight={l === 'A' || l === 'R' ? 800 : 300} leading={1} track={-2} color={l === 'A' ? 'accent' : l === 'I' || l === 'C' ? 'muted' : l ? 'text' : '#85857f'}>{l ?? '·'}</Text></Row> })}
              </Row>
            </Col>
          )
        })}
        <Row w="fill" h={56} border="line" borders="tb" borderW={2} gap={10}><Entry grow size={17} placeholder="Another job" value={name} onChange={setName} onEnter={add} /><Icon name="plus" label="Add" onPress={add} /></Row>
      </Col>
      <Row gap={10} wrap><Input w={190} placeholder="Add a person" value={person} onChange={setPerson} onEnter={join} />{who ? <><Text color="muted" size={15}>{who} answers for {jobs.filter(j => j.does[who] === 'A').length} and does {jobs.filter(j => j.does[who] === 'R').length}.</Text><Button kind="danger" onPress={() => { setTeam(team.filter(t => t !== who)); setWho(null) }}>Take {who} out</Button></> : <Text color="muted" size={15}>Press a name to see only their part.</Text>}</Row>
    </Col>
  )
}
