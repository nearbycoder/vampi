export const page = { title: 'Tea', icon: 'coffee', about: 'How long, how hot, how much' }

const TEAS = [
  { name: 'Green', minutes: 2, heat: 75 },
  { name: 'Oolong', minutes: 3, heat: 90 },
  { name: 'Black', minutes: 4, heat: 100 },
]

export default function Tea() {
  const [cups, setCups] = useState(2)
  return (
    <Page title="Tea for how many?">
      <Stepper value={cups} onChange={setCups} min={1} max={8} />
      {TEAS.map(t => (
        <Card key={t.name}>
          <Row w="fill">
            <Text size="xl" grow>{t.name}</Text>
            <Text color="accent">{t.minutes} min at {t.heat}°</Text>
          </Row>
          <Text color="muted">{cups * 2} g of leaves, {cups * 200} ml of water</Text>
        </Card>
      ))}
    </Page>
  )
}
