// Build step: copies the browser host of `ui.web` from the resolved dependency and opens it up
// where the shell needs a hold. Every change names the text it replaces, and the build fails when
// a new version of the toolkit no longer has it.
import { existsSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'

const out = process.argv[2]
const pkgs = '.blood/pkgs'
const holding = file => {
  const found = readdirSync(pkgs).map(d => join(pkgs, d, file)).filter(existsSync)
  if (found.length !== 1) throw Error(`expected one ${file} under ${pkgs}, found ${found.length}; run \`blood pkg lock\``)
  return found[0]
}
const changes = {
  'host.js': [
    // The shell starts the host itself.
    ["if (typeof document !== 'undefined' && document.getElementById('surface')) {\n  start().catch(fail)\n}", ''],
    ['    resize()\n    return teardown\n', '    Object.assign(teardown, { send, resize, window: ui })\n    resize()\n    return teardown\n'],
    // The shell hears about every frame once the page shows it.
    ['      sync(frame, type === ev.down)\n', '      sync(frame, type === ev.down)\n      teardown.after?.(frame)\n'],
    // Enter in a text field belongs to the core.
    ["      if (e.key === 'Tab') {\n        setClass", "      if (e.key === 'Enter' && isInputElement(e.target) && inAccess(e.target)) {\n        e.preventDefault()\n        if (!e.repeat) send(ev.key, e.shiftKey ? 2 : 0, 13)\n        return\n      }\n      if (e.key === 'Tab') {\n        setClass"],
    // A box has no text of its own, so its name arrives as its value. The canvas leaves text fields
    // to the page, and so also what an empty one says.
    ['        if (b.ariaLabel !== c.name) b.ariaLabel = c.name\n', '        const named = c.name || (input ? \'\' : c.value)\n        if (b.ariaLabel !== named) b.ariaLabel = named\n        if (input && b.placeholder !== c.name) b.placeholder = c.name\n'],
  ],
  'window.js': [
    ['    get dead() { return dead },\n', '    get dead() { return dead },\n    raw: { e, handle, guard, alloc },\n'],
    ["import { readRuns } from './render.js'\n", "import { readRuns } from './render.js'\nimport { readMarks } from './marks.js'\n"],
    // Lines and triangles go through the same layers, bands and clips as text, and below it.
    ['        const runs = readRuns(buffer, planes.runs.ptr, nr, planes.text.ptr, ntext, clips, nc)\n',
      '        const runs = readMarks(viewBytes(planes.tris, nt), nt, viewBytes(planes.strokes, ns), ns, clips, nc)\n          .concat(readRuns(buffer, planes.runs.ptr, nr, planes.text.ptr, ntext, clips, nc))\n'],
  ],
  'editor.js': [["  b.autocomplete = 'off'\n", "  b.autocomplete = 'off'\n  b.enterKeyHint = 'go'\n"]],
  'render.js': [
    ['function readClipSlot(', 'export function readClipSlot('],
    ['function linToSrgbByte(', 'export function linToSrgbByte('],
    ['    clip(ink, bounds, radii)\n    ink.font', '    clip(ink, bounds, radii)\n    if (r.mark) { r.mark(ink); return }\n    ink.font'],
    ['function paintRun(ink, r, scale) {', '// `drawLines.of` breaks a text into lines, and `drawLines` draws them where the core left room.\nexport function drawLines(ink, r, scale) {\n  const lines = drawLines.of?.(r.text, r.face, r.size, r.w) ?? [r.text]\n  const high = r.size * (r.size >= 20 ? 1.25 : 1.5), top = r.y + (r.h - high * lines.length) / 2\n  lines.forEach((l, i) => ink.fillText(l, r.x + (r.align & 3) * r.w / 2, Math.round((top + high * (i + 0.5)) * scale) / scale))\n}\n\nfunction paintRun(ink, r, scale) {'],
    ['    ink.fillText(text, x + (align & 3) * w / 2, Math.round((y + h / 2) * scale) / scale, w)\n', "    ink.textRendering = 'geometricPrecision'\n    ink.letterSpacing = size >= 20 ? `${-0.018 * size}px` : '0px'\n    drawLines(ink, r, scale)\n"],
  ],
}
for (const name of ['abi.js', 'trap.js', 'host.js', 'window.js', 'render.js', 'editor.js']) {
  let text = readFileSync(holding(`js/${name}`), 'utf8')
  for (const [from, to] of changes[name] ?? []) {
    if (text.split(from).length !== 2) throw Error(`${name} of ui.web changed: cannot find exactly one of\n${from}`)
    text = text.replace(from, () => to)
  }
  writeFileSync(join(out, name), text)
}
// Not a copy, because dependencies are read-only and the next build must replace this.
rmSync(join(out, 'ui.wgsl'), { force: true })
writeFileSync(join(out, 'ui.wgsl'), readFileSync(holding('linux/shaders.wgsl.inc')))
await WebAssembly.compile(readFileSync(join(out, 'surface.wasm')))
