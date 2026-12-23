# ROADFIRE FRONTIER V45.19 – English edition with Word Gates

Third-person 3D combat driving (WebGL 2 / WebGL 1 / canvas fallback, PWA, no build step). Part of the LIT Education learning-game set.




## What is new in V45.19
- **Landscape on phones.** Starting a race on a phone asks for fullscreen and turns the screen sideways (Android Chrome, installed app). Where the browser cannot turn the screen (iPhone Safari), a "Turn your phone sideways" card pauses the race while the phone is upright; it closes by itself when the phone is turned, or with "Keep portrait".

## V45.18
- **Rivals use specials too.** Every so often one enemy gets a special weapon (a red badge with the weapon icon floats over it) and fires it along with its normal shots. Their specials hit softer than yours; ice only slows you for about a second and fire burns for about two seconds.

## V45.17
- Specials only chase hostile vehicles; they stop on civilian cars and allies without hurting them.
- **Special weapons.** Weapon crates appear on the road (and a correct word answer gives one too). Drive over a crate to pick it up. Specials fire together with the normal gun, use no ammo, and last for a few shots:
  - 🚀 Homing missile: follows the nearest enemy and explodes.
  - ✨ Seeker rounds: a volley of three bullets that bend toward the target.
  - 💥 Cluster bomb: bursts into several small explosions.
  - 🔥 Fire shell: sets the enemy on fire (damage over time) and leaves burning ground.
  - ❄️ Ice shell: freezes the enemy for a few seconds (it drives slowly).
- The HUD shows the current special and its charges. Tap it, or press **Q**, to switch when you hold more than one.

## V45.16
- Fixed: the game could stay stuck on the "Pit stop" pause screen because Resume did nothing when the screen was not ready yet. Resume now restores the graphics by itself, and after 2 s offers a "Reload graphics" button.
- Every automatic pause says why (window hidden, lost focus, a frame took over 1.5 s, drawing error, game error).

## V45.15
- The game now opens in **English** by default (the VN / EN buttons still switch language).
- **Word Gates**, on by default in English. The menu has a **Words** picker next to VN / EN: Off / English / 中文.

## Word Gates
- During a run the game says a word and shows "Find: train" under the rear-view mirror. Tap the banner to hear it again.
- Three picture signs stand across three lanes about 95 m ahead, in the lanes nearest the car.
- Drive through the right picture: +10 hull and +50 score.
- Wrong picture: speed drops by 20%, **no hull damage**; the right answer is shown and spoken and comes back about 60 s later.
- Drive outside all three lanes: the answer is shown, nothing is counted as wrong.
- The result screen adds a "Words" panel: right, wrong, known words, words to review.

## How it is wired
- `index.html` exposes a small `window.RF_HOOK4515` (state, lateral x, speed, hull, score, lanes, objects, road centre) and calls `RF_WORDS.start / tick / draw / end` from `reset`, `update`, the visual-FX canvas pass and `end`. Physics, traffic and AI are unchanged.
- `rf-words.js`: the word-gate logic and drawing (signs are drawn on the `visualFx` canvas with the game's own `project()`).
- `lit-vocab.js`, `lit-learn.js`: the same shared word list and Leitner spaced-repetition core as Velocity Warfare V264.

## Run
Serve the folder over HTTP (for example `python -m http.server`) and open `index.html`. Netlify: publish the folder as is (`_headers`).
