# ORB COLLECTOR

ORB COLLECTOR is a neon arcade game built with HTML, CSS, JavaScript, and the HTML5 Canvas. Collect orbiting orbs, avoid hazards, and progress through five increasingly challenging levels.

## Features

- Five playable levels:
  1. **Orb Training** — collect 5 orbs while learning the controls.
  2. **Cyber Drift** — collect 8 orbs while avoiding the central hazard and barriers.
  3. **Orb Storm** — collect 10 orbs with one slow laser and brief obstacle activations.
  4. **Hazard Zone** — collect 12 orbs on a wider route with fewer timed hazards.
  5. **Ultimate Orb Challenge** — collect 15 orbs while facing simplified hazards.
- Easy, Normal, and Hard difficulty settings.
- Score, countdown timer, lives, pause, restart, win, and game-over states.
- Game Over offers RETRY LEVEL for the active level or LEVEL SELECT; retry resets run stats and collectibles without clearing completed-level unlocks.
- Speed boost, 15-second shield, slow-motion, and life-restoring power-ups.
- Canvas-rendered neon graphics, lighting, particles, and transitions.
- Synthesized arcade music and sound effects, with separate volume controls.
- Responsive layouts, keyboard movement, and touch directional controls.
- Easy difficulty is selected by default. Every difficulty starts with 180 seconds and 5 lives, and player movement is faster with smaller collision hitboxes.
- Orb and hazard speeds are reduced across all levels; rotating lasers and obstacle patterns are simpler, timed hazards have longer safe periods, and the Level 4 route is wider.
- Power-ups appear more frequently; shields last 15 seconds and life pickups restore one life up to the 5-life limit.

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
