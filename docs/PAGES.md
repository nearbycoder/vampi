# Writing pages for Vampi

A page is one file of JSX and plain JavaScript. It runs on the device that shows it, inside psychoscript: there is no
DOM, HTML, CSS, `fetch`, `async`, timers or packages. Everything it can use is on this page.

```jsx
export const page = { title: 'Water', icon: 'drop', about: 'Glasses today' }
export const samples = { './days': [{ id: '2026-12-22', glasses: 6 }] }

export default function Water() {
  const days = useRecords('./days')
  const day = today()
  const glasses = days.get(day)?.glasses ?? 0
  return (
    <Page title="Water" about={`${glasses} of 8 glasses`}>
      <Ring value={glasses / 8} size={140} />
      <Row gap={8}>
        <Button kind="primary" icon="plus" onPress={() => days.put(day, { glasses: glasses + 1 })}>Add a glass</Button>
        <Button kind="quiet" onPress={() => days.put(day, { glasses: 0 })}>Start again</Button>
      </Row>
    </Page>
  )
}
```

`page` has `title`, `icon`, `about` (one line) and optionally `style` (see Styles). `samples` are records to start with.
Write helpers and components as functions in the same file. Import shared parts by path: `import { Price } from 'parts/price'`.
Every component looks right with nothing set. Set a property only to differ.

## What a page can read and keep

| | |
|---|---|
| `const [x, setX] = useState(first)` | State of this device. It survives edits of the page and is kept by its name |
| `const [x, setX] = useSaved('key', first)` | The same, on every device of this person. A first value that is random or slow to make is given as a function, `() => deal()`: it is made once |
| `const cards = useRecords('cards', { where, sort, limit })` | Live records shared by everything that uses that kind. `'./cards'` belongs to this page alone. It is a list with `.get`, `.where` and `.by` besides; what `.filter` and `.map` give is a plain list |
| `const card = useRecord('cards', id)` | One of them, or `undefined` |
| `useMemo(f, [deps])`, `useRef(first)`, `useEffect(f, [deps])` | As in React |
| `useInterval(f, ms)` | Runs `f` over and over. `null` stops it |
| `useNow(ms)` | The time in milliseconds, drawing again every `ms` |
| `useKey('left', f, up)` | Keys: a letter or digit, `left right up down space enter escape`, `mod+k`, or `*` for all. `up` runs when the key comes up again |
| `useStyle()` | The style in force: `colors`, `sizes`, `radius`, `control`, `card`, … |
| `useWindowButtons(share)` | For the frame only: `{ w, h }`, what the close, minimise and zoom buttons take at the top left of a window that has them in the page, as on a Mac, else 0. A component that calls it leaves that room. When two do it together each gives its `share`, `0.5`. A frame that never calls it is put under a strip for them |
| `useAudio()` | Sound synthesis, NeuTTS Mini 1 speech and voice dictation: `{ playSound, speak, stop, listen, stopListening }` |

Records are plain objects with an `id`. The list is an array and also has `.get(id)`, `.where({ stage: 'todo' })`,
`.by('-date')`, `.add({…})` (gives the new id), `.put(id, {…})` (changes those fields, or makes it) and `.remove(id)`.
Never change a record in place.

`screen.width`, `screen.height`, `screen.narrow` (little room, as on a phone), `screen.phone` (the whole window is that narrow). `today()` is `'2026-12-23'`, `today(-1)` yesterday, `now()` milliseconds.
Time is the person's own: `new Date(now()).getHours()` is the hour on their clock. Only a date that was words, `new Date('2026-12-23')`, is read with
`getUTCDate` and the like. Never show a clock with the UTC ones.
`app.open(id, params)`, `app.back()`, `app.params`, `app.page`, `app.pages`, `app.ask(words)` (asks the agent), `app.copy(text)`,
`app.link(url)`, `app.notify(text)`, `app.playSound(presetOrSpec)`, `app.speak(text, opts)`, `app.setStyle(id)`. `ask`, `copy`, `link`, `setStyle` and `do` work only in what a press, a key or typing
calls, not from `useEffect` or `useInterval`.

## Boxes

`Col` stacks downwards, `Row` side by side, `Grid` in columns (`cols={3}`, `cols={[200, 'fill']}` or `minCol={220}` for as many as
fit), `Stack` puts things over each other, `Scroll` scrolls (`dir="x"` sideways, `stick="end"` stays at the end), `List` shows
thousands of rows (`items`, `item={row => …}`, `itemH`), `Layer` floats over the page (`place` `center bottom top left right under`, `dim`, `onClose`),
`Embed` renders another page live and interactively inside this one (`page="pages/..."`, `params`, `w`, `h`, `maxH`, `radius`, `border`; separate state scope, shared live `useRecords`, resize-aware `screen`, cycle and max-depth 3 protection).

- In a `Col`, boxes are as wide as it is and other things as wide as they need. In a `Row` everything is as wide as it needs;
  `grow` takes what is left. Say `w="hug"` for a box that should be no wider than its content. The page scrolls by itself.
- `w h minW maxW minH maxH`: points, `"fill"`, `"hug"` or `"50%"`. `gap`: `12`, or `[x, y]`. `pad`: `16`, `[x, y]` or `[top, right, bottom, left]`.
- A `Row` with `wrap` moves a child to the next line when it does not fit: give what grows or fills a `minW`, or it shrinks instead.
- `grow` shares out the room that is there. In a `Col` that has only a `minH` there may be none, so give what grows a `minH` of its own.
- `align` (across) and `justify` (along): `start center end between stretch`. In a `Stack`, `align` is left to right and `justify`
  top to bottom, and a child with `x` and `y` stands exactly there.
- `bg color border borderW borders` (`"b"`, `"tl"`: only those sides) `radius shadow opacity frost` (blurs what is behind) `clip`.
  A shadow is `{ x, y, blur, spread, color }`, and with `inner: true` it falls inside.
- `onPress={e => …}` makes it a button (`e.x e.y e.w e.h`), `onDrag={e => …}` (`e.x e.y`, `e.dx e.dy` since the start, `e.phase`: `start move end`; with both, a press
  that moves less than 4 points is a press, more is a drag). A box with neither these nor a look of its own lets presses through to what is under it. `hover={{ bg: 'raised' }}`,
  `label` for screen readers, `tip`.
- `onWheel={e => …}` on a box or a `Draw`: `e.dx e.dy` of a wheel or pad, `e.zoom` of two fingers (1.1: a tenth larger, else 1), `e.x e.y`.
- `to` on a `Scroll` or `List` goes to a place: a number of points, or the `key` of what is in it, for a row its `id`. What is in
  sight stays; `to={[key, n]}` goes there again for each new `n`.
- `motion="smooth"` or `"spring"` moves it to its new place, size and colour. `enter="fade"`, `"rise"`, `"slide"` or `"pop"` as it appears.

## Words and pictures

`Text` (`size` `xs sm md lg xl title hero` or points, `weight`, `font`, `color`, `italic underline strike upper mono`, `align`, `lines={1}` cuts,
`leading`, `track`, `pad`, `minH`, `turn` in degrees). A `Text` inside a `Text` styles a part of it. What an `Entry` or `Input` shows while it is empty has its own colour of words, at 60 percent. An `Entry` also has `italic leading track mono borders`. `Icon name size color stroke spin`, `Image src w h fit`, `Markdown text`, `Code text lang`.
Fonts: `sans serif mono grotesk geo rounded didone slab display black condensed type hand script pixel terminal`.

`Draw` is a canvas of shapes: `Path d`, `Circle cx cy r`, `Rect x y w h r`, `Line x1 y1 x2 y2`, `Arc cx cy r from to` (degrees, 0 is right, clockwise),
`Poly points closed`, `Label x y size color anchor base` (`anchor` `start center end`; `base` `middle` or `top`, else it stands on `y`) with `fill stroke strokeW cap dash opacity` and `turn`, degrees around its middle or `[degrees, x, y]`. `evenodd` on a `Path` or `Poly` leaves holes open.
`Group x y turn clip` moves, turns and cuts what is in it; `clip` is the `d` of a path. Give it `w` and `h`, or `view={[100, 60]}` for your own units, or a
function that gets its real size: `<Draw w="fill" h={120}>{({ w, h }) => <Rect x={0} y={0} w={w} h={h} fill="raised" />}</Draw>`. It takes `onPress` and `onDrag`; where they happened is
in points, or in the units of `view`.

## Parts

`Page title about actions maxW` · `Section title action` · `Card` · `Divider` · `Empty icon title` · `ListRow icon title about end onPress on` ·
`Button kind icon iconEnd size off wide onPress` (`primary plain outline quiet danger`) · `Input value onChange onEnter icon placeholder lines type focus` ·
`Field label help error …` · `Check checked onChange` · `Switch checked onChange` · `Choice value options onChange` · `Tabs` · `Select` · `Menu items` ·
`Slider value min max step onChange` · `Stepper` · `Stars` · `Dialog title onClose actions` · `Sheet title onClose` · `Badge tone` (`good warn bad accent`) · `Kbd` ·
`Avatar name` · `Stat label value about trend` · `Progress value` · `Ring value` · `Spinner` · `Table columns rows onRow` ·
`Chart kind values labels series` (`bar line area`) · `Spark values` · `Pie parts` · `Dot tone` · `Logo size` ·
`DragProvider onDrop onReorder` · `DropZone id count onDrop` · `Draggable id zone index item` · `Editor value onChange blocks onChangeBlocks` · `Canvas nodes edges onNodeMove onAddNode onConnect`

`onChange` gets the new value itself, not an event. `options` are words or `{ value, label, icon }`, for a `Select` also `about` (a second line) and
`dot` (a colour). More than nine can be searched. `items` of a `Menu` are `{ label, icon, about, danger, on, off, onPress }`; what is false is left out.

## Styles

Colours have names: `bg surface raised line text muted accent onAccent good warn bad`, `"accent/20"` for a fifth of it, `"#rrggbb"`, or
`{ from: '#ff8a00', to: '#e52e71', angle: 135 }`. A blend may have up to six colours, `stops: ['#fff', ['#7af', 0.3], '#124']`, and go out from a
point: `round: true`, or how far, with `at: [0.3, 0.2]`. A page follows the person's own style unless it brings one:

```jsx
export const page = { title: 'Tape', icon: 'music', about: 'Mixtapes', style: {
  colors: { bg: '#f4ead8', surface: '#fffaf0', raised: '#efe2ca', line: '#2b2118', text: '#2b2118', muted: '#7d6b57', accent: '#d7421f', onAccent: '#fff7ea' },
  fonts: { body: 'grotesk', title: 'black' }, radius: { control: 0, card: 0 }, line: 2,
  card: { bg: 'surface', border: 'line', pad: 16, shadow: { x: 4, y: 4, blur: 0, color: '#2b2118' } } } }
```

`styles/night.jsx` lists all that a style has. A style file may also replace parts: a style that exports `Button` draws every button
in Vampi its way, and one that exports `Shell` replaces the whole frame around the pages. `<Styled with={{ colors: { … } }}>` changes a part of a page.

## Icons

activity alarm alert anchor antigravity apple archive arrow-down arrow-left arrow-right arrow-up atom at-sign baby bag ban bank basket bath battery 
bed bell bike board bolt book bookmark box brain bread brush bug building bus cake calendar camera car carrot cart chart chat check chess 
chevron-down chevron-left chevron-right chevron-up claude clipboard clock close cloud code codex coffee coins collapse columns compass copy cpu 
credit-card crown cup database dice dollar door download drop dumbbell edit egg expand external eye eye-off feather file film filter fish flag flame 
flask flower folder frown gamepad gear ghost gift git-merge git-pull-request glasses globe graduation grid hammer hash headphones heart heart-pulse 
help history home hourglass house image inbox info kanban key keyboard key-round lamp laptop layers layout leaf lightbulb link list lock login logout 
magnet mail map maximize medal meh menu message mic microscope minimize minus monitor moon more mountain mouse move music mute navigation newspaper 
note opencode package palette paperclip pause paw pen percent phone phone-call pie pill pin pizza plane planet play plug plus pot power printer 
puzzle quote radio rain receipt redo refresh repeat rocket rows ruler run satellite save school scissors search send server settings share shield 
ship shirt shuffle sidebar skip-back skip-forward sliders smile snow sofa sparkles spinner sprout star stethoscope stop store storm sun syringe table 
tablet tag target telescope tent terminal thermometer thumbs-down thumbs-up timer toggle tool tooth train trash tree trending-down trending-up trophy 
truck tv umbrella undo unlock upload user users utensils video voicemail volume walk wallet wand watch wave wifi wind wine wrench 
