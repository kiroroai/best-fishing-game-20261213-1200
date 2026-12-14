# Lowtide Ledger

[![make.fun bounty](https://make.fun/badge/best-fishing-game-20261213-1200.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![rank](https://make.fun/badge/best-fishing-game-20261213-1200/kiroroai/best-fishing-game-20261213-1200/rank.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)
[![reward](https://make.fun/badge/best-fishing-game-20261213-1200/kiroroai/best-fishing-game-20261213-1200/reward.svg)](https://make.fun/bounty/best-fishing-game-20261213-1200)

Seven days of fishing to pay back the jetty loan: 2,400 coins, or the
harbourmaster takes the jetty back. 48 species, 5 fishing grounds,
3 depths, 5 phases a day, 3 market orders a day, and a harbour shop
with 24 rows of rods, line, tools, water and bait.

![Dawn on the jetty, a harbour bass on the line, the market ledger at right](screenshots/1-cover.jpg)

You keep a jetty on a tidal estuary. Each day runs dawn to night in
five phases with the tide turning twice, and 48 original species bite
at three depths (surface, midwater, deep), in five grounds (the jetty,
the reed marsh, the deep channel, the sunken wreck with its rust ribs
and perched gulls, and the festival pier under its bunting and
lanterns), at their own hours and on their own baits. One legend
haunts each ground, five in all.

## How it plays

- Hold Space or the cast button to charge the cast, release to throw.
  A long cast reaches heavier fish.
- Pick a depth with 1, 2, 3 (or the depth button) while the lure
  sinks. Watch the bobber and strike on the splash: a fast hookset
  starts a combo.
- Fight on the tension needle. Hold to reel and gain line, ease off
  when the fish runs and the needle climbs into the red, or the line
  snaps. Clean landings keep the combo alive, and the combo raises
  the price.
- Every catch is sold in the market ledger at the right of the
  screen: species, weight, price, day total, and the loan bar.
  Three market orders a day ask for named fish before dusk and pay
  a bonus.
- The harbour shop's 24 rows sell rods and line that change the
  fight, six baits that change the odds (worm, shrimp, copper spoon,
  glow grub, crab chunk for the deep, festival fly for dusk), a
  lantern for night fishing, a bigger basket, canvas gloves that
  soften tension, a thermos for dawn and dusk, brass scales that
  fatten the combo, a brass reel, oilskin waders, a ruled ledger
  that fattens order bonuses, and the keys to the marsh, the
  channel, the wreck and the festival pier.
- The logbook tracks all 48 species on one page, their rarity and
  depth, and your best of each. Sleep ends the day with a summary.
  Day seven settles the loan, one way or the other.

Keys: Space cast, strike and reel. 1/2/3 depth. B bait. S shop.
L logbook. N sleep. M mute. Esc leaves a panel. Mouse works on every
button, and holding the cast button does what Space does.

## Run it

Static files, no build step, no network. Serve the game folder with
any static server, or with the bundled one (Node 22):

    node serve.ts
    # then open http://localhost:8080

A seed can be pinned with a query string, for example `?seed=7`.
Screenshot scenes stage real state with `?shot=cover`, `?shot=shop`,
`?shot=logbook` and `?shot=festival-dusk` (see shots.json). The four
scenes are one run across four days: jetty dawn with three orders on
the ledger, the 24-row shop at noon with the marsh open, the logbook
at 33 of 48 species, and a dusk fight on the festival pier with all
five grounds open.

## Hand in

    mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

main.ts copies game/ and screenshots/ to the output directory and
writes dossier.json with the vendored make.fun library.

## Layout

- game/src/fish.js: species, spots, baits, gear, orders, catch odds
- game/src/water.js: the estuary scene, angler, rod, line, fish art
- game/src/fight.js: cast, sink, bite, tension fight
- game/src/day.js: clock, tide, money, shop, logbook, loan
- game/src/view.js: HUD, ledger rail, shop, logbook, summaries
- game/src/audio.js: synthesized harbour sounds, no audio files
- game/src/shots.js: staged screenshot scenes on real state
- game/src/main.js: boot, keyboard and mouse input, frame loop

MIT licensed. Original names, art and sounds throughout.
