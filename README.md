# ROADFIRE FRONTIER V45.16 – English edition with Word Gates

Third-person 3D combat driving (WebGL 2 / WebGL 1 / canvas fallback, PWA, no build step). Part of the LIT Education learning-game set.

## What is new in V45.16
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
