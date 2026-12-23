export const page = { title: 'Running Order', icon: 'mic', about: 'The evening minute by minute, and what to do when it slips', style: {
  dark: true, colors: { bg: '#130d10', surface: '#20161a', raised: '#2e2025', line: '#46323a', text: '#fbeee6', muted: '#b09a9c', accent: '#ff2e4d', onAccent: '#ffffff', good: '#7ddc9a', warn: '#ffc34d', bad: '#ff9f90' },
  fonts: { body: 'condensed', title: 'condensed' }, sizes: { sm: 16, md: 18, lg: 22 }, radius: { control: 4, card: 4 }, control: { h: 44, touch: 50, pad: 20 } } }
export const samples = { './cues': [['Doors', 'Front of house', 20, 0], ['House lights down', 'Lights', 1, 1], ['Welcome', 'Nadia', 6, 0], ['Film: the first hundred years', 'Sound, screen', 8, 1], ['Mayor speaks', 'Stage left', 7, 0], ['The prize', 'Nadia, two chairs', 12, 0], ['Quartet', 'Four stands, no microphones', 14, 1], ['Thanks and flowers', 'Backstage', 5, 0], ['Bar opens', 'Front of house', 30, 0]].map(([name, who, mins, fixed], order) => ({ name, who, mins, order, fixed: !!fixed })) }
const two = n => String(n).padStart(2, '0'), hm = ms => { const d = new Date(ms); return `${two(d.getHours())}:${two(d.getMinutes())}` }, ms = s => `${Math.floor(Math.abs(s) / 60)}:${two(Math.abs(s) % 60)}`

export default function RunningOrder() {
  const cues = useRecords('./cues').by('order'), small = screen.narrow, t = useNow(1000)
  const [start, setStart] = useSaved('start', now() - now() % 3e5 + 6e5), [live, setLive] = useSaved('live', null), [sel, setSel] = useState(null), [name, setName] = useState('')
  const at = live ? live.at : -1, on = cues[at], next = cues[at + 1], plan = [], real = []
  let p = start; cues.forEach(c => { plan.push(p); p += c.mins * 6e4 }); const end = p
  // From here on, each cue starts when the one before it ends.
  let r = live ? Math.max(t, live.since + (on?.mins ?? 0) * 6e4) : Math.max(start, t); cues.forEach((c, i) => { if (i <= at) real.push(null); else { real.push(r); r += c.mins * 6e4 } })
  const slip = Math.round((r - end) / 6e4), left = on ? Math.round((live.since + on.mins * 6e4 - t) / 1000) : Math.round((start - t) / 1000), over = !!on && left < 0
  const go = () => { if (next) setLive({ at: at + 1, since: now() }); else setLive(null) }
  // Takes the lost minutes from what is still to come and may be shortened, longest first.
  const save = () => { let lose = slip; const l = cues.slice(at + 1).filter(c => !c.fixed && c.mins > 3).sort((a, b) => b.mins - a.mins); const cut = Object.fromEntries(l.map(c => [c.id, 0])); for (let k = 0; lose > 0 && k < 300; k++) { const c = l[k % Math.max(1, l.length)]; if (!c) break; if (c.mins - cut[c.id] > 3) { cut[c.id]++; lose-- } } l.forEach(c => { if (cut[c.id]) cues.put(c.id, { mins: c.mins - cut[c.id] }) }) }
  const add = () => { if (name.trim() && !cues.some(c => c.name === name.trim())) cues.add({ name: name.trim(), who: '', mins: 5, order: (cues.at(-1)?.order ?? 0) + 1, fixed: false }); setName('') }
  const swap = (i, j) => { cues.put(cues[i].id, { order: cues[j].order }); cues.put(cues[j].id, { order: cues[i].order }) }
  useKey('space', go)
  return (
    <Grid w="fill" minH={screen.height} cols={small ? 1 : [470, 'fill']} gap={0}>
      <Col w="fill" bg={over ? 'accent' : 'surface'} pad={small ? [16, 18] : [40, 40]} gap={small ? 12 : 20} motion="smooth">
        <Row w="fill"><Text grow size={20} color={over ? 'onAccent' : 'muted'}>{on ? 'On now' : 'Before the start'}</Text><Text size={20} weight={600} color={over ? 'onAccent' : 'text'}>{hm(t)}</Text></Row>
        <Text size={small ? 40 : 66} weight={600} leading={0.98}>{on ? on.name : 'Everybody to their places'}</Text>
        <Text size={small ? 100 : 180} weight={600} leading={0.86} track={-4} color={over ? 'onAccent' : left < 60 ? 'warn' : 'text'}>{over ? '+' : left < 0 ? '+' : ''}{Math.abs(left) > 5999 ? `${Math.floor(Math.abs(left) / 60)}m` : ms(left)}</Text>
        {on && <Text size={20} color={over ? 'onAccent' : 'muted'}>{on.who}</Text>}
        {!small && <Space />}
        {next && <Row gap={10} w="fill"><Text size={20} color={over ? 'onAccent' : 'muted'}>Stand by</Text><Text grow size={24} weight={600} lines={1}>{next.name}</Text></Row>}
        <Button wide h={small ? 60 : 84} kind={over ? 'plain' : 'primary'} off={!cues.length} onPress={go}>{next ? (on ? `Go: ${next.name}` : 'Begin') : 'That was the last one'}</Button>
        {live && <Row w="fill" gap={8}><Button kind="quiet" onPress={() => at > 0 ? setLive({ at: at - 1, since: now() }) : setLive(null)}>One back</Button><Button kind="quiet" onPress={() => setLive(null)}>Start over</Button></Row>}
      </Col>
      <Col w="fill" pad={small ? [16, 20] : [44, 36]} gap={small ? 12 : 16}>
        <Row w="fill" gap={10} wrap><Text grow size={small ? 25 : 30} weight={600} color={slip > 0 ? 'warn' : 'good'} minW={180}>{slip > 0 ? `Ends ${hm(r)}, ${slip} min late` : slip < 0 ? `Ends ${hm(r)}, ${-slip} min early` : `Ends ${hm(end)}, as planned`}</Text>{slip > 0 ? <Button onPress={save}>Win it back</Button> : !live && <Row gap={6}><Button icon="minus" label="Start 5 minutes earlier" onPress={() => setStart(start - 3e5)} /><Button icon="plus" label="Start 5 minutes later" onPress={() => setStart(start + 3e5)} /></Row>}</Row>
        <Col w="fill" gap={0}>
          {cues.map((c, i) => {
            const past = i < at, cur = i === at, late = real[i] && real[i] - plan[i] > 59e3
            return (
              <Col key={c.id} w="fill" border="line" borders="t" opacity={past ? 0.4 : 1}>
                <Row w="fill" minH={small ? 54 : 58} gap={small ? 10 : 18} onPress={() => setSel(sel === c.id ? null : c.id)} label={c.name}>
                  <Col w={small ? 46 : 60} gap={0}><Text size={small ? 20 : 24} weight={600} leading={1.05} color={cur ? 'accent' : late ? 'warn' : 'text'}>{hm(real[i] ?? (cur ? live.since : plan[i]))}</Text>{late && <Text size={14} strike color="muted" leading={1}>{hm(plan[i])}</Text>}</Col>
                  <Col grow gap={0}><Text size={small ? 20 : 23} weight={cur ? 700 : 500} lines={1} leading={1.15}>{c.name}</Text><Text size={15} color="muted" lines={1}>{c.who}</Text></Col>
                  {c.fixed && <Icon name="lock" size={15} color="muted" />}<Text size={20} color="muted">{c.mins}</Text>
                </Row>
                {sel === c.id && <Row gap={8} wrap pad={[0, 0, 12, 0]} enter="fade"><Stepper value={c.mins} min={1} max={90} onChange={mins => cues.put(c.id, { mins })} /><Button size="sm" icon={c.fixed ? 'unlock' : 'lock'} onPress={() => cues.put(c.id, { fixed: !c.fixed })}>{c.fixed ? 'May be cut' : 'Keep its length'}</Button>{!live && i > 0 && <Button size="sm" icon="arrow-up" label="Earlier" onPress={() => swap(i, i - 1)} />}{!live && i < cues.length - 1 && <Button size="sm" icon="arrow-down" label="Later" onPress={() => swap(i, i + 1)} />}<Input w={small ? 200 : 170} placeholder="Who, where" value={c.who} onChange={who => cues.put(c.id, { who })} />{!live && <Button size="sm" kind="danger" icon="trash" label="Remove" onPress={() => cues.remove(c.id)} />}</Row>}
              </Col>
            )
          })}
          <Row w="fill" h={54} border="line" borders="t" gap={10}><Entry grow size={20} placeholder="Add to the end" value={name} onChange={setName} onEnter={add} /><Icon name="plus" label="Add" onPress={add} /></Row>
        </Col>
      </Col>
    </Grid>
  )
}
