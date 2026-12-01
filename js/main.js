import { toCss } from './color.js'
import { createGame, currentTarget, totalScore, maxScore, submitGuess, nextRound, verdict, isLastRound } from './game.js'

const $ = (id) => document.getElementById(id)

const sliders = { r: $('red'), g: $('green'), b: $('blue') }
const outputs = { r: $('red-value'), g: $('green-value'), b: $('blue-value') }
const targetSwatch = $('target-swatch')
const playerSwatch = $('player-swatch')
const actionBtn = $('action-btn')
const resultBox = $('result')
const slidersBox = document.querySelector('.sliders')

let game = createGame()

function readSliders() {
  return { r: Number(sliders.r.value), g: Number(sliders.g.value), b: Number(sliders.b.value) }
}

// update the "Your mix" box and the numbers while dragging
function updatePlayerColor() {
  const color = readSliders()
  playerSwatch.style.backgroundColor = toCss(color)
  for (const key of ['r', 'g', 'b']) outputs[key].textContent = color[key]
}

function render() {
  const revealed = game.phase === 'revealed'
  targetSwatch.style.backgroundColor = toCss(currentTarget(game))
  $('round-text').textContent = `Round ${game.index + 1} / ${game.targets.length}`
  $('score-text').textContent = `Score: ${totalScore(game)} / ${maxScore(game)}`

  // lock the sliders while the result is shown
  for (const slider of Object.values(sliders)) slider.disabled = revealed
  slidersBox.classList.toggle('locked', revealed)

  resultBox.hidden = !revealed
  if (revealed) {
    const result = game.results.at(-1)
    $('result-points').textContent = result.score
    $('result-verdict').textContent = verdict(result.score)
    $('result-target').textContent = toCss(result.target)
    $('result-guess').textContent = toCss(result.guess)
    actionBtn.textContent = isLastRound(game) ? 'See final score' : 'Next round →'
  } else {
    actionBtn.textContent = 'Lock it in'
  }
  updatePlayerColor()
}

// one button: "Lock it in" while guessing, "Next round" after
actionBtn.addEventListener('click', () => {
  if (game.phase === 'guessing') {
    game = submitGuess(game, readSliders())
  } else if (game.phase === 'revealed') {
    game = nextRound(game)
  }
  render()
})

for (const slider of Object.values(sliders)) {
  slider.addEventListener('input', updatePlayerColor)
}

render()
