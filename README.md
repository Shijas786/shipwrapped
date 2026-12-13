# ShipWrapped 2026

Each week of public GitHub activity becomes a tower in a winter skyline and a note in a melody. Explore five chapters, challenge another builder, or take home a collectible 1200×630 PNG. Share links use server-rendered Open Graph and X cards, with Aurora, Ember and Violet editions. No login required.

![Example skyline for Shijas786](client/public/sample.png)

## Run

```sh
npm ci
npm run build
npm start
```

Open http://localhost:3000. One Node.js server serves both the React app and its API. Railway can use `npm run build` and `npm start`; it supplies `PORT`.

- `GITHUB_TOKEN`: optional GitHub API token, used server-side for higher request limits.
- `SHIPMAS_PROJECT_SLUG`: optional Merry Shipmas project slug; set it to the value from **Connect your app**, not a guessed slug.
- `PORT`: defaults to 3000.

## Data and scoring

ShipWrapped uses live GitHub profiles, up to 100 public repositories sorted by most recently pushed, and the recent public events endpoint. Stars, forks, and language mix describe the repository sample, not historical 2026-only totals. Active repositories had a last push in UTC 2026. Observed ships count 2026 push, release, and creation events visible in GitHub's recent public feed; this is not a complete commit history. The grade combines stars (log scaled), active repositories, observed ships, and language diversity. A duel awards one win per metric and can end in a tie.

The public GitHub calendar includes the contribution counts a builder makes visible on their profile. Seven-day buckets start on January 1. Quiet weeks are rests; higher counts produce taller buildings and higher notes. A missing calendar falls back to a repository card. Snapshots cache for one hour, with a labeled stale fallback when a previously fetched account cannot refresh. The leaderboard starts empty and resets when the server restarts.

Built for Merry Shipmas with React, Express, Web Audio and @napi-rs/canvas. Space Grotesk and Inter are distributed by Fontsource under the SIL Open Font License.

## Checks

```sh
npm run typecheck
npm run build
npm test
```
