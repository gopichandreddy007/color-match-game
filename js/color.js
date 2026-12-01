// color helpers. No DOM here, so everything can be tested with plain Node.

/** a color is a plain object: { r, g, b } with whole numbers from 0 to 255 */

export function clamp(n, min = 0, max = 255) {
  return Math.min(max, Math.max(min, Math.round(n)))
}

export function toCss({ r, g, b }) {
  return `rgb(${r}, ${g}, ${b})`
}

// { r: 255, g: 136, b: 0 } -> "#FF8800"
export function toHex({ r, g, b }) {
  return '#' + [r, g, b].map((n) => n.toString(16).padStart(2, '0')).join('').toUpperCase()
}

// `random` can be replaced in tests to get the same color every time
export function randomColor(random = Math.random) {
  return {
    r: Math.floor(random() * 256),
    g: Math.floor(random() * 256),
    b: Math.floor(random() * 256),
  }
}

// ---------- how different two colors look ----------
// RGB numbers don't match how our eyes see color, so we convert to "Lab",
// a color space built so that equal distances look about equally different.

function toLinear(channel) {
  const c = channel / 255
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4
}

export function rgbToLab({ r, g, b }) {
  // sRGB -> XYZ (D65 white point)
  const R = toLinear(r)
  const G = toLinear(g)
  const B = toLinear(b)
  // (full-precision matrix: the short 4-digit version makes pure white look slightly blue)
  const x = (R * 0.4124564 + G * 0.3575761 + B * 0.1804375) / 0.95047
  const y = R * 0.2126729 + G * 0.7151522 + B * 0.072175
  const z = (R * 0.0193339 + G * 0.119192 + B * 0.9503041) / 1.08883

  // XYZ -> Lab
  const f = (t) => (t > 0.008856 ? Math.cbrt(t) : 7.787 * t + 16 / 116)
  const fx = f(x)
  const fy = f(y)
  const fz = f(z)
  return { L: 116 * fy - 16, a: 500 * (fx - fy), b: 200 * (fy - fz) }
}

// "delta E" (CIE76): about 2.3 is the smallest difference most people can notice
export function deltaE(color1, color2) {
  const p = rgbToLab(color1)
  const q = rgbToLab(color2)
  return Math.hypot(p.L - q.L, p.a - q.a, p.b - q.b)
}
