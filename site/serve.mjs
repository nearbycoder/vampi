// Serves the built site as GitHub Pages does: below /vampi/, text packed, everything else as it is, and 404.html for what is not there.
//   node site/serve.mjs [dist/site] [8080]
import fs from 'node:fs'
import { createServer } from 'node:http'
import path from 'node:path'
import { gzipSync } from 'node:zlib'
const TYPES = { html: 'text/html; charset=utf-8', js: 'application/javascript; charset=utf-8', css: 'text/css; charset=utf-8', json: 'application/json; charset=utf-8', txt: 'text/plain; charset=utf-8', xml: 'application/xml', svg: 'image/svg+xml', wasm: 'application/wasm', gz: 'application/gzip', woff2: 'font/woff2', png: 'image/png', webp: 'image/webp', avif: 'image/avif', jpg: 'image/jpeg' }
export function serve(root, port = 0) {
  const packed = new Map()
  const server = createServer((q, r) => {
    const at = decodeURIComponent(new URL(q.url, 'http://x').pathname)
    if (at === '/robots.txt') { r.writeHead(404).end(); return } // it belongs to the whole host, which has none
    if (!at.startsWith('/vampi/')) { r.writeHead(302, { Location: '/vampi/' }).end(); return }
    let file = path.join(root, path.normalize(at.slice(7)) || '.'), status = 200
    const stat = f => fs.statSync(f, { throwIfNoEntry: false })
    if (!file.startsWith(path.resolve(root)) && !file.startsWith(root)) { r.writeHead(400).end(); return }
    if (stat(file)?.isDirectory()) { if (!at.endsWith('/')) { r.writeHead(301, { Location: at + '/' }).end(); return } file = path.join(file, 'index.html') }
    if (!stat(file)) { file = path.join(root, '404.html'); status = 404; if (!stat(file)) { r.writeHead(404).end(); return } }
    const kind = file.split('.').at(-1), head = { 'Content-Type': TYPES[kind] ?? 'application/octet-stream', 'Cache-Control': 'max-age=600', 'Access-Control-Allow-Origin': '*' }
    let body
    if (/^(html|js|css|json|txt|xml|svg)$/.test(kind) || kind === 'wasm') {
      const key = `${file} ${stat(file).mtimeMs}`; if (!packed.has(key)) packed.set(key, gzipSync(fs.readFileSync(file)))
      body = packed.get(key); head['Content-Encoding'] = 'gzip'
    } else body = fs.readFileSync(file)
    r.writeHead(status, { ...head, 'Content-Length': body.length }).end(q.method === 'HEAD' ? undefined : body)
  })
  return new Promise(done => server.listen(port, '127.0.0.1', () => done({ url: `http://127.0.0.1:${server.address().port}/vampi/`, close: () => server.close() })))
}
if (import.meta.filename === process.argv[1]) console.log((await serve(process.argv[2] ?? 'dist/site', +(process.argv[3] ?? 8080))).url)
