// A person at the web client, in Chrome: finds what is on the picture by its name, as a screen reader does, and presses it with a
// real pointer.
import { chromium } from 'playwright-core'
export const sleep = ms => new Promise(d => setTimeout(d, ms))
export const browser = () => chromium.launch({ channel: 'chrome', args: ['--enable-precise-memory-info'] })
let turn = Promise.resolve()
export class Hands {
  constructor(page) { this.page = page; this.wrong = []; page.on('pageerror', e => this.wrong.push(String(e.stack ?? e))); page.on('console', m => { if (m.type() === 'error') this.wrong.push(m.text()) }) }
  async open(url) { await this.page.goto(url); await this.page.evaluate(() => self.vampi.then(v => { self.view = v })) }
  async again() { await this.page.reload(); await this.page.evaluate(() => self.vampi.then(v => { self.view = v })) }
  told() { return this.page.evaluate(() => self.view.core.told()) }
  names() { return this.page.evaluate(() => JSON.parse(self.view.core.tell(2))) }
  async words() { return (await this.names()).map(n => n.name).join('\n') }
  async until(test, what, limit = 15000) {
    for (const from = Date.now(); ;) { const got = await test(); if (got) return got; if (Date.now() - from > limit) throw Error(`waited too long for ${what}. On the screen:\n${(await this.words()).slice(0, 1500)}\n${JSON.stringify(await this.told())}\n${this.wrong.join('\n')}`); await sleep(30) }
  }
  says(words, limit) { return this.until(async () => (await this.words()).includes(words), `the words “${words}”`, limit) }
  find(name, { role = 'button', last } = {}) { return this.until(async () => { const l = (await this.names()).filter(n => (role === null || n.role === role) && (name instanceof RegExp ? name.test(n.name) : n.name === name) && n.at[2] > 0 && n.at[3] > 0); return last ? l.at(-1) : l[0] }, `“${name}” to press`) }
  async press(name, o) {
    let { at: [x, y, w, h] } = await this.find(name, o)
    // What is below the edge is scrolled to, as a person does.
    const { width, height } = this.page.viewportSize()
    if (y + h > height - 12) { await this.page.mouse.move(Math.min(x + w / 2, width - 20), height / 2); await this.page.mouse.wheel(0, y + h - height + 60); await sleep(500); ({ at: [x, y, w, h] } = await this.find(name, o)) }
    await this.page.mouse.click(x + w / 2, y + h / 2); return this
  }
  async field(label) { return this.until(async () => { const l = await this.page.$$(`[aria-label="${label}"]`); for (const f of l) if (await f.evaluate(e => /INPUT|TEXTAREA/.test(e.tagName))) return f }, `a field “${label}”`) }
  async write(label, words) { const f = await this.field(label), b = await f.boundingBox(); await this.page.mouse.click(b.x + Math.min(b.width / 2, 60), b.y + b.height / 2); await this.page.keyboard.type(words) }
  // The clipboard of this browser, which all its tabs share: one at a time puts something on it and pastes it. Nothing outside sees it.
  async clip(text, use) { const before = turn; let done; turn = new Promise(d => { done = d }); await before; try { await this.page.bringToFront(); await this.page.evaluate(t => navigator.clipboard.writeText(t), text); return await use() } finally { done() } }
  paste(text) { return this.clip(text, async () => { await this.page.keyboard.press('Control+V'); await sleep(250) }) }
  clipboard() { return this.page.evaluate(() => navigator.clipboard.readText()) }
  go(address) { return this.page.evaluate(a => { location.hash = a }, address) }
}
