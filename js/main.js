import { toCss } from './color.js'
import { createGame, currentTarget, totalScore, maxScore } from './game.js'

const $ = (id) => document.getElementById(id)

const sliders = { r: $('red'), g: $('green'), b: $('blue') }
const outputs = { r: $('red-value'), g: $('green-value'), b: $('blue-value') }
const targetSwatch = $('target-swatch')
const playerSwatch = $('player-swatch')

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
  targetSwatch.style.backgroundColor = toCss(currentTarget(game))
  $('round-text').textContent = `Round ${game.index + 1} / ${game.targets.length}`
  $('score-text').textContent = `Score: ${totalScore(game)} / ${maxScore(game)}`
  updatePlayerColor()
}

for (const slider of Object.values(sliders)) {
  slider.addEventListener('input', updatePlayerColor)
}

render()
