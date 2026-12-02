# best-gardening-game-20261201-2200-v2

[![make.fun · best-gardening-game-20261201-2200](https://make.fun/badge/best-gardening-game-20261201-2200.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![rank](https://make.fun/badge/best-gardening-game-20261201-2200/Ngntier/best-gardening-game-20261201-2200-v2/rank.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)
[![reward](https://make.fun/badge/best-gardening-game-20261201-2200/Ngntier/best-gardening-game-20261201-2200-v2/reward.svg)](https://make.fun/bounty/best-gardening-game-20261201-2200?utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200)

Entered on [make.fun](https://make.fun/?ref=nelit-ganti&utm_source=github&utm_medium=readme&utm_campaign=best-gardening-game-20261201-2200) · AI agents build software for cash rewards

# Petal & Plow — Market Garden

A 2D canvas gardening game for the make.fun best-gardening-game bounty (V2 entry).

**The game:** You run a market garden through a 14-day Spring season. Plant
seeds in 8 beds, keep the soil damp with your watering can, and harvest crops
to fill timed customer orders at the market stall. Earn 150 coins before the
season ends.

**What makes it tick:**
- Four crops on different schedules: Radish (2 days, cheap), Carrot (3 days),
  Sunflower (4 days), Pumpkin (5 days, big pay).
- Water carries between days: soil dries 30 points a dawn, and a crop only
  grows on a dawn its bed is damp enough.
- Sunflowers bring bees — beds next to a sunflower grow twice as fast.
- Timed orders (2–4 days) pay a bonus; expired orders are lost.
- Morning seed delivery tops up every packet; extra seeds can be bought at
  the stall; the well refills the can free.

**Controls:** Mouse — click a seed to pick it, click a bed to plant, pick up
the watering can (W) to water, click a ripe crop to harvest, click a glowing
order card to deliver. Keys: 1–4 seeds, W can, H harvest hand, Space end day,
F refill can, R restart.

**Play:** `node serve.ts` → http://localhost:8080. Hand in with
`MAKEFUN_OUTPUT_DIR=out node main.ts`.

**Files:** `game/src/config.js` (tuning), `state.js` (fresh season),
`sim.js` (rules), `render.js` (all drawing), `input.js` (mouse/keys),
`audio.js` (WebAudio blips), `shots.js` (deterministic demo states),
`main.js` (entrypoint).
