import { test } from 'node:test'
import assert from 'node:assert/strict'
import { clamp, toCss, toHex, randomColor, rgbToLab, deltaE } from '../js/color.js'

// numbers from color math are rarely exact, so compare with a small tolerance
function close(actual, expected, tolerance = 0.05) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `expected ${actual} to be close to ${expected}`)
}

test('clamp keeps values between 0 and 255 and rounds them', () => {
  assert.equal(clamp(-10), 0)
  assert.equal(clamp(300), 255)
  assert.equal(clamp(127.6), 128)
})

test('toCss and toHex format a color', () => {
  assert.equal(toCss({ r: 255, g: 136, b: 0 }), 'rgb(255, 136, 0)')
  assert.equal(toHex({ r: 255, g: 136, b: 0 }), '#FF8800')
  assert.equal(toHex({ r: 0, g: 0, b: 0 }), '#000000')
})

test('randomColor gives whole numbers from 0 to 255', () => {
  assert.deepEqual(randomColor(() => 0), { r: 0, g: 0, b: 0 })
  assert.deepEqual(randomColor(() => 0.9999), { r: 255, g: 255, b: 255 })
  for (let i = 0; i < 100; i++) {
    const c = randomColor()
    for (const n of [c.r, c.g, c.b]) assert.ok(Number.isInteger(n) && n >= 0 && n <= 255)
  }
})

test('rgbToLab matches known values', () => {
  const white = rgbToLab({ r: 255, g: 255, b: 255 })
  close(white.L, 100, 0.01)
  close(white.a, 0, 0.01)
  close(white.b, 0, 0.01)

  const black = rgbToLab({ r: 0, g: 0, b: 0 })
  close(black.L, 0, 0.01)

  // pure red is about L=53.24, a=80.09, b=67.20 in reference tables
  const red = rgbToLab({ r: 255, g: 0, b: 0 })
  close(red.L, 53.24, 0.1)
  close(red.a, 80.09, 0.1)
  close(red.b, 67.2, 0.1)
})

test('deltaE is 0 for the same color and symmetric', () => {
  const a = { r: 12, g: 200, b: 99 }
  const b = { r: 40, g: 180, b: 120 }
  assert.equal(deltaE(a, a), 0)
  close(deltaE(a, b), deltaE(b, a), 1e-9)
})

test('deltaE: black and white are the most different (100)', () => {
  close(deltaE({ r: 0, g: 0, b: 0 }, { r: 255, g: 255, b: 255 }), 100, 0.01)
})

test('deltaE: a tiny RGB change is a tiny difference', () => {
  assert.ok(deltaE({ r: 100, g: 100, b: 100 }, { r: 101, g: 100, b: 100 }) < 1)
})
