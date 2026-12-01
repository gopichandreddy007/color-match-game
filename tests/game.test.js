import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  scoreFor,
  verdict,
  createGame,
  currentTarget,
  submitGuess,
  nextRound,
  totalScore,
  maxScore,
  isLastRound,
  shareText,
} from '../js/game.js'

// a "random" function that always returns the same numbers, so tests are repeatable
function fixedRandom(values) {
  let i = 0
  return () => values[i++ % values.length]
}

test('scoreFor: perfect match is 100 and it goes down to 0', () => {
  assert.equal(scoreFor(0), 100)
  assert.equal(scoreFor(6), 90)
  assert.equal(scoreFor(30), 50)
  assert.equal(scoreFor(60), 0)
  assert.equal(scoreFor(150), 0) // never negative
})

test('verdict matches the score', () => {
  assert.match(verdict(100), /Perfect/)
  assert.match(verdict(96), /Incredible/)
  assert.match(verdict(88), /So close/)
  assert.match(verdict(72), /Nice/)
  assert.match(verdict(55), /Getting there/)
  assert.match(verdict(10), /Way off/)
})

test('createGame makes one target per round and starts guessing', () => {
  const game = createGame({ rounds: 5 })
  assert.equal(game.targets.length, 5)
  assert.equal(game.index, 0)
  assert.equal(game.phase, 'guessing')
  assert.deepEqual(game.results, [])
})

test('a perfect guess scores 100', () => {
  const game = createGame({ rounds: 2, random: fixedRandom([0.5]) })
  const target = currentTarget(game)
  const after = submitGuess(game, target)
  assert.equal(after.phase, 'revealed')
  assert.equal(after.results[0].score, 100)
  assert.equal(after.results[0].difference, 0)
})

test('a far away guess scores low', () => {
  const game = createGame({ rounds: 1, random: fixedRandom([0]) }) // target is black
  const after = submitGuess(game, { r: 255, g: 255, b: 255 }) // guess white
  assert.equal(after.results[0].score, 0)
})

test('you can only guess once per round', () => {
  let game = createGame({ rounds: 2 })
  game = submitGuess(game, { r: 1, g: 2, b: 3 })
  const again = submitGuess(game, { r: 9, g: 9, b: 9 })
  assert.equal(again, game)
})

test('the guess is copied, so moving sliders later does not change it', () => {
  const guess = { r: 10, g: 20, b: 30 }
  const game = submitGuess(createGame({ rounds: 1 }), guess)
  guess.r = 200
  assert.equal(game.results[0].guess.r, 10)
})

test('plays all rounds and adds up the score', () => {
  let game = createGame({ rounds: 3, random: fixedRandom([0.25, 0.5, 0.75]) })
  assert.equal(maxScore(game), 300)

  for (let round = 0; round < 3; round++) {
    assert.equal(isLastRound(game), round === 2)
    game = submitGuess(game, currentTarget(game)) // perfect every time
    game = nextRound(game)
  }

  assert.equal(game.phase, 'finished')
  assert.equal(totalScore(game), 300)
})

test('shareText shows the score and a square per round', () => {
  const game = {
    targets: [{}, {}, {}],
    results: [{ score: 100 }, { score: 70 }, { score: 20 }],
  }
  assert.equal(shareText(game, 'normal'), 'ChromaMix (Normal) 190/300\n🟩🟨🟥')
  assert.match(shareText(game, 'blind'), /\(Blind\)/)
})

test('nextRound does nothing before guessing', () => {
  const game = createGame({ rounds: 2 })
  assert.equal(nextRound(game), game)
})
