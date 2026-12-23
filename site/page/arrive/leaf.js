// A leaf is turned from right to left: blank paper goes over the old page, its back curls ahead, and the next page lies in its shadow.
export default { in: 340, out: 440, go({ w, h, small, piece }) {
  const curl = Math.min(300, w * .3), a = `translateX(${w + curl + 10}px)`, b = `translateX(${-w - curl - 10}px)`, by = 'cubic-bezier(.45,.05,.3,1)', off = 'cubic-bezier(.5,0,.25,1)'
  piece({ at: [-1, 0, w + 2, h], css: 'background:var(--ground)', from: a, to: b, by, off,
    html: `<i style="position:absolute;top:0;bottom:0;right:100%;width:${curl}px;background:linear-gradient(90deg,transparent,rgb(0 0 0/.22))"></i><i style="position:absolute;top:0;bottom:0;left:0;width:${curl}px;background:linear-gradient(90deg,rgb(0 0 0/.16),transparent 22%,rgb(255 255 255/.5) 55%,transparent 80%)"></i><i style="position:absolute;top:0;bottom:0;right:0;width:${curl}px;background:linear-gradient(270deg,rgb(0 0 0/.16),transparent 22%,rgb(255 255 255/.5) 55%,transparent 80%)"></i><i style="position:absolute;top:0;bottom:0;left:100%;width:${curl}px;background:linear-gradient(270deg,transparent,rgb(0 0 0/.22))"></i>` })
} }
