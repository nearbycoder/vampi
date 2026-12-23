// Every page, part and style in this checkout, by the path a page imports it with.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'
export const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..')
const DIRS = { kit: 'kit', styles: 'styles', screens: 'screens', library: 'apps', 'lab/ref/styles': 'styles', 'lab/ref/pages': 'try' } // the last two are for the lab only: styles to try screens in, and pages that use what few others do
export const files = () => { const m = new Map(); for (const [dir, name] of Object.entries(DIRS)) { const d = path.join(ROOT, dir); if (!fs.existsSync(d)) continue
  for (const f of fs.readdirSync(d, { recursive: true })) if (f.endsWith('.jsx') && !(dir.startsWith('lab') && m.has(`${name}/${f.slice(0, -4)}`))) { const id = dir === 'library' ? `apps/${path.basename(f, '.jsx')}` : `${name}/${f.slice(0, -4)}`; if (dir === 'library' && m.has(id)) throw Error(`two apps are called ${id}: rename one`); m.set(id, fs.readFileSync(path.join(d, f), 'utf8')) } } return m }
