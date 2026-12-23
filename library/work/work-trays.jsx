export const page = { title: 'Work Trays', icon: 'kanban', about: 'A board with only so many places, so things get finished' }
export const samples = {
  './trays': [{ id: 't1', name: 'Next', places: 5, order: 1 }, { id: 't2', name: 'Doing', places: 3, order: 2 }, { id: 't3', name: 'Check', places: 2, order: 3 }],
  './cards': [{ tray: 't1', name: 'Labels for the archive boxes', since: today(-2) }, { tray: 't1', name: 'Reply to the city library', since: today(-1) }, { tray: 't1', name: 'Price list for schools', since: today(-1) }, { tray: 't2', name: 'Restore the 1911 atlas', since: today(-6) }, { tray: 't2', name: 'Scan the glass plates', since: today(-3) }, { tray: 't3', name: 'Catalogue text, spring', since: today(-4) }, { tray: 't3', name: 'Loan to the museum in Turku', since: today(-1) }],
}
const days = d => Math.max(0, Math.round((Date.parse(today()) - Date.parse(d)) / 864e5))

export default function WorkTrays() {
  const trays = useRecords('./trays').by('order'), cards = useRecords('./cards'), small = screen.narrow, { radius } = useStyle()
  const [text, setText] = useState(''), [full, setFull] = useState(null), [sel, setSel] = useState(null), [out, setOut] = useSaved('out', [])
  const inside = t => cards.where({ tray: t.id }), first = trays[0], one = cards.get(sel), at = one ? trays.findIndex(t => t.id === one.tray) : -1
  const move = (c, t) => {
    if (!t) { setOut([{ name: c.name, day: today(), took: days(c.born ?? c.since) }, ...out].slice(0, 60)); cards.remove(c.id); setSel(null); setFull(null) }
    else if (inside(t).length >= t.places) setFull(t.id)
    else { cards.put(c.id, { tray: t.id, since: today(), born: c.born ?? c.since }); setSel(null); setFull(null) }
  }
  const add = () => { const name = text.trim(); if (!name || !first) return; if (cards.some(c => c.name === name)) setText(''); else if (inside(first).length >= first.places) setFull(first.id); else { cards.add({ tray: first.id, name, since: today() }); setText(''); setFull(null) } }
  const week = out.filter(o => o.day > today(-7)), blocked = trays.find(t => t.id === full), oldest = blocked && [...inside(blocked)].sort((a, b) => a.since < b.since ? -1 : 1)[0], ch = small ? 58 : 84
  const Actions = one && (
    <Row w="fill" gap={8} wrap={small} pad={small ? 0 : [0, 14, 0, 0]} border="line" borders={small ? undefined : 't'} borderW={small ? 0 : 1}>
      <Entry w={small ? screen.width - 32 : 300} label="Name" weight={600} value={one.name} onChange={name => cards.put(one.id, { name })} />
      {at > 0 && <Button icon="arrow-left" onPress={() => move(one, trays[at - 1])}>{trays[at - 1].name}</Button>}
      <Button kind="primary" iconEnd={at < trays.length - 1 ? 'arrow-right' : 'check'} onPress={() => move(one, trays[at + 1])}>{trays[at + 1]?.name ?? 'Finished'}</Button>
      <Space /><Button kind="danger" icon="trash" label="Remove" onPress={() => { cards.remove(one.id); setSel(null) }} />
    </Row>
  )
  return (
    <Col w="fill" minH={screen.height} pad={small ? [18, 16, one ? 190 : 18, 16] : [40, 34]} gap={small ? 18 : 26}>
      <Row w="fill" gap={12} wrap={small}>
        <Col grow minW={small ? screen.width - 32 : 240} gap={2}><Text size="xl" font="title" weight={600}>{blocked ? `${blocked.name} is full` : week.length ? `${week.length} finished this week` : `${cards.length} under way`}</Text><Text color={blocked ? 'accent' : 'muted'}>{blocked ? oldest ? `Finish ${oldest.name.toLowerCase()} first. It has been there ${days(oldest.since)} day${days(oldest.since) === 1 ? '' : 's'}.` : 'It has no places.' : 'Press a card, then where it goes.'}</Text></Col>
        <Input w={small ? screen.width - 32 : 300} placeholder={first ? `Put something in ${first.name}` : 'Add a tray first'} value={text} onChange={setText} onEnter={add} end={<Icon name="plus" size={16} label="Add" onPress={add} />} />
      </Row>
      <Row w="fill" gap={small ? 0 : 14} align="start" wrap={small}>
        {trays.map((t, i) => {
          const list = inside(t), n = Math.max(t.places, list.length), can = one && one.tray !== t.id && list.length < t.places
          return (
            <Col key={t.id} grow w={small ? screen.width - 32 : undefined} minW={small ? screen.width - 32 : undefined} gap={8} pad={small ? [0, 0, 18, 0] : 0}>
              <Row w="fill" h={36} gap={6}><Text weight={600} grow lines={1}>{t.name}</Text><Text size="sm" color={list.length >= t.places ? 'accent' : 'muted'}>{list.length} of {t.places}</Text>
                <Menu items={[{ label: 'One more place', icon: 'plus', onPress: () => trays.put(t.id, { places: Math.min(8, t.places + 1) }) }, t.places > Math.max(1, list.length) && { label: 'One place fewer', icon: 'minus', onPress: () => trays.put(t.id, { places: t.places - 1 }) }, trays.length < 5 && { label: 'New tray after this', icon: 'columns', onPress: () => { const next = trays[i + 1]; trays.add({ name: 'New tray', places: 3, order: next ? (t.order + next.order) / 2 : t.order + 1 }) } }, trays.length > 1 && !list.length && { label: 'Remove tray', icon: 'trash', danger: true, onPress: () => trays.remove(t.id) }]} /></Row>
              {Array.from({ length: n }, (_, k) => {
                const c = list[k]
                if (!c) return <Col key={'e' + k} w="fill" h={ch} radius={radius.card} border={can ? 'accent' : 'line'} align="center" justify="center" opacity={can ? 1 : 0.7} onPress={one ? () => move(one, t) : undefined} label={`Free place in ${t.name}`}>{can && k === list.length && <Text size="sm" color="accent">Here</Text>}</Col>
                const old = days(c.since), on = sel === c.id
                return (
                  <Col key={c.id} w="fill" h={ch} pad={[14, 0]} justify="center" gap={3} radius={radius.card} bg={on ? 'accent' : 'raised'} motion="smooth" onPress={() => { setSel(on ? null : c.id); setFull(null) }} label={c.name} enter="fade">
                    <Text weight={500} lines={small ? 1 : 2} leading={1.25} color={on ? 'onAccent' : 'text'}>{c.name}</Text>
                    <Row gap={3} h={12} label={`${old} day${old === 1 ? '' : 's'} here`}>{Array.from({ length: Math.min(12, old) }, (_, d) => <Col key={d} w={5} h={5} radius={3} bg={on ? 'onAccent' : old > 4 ? 'accent' : 'muted'} />)}{old === 0 && <Text size="xs" color={on ? 'onAccent' : 'muted'}>today</Text>}</Row>
                  </Col>
                )
              })}
            </Col>
          )
        })}
      </Row>
      <Space />
      {one && !small && Actions}
      {one && small && <Layer place="bottom"><Col w={screen.width} bg="surface" border="line" borders="t" pad={16}>{Actions}</Col></Layer>}
      {!one && out.length > 0 && <Text size="sm" color="muted" lines={2}>Lately finished: {out.slice(0, 4).map(o => o.name).join(', ')}</Text>}
    </Col>
  )
}
