// A style that swaps whole parts of the frame: no sidebar, the pages stand in a row on top, as in a paper.
import { PageTitle as Original } from 'screens/shell'
export const style = { title: 'Front page', about: 'No sidebar: sections across the top', dark: false,
  colors: { bg: '#fbf8f1', surface: '#fbf8f1', raised: '#efe9db', line: '#23201b', text: '#1b1916', muted: '#655f54', accent: '#a3231a', onAccent: '#fff9ef', good: '#2e6b43', warn: '#855a0a', bad: '#a32015' },
  fonts: { body: 'serif', title: 'didone' }, sizes: { xs: 12, sm: 14, md: 15, lg: 18, xl: 24, title: 38 }, radius: { control: 0, card: 0, pill: 0 }, weights: { title: 700, label: 500 } }
export function WideFrame({ frame }) {
  const pages = useRecords('pages', { sort: 'order' }).filter(p => !p.hidden && !p.ships), sections = [{ id: 'home', title: 'Front page' }, ...pages.slice(0, 6), { id: 'library', title: 'Library' }, { id: 'chat', title: 'Letters' }, { id: 'settings', title: 'Settings' }]
  return (
    <Col w="fill" h="fill" gap={0} pad={[28, 0]}>
      <Row w="fill" h={64} border="line" borders="b"><PageTitle frame={frame} /><Row grow justify="center"><Text size={30} font="title" weight={900}>The Studio</Text></Row><Button kind="quiet" icon="search" label="Search" onPress={() => frame.setOver('search')} /></Row>
      <Row w="fill" h={36} gap={24} justify="center" border="line" borderW={2} borders="b">{sections.map(x => <Text key={x.id} size="sm" weight={frame.at === x.id ? 700 : 400} color={frame.at === x.id ? 'accent' : 'text'} onPress={() => frame.go(x.id)}>{x.title}</Text>)}</Row>
      <Outlet w={screen.width - 56} h="fill" />
    </Col>
  )
}
export function PageTitle({ frame }) { return <Row w="hug" border="accent" borders="b"><Original frame={frame} /></Row> }
export function SearchRow({ row, on, onPress }) { return <Row w="fill" h={34} pad={[10, 0]} bg={on ? 'raised' : undefined} label={row.title} onPress={onPress}><Text italic={on} lines={1}>{row.title}</Text></Row> }
