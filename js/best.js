// best scores, one per mode, saved in the browser.
// `storage` is passed in so tests can use a fake one instead of localStorage

const KEY = 'chromamix-best'

export function loadBest(storage) {
  try {
    return JSON.parse(storage.getItem(KEY)) ?? {}
  } catch {
    return {}
  }
}

// saves the score if it beats the old best for that mode. Returns true when it's a new best
export function saveIfBest(storage, mode, score) {
  const best = loadBest(storage)
  if (best[mode] !== undefined && score <= best[mode]) return false
  try {
    storage.setItem(KEY, JSON.stringify({ ...best, [mode]: score }))
  } catch {
    // storage is full or blocked; the game still works without saving
  }
  return true
}
