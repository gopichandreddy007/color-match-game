import { test } from 'node:test'
import assert from 'node:assert/strict'
import { loadBest, saveIfBest } from '../js/best.js'

// a tiny stand-in for localStorage
function fakeStorage(initial = {}) {
  const data = { ...initial }
  return {
    getItem: (key) => (key in data ? data[key] : null),
    setItem: (key, value) => {
      data[key] = String(value)
    },
  }
}

test('starts with no best scores', () => {
  assert.deepEqual(loadBest(fakeStorage()), {})
})

test('the first score is always a new best', () => {
  const storage = fakeStorage()
  assert.equal(saveIfBest(storage, 'normal', 120), true)
  assert.deepEqual(loadBest(storage), { normal: 120 })
})

test('only a higher score replaces the best', () => {
  const storage = fakeStorage()
  saveIfBest(storage, 'normal', 300)
  assert.equal(saveIfBest(storage, 'normal', 250), false)
  assert.equal(saveIfBest(storage, 'normal', 300), false) // a tie is not a new best
  assert.equal(saveIfBest(storage, 'normal', 410), true)
  assert.equal(loadBest(storage).normal, 410)
})

test('each mode has its own best', () => {
  const storage = fakeStorage()
  saveIfBest(storage, 'normal', 400)
  assert.equal(saveIfBest(storage, 'blind', 150), true)
  assert.deepEqual(loadBest(storage), { normal: 400, blind: 150 })
})

test('broken saved data is ignored', () => {
  const storage = fakeStorage({ 'chromamix-best': '{not json' })
  assert.deepEqual(loadBest(storage), {})
})
