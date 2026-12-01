import { toCss } from './color.js'
import { loadBest, saveIfBest } from './best.js'
import { createGame, currentTarget, totalScore, maxScore, submitGuess, nextRound, verdict, isLastRound, shareText } from './game.js'

const $ = (id) => document.getElementById(id)

const sliders = { r: $('red'), g: $('green'), b: $('blue') }
const outputs = { r: $('red-value'), g: $('green-value'), b: $('blue-value') }
const targetSwatch = $('target-swatch')
const playerSwatch = $('player-swatch')
const actionBtn = $('action-btn')
const resultBox = $('result')
const slidersBox = document.querySelector('.sliders')
const gameBox = document.querySelector('.game')

let game = createGame()
// remember the last mode the player chose
let mode = localStorage.getItem('chromamix-mode') === 'blind' ? 'blind' : 'normal'
let isNewBest = false

function readSliders() {
  return { r: Number(sliders.r.value), g: Number(sliders.g.value), b: Number(sliders.b.value) }
}

// update the "Your mix" box and the numbers while dragging
function updatePlayerColor() {
  const color = readSliders()
  playerSwatch.style.backgroundColor = toCss(color)
  for (const key of ['r', 'g', 'b']) outputs[key].textContent = color[key]
}

// the end screen: total score and a small target/yours pair for every round
function renderSummary() {
  const total = totalScore(game)
  $('summary-total').textContent = total
  $('summary-verdict').textContent = verdict(Math.round(total / game.targets.length))

  const best = loadBest(localStorage)[mode]
  const bestText = $('summary-best')
  bestText.textContent = isNewBest ? '⭐ New best score!' : `Your best: ${best} / ${maxScore(game)}`
  bestText.classList.toggle('new', isNewBest)

  const list = $('summary-rounds')
  list.innerHTML = ''
  game.results.forEach((result, i) => {
    const item = document.createElement('li')
    item.innerHTML = `
      <span>R${i + 1}</span>
      <div class="pair" title="Target ${toCss(result.target)}, yours ${toCss(result.guess)}">
        <div style="background:${toCss(result.target)}"></div>
        <div style="background:${toCss(result.guess)}"></div>
      </div>
      <span class="pair-points">${result.score}</span>`
    list.appendChild(item)
  })
}

function render() {
  const finished = game.phase === 'finished'
  gameBox.classList.toggle('finished', finished)
  $('summary').hidden = !finished
  if (finished) {
    renderSummary()
    $('play-again').focus()
    return
  }

  const revealed = game.phase === 'revealed'
  gameBox.classList.toggle('blind', mode === 'blind')
  gameBox.classList.toggle('revealed', revealed)
  for (const button of document.querySelectorAll('.mode')) {
    button.setAttribute('aria-checked', String(button.dataset.mode === mode))
  }
  targetSwatch.style.backgroundColor = toCss(currentTarget(game))
  $('round-text').textContent = `Round ${game.index + 1} / ${game.targets.length}`
  $('score-text').textContent = `Score: ${totalScore(game)} / ${maxScore(game)}`
  const best = loadBest(localStorage)[mode]
  $('best-text').textContent = best !== undefined ? `Best: ${best}` : ''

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
    // save the best score once, when the game ends
    if (game.phase === 'finished') isNewBest = saveIfBest(localStorage, mode, totalScore(game))
  }
  render()
})

for (const slider of Object.values(sliders)) {
  slider.addEventListener('input', updatePlayerColor)
}

function newGame() {
  game = createGame()
  $('share-text').hidden = true
  isNewBest = false
  // start the sliders in the middle again
  for (const slider of Object.values(sliders)) slider.value = 128
  render()
}

$('play-again').addEventListener('click', () => {
  newGame()
  actionBtn.focus()
})

// switching mode starts a new game, so scores stay fair
for (const button of document.querySelectorAll('.mode')) {
  button.addEventListener('click', () => {
    if (button.dataset.mode === mode) return
    mode = button.dataset.mode
    localStorage.setItem('chromamix-mode', mode)
    newGame()
  })
}

render()

// copy a short text version of the result, e.g. to paste in a chat
$('share').addEventListener('click', async () => {
  const button = $('share')
  const text = shareText(game, mode)
  try {
    await navigator.clipboard.writeText(text)
    button.textContent = '✅ Copied!'
  } catch {
    // some browsers block the clipboard: show the text selected so it can be copied by hand
    const box = $('share-text')
    box.value = text
    box.hidden = false
    box.focus()
    box.select()
    button.textContent = '👇 Copy it below'
  }
  setTimeout(() => (button.textContent = '📋 Copy result'), 2000)
})

// keyboard: Enter locks in / goes to the next round, even while a slider has focus.
// (the sliders themselves already move with the arrow keys)
window.addEventListener('keydown', (e) => {
  if (e.key !== 'Enter' || e.target.tagName === 'BUTTON' || e.target.tagName === 'TEXTAREA') return
  if (game.phase === 'finished') return
  e.preventDefault()
  actionBtn.click()
})
