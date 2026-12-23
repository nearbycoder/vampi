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
    // Shift turns a wheel sideways. Some browsers leave that to the page.
    ['      const dx = -e.deltaX * mult\n      const dy = -e.deltaY * mult\n', '      const side = e.shiftKey && !e.deltaX\n      const dx = -(side ? e.deltaY : e.deltaX) * mult\n      const dy = side ? 0 : -e.deltaY * mult\n'],
    // The shell hears about every frame once the page shows it.
    ['      sync(frame, type === ev.down)\n', '      sync(frame, type === ev.down)\n      teardown.after?.(frame)\n'],
    // Enter in a text field belongs to the core.
    ["      if (e.key === 'Tab') {\n        setClass", "      if (e.key === 'Enter' && isInputElement(e.target) && inAccess(e.target)) {\n        e.preventDefault()\n        if (!e.repeat) send(ev.key, e.shiftKey ? 2 : 0, 13)\n        return\n      }\n      if (e.key === 'Tab') {\n        setClass"],
    // A label starts with a mark when the field has several lines, or hides what is typed. See
    // packages/client/field.blood.
    ["const isInputElement = node => !!node && (typeof HTMLInputElement !== 'undefined' ? node instanceof HTMLInputElement : node.tagName === 'INPUT')\n",
      "const isInputElement = node => node?.tagName === 'INPUT' || node?.tagName === 'TEXTAREA'\nconst kindOf = c => c.name[0] === '\\ue00a' ? 'textarea' : 'input'\n"],
    ["document.createElement(input ? 'input' : 'button')", "document.createElement(input || 'button')"],
    ['const end = encoder.encode(b.value).length', "const end = encoder.encode(b.value.replaceAll('\\n', '\\ue00a')).length"],
    ['if (b && input !== isInputElement(b))', 'if (b && (input !== isInputElement(b) || (input && b.tagName.toLowerCase() !== kindOf(c))))'],
    ['b ??= create(c.id, input)', 'b ??= create(c.id, input && kindOf(c))'],
    // A label written for a control arrives as its value, and says more than its text does. The canvas leaves text fields
    // to the page, and so also what an empty one says.
    ['        if (b.ariaLabel !== c.name) b.ariaLabel = c.name\n', '        const [hint, said] = c.name.replace(/^[\ue00a\ue00b]/, \'\').split(\'\ue00c\'), named = (input ? said : c.value) || hint\n        if (b.ariaLabel !== named) b.ariaLabel = named\n        if (input && b.placeholder !== hint) b.placeholder = hint\n        const type = c.name[0] === \'\ue00b\' ? \'password\' : \'text\'\n        if (b.tagName === \'INPUT\' && b.type !== type) { b.type = type; b.autocomplete = type === \'password\' ? \'new-password\' : \'off\' }\n'],
    ['c.value !== c.name && !isMixedSwitch', 'c.value !== b.ariaLabel && !isMixedSwitch'],
  ],
  'window.js': [
    ['    get dead() { return dead },\n', '    get dead() { return dead },\n    raw: { e, handle, guard, alloc },\n'],
    ["import { readRuns } from './render.js'\n", "import { readRuns } from './render.js'\nimport { readMarks } from './paint.js'\n"],
    // Lines and triangles go through the same layers, bands and clips as text, and below it.
    ['        const runs = readRuns(buffer, planes.runs.ptr, nr, planes.text.ptr, ntext, clips, nc)\n',
      '        const runs = readMarks(viewBytes(planes.tris, nt), nt, viewBytes(planes.strokes, ns), ns, clips, nc)\n          .concat(readRuns(buffer, planes.runs.ptr, nr, planes.text.ptr, ntext, clips, nc))\n'],
  ],
  'editor.js': [
    ["  b.autocomplete = 'off'\n", "  b.autocomplete = 'off'\n  const many = b.tagName === 'TEXTAREA'\n  b.enterKeyHint = many ? 'enter' : 'go'\n"],
    // The core holds a new line as U+E00A, which is also one unit here.
    ["const encode = new TextEncoder()\nconst decode = new TextDecoder('utf-8', { ignoreBOM: true })\n",
      "const utf8 = new TextEncoder()\nconst encode = { encode: s => utf8.encode(s.replaceAll('\\n', '\\ue00a')) }\nconst decode = new TextDecoder('utf-8', { ignoreBOM: true })\nconst held = s => s.replace(/\\r\\n?/g, '\\n').replaceAll('\\t', '    ').replaceAll('\\n', '\\ue00a')\n"],
    ['commit(id, op, ...range(), text, rev)', 'commit(id, op, ...range(), many ? held(text) : text, rev)'],
    ['commit(id, op, startByte, endByte, replacement, rev)', 'commit(id, op, startByte, endByte, many ? held(replacement) : replacement, rev)'],
    ['    if (b.value !== current) b.value = current\n    rev = nextRev\n', '    if (b.value !== current) { const at = b.scrollTop; b.value = current; b.scrollTop = at }\n    rev = nextRev\n'],
    ['    current = value\n', "    current = many ? value.replaceAll('\\ue00a', '\\n') : value\n"],
  ],
  'render.js': [
    // WebGPU draws only the boxes. Text, icons and charts go onto a 2D canvas either way, and as boxes lie
    // over some of them, the host copies the GPU's picture onto that canvas several times for each frame.
    ["if (typeof navigator !== 'undefined' && navigator.gpu) {", 'if (false) {'],
    // Slanted text: FACE_ITALIC and FACE_BOLD_ITALIC of packages/client/prose.blood.
    ["const FACES = {\n", "const FACES = {\n  16: 'italic 400 {s}px system-ui,sans-serif',\n  17: 'italic 700 {s}px system-ui,sans-serif',\n"],
    ["import {\n  STRIDE, QUAD,", "import { drawLines } from './paint.js'\nimport {\n  STRIDE, QUAD,"],
    ['function readClipSlot(', 'export function readClipSlot('],
    ['function linToSrgbByte(', 'export function linToSrgbByte('],
    ['    clip(ink, bounds, radii)\n    ink.font', '    clip(ink, bounds, radii)\n    if (r.mark) { r.mark(ink); return }\n    ink.font'],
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
// Left by earlier builds, which drew with WebGPU.
rmSync(join(out, 'ui.wgsl'), { force: true })
await WebAssembly.compile(readFileSync(join(out, 'surface.wasm')))
