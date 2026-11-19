# Deep Cut

A daily rare-answer trivia game. 7 prompts, 20 seconds each. Any valid answer scores, but the less common it is, the more points it's worth.

Plain static HTML/CSS/JS. No build step, no backend. Everything is hardcoded.

## Editing the clues

All content is in `puzzles.js`:

- `START_DATE`: the day that shows game 1. Each day after moves to the next game, looping when the list runs out.
- `SECONDS_PER_ROUND`: the timer.
- `GAMES`: a list of games, each a list of 7 rounds. Each answer is `["Name", percentOfPlayers, "alias", ...]`.

Scoring: the most common answer in a round is worth 5 points. Others score `100 × (1 − √(pct / topPct))`, so rarer answers approach 100. Unlisted answers and timeouts score 0. Small typos are accepted.

## Local testing

Open `index.html` in a browser. Add `?reset` to the URL to clear today's saved game.

## Deploy

Import the GitHub repo at https://vercel.com/new. Framework preset: "Other", no build command. Every push redeploys.
