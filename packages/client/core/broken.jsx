// What stands in the place of a page that does not work.
export const page = { title: 'Cannot be shown', icon: 'alert', about: 'In the place of a page that does not work' }
export default function Broken() {
  const { why, title, line } = app.params
  return (
    <Col w="fill" minH={screen.height} align="center" justify="center" gap={14} pad={24}>
      <Icon name="triangle-alert" size={22} color="warn" />
      <Text size="lg" weight={600} align="center">{title ? `${title} cannot be shown` : 'This page cannot be shown'}</Text>
      <Text size="sm" color="muted" align="center" maxW={460} select>{why}{line ? ` (line ${line})` : ''}</Text>
      <Row w="hug" gap={8}>
        <Button kind="primary" onPress={() => app.open('home')}>Home</Button>
        <Button onPress={() => app.do('retry')}>Try again</Button>
      </Row>
    </Col>
  )
}
