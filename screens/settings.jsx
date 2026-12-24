// Settings: its frame, and the way around in it. Each section is a file of its own.
import { useSettingsPlace } from 'screens/settings-parts'
import SettingsAgents, { samples as agentSamples } from 'screens/settings-agents'
import SettingsIntegrations, { samples as integrationSamples } from 'screens/settings-integrations'
import SettingsAutomations, { samples as automationSamples } from 'screens/settings-automations'
import SettingsSafety, { samples as safetySamples } from 'screens/settings-safety'
import SettingsLook, { samples as lookSamples } from 'screens/settings-look'
import SettingsDevices, { samples as deviceSamples } from 'screens/settings-devices'
import SettingsData, { samples as dataSamples } from 'screens/settings-data'
import SettingsAbout, { samples as aboutSamples } from 'screens/settings-about'

export const page = { title: 'Settings', icon: 'settings', about: 'Agents, integrations, automations' }

// `find` holds what is in a section, so that a person can look for it by the word they know.
const SECTIONS = [
  { id: 'agents', title: 'Agents', icon: 'terminal', Body: SettingsAgents, find: ['Install or update an agent', 'Sign in or out', 'Plan limits', 'Default model', 'Favourite models', 'Reasoning level'] },
  { id: 'integrations', title: 'Integrations', icon: 'link', Body: SettingsIntegrations, find: ['Add a service', 'Your own MCP server', 'API keys', 'What each tool may do', 'Remove a connection'] },
  { id: 'automations', title: 'Automations', icon: 'clock', Body: SettingsAutomations, find: ['Schedules', 'Last runs', 'Pause an automation', 'New automation'] },
  { id: 'safety', title: 'Safety', icon: 'shield', Body: SettingsSafety, find: ['Permissions', 'Open questions', 'Data between services', 'Drafts, or live at once', 'What always asks', 'What you allowed'] },
  { id: 'look', title: 'Look', icon: 'palette', Body: SettingsLook, group: true, find: ['Style and theme', 'Dark or light', 'Colours', 'Text size', 'Fonts', 'Density', 'Corners'] },
  { id: 'devices', title: 'Devices', icon: 'phone', Body: SettingsDevices, find: ['Pair a phone or computer', 'QR code', 'Remove a device', 'Name of this machine', 'Address'] },
  { id: 'data', title: 'Data', icon: 'database', Body: SettingsData, find: ['Activity', 'Undo a change', 'Earlier versions', 'Copies and restoring', 'Space used'] },
  { id: 'about', title: 'About', icon: 'info', Body: SettingsAbout, find: ['Version', 'Update Vampi', 'Update by itself', 'Source code', 'Report a fault'] },
]

// How each section is doing: a few words, and `needs` when it waits for the person.
export const useSettingsNews = () => {
  const agents = useRecords('agents'), connections = useRecords('connections'), automations = useRecords('automations'), asks = useRecords('asks', { where: { status: 'pending', kind: 'allow' } }), drafts = useRecords('drafts'), settings = useRecords('settings'), styles = useRecords('styles'), devices = useRecords('devices'), copies = useRecords('copies', { sort: '-at_ms' }), machine = useRecord('machine', 'here') ?? {}, own = useRecord('session', 'this')?.app
  const n = (k, one, many = one) => k === 1 ? one : `${k} ${many}`, ready = agents.filter(a => a.status === 'ready' && a.account !== 'out'), out = agents.filter(a => a.status === 'ready' && a.account === 'out')
  const broken = connections.filter(c => ['refused', 'failed', 'sign_in', 'key'].includes(c.status)), waits = automations.filter(a => a.status === 'waiting'), fails = automations.filter(a => a.status === 'failing'), here = devices.filter(d => d.this || d.here)
  const look = settings.get('look') ?? {}
  return {
    agents: { words: !ready.length ? 'None is ready' : out.length ? `${out[0].name} is signed out` : ready.map(a => a.name).join(', '), needs: ready.length ? 0 : 1 },
    integrations: { words: broken.length ? `${n(broken.length, broken[0].title, 'services')} ${broken.length === 1 ? 'needs' : 'need'} you` : connections.length ? `${connections.length} connected` : 'None yet', needs: broken.length },
    automations: { words: waits.length ? `${n(waits.length, waits[0].title, 'automations')} ${waits.length === 1 ? 'waits' : 'wait'} for you` : fails.length ? `${n(fails.length, fails[0].title, 'automations')} ${fails.length === 1 ? 'fails' : 'fail'}` : automations.length ? `${automations.length} set up` : 'None yet', needs: waits.length + fails.length },
    safety: { words: asks.length ? n(asks.length, 'One question waits', 'questions wait') : drafts.length ? n(drafts.length, 'One draft waits', 'drafts wait') : 'Nothing waits', needs: asks.length + drafts.length },
    look: { words: styles.find(s => s.id === look.style)?.title ?? 'Style, colours, type' },
    devices: { words: devices.length ? `${here.length} of ${devices.length} connected` : 'Pair a phone or computer' },
    data: { words: copies[0]?.why ? 'The last copy failed' : copies[0] ? `Last copy ${copies[0].when[0].toLowerCase()}${copies[0].when.slice(1)}` : 'Activity, versions, copies', needs: copies[0]?.why ? 1 : 0 },
    about: { words: own?.ready ? `Version ${own.latest} is ready` : own?.latest && own.latest !== own.version ? `Version ${own.latest} is out` : own ?? machine.version ? `Version ${own?.version ?? machine.version}` : 'Version and licence' },
  }
}

export default function Settings() {
  const place = useSettingsPlace(), { go } = place, news = useSettingsNews(), wide = screen.width >= 860
  const now = SECTIONS.find(s => s.id === place.section) ?? (wide ? SECTIONS[0] : null)
  if (!now) return <SettingsHome place={place} news={news} />
  const Body = now.Body, inner = place.item && ['integrations', 'automations'].includes(now.id) // they have their own way back
  const body = <Scroll key={`${now.id}/${place.item}`} grow h="fill"><Body place={{ ...place, section: now.id }} /></Scroll>
  if (!wide) return <Col w="fill" h="fill">{!inner && <SettingsBar onBack={() => go('')} />}{body}</Col>
  return <Row w="fill" h="fill" gap={0} align="stretch"><SettingsRail now={now.id} place={place} news={news} />{body}</Row>
}

export function SettingsRail({ now, place, news }) {
  const { go } = place, s = useStyle(), [find, setFind] = useState('')
  return (
    <Col w={232} h="fill" gap={12} pad={[8, 8]} border="line" borders="r" borderW={Math.max(1, s.line)}>
      <Input icon="search" value={find} onChange={setFind} label="Find a setting" placeholder="Find" />
      {find.trim() ? <SettingsFound find={find} onOpen={id => { setFind(''); go(id) }} /> : (
        <Col w="fill" gap={2}>{SECTIONS.map(x => <SettingsLink key={x.id} section={x} on={x.id === now} needs={news[x.id].needs} onPress={() => go(x.id)} />)}</Col>
      )}
    </Col>
  )
}

export function SettingsLink({ section: x, on, needs, onPress }) {
  const s = useStyle()
  return (
    <Col w="fill" pad={x.group ? [14, 0, 0, 0] : 0}>
      <Row w="fill" h={s.control.h} gap={10} pad={[13, 0]} radius="control" bg={on ? 'raised' : undefined} hover={on ? undefined : { bg: 'raised/60' }} onPress={onPress} label={`${x.title}${needs ? `, ${needs} need you` : ''}`}>
        <Icon name={x.icon} size={16} color={on ? 'text' : 'muted'} />
        <Text grow lines={1} weight={s.weights.label} color={on ? 'text' : 'muted'}>{x.title}</Text>
        {needs > 0 && <Text size="xs" weight={600} color="warn">{needs}</Text>}
      </Row>
    </Col>
  )
}

export function SettingsFound({ find, onOpen }) {
  const words = find.trim().toLowerCase(), hits = SECTIONS.flatMap(x => [x.title, ...x.find].filter(t => t.toLowerCase().includes(words)).map(t => ({ t, x }))).slice(0, 12)
  if (!hits.length) return <Text size="sm" color="muted" align="center">No setting is called that.</Text>
  return (
    <Col w="fill" gap={2}>
      {hits.map(({ t, x }) => (
        <Row key={x.id + t} w="fill" gap={10} pad={[13, 7]} radius="control" hover={{ bg: 'raised' }} onPress={() => onOpen(x.id)} label={`${t}, in ${x.title}`}>
          <Icon name={x.icon} size={16} color="muted" />
          <Col grow gap={1}><Text size="sm" weight={500} lines={1}>{t}</Text>{t !== x.title && <Text size="xs" color="muted">{x.title}</Text>}</Col>
        </Row>
      ))}
    </Col>
  )
}

// Without room for a rail: the way back above a section.
export function SettingsBar({ onBack }) {
  const s = useStyle()
  return <Row w="fill" h={s.control.touch} gap={6} pad={[16, 0]} onPress={onBack} label="Back to Settings"><Icon name="chevron-left" size={16} color="muted" /><Text size="sm" color="muted">Settings</Text></Row>
}

// And the list of sections, each with how it is doing.
export function SettingsHome({ place, news }) {
  const { go } = place, s = useStyle(), [find, setFind] = useState('')
  return (
    <Col w="fill" gap={20} pad={[24, 16, 40, 16]}>
      {!screen.narrow && <Text size="title" font="title" weight={s.weights.title}>Settings</Text>}
      <Input icon="search" value={find} onChange={setFind} placeholder="Find a setting" />
      {find.trim() ? <SettingsFound find={find} onOpen={id => go(id)} /> : [SECTIONS.slice(0, 4), SECTIONS.slice(4)].map((l, i) => (
        <Col key={i} w="fill" bg={s.card.bg} border={s.card.border} borderW={s.line} radius="card" shadow={s.card.shadow} clip>
          {l.map((x, j) => <Fragment key={x.id}>{j > 0 && <Divider />}<SettingsHomeRow section={x} news={news[x.id]} onPress={() => go(x.id)} /></Fragment>)}
        </Col>
      ))}
    </Col>
  )
}

export function SettingsHomeRow({ section: x, news, onPress }) {
  const s = useStyle()
  return (
    <Row w="fill" gap={14} pad={[16, 12]} onPress={onPress} hover={{ bg: 'raised/60' }} label={`${x.title}, ${news.words}`}>
      <Icon name={x.icon} size={19} color="muted" />
      <Col grow gap={2}><Text weight={s.weights.label}>{x.title}</Text><Text size="sm" color={news.needs ? 'warn' : 'muted'} lines={1}>{news.words}</Text></Col>
      <Icon name="chevron-right" size={16} color="muted" />
    </Row>
  )
}

const ALL = [agentSamples, integrationSamples, automationSamples, safetySamples, lookSamples, deviceSamples, dataSamples, aboutSamples]
// Everything the sections show, together: lists follow each other, and a record that two of them have is laid together.
export const samples = ALL.reduce((all, one) => {
  for (const [kind, rows] of Object.entries(one)) for (const r of rows) { const l = all[kind] ??= [], i = l.findIndex(x => x.id === r.id && r.id !== undefined); if (i < 0) l.push({ ...r }); else l[i] = { ...r, ...l[i] } }
  return all
}, {})
export const states = {
  ...Object.fromEntries(['integrations', 'automations', 'safety', 'look', 'devices', 'data', 'about'].map(section => [`at ${section}`, { params: { section } }])),
  'one connection': { params: { section: 'integrations', item: 'linear' } },
  'all is well': { records: { connections: samples.connections.slice(0, 2), automations: samples.automations.slice(0, 1), asks: [], drafts: [] } },
}
