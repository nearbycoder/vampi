// A page and its file side by side. What is typed is checked by the server's core as an agent's work is, and then it is on the screen.
import { Glass, answer, hear } from './live.js'
import { $ } from './site.js'
const host = $('.code .glass'), field = $('.edit textarea'), line = $('.edit p'), WORLD = 'file', START = `import Tea from 'pages/tea'\n`
let g, timer, last, begun
export async function wake() {
  if (begun) return
  begun = true; const b = host.appendChild(Object.assign(document.createElement('i'), { className: 'load' })); hear(({ came, whole }) => { if (whole) b.style.setProperty('--got', Math.min(1, came / whole).toFixed(3)) })
  g = new Glass(host, { world: WORLD, make: { alone: true }, start: [{ open: 'apps/board' }], title: 'The page that this file makes, live' })
  await g.show(null); await save(); await g.act([{ open: 'tea' }]); if (await g.show('pages/tea')) host.classList.add('on'); b.remove()
  field.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(save, 180) })
}
async function save() {
  if (field.value === last) return
  last = field.value; const from = performance.now(), { why } = await answer({ t: 'write', world: WORLD, path: 'pages/tea', source: last }, 'id'), ms = performance.now() - from
  if (field.value !== last) return
  line.textContent = why ? why.replace(/^.*?: /, '') : `pages/tea. Checked and live in ${Math.max(1, Math.round(ms))} ms.`; field.setAttribute('aria-invalid', !!why)
}
// Tab makes a space here, as in any editor; Escape and then Tab goes on.
let out; field.addEventListener('keydown', e => { if (e.key === 'Escape') out = true; else if (e.key === 'Tab' && !out && !e.shiftKey) { e.preventDefault(); field.setRangeText('  ', field.selectionStart, field.selectionEnd, 'end'); field.dispatchEvent(new Event('input')) } else out = false })
