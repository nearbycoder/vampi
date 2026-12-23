// Settings: its frame, and the way around in it. Each section is a file of its own.
import { useSettingsPlace, useMachine } from 'screens/settings-parts'
import SettingsAgents, { agentState, samples as agentSamples } from 'screens/settings-agents'

export const page = { title: 'Settings', icon: 'settings', about: 'Agents, integrations, automations' }

// `state` says in a few words how a section is doing, and whether it needs the person.
const SECTIONS = [
  { id: 'agents', title: 'Agents', icon: 'terminal', Body: SettingsAgents, words: 'install update sign in out plan limits models favourites reasoning' },
]

export default function Settings() {
  const place = useSettingsPlace(), news = useSettingsNews(), wide = screen.width >= 860
  const now = SECTIONS.find(s => s.id === place.section) ?? (wide ? SECTIONS[0] : null)
  if (!now) return <SettingsHome place={place} news={news} />
  const Body = now.Body, scroll = <Scroll key={`${now.id}/${place.item}`} grow h="fill"><Body place={place} /></Scroll>
  if (!wide) return <Col w="fill" h="fill">{!place.item && <SettingsBar onBack={() => place.go('')} />}{scroll}</Col>
  return (
    <Row w="fill" h="fill" gap={0} align="stretch">
      <SettingsRail now={now.id} place={place} news={news} />
      {scroll}
    </Row>
  )
}
