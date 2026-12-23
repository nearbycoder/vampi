// About: the version, what it is made of, and where to look for help.
import { useMachine, SettingsColumn, SettingGroup, SettingRow, SettingActs, SettingFact, count } from 'screens/settings-parts'

export const page = { title: 'About', icon: 'info', about: 'Version, licence, source' }

const SITE = 'https://github.com/nearbycoder/vampi'
const PARTS = [['Blood', 'The language of the server and every client'], ['psychoscript', 'Runs pages on your device, away from everything else'], ['bsqlite', 'Keeps your records'], ['Lucide', 'Icons, ISC licence']]

export default function SettingsAbout() {
  const machine = useMachine(), newer = machine.latest && machine.latest !== machine.version
  return (
    <SettingsColumn title="About">
      <AboutVampi machine={machine} newer={newer} />
      <AboutLinks machine={machine} />
      <AboutParts />
    </SettingsColumn>
  )
}

export function VampiMark({ size = 48, color = 'accent' }) {
  return <Draw w={size} h={size} view={[96, 96]} label="Vampi"><Path fill={color} d="M3 7L35 17.4A190 190 0 0 0 46.3 90A165 165 0 0 1 3 7ZM93 7L61 17.4A190 190 0 0 1 49.7 90A165 165 0 0 0 93 7Z" /></Draw>
}

export function AboutVampi({ machine: m, newer }) {
  const s = useStyle()
  return (
    <SettingGroup>
      <Row w="fill" gap={20} pad={[24, 28]} align="center">
        <VampiMark size={52} />
        <Col grow gap={4}>
          <Text size="xl" font="title" weight={s.weights.title}>{`Vampi ${m.version ?? ''}`}</Text>
          <Text color="muted">Software you change by asking.</Text>
        </Col>
      </Row>
      <SettingRow icon={newer ? 'download' : 'check'} title={newer ? `Version ${m.latest} is out` : 'This is the newest version'} about={newer ? 'What you changed stays. Everything is copied first.' : m.system && `On ${m.name}, ${m.system}`} under
        end={newer && <Row gap={8}><Trusted do={{ update: 'vampi' }} kind="primary" />{m.notes && <Button kind="quiet" iconEnd="external" onPress={() => app.link(m.notes)}>What is new</Button>}</Row>} />
    </SettingGroup>
  )
}

export function AboutLinks({ machine: m }) {
  const words = [`Vampi ${m.version}`, m.system, `${screen.width} × ${screen.height}`].filter(Boolean).join(', ')
  return (
    <SettingGroup>
      <SettingRow icon="code" title="Source code" about="Free and open source, MIT licence" onPress={() => app.link(SITE)} />
      <SettingRow icon="bug" title="Report a fault" about="Opens a page where others can read what you write" onPress={() => app.link(`${SITE}/issues/new`)} />
      <SettingRow icon="copy" title="Copy the details" about={words} onPress={() => { app.copy(words); app.notify('Copied') }} more={false} />
    </SettingGroup>
  )
}

export function AboutParts() {
  return (
    <SettingGroup title="Made with">
      <Col w="fill" gap={10} pad={16}>{PARTS.map(([name, about]) => <SettingFact key={name} label={name}>{about}</SettingFact>)}</Col>
    </SettingGroup>
  )
}

export const samples = { machine: [{ id: 'here', name: 'Studio', version: '0.6.2', latest: '0.7.0', notes: 'https://github.com/nearbycoder/vampi/releases', system: 'Linux on x86-64' }] }
export const states = { 'the newest': { records: { machine: [{ ...samples.machine[0], latest: '0.6.2' }] } } }
