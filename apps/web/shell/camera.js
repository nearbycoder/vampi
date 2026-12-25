// Browser camera, barcode, and document scanner bridge for Vampi (`Order.Scan`).
// Supports `photo`, `barcode` (native BarcodeDetector + pure-JS EAN-13/UPC-A & manual fallback),
// and `document` (live Sobel edge detection + cropped contrast-enhanced capture).

const BARCODE_FORMATS = [
  'qr_code', 'ean_13', 'ean_8', 'upc_a', 'upc_e',
  'code_128', 'code_39', 'codabar', 'itf', 'data_matrix', 'pdf417', 'aztec',
]

// EAN-13 / UPC-A digit encodings (L, G, R parities) for pure-JS fallback when BarcodeDetector is absent.
const EAN_L = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011']
const EAN_G = ['0100111', '0110011', '0011011', '0100001', '0011101', '0111001', '0000101', '0010001', '0001001', '0010111']
const EAN_R = ['1110010', '1100110', '1101100', '1000010', '1011100', '1001110', '1010000', '1000100', '1001000', '1110100']
const EAN_FIRST = ['LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG', 'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL']

export function decodeEan13Scanline(gray, width) {
  let min = 255, max = 0
  for (let i = 0; i < width; i++) {
    if (gray[i] < min) min = gray[i]
    if (gray[i] > max) max = gray[i]
  }
  if (max - min < 40) return null
  const thresh = (min + max) * 0.5
  const runs = []
  let dark = gray[0] < thresh, len = 1
  for (let i = 1; i < width; i++) {
    const d = gray[i] < thresh
    if (d === dark) len++
    else { runs.push([dark ? 1 : 0, len]); dark = d; len = 1 }
  }
  runs.push([dark ? 1 : 0, len])

  // Look for 1-1-1 start guard (bar, space, bar).
  for (let s = 0; s + 58 < runs.length; s++) {
    if (runs[s][0] !== 1) continue
    const g0 = runs[s][1], g1 = runs[s + 1][1], g2 = runs[s + 2][1]
    const u = (g0 + g1 + g2) / 3
    if (u < 1 || Math.abs(g0 - u) > u * 0.6 || Math.abs(g1 - u) > u * 0.6 || Math.abs(g2 - u) > u * 0.6) continue
    const total = runs.slice(s, s + 59).reduce((a, r) => a + r[1], 0)
    const mod = total / 95
    if (mod < 1) continue

    // Sample 95 module centers across the candidate barcode span.
    let startPx = 0
    for (let k = 0; k < s; k++) startPx += runs[k][1]
    const bits = []
    for (let b = 0; b < 95; b++) {
      const px = Math.min(width - 1, Math.floor(startPx + (b + 0.5) * mod))
      bits.push(gray[px] < thresh ? '1' : '0')
    }
    const str = bits.join('')
    if (str.slice(0, 3) !== '101' || str.slice(45, 50) !== '01010' || str.slice(92, 95) !== '101') continue

    let parity = '', digits = ''
    let ok = true
    for (let i = 0; i < 6; i++) {
      const pat = str.slice(3 + i * 7, 10 + i * 7)
      const li = EAN_L.indexOf(pat), gi = EAN_G.indexOf(pat)
      if (li >= 0) { parity += 'L'; digits += li }
      else if (gi >= 0) { parity += 'G'; digits += gi }
      else { ok = false; break }
    }
    if (!ok) continue
    const first = EAN_FIRST.indexOf(parity)
    if (first < 0) continue
    let full = String(first) + digits
    for (let i = 0; i < 6; i++) {
      const ri = EAN_R.indexOf(str.slice(50 + i * 7, 57 + i * 7))
      if (ri < 0) { ok = false; break }
      full += ri
    }
    if (!ok) continue
    // Verify EAN-13 checksum.
    let sum = 0
    for (let i = 0; i < 12; i++) sum += Number(full[i]) * (i % 2 === 0 ? 1 : 3)
    const check = (10 - (sum % 10)) % 10
    if (check !== Number(full[12])) continue
    return full[0] === '0' ? { value: full.slice(1), format: 'upc_a' } : { value: full, format: 'ean_13' }
  }
  return null
}

// Detects the dominant document rectangle via Sobel gradient magnitude on a downscaled RGBA frame.
export function detectDocumentBounds(imageData) {
  const { data, width: w, height: h } = imageData
  const gray = new Uint8Array(w * h)
  for (let i = 0, p = 0; i < gray.length; i++, p += 4) {
    gray[i] = (data[p] * 77 + data[p + 1] * 150 + data[p + 2] * 29) >> 8
  }
  const rowScore = new Float32Array(h)
  const colScore = new Float32Array(w)
  for (let y = 2; y < h - 2; y++) {
    const row = y * w
    for (let x = 2; x < w - 2; x++) {
      const gx = -gray[row - w + x - 1] + gray[row - w + x + 1] - 2 * gray[row + x - 1] + 2 * gray[row + x + 1] - gray[row + w + x - 1] + gray[row + w + x + 1]
      const gy = -gray[row - w + x - 1] - 2 * gray[row - w + x] - gray[row - w + x + 1] + gray[row + w + x - 1] + 2 * gray[row + w + x] + gray[row + w + x + 1]
      const mag = Math.abs(gx) + Math.abs(gy)
      if (mag > 90) {
        rowScore[y] += mag
        colScore[x] += mag
      }
    }
  }
  const peakRow = Math.max(...rowScore) * 0.22
  const peakCol = Math.max(...colScore) * 0.22
  if (peakRow < 500 || peakCol < 500) return null

  const marginX = Math.floor(w * 0.04), marginY = Math.floor(h * 0.04)
  let top = marginY, bottom = h - marginY, left = marginX, right = w - marginX
  for (let y = marginY; y < h * 0.45; y++) if (rowScore[y] >= peakRow) { top = y; break }
  for (let y = h - marginY; y > h * 0.55; y--) if (rowScore[y] >= peakRow) { bottom = y; break }
  for (let x = marginX; x < w * 0.45; x++) if (colScore[x] >= peakCol) { left = x; break }
  for (let x = w - marginX; x > w * 0.55; x--) if (colScore[x] >= peakCol) { right = x; break }

  const bw = right - left, bh = bottom - top
  const area = (bw * bh) / (w * h)
  if (area < 0.14 || area > 0.96 || bw < w * 0.25 || bh < h * 0.25) return null
  return { x: left / w, y: top / h, w: bw / w, h: bh / h }
}

// Enhances document contrast by gently stretching the luminance range so paper reads cleanly.
function enhanceDocumentCanvas(ctx, w, h) {
  const img = ctx.getImageData(0, 0, w, h)
  const d = img.data
  let lo = 255, hi = 0
  for (let i = 0; i < d.length; i += 16) {
    const lum = (d[i] * 77 + d[i + 1] * 150 + d[i + 2] * 29) >> 8
    if (lum < lo) lo = lum
    if (lum > hi) hi = lum
  }
  const span = Math.max(40, hi - lo)
  const gain = 245 / span
  for (let i = 0; i < d.length; i += 4) {
    d[i] = Math.max(0, Math.min(255, Math.round((d[i] - lo) * gain + 5)))
    d[i + 1] = Math.max(0, Math.min(255, Math.round((d[i + 1] - lo) * gain + 5)))
    d[i + 2] = Math.max(0, Math.min(255, Math.round((d[i + 2] - lo) * gain + 5)))
  }
  ctx.putImageData(img, 0, 0)
}

function captureFrame(video, mode, bounds) {
  const vw = video.videoWidth || 1280, vh = video.videoHeight || 720
  const sx = bounds ? Math.round(bounds.x * vw) : 0
  const sy = bounds ? Math.round(bounds.y * vh) : 0
  const sw = bounds ? Math.max(64, Math.round(bounds.w * vw)) : vw
  const sh = bounds ? Math.max(64, Math.round(bounds.h * vh)) : vh
  const maxSide = 1600
  const scale = Math.min(1, maxSide / Math.max(sw, sh))
  const cw = Math.max(1, Math.round(sw * scale)), ch = Math.max(1, Math.round(sh * scale))
  const canvas = document.createElement('canvas')
  canvas.width = cw; canvas.height = ch
  const ctx = canvas.getContext('2d', { willReadFrequently: mode === 'document' })
  ctx.drawImage(video, sx, sy, sw, sh, 0, 0, cw, ch)
  if (mode === 'document') enhanceDocumentCanvas(ctx, cw, ch)
  const mime = 'image/jpeg'
  const dataUrl = canvas.toDataURL(mime, 0.86)
  const bytes = Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75)
  return { mode, dataUrl, mime, width: cw, height: ch, bytes, ...(bounds ? { bounds } : {}) }
}

async function createBarcodeDetector() {
  if (typeof self.BarcodeDetector !== 'function') return null
  try {
    const supported = typeof self.BarcodeDetector.getSupportedFormats === 'function'
      ? await self.BarcodeDetector.getSupportedFormats()
      : BARCODE_FORMATS
    const formats = BARCODE_FORMATS.filter(f => supported.includes(f))
    return formats.length ? new self.BarcodeDetector({ formats }) : null
  } catch {
    return null
  }
}

function readImageFile(file, mode) {
  return new Promise(resolve => {
    const reader = new FileReader()
    reader.onerror = () => resolve({ mode, error: 'Could not read image file.' })
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => resolve({ mode, error: 'Unsupported image format.' })
      img.onload = () => {
        const maxSide = 1600
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const cw = Math.max(1, Math.round(img.width * scale)), ch = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = cw; canvas.height = ch
        const ctx = canvas.getContext('2d', { willReadFrequently: mode === 'document' })
        ctx.drawImage(img, 0, 0, cw, ch)
        let bounds = null
        if (mode === 'document') {
          bounds = detectDocumentBounds(ctx.getImageData(0, 0, cw, ch))
          enhanceDocumentCanvas(ctx, cw, ch)
        }
        const mime = 'image/jpeg'
        const dataUrl = canvas.toDataURL(mime, 0.86)
        const bytes = Math.round((dataUrl.length - dataUrl.indexOf(',') - 1) * 0.75)
        resolve({ mode, dataUrl, mime, width: cw, height: ch, bytes, ...(bounds ? { bounds } : {}) })
      }
      img.src = String(reader.result || '')
    }
    reader.readAsDataURL(file)
  })
}

/**
 * Opens an accessible camera/scanner overlay for `photo`, `barcode`, or `document`.
 * Always resolves with a structured result object (never throws).
 */
export function openScanner(rawMode = 'photo') {
  const mode = rawMode === 'barcode' || rawMode === 'document' ? rawMode : 'photo'
  return new Promise(resolve => {
    let settled = false, stream = null, raf = 0, facing = 'environment', docBounds = null, detector = null
    const overlay = document.createElement('div')
    overlay.setAttribute('role', 'dialog')
    overlay.setAttribute('aria-modal', 'true')
    overlay.setAttribute('aria-label', mode === 'barcode' ? 'Barcode scanner' : mode === 'document' ? 'Document scanner' : 'Camera')
    overlay.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(10,10,12,0.94);color:#eeebe9;display:flex;flex-direction:column;font-family:system-ui,-apple-system,sans-serif;'

    const topBar = document.createElement('div')
    topBar.style.cssText = 'display:flex;align-items:center;justify-content:space-between;padding:14px 18px;gap:12px;'
    const title = document.createElement('span')
    title.textContent = mode === 'barcode' ? 'Scan barcode or QR code' : mode === 'document' ? 'Scan document' : 'Take photo'
    title.style.cssText = 'font-weight:600;font-size:15px;'
    const actionsTop = document.createElement('div')
    actionsTop.style.cssText = 'display:flex;gap:8px;'

    const mkBtn = (label, primary = false) => {
      const b = document.createElement('button')
      b.type = 'button'
      b.textContent = label
      b.style.cssText = primary
        ? 'background:#c61b36;color:#fff;border:none;border-radius:8px;padding:9px 18px;font-weight:600;font-size:14px;cursor:pointer;'
        : 'background:#1c1a19;color:#eeebe9;border:1px solid #383330;border-radius:8px;padding:8px 14px;font-size:14px;cursor:pointer;'
      return b
    }

    const flipBtn = mkBtn('Flip')
    const closeBtn = mkBtn('Cancel')
    actionsTop.append(flipBtn, closeBtn)
    topBar.append(title, actionsTop)

    const stage = document.createElement('div')
    stage.style.cssText = 'position:relative;flex:1;display:flex;align-items:center;justify-content:center;overflow:hidden;padding:12px;'
    const video = document.createElement('video')
    video.playsInline = true; video.muted = true; video.autoplay = true
    video.style.cssText = 'max-width:100%;max-height:100%;border-radius:12px;background:#000;object-fit:contain;'
    const guide = document.createElement('canvas')
    guide.style.cssText = 'position:absolute;pointer-events:none;inset:0;width:100%;height:100%;'
    const status = document.createElement('div')
    status.style.cssText = 'position:absolute;bottom:16px;left:50%;transform:translateX(-50%);background:rgba(12,11,11,0.78);padding:6px 12px;border-radius:999px;font-size:13px;color:#d6d0cc;'
    status.textContent = 'Starting camera…'
    stage.append(video, guide, status)

    const footer = document.createElement('div')
    footer.style.cssText = 'display:flex;align-items:center;justify-content:center;flex-wrap:wrap;gap:10px;padding:16px 18px 24px;'
    const captureBtn = mkBtn(mode === 'document' ? 'Capture document' : mode === 'barcode' ? 'Scan frame' : 'Capture photo', true)
    const uploadBtn = mkBtn('Choose file')
    const fileInput = document.createElement('input')
    fileInput.type = 'file'; fileInput.accept = 'image/*'; fileInput.capture = 'environment'; fileInput.hidden = true

    let manualInput = null
    if (mode === 'barcode') {
      manualInput = document.createElement('input')
      manualInput.type = 'text'
      manualInput.placeholder = 'Or enter code manually'
      manualInput.style.cssText = 'background:#131211;color:#eeebe9;border:1px solid #383330;border-radius:8px;padding:8px 12px;font-size:14px;min-width:190px;'
      const enterBtn = mkBtn('Use code')
      enterBtn.onclick = () => {
        const val = manualInput.value.trim()
        if (val) finish({ mode: 'barcode', value: val, format: 'manual' })
      }
      manualInput.onkeydown = e => { if (e.key === 'Enter') enterBtn.click() }
      footer.append(captureBtn, manualInput, enterBtn, uploadBtn, fileInput)
    } else {
      footer.append(captureBtn, uploadBtn, fileInput)
    }

    overlay.append(topBar, stage, footer)
    document.body.appendChild(overlay)

    const stopStream = () => {
      cancelAnimationFrame(raf); raf = 0
      if (stream) { for (const t of stream.getTracks()) t.stop(); stream = null }
    }
    const onKey = e => { if (e.key === 'Escape') { e.preventDefault(); finish({ mode, cancelled: true }) } }
    addEventListener('keydown', onKey, { capture: true })

    const finish = result => {
      if (settled) return
      settled = true
      removeEventListener('keydown', onKey, { capture: true })
      stopStream()
      overlay.remove()
      resolve(result)
    }

    closeBtn.onclick = () => finish({ mode, cancelled: true })
    uploadBtn.onclick = () => fileInput.click()
    fileInput.onchange = async () => {
      const f = fileInput.files?.[0]
      if (!f) return
      const res = await readImageFile(f, mode)
      if (mode === 'barcode' && detector && res.dataUrl) {
        try {
          const bmp = await createImageBitmap(f)
          const codes = await detector.detect(bmp)
          bmp.close?.()
          if (codes.length) return finish({ mode: 'barcode', value: codes[0].rawValue, format: codes[0].format || 'unknown', dataUrl: res.dataUrl })
        } catch {}
      }
      finish(res)
    }

    const probeCanvas = document.createElement('canvas')
    const probeCtx = probeCanvas.getContext('2d', { willReadFrequently: true })
    let lastProbe = 0

    const scanLoop = async ts => {
      if (settled) return
      if (video.readyState >= 2 && ts - lastProbe >= 140) {
        lastProbe = ts
        const rect = video.getBoundingClientRect()
        const gRect = guide.getBoundingClientRect()
        if (guide.width !== Math.round(gRect.width) || guide.height !== Math.round(gRect.height)) {
          guide.width = Math.max(1, Math.round(gRect.width))
          guide.height = Math.max(1, Math.round(gRect.height))
        }
        const gctx = guide.getContext('2d')
        gctx.clearRect(0, 0, guide.width, guide.height)
        const ox = rect.left - gRect.left, oy = rect.top - gRect.top

        if (mode === 'barcode') {
          // Draw viewfinder frame.
          const fw = rect.width * 0.72, fh = Math.min(rect.height * 0.45, fw * 0.65)
          const fx = ox + (rect.width - fw) / 2, fy = oy + (rect.height - fh) / 2
          gctx.strokeStyle = 'rgba(255,255,255,0.75)'; gctx.lineWidth = 2
          gctx.strokeRect(fx, fy, fw, fh)
          if (detector) {
            try {
              const codes = await detector.detect(video)
              if (codes.length && !settled) {
                const hit = codes[0]
                const snap = captureFrame(video, 'barcode', null)
                return finish({ mode: 'barcode', value: hit.rawValue, format: hit.format || 'unknown', dataUrl: snap.dataUrl })
              }
            } catch {}
          } else {
            // Pure-JS EAN-13 / UPC-A scanline fallback.
            const pw = 640, ph = Math.max(1, Math.round(pw * (video.videoHeight / Math.max(1, video.videoWidth))))
            probeCanvas.width = pw; probeCanvas.height = ph
            probeCtx.drawImage(video, 0, 0, pw, ph)
            for (const frac of [0.5, 0.44, 0.56]) {
              const y = Math.floor(ph * frac)
              const row = probeCtx.getImageData(0, y, pw, 1).data
              const gray = new Uint8Array(pw)
              for (let i = 0, p = 0; i < pw; i++, p += 4) gray[i] = (row[p] * 77 + row[p + 1] * 150 + row[p + 2] * 29) >> 8
              const found = decodeEan13Scanline(gray, pw)
              if (found && !settled) {
                const snap = captureFrame(video, 'barcode', null)
                return finish({ mode: 'barcode', value: found.value, format: found.format, dataUrl: snap.dataUrl })
              }
            }
          }
        } else if (mode === 'document') {
          const pw = 280, ph = Math.max(1, Math.round(pw * (video.videoHeight / Math.max(1, video.videoWidth))))
          probeCanvas.width = pw; probeCanvas.height = ph
          probeCtx.drawImage(video, 0, 0, pw, ph)
          docBounds = detectDocumentBounds(probeCtx.getImageData(0, 0, pw, ph))
          if (docBounds) {
            gctx.strokeStyle = '#7fb394'; gctx.lineWidth = 3
            gctx.strokeRect(ox + docBounds.x * rect.width, oy + docBounds.y * rect.height, docBounds.w * rect.width, docBounds.h * rect.height)
            status.textContent = 'Document detected — press Capture'
          } else {
            status.textContent = 'Align document edges inside frame'
          }
        }
      }
      raf = requestAnimationFrame(scanLoop)
    }

    const startCamera = async () => {
      stopStream()
      if (!navigator.mediaDevices?.getUserMedia) {
        status.textContent = 'Camera unavailable — choose a file or enter manually'
        return
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: { ideal: facing }, width: { ideal: 1920 }, height: { ideal: 1080 } },
          audio: false,
        })
        if (settled) { stopStream(); return }
        video.srcObject = stream
        await video.play()
        status.textContent = mode === 'barcode'
          ? (detector ? 'Point camera at barcode or QR code' : 'Point at EAN/UPC barcode or enter code')
          : mode === 'document' ? 'Align document inside frame' : 'Ready'
        if (mode === 'barcode' || mode === 'document') raf = requestAnimationFrame(scanLoop)
      } catch (err) {
        status.textContent = `Camera permission denied (${err?.name || 'unavailable'}) — choose a file`
      }
    }

    flipBtn.onclick = () => { facing = facing === 'environment' ? 'user' : 'environment'; startCamera() }
    captureBtn.onclick = () => {
      if (video.readyState < 2) { fileInput.click(); return }
      finish(captureFrame(video, mode, mode === 'document' ? docBounds : null))
    }

    createBarcodeDetector().then(d => { detector = d; startCamera() })
  })
}
