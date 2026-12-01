import { deltaE, randomColor } from './color.js'

export const ROUNDS = 5
const ZERO_POINTS_AT = 60 // a delta E of 60 or more gives 0 points

// 0 difference = 100 points, then it goes down evenly
export function scoreFor(difference) {
  return Math.round(100 * Math.max(0, 1 - difference / ZERO_POINTS_AT))
}

export function verdict(score) {
  if (score === 100) return 'Perfect! 🤯'
  if (score >= 95) return 'Incredible eye! 🔥'
  if (score >= 85) return 'So close! 😎'
  if (score >= 70) return 'Nice! 👍'
  if (score >= 50) return 'Getting there 🙂'
  return 'Way off 😅'
}

// phase: "guessing" -> "revealed" (after Lock it in) -> next round ... -> "finished"
export function createGame({ rounds = ROUNDS, random = Math.random } = {}) {
  return {
    targets: Array.from({ length: rounds }, () => randomColor(random)),
    index: 0,
    phase: 'guessing',
    results: [],
  }
}

export function currentTarget(game) {
  return game.targets[game.index]
}

// returns a new game with this round's result added
export function submitGuess(game, guess) {
  if (game.phase !== 'guessing') return game
  const target = currentTarget(game)
  const difference = deltaE(target, guess)
  const result = { target, guess: { ...guess }, difference, score: scoreFor(difference) }
  return { ...game, phase: 'revealed', results: [...game.results, result] }
}

export function nextRound(game) {
  if (game.phase !== 'revealed') return game
  if (game.index + 1 >= game.targets.length) return { ...game, phase: 'finished' }
  return { ...game, index: game.index + 1, phase: 'guessing' }
}

export function totalScore(game) {
  return game.results.reduce((sum, r) => sum + r.score, 0)
}

export function maxScore(game) {
  return game.targets.length * 100
}

// a short text to share, like:
// ChromaMix (Normal) 412/500
// 🟩🟩🟨🟩🟥
export function shareText(game, mode) {
  const squares = game.results.map((r) => (r.score >= 85 ? '🟩' : r.score >= 60 ? '🟨' : '🟥')).join('')
  const modeName = mode === 'blind' ? 'Blind' : 'Normal'
  return `ChromaMix (${modeName}) ${totalScore(game)}/${maxScore(game)}\n${squares}`
}

export function isLastRound(game) {
  return game.index === game.targets.length - 1
}
