export const page = { title: 'Pin the capital', icon: 'pin', about: 'How many kilometres off are you', style: {
  dark: false, colors: { bg: '#cfe0dc',
  surface: '#fffdf4', raised: '#bfd5d0', line: '#9fbdb6',
  text: '#12312f', muted: '#4d6f6b', accent: '#e11d62',
  onAccent: '#ffffff', good: '#1a7f5a' },
  fonts: { body: 'condensed', title: 'condensed' },
  radius: { control: 4, card: 4 },
  sizes: { sm: 15, md: 17, lg: 21 } } }

// The coast after Natural Earth (public domain), in Mercator from 11 W to 42 E.
const LAND = 'M355 169L363 172L349 183L347 171ZM368 535L394 538L378 543L366 539ZM480 535L465 548L458 543ZM249 224L242 243L232 225L239 221L241 226L245 218ZM229 227L230 236L222 236L220 229ZM218 463L217 487L208 490L203 464L214 458ZM216 436L213 456L207 443ZM281 500L276 520L248 505L251 500ZM83 171L73 190L94 187L97 192L81 213L88 215L76 218L99 228L103 244L115 255L117 264L109 262L119 269L117 276L134 279L133 290L121 301L131 306L57 325L72 306L83 306L91 296L81 302L62 296L74 283L73 276L67 278L71 272L87 269L86 254L79 248L84 240L63 243L68 221L66 217L61 222L62 216L56 233L61 206L51 207L63 170ZM40 238L51 235L58 248L49 257L49 288L12 301L15 294L7 295L12 290L7 288L23 280L11 282L22 271L10 267L15 260L10 253L26 253L29 236L35 234L35 239L39 232ZM569 -9L569 558L39 558L43 555L54 532L60 531L67 540L96 541L130 522L200 518L219 512L226 520L234 518L227 526L234 539L223 552L225 558L492 558L496 548L498 519L483 519L463 529L446 518L430 527L422 520L406 520L415 516L404 516L404 503L394 499L396 494L403 497L400 482L392 483L393 476L399 470L423 470L432 465L424 459L446 460L469 447L486 447L501 458L522 463L542 462L557 452L554 437L503 402L514 398L523 387L515 379L530 369L495 379L487 387L488 382L486 393L491 399L503 398L501 403L475 413L471 402L460 398L471 387L453 385L450 380L460 379L452 370L453 379L442 380L429 393L429 406L422 404L418 426L407 441L422 462L407 462L393 475L399 467L381 462L367 465L373 474L367 471L369 476L355 469L363 487L355 491L369 499L370 506L360 504L364 510L356 509L361 523L356 519L354 523L339 504L347 498L361 500L339 498L339 489L320 470L323 451L285 426L270 399L263 406L262 394L256 392L246 397L247 415L270 444L287 449L284 455L311 473L310 478L295 469L291 479L298 489L286 504L282 502L287 490L282 476L234 442L224 419L209 413L181 432L159 425L151 430L151 448L124 464L113 482L118 493L94 519L70 520L57 529L44 512L21 516L25 497L18 494L23 488L16 492L24 444L19 431L35 422L95 428L101 425L105 396L110 404L104 384L94 376L98 370L71 361L66 349L82 344L102 347L97 331L121 335L118 330L131 324L135 310L161 302L153 300L161 301L159 293L175 270L192 270L197 262L206 268L207 259L220 265L208 252L208 233L202 228L202 209L213 207L212 200L204 206L207 199L228 186L225 208L232 212L218 230L221 248L233 250L231 257L237 258L254 249L270 263L262 255L268 258L299 244L310 242L321 250L339 227L334 239L340 240L338 208L346 190L355 187L366 201L374 196L375 174L367 174L364 157L386 148L411 152L413 145L435 142L418 126L397 131L397 127L359 144L355 132L343 127L339 82L344 69L352 66L384 25L376 4L353 4L342 17L344 39L336 53L300 85L298 125L317 144L306 154L312 153L309 159L288 168L295 171L284 217L272 218L266 231L252 231L248 215L252 208L228 145L224 161L217 159L203 178L187 180L175 169L176 161L183 161L178 159L184 150L171 158L172 149L190 129L171 148L171 138L176 138L170 131L176 126L170 127L169 118L191 120L197 114L195 109L192 115L170 115L169 99L187 100L172 98L171 93L186 87L181 87L183 83L202 80L187 80L196 71L207 77L202 70L207 60L219 59L222 65L236 55L235 49L222 62L218 55L238 26L251 20L244 16L251 -3L265 -8L255 -6L255 -9L540 -9L531 -3L497 -9L474 -9L483 1L480 16L486 39L512 55L518 48L503 31L506 21L536 36L544 31L537 10L557 -9L569 -9L569 -9L569 -9Z'
const CITY = `Lisbon 38.72 -9.14,Madrid 40.42 -3.7,Paris 48.86 2.35,London 51.51 -0.13,Dublin 53.35 -6.26,Amsterdam 52.37 4.9,Brussels 50.85 4.35,Berlin 52.52 13.4,Copenhagen 55.68 12.57,Oslo 59.91 10.75,Stockholm 59.33 18.07,Helsinki 60.17 24.94,Tallinn 59.44 24.75,Riga 56.95 24.11,Vilnius 54.69 25.28,Warsaw 52.23 21.01,Prague 50.08 14.44,Vienna 48.21 16.37,Budapest 47.5 19.04,Ljubljana 46.06 14.51,Zagreb 45.81 15.98,Rome 41.9 12.5,Bern 46.95 7.45,Athens 37.98 23.73,Sofia 42.7 23.32,Bucharest 44.43 26.1,Belgrade 44.79 20.45,Sarajevo 43.86 18.41,Kyiv 50.45 30.52,Minsk 53.9 27.57,Ankara 39.93 32.86,Moscow 55.76 37.62`.split(',').map(s => { const [name, lat, lon] = s.split(' '); return { name, lat: Number(lat), lon: Number(lon) } })

const K = 560 / 53, R = 180 / Math.PI,
  merc = lat => Math.log(Math.tan(Math.PI / 4 + lat / R / 2)) * R, TOP = merc(66), H = 549
const xy = c => [(c.lon + 11) * K, (TOP - merc(c.lat)) * K]
const back = (x, y) => ({ lon: x / K - 11, lat: (2 * Math.atan(Math.exp((TOP - y / K) / R)) - Math.PI / 2) * R })
const km = (a, b) => { const s = Math.sin((b.lat - a.lat) / R / 2) ** 2 + Math.cos(a.lat / R) * Math.cos(b.lat / R) * Math.sin((b.lon - a.lon) / R / 2) ** 2; return Math.round(12742 * Math.asin(Math.sqrt(s))) }
const deal = n => { const l = CITY.map((_, i) => i); let s = n * 7919 + 17; for (let i = l.length - 1; i > 0; i--) { s = (s * 1103515245 + 12345) % 2147483648; const j = s % (i + 1);[l[i], l[j]] = [l[j], l[i]] } return l.slice(0, 10) }

export default function PinTheCapital() {
  const [round, setRound] = useSaved('round', 1)
  const [pins, setPins] = useSaved('pins', [])
  const [aim, setAim] = useState(null)
  const [shown, setShown] = useState(false)
  const [best, setBest] = useSaved('best', null)
  const list = deal(round), turn = pins.length - (shown ? 1 : 0),
    over = pins.length === 10 && !shown, goal = CITY[list[Math.min(9, turn)]], last = pins.at(-1)
  const w = screen.narrow ? screen.width : Math.min(780, (screen.height - 40) * 560 / H),
    h = w * H / 560, f = 560 / w
  const mean = pins.length ? Math.round(pins.reduce((s, p) => s + p.km, 0) / pins.length) : 0
  const place = e => { if (!shown && !over) setAim([Math.max(0, Math.min(560, e.x * f)), Math.max(0, Math.min(H, e.y * f))]) }
  const drop = () => {
    if (!aim || shown || over) return
    setPins([...pins, { i: list[turn], x: aim[0], y: aim[1], km: km(back(...aim), goal) }]); setShown(true); setAim(null)
  }
  const next = () => { setShown(false); if (pins.length === 10) setBest(best === null ? mean : Math.min(best, mean)) }
  useKey('enter', () => shown ? next() : drop())
  const Box = screen.narrow ? Col : Row, far = last?.km ?? 0
  return (
    <Box w="fill" minH={screen.height} align="center" justify="between" gap={screen.narrow ? 16 : 0} pad={screen.narrow ? [0, 0, 20, 0] : [0, 40, 0, 56]}>
      <Col w={screen.narrow ? screen.width - 32 : 340} gap={screen.narrow ? 8 : 20} pad={screen.narrow ? [16, 0, 0, 0] : 0}>
        <Text color="muted" size="lg">{over ? 'Ten capitals, on average' : `${Math.min(10, turn + 1)} of 10`}</Text>
        <Text size={screen.narrow ? 60 : 104} weight={700} leading={0.88} upper>{over ? `${mean} km` : goal.name}</Text>
        <Text size="lg" color={shown ? far < 150 ? 'good' : 'accent' : 'muted'}>{shown ? `${far} km away${far < 60 ? ', as good as there' : far < 150 ? ', close' : far < 400 ? '' : ', quite a journey'}` : over ? best === null ? 'Your first round' : `Best round so far: ${best} km` : aim ? 'Move it until you are sure' : 'Tap the map where it lies'}</Text>
        <Row gap={10}>
          {over ? <Button kind="primary" size="lg" onPress={() => { setPins([]); setRound(round + 1) }}>Ten others</Button> : shown ? <Button kind="primary" size="lg" iconEnd="arrow-right" onPress={next}>{pins.length === 10 ? 'See the result' : 'Next'}</Button> : <Button kind="primary" size="lg" off={!aim} icon="pin" onPress={drop}>Drop the pin</Button>}
        </Row>
        {!screen.narrow && <Col w="fill" gap={0} minH={270}>{pins.map((p, i) => <Row key={i} w="fill" h={27} gap={10}><Text w={104}>{CITY[p.i].name}</Text><Col grow><Col w={Math.max(3, Math.min(170, p.km / 6))} h={5} bg={p.km < 150 ? 'good' : 'accent'} /></Col><Text color="muted">{p.km}</Text></Row>)}</Col>}
      </Col>
      <Draw w={w} h={h} view={[560, H]} onPress={place} onDrag={place} label="Map of Europe" cursor="crosshair">
        <Path d={LAND} fill="surface" stroke="line" strokeW={0.8} />
        {(over ? pins : shown ? [last] : []).map((p, i) => { const [x, y] = xy(CITY[p.i]), side = x > 440; return <Fragment key={i}>
          <Line x1={p.x} y1={p.y} x2={x} y2={y} stroke="accent" strokeW={1.6} dash={[1, 4]} /><Circle cx={p.x} cy={p.y} r={4} stroke="accent" strokeW={2} fill="surface" />
          <Circle cx={x} cy={y} r={4.5} fill="text" /><Label x={x + (side ? -9 : 9)} y={y} base="middle" anchor={side ? 'end' : 'start'} size={over ? 12 : 17} weight={700}>{CITY[p.i].name}</Label></Fragment> })}
        {aim && <><Line x1={aim[0]} x2={aim[0]} y1={0} y2={H} stroke="accent" strokeW={0.6} opacity={0.5} /><Line y1={aim[1]} y2={aim[1]} x1={0} x2={560} stroke="accent" strokeW={0.6} opacity={0.5} /><Path d={`M${aim[0]} ${aim[1]}c-3 -8 -10 -11 -10 -19a10 10 0 0 1 20 0c0 8 -7 11 -10 19Z`} fill="accent" /><Circle cx={aim[0]} cy={aim[1] - 19} r={3.4} fill="surface" /></>}
      </Draw>
    </Box>
  )
}
