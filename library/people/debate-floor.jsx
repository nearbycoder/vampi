export const page = { title: 'Debate floor', icon: 'mic', about: 'Two sides, a clock for each speech, and the votes before and after', style: {
  dark: false, colors: { bg: '#f1eee4', surface: '#ffffff', raised: '#e2ddcf', line: '#c3bca9', text: '#131313', muted: '#625d51', accent: '#131313', onAccent: '#f1eee4', bad: '#c42b1c' },
  fonts: { body: 'sans', title: 'condensed' }, radius: { control: 2, card: 2 }, sizes: { md: 16, sm: 14 } } }
export const samples = { './speeches': [['for', 'Yewande Cole', 240, 231], ['against', 'Mattias Roos', 240, 252], ['for', 'Junko Arai', 180, 0], ['against', 'Bilal Haddad', 180, 0], ['for', 'Yewande Cole', 90, 0], ['against', 'Mattias Roos', 90, 0]].map(([side, who, secs, used], at) => ({ side, who, secs, used, at })) }
const SIDES = { for: { name: 'For', bg: '#f1eee4', ink: '#131313', soft: '#625d51', hot: '#c42b1c', edge: '#c3bca9' }, against: { name: 'Against', bg: '#131313', ink: '#f1eee4', soft: '#a9a290', hot: '#ff6a4d', edge: '#45423a' } }
const clock = s => { const t = Math.abs(Math.round(s)); return `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}` }

export default function Floor() {
  const speeches = useRecords('./speeches', { sort: 'at' }), small = screen.narrow
  const [motion1, setMotion] = useSaved('motion', 'This town should close its centre to cars')
  const [cur, setCur] = useSaved('cur', 's3')
  const [since, setSince] = useSaved('since', null)
  const [votes, setVotes] = useSaved('votes', { for0: 21, against0: 34, for1: 0, against1: 0 })
  const [panel, setPanel] = useState(null)
  const t = useNow(since ? 250 : 60000), s = speeches.get(cur) ?? speeches[0], i = speeches.indexOf(s)
  const used = s ? s.used + (since ? Math.max(0, (t - since) / 1000) : 0) : 0, left = s ? s.secs - used : 0
  const stop = () => { if (since && s) speeches.put(s.id, { used: Math.round(s.used + (now() - since) / 1000) }); setSince(null) }
  const flip = () => { if (since) stop(); else if (s) setSince(now()) }
  const go = id => { stop(); setCur(id) }
  useKey('space', flip)
  const sum = k => votes.for1 + votes.against1 ? votes[k + '1'] - votes[k + '0'] : 0, polled = votes.for1 + votes.against1 > 0, swing = sum('for') - sum('against')
  const halfH = small ? Math.max(300, (screen.height - 196) / 2) : screen.height - 190, halfW = small ? screen.width : screen.width / 2
  const state = !s ? '' : left < 0 ? 'Over time' : used === 0 ? 'Not begun' : used < 30 ? 'No questions yet' : left <= 30 ? 'Last half minute' : since ? 'Questions may be put' : 'Stopped'
  const half = key => {
    const c = SIDES[key], on = s?.side === key, mine = speeches.filter(x => x.side === key), said = mine.reduce((n, x) => n + (x === s ? used : x.used), 0), size = Math.min(halfW / 2.05, halfH * .56)
    return (
      <Col key={key} w={halfW} h={halfH} bg={c.bg} pad={small ? [18, 14] : [44, 30]} gap={0}>
        <Row w="fill" align="center"><Text grow font="title" size={small ? 28 : 40} color={c.ink} weight={700}>{c.name}</Text><Text size={14} color={c.soft}>{clock(said)} spoken</Text></Row>
        {on ? <Col w="fill" grow justify="center" gap={0} onPress={flip} label={since ? 'Stop the clock' : 'Start the clock'}>
          <Text font="title" size={size} leading={.95} weight={700} track={-size * .02} color={left <= 30 ? c.hot : c.ink}>{left < 0 ? '+' : ''}{clock(left)}</Text>
          <Text size={small ? 20 : 26} weight={600} color={c.ink} lines={1}>{s.who || 'No name yet'}</Text><Text color={left < 0 ? c.hot : c.soft}>{state}</Text></Col>
          : <Col w="fill" grow justify="center" gap={small ? 4 : 10}>{mine.map(x => <Row key={x.id} w="fill" gap={12} minH={small ? 44 : 40} onPress={() => go(x.id)} label={`Give the floor to ${x.who}`}><Text grow size={small ? 17 : 21} weight={x.used ? 400 : 600} color={x.used ? c.soft : c.ink} lines={1}>{x.who || 'No name yet'}</Text><Text mono size={14} color={x.used > x.secs ? c.hot : c.soft}>{x.used ? clock(x.used) + ' of ' : ''}{clock(x.secs)}</Text></Row>)}
            {!mine.length && <Text color={c.soft}>Nobody speaks on this side yet.</Text>}</Col>}
        {polled && <Row gap={8}><Text size={small ? 20 : 26} font="title" weight={700} color={c.ink}>{sum(key) > 0 ? '+' : ''}{sum(key)} votes</Text>{swing !== 0 && (swing > 0) === (key === 'for') && <Text color={c.soft}>carried the room</Text>}</Row>}
      </Col>)
  }
  const Halves = small ? Col : Row, all = speeches.reduce((n, x) => n + x.secs, 0) || 1, barW = screen.width - (small ? 36 : 88)
  return (
    <Col w="fill" gap={0} minH={screen.height}>
      <Row w="fill" h={small ? 84 : 92} pad={[small ? 18 : 44, 0]} gap={16} border="text" borders="b" borderW={2}><Entry grow lines={small ? 2 : 1} value={motion1} onChange={setMotion} label="The motion" placeholder="The motion" font="serif" size={small ? 20 : 28} /><Button kind="outline" h={44} icon="settings" label="Speakers and votes" onPress={() => { stop(); setPanel('Speakers') }} /></Row>
      <Halves w="fill" gap={0}>{half('for')}{half('against')}</Halves>
      <Row w="fill" h={small ? 112 : 98} wrap={small} gap={small ? 10 : 24} pad={[small ? 18 : 44, 10]} border="text" borders="t" borderW={2}>
        <Row gap={8}><Button size="lg" w={124} kind="primary" off={!s} icon={since ? 'pause' : 'play'} onPress={flip}>{since ? 'Stop' : 'Start'}</Button><Button size="lg" kind="outline" iconEnd="arrow-right" off={i < 0 || i >= speeches.length - 1} onPress={() => go(speeches[i + 1].id)}>Next</Button><Button size="lg" kind="plain" icon="undo" label="This speech again" off={!s} onPress={() => { setSince(null); speeches.put(s.id, { used: 0 }) }} /></Row>
        <Row w={small ? '100%' : undefined} grow={!small} gap={3}>{speeches.map(x => { const part = Math.min(1, (x === s ? used : x.used) / x.secs), w = Math.max(8, (small ? barW : barW - 320) * x.secs / all - 4); return <Stack key={x.id} w={w} h={small ? 22 : 34} bg="raised" onPress={() => go(x.id)} label={`${SIDES[x.side].name}, ${x.who}`} border={x === s ? 'text' : 'raised'} borderW={2}>{part > 0 && <Col x={0} y={0} w={Math.max(1, (w - 4) * part)} h={small ? 18 : 30} bg={x.side === 'for' ? '#a59d87' : '#131313'} />}</Stack> })}</Row>
      </Row>
      {panel && <Dialog title={panel === 'Votes' ? 'The room' : 'Order of speaking'} w={560} onClose={() => setPanel(null)} actions={<Button kind="primary" onPress={() => setPanel(null)}>Done</Button>}>
        <Col w="fill" gap={14}><Choice options={['Speakers', 'Votes']} value={panel} onChange={setPanel} />
          {panel === 'Votes' ? <Col w="fill" gap={14}><Text color="muted">Count hands before the first speech and after the last. The side that moved more people has won.</Text>{[['for', 'For the motion'], ['against', 'Against it']].map(([k, l]) => <Col key={k} gap={6}><Text weight={600}>{l}</Text><Row gap={16} wrap>{[0, 1].map(n => <Row key={n} gap={8}><Text color="muted">{n ? 'after' : 'before'}</Text><Stepper value={votes[k + n]} min={0} max={999} onChange={v => setVotes({ ...votes, [k + n]: v })} /></Row>)}</Row></Col>)}</Col>
            : <Col w="fill" gap={8}>{speeches.map(x => <Row key={x.id} w="fill" gap={6}><Button w={84} kind={x.side === 'for' ? 'outline' : 'primary'} onPress={() => speeches.put(x.id, { side: x.side === 'for' ? 'against' : 'for' })}>{SIDES[x.side].name}</Button><Input grow value={x.who} placeholder="Name" onChange={who => speeches.put(x.id, { who })} /><Button kind="plain" label="Minutes" onPress={() => speeches.put(x.id, { secs: x.secs >= 420 ? 60 : x.secs + 30 })}>{clock(x.secs)}</Button><Button kind="quiet" icon="close" label={`Remove ${x.who}`} onPress={() => { if (x === s) setSince(null); speeches.remove(x.id) }} /></Row>)}
              <Row gap={8} wrap><Button icon="plus" onPress={() => speeches.add({ side: speeches.at(-1)?.side === 'for' ? 'against' : 'for', who: '', secs: 180, used: 0, at: (speeches.at(-1)?.at ?? 0) + 1 })}>Another speech</Button><Button kind="quiet" onPress={() => { speeches.forEach(x => speeches.put(x.id, { used: 0 })); setSince(null); setCur(speeches[0]?.id) }}>All clocks back</Button></Row></Col>}
        </Col></Dialog>}
    </Col>)
}
