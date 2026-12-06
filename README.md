# ORB COLLECTOR

ORB COLLECTOR is a neon arcade game built with HTML, CSS, JavaScript, and the HTML5 Canvas. Collect orbiting orbs, avoid hazards, and progress through five increasingly challenging levels.

## Features

- Five playable levels:
  1. **Orb Training** — collect 10 orbs.
  2. **Cyber Drift** — collect 15 orbs while avoiding moving hazards.
  3. **Orb Storm** — collect 20 orbs among rotating lasers and timed obstacles.
  4. **Hazard Zone** — collect 25 orbs while navigating a narrow route and timed hazards.
  5. **Ultimate Orb Challenge** — collect 30 orbs while facing combined hazards.
- Easy, Normal, and Hard difficulty settings.
- Score, countdown timer, lives, pause, restart, win, and game-over states.
- Game Over offers RETRY LEVEL for the active level or LEVEL SELECT; retry resets run stats and collectibles without clearing completed-level unlocks.
- Speed boost, shield, and slow-motion power-ups.
- Canvas-rendered neon graphics, lighting, particles, and transitions.
- Synthesized arcade music and sound effects, with separate volume controls.
- Responsive layouts, keyboard movement, and touch directional controls.
- Easy difficulty is selected by default with 120 seconds and 5 lives; Normal also has 120 seconds and 5 lives, while Hard has 90 seconds and 3 lives.
- Orb and hazard speeds are reduced, hazard counts and active windows are lower, and power-ups appear more frequently and last 9 seconds.

## Play

### Run with VS Code Live Server

1. Open this project folder in Visual Studio Code.
2. Install the **Live Server** extension if it is not already installed.
3. Right-click `index.html` and choose **Open with Live Server**.

The game is a static site; there is no package installation or build step.

### Controls

- **Move:** W, A, S, D or the arrow keys.
- **Touch devices:** Press and hold the on-screen directional buttons. Hold two directions at once to move diagonally.
- **Pause:** P or the on-screen PAUSE button.
- **Resume:** Choose RESUME in the pause screen.
- **Return to menu:** Use MENU or press Escape while playing.
- **Sound:** Use the SOUND toggle and MUSIC/SFX volume sliders in the main menu. Audio begins after interaction with the game.

Each orb is worth 10 points. Hazard hits cost a life; the game ends when the timer or lives reach zero. Complete a level to unlock the next one. Level completion is held in memory and resets when the page is reloaded.

## Publish on GitHub

Create a GitHub repository, then push this project folder using Git or GitHub Desktop. Keep `index.html` at the repository root so static hosting can locate the entry page.

## Deploy on Vercel

1. Import the GitHub repository into Vercel.
2. Select **Other** as the framework preset.
3. Leave the build and install commands empty; there is no build step.
4. Deploy the project root, where `index.html`, `style.css`, and `game.js` are located.

No `vercel.json` is required for this root-level static site.

## Project files

- `index.html` — game canvas, menu, HUD, dialogs, and touch controls.
- `style.css` — arcade visuals and responsive layouts.
- `game.js` — rendering, movement, levels, game states, and synthesized audio.
- `assets/` — reserved for project assets; current visuals and audio are generated in code.

## Testing notes

There is no automated test suite or build pipeline in this project. For a manual smoke test, launch with Live Server, play through each level to confirm its completion and unlock transition, and check keyboard/touch controls in portrait and landscape layouts.
