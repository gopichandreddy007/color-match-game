# 🎨 ChromaMix: Color Matching Game

A simple browser game: you're shown a color, and you mix **red, green and blue** sliders to match it.
5 rounds, up to 100 points each. How good is your eye for color?

Built with plain **HTML, CSS and JavaScript** (no frameworks), with unit tests using Node's built-in test runner.

This is **Day 8** of my daily project challenge, where I build one project every day, from simple to advanced.

🎮 **Play it:** https://gopichandreddy007.github.io/color-match-game/

| Desktop | Phone |
| --- | --- |
| ![Game screen](screenshots/game.jpg) | ![End screen on a phone](screenshots/mobile-summary.jpg) |

## How to Play

1. Look at the **Target** color.
2. Move the **R**, **G** and **B** sliders until **Your mix** looks the same.
3. Press **Lock it in** to see your score for the round.
4. After 5 rounds you get your total out of 500, with every round side by side.

## Features

- **Live preview** of your color while you drag
- **Fair scoring** based on how different the colors *look* to people, not just the raw numbers (see below)
- A message for every score, from "Way off 😅" to "Perfect! 🤯"
- **Two modes**
  - **Normal**: you see your mix while you adjust it
  - **🙈 Blind**: your mix stays hidden until you lock it in, so you have to trust the numbers
- **Best score** saved for each mode
- **End screen** with the target and your mix for each round
- **Copy result** to share, like `ChromaMix (Normal) 412/500 🟩🟩🟨🟩🟥`. If the browser blocks the clipboard, the text is shown ready to copy by hand.
- **Keyboard friendly**: arrow keys move a slider by 1, `Enter` locks in and moves to the next round
- Works on phones and desktops

## How the Scoring Works

Comparing RGB numbers directly doesn't match what we see. For example, a change in green is much easier to notice than the same change in blue. So the game:

1. Converts both colors from RGB to the **CIE Lab** color space, which was designed so that equal distances look about equally different.
2. Measures the distance between them, called **ΔE (delta E)**. About 2.3 is the smallest difference most people can notice.
3. Turns that into points: **ΔE 0 = 100 points**, going down evenly to **0 points at ΔE 60**.

## Tests

```bash
npm test
```

Uses `node --test`, so there's nothing to install. 22 tests:

| Test file | What it checks |
| --- | --- |
| `tests/color.test.js` | Hex/CSS formatting, random colors, RGB → Lab against reference values, ΔE |
| `tests/game.test.js` | Points and messages, playing all rounds, one guess per round, share text |
| `tests/best.test.js` | Best score per mode, using a fake storage |

The tests also run on GitHub Actions on every push.

## Project Structure

```
color-match-game/
├── index.html
├── style.css
├── js/
│   ├── color.js      # color math: hex, Lab, delta E (no DOM, easy to test)
│   ├── game.js       # rounds, scoring, share text (no DOM)
│   ├── best.js       # best scores in localStorage
│   └── main.js       # connects everything to the page
└── tests/
```

## Run Locally

The game uses JavaScript modules, so it needs a small local server (opening `index.html` directly won't work):

```bash
git clone https://github.com/gopichandreddy007/color-match-game.git
cd color-match-game
python -m http.server 8000
```

Then open http://localhost:8000

## What I Learned

- How color spaces work, and why **Lab + delta E** matches human vision better than RGB
- Keeping game logic in pure functions, separate from the page, so it can be tested
- Testing with **Node's built-in test runner** and no libraries
- Styling native range sliders across browsers
- Handling the **Clipboard API** being blocked, with a manual-copy fallback
- Small touches like keyboard support and hiding tips that don't apply on touch screens

## Future Ideas

- HSL sliders mode (hue, saturation, lightness)
- Daily challenge with the same colors for everyone
- Timer mode for bonus points
