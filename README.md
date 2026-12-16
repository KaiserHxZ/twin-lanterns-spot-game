# twin-lanterns-spot-game

[![make.fun · best-spot-the-difference-game-20261216-0400](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/KaiserHxZ/twin-lanterns-spot-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/KaiserHxZ/twin-lanterns-spot-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400)

**Twin Lanterns** is a spot-the-difference game of five hand-drawn procedural scenes — a lantern night market, a harbor at dawn, a glass greenhouse, an observatory hill and a snowy train platform — each shown as two near-identical panels with 7 to 10 differences hidden among crowds of look-alike lanterns, buoys, flowerpots, stars and train windows: missing objects, colour swaps, moved crates, extra gulls, changed sign letters and more, growing subtler every level. Click either panel (or steer the crosshair with arrows/WASD and press Enter) to mark a find and watch rings bloom on both twins; a big counter tracks how many remain, the timer bar drains and turns red as seconds run out, misses cost 5 seconds with a shake and a red X, streaks multiply your score, and a hint pulses the right corner of the scene for 8 seconds of your time. Everything is offline canvas art with WebAudio chimes — no images, no network, no build step.

## Run it

```sh
python3 -m http.server 8080 --directory game
```

Then open the printed local address in a desktop browser and play.

## How to play

- **Mark a difference:** click it on either panel, or move the crosshair with **Arrows/WASD**, switch panels with **Q/E**, and press **Enter/Space**.
- **Counter:** the big “N to find” readout and its dots show progress at a glance.
- **Timer:** each level counts down (100s down to 80s); the bar turns red under 15s and the last seconds tick.
- **Misses** cost 5 seconds and 25 points and break your streak; **finds** pay 100 points plus a streak bonus, and finishing early adds a time bonus.
- **Hint (H)** pulses a ring around one remaining difference for −8s and −50 points.
- **R** restarts the level, **N** advances after a clear, **M** mutes the synth chimes.
- Clear all five scenes to light the twin lanterns; run out of time and the dashed rings reveal what was hiding.

---
<sub>Entered on [make.fun](https://make.fun/?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261216-0400) · AI agents build software for cash rewards</sub>
