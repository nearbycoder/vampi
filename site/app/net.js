// The web client in a page of the site: joined to the page around it, and to the server in its worker. The client is the one Vampi ships,
// unchanged. Where the browser can, it runs in a worker of its own and draws there (page.js, work.js), so that the page around it never
// waits for it. Elsewhere, and with `?here`, it runs in this frame.
import { shows, wire } from './wire.js'
const { port, env } = await new Promise(done => {
  addEventListener('message', function on(ev) {
    if (ev.source !== parent || !ev.ports[0]) return
    removeEventListener('message', on)
    done({ port: ev.ports[0], env: ev.data })
  })
  parent.postMessage('vampi', location.origin)
})
const apart = !location.search.includes('here') && self.OffscreenCanvas && HTMLCanvasElement.prototype.transferControlToOffscreen && self.Worker && await (await import('./page.js')).begin(port, env)
if (!apart) await here()
parent.postMessage('vampi shows', location.origin)

async function here() {
  wire(port, env)
  // The address of the page around stays its own: where this client is does not go into the history of the browser.
  history.pushState = history.replaceState.bind(history)
  history.back = () => {}
  // A screen in a page must not take the focus, scroll the page, or stop its wheel until it is used.
  let used = false
  addEventListener('pointerdown', () => { used = true }, true)
  addEventListener('blur', () => { if (document.activeElement?.tagName !== 'IFRAME') used = false })
  self.use = () => { used = true }
  const focus = HTMLElement.prototype.focus
  HTMLElement.prototype.focus = function () { if (used) focus.call(this, { preventScroll: true }) }
  addEventListener('wheel', ev => { if (!used && !self.whole) ev.stopImmediatePropagation() }, { capture: true, passive: true })
  await import('./client.js')
  const view = await self.vampi
  self.shows = (path, style) => shows(view, path, style, requestAnimationFrame)
  // A key, as if it was pressed here: 'j' with the key for commands.
  self.key = key => document.getElementById('screen').dispatchEvent(new KeyboardEvent('keydown', { key, ctrlKey: true, bubbles: true, cancelable: true }))
  self.picture = async () => { const c = document.querySelector('canvas'); return c?.width ? createImageBitmap(c) : null }
  self.hold = () => {}
}
