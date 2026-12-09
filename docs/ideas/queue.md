# Idea queue — kit-only

The daily writer (`docs/automation/daily-writer.md`) takes the first 5 open ideas each day, top to bottom.
Every idea here can be told with the **existing kit** (nodes in `packages/core/src/storyboard.ts`, packets
`message encrypted data`, the Envelope, chat bubbles). Ideas that need a new kit element stay in
`docs/ideas/video-ideas.md` for a human.

Line format (parsed by `pnpm daily ideas docs/ideas/queue.md`; keep it exact):
`- [ ] <number> · <title> — <hook>`. Tick `[x]` when the episode is merged, and add the episode id after it.
Sources and insight for numbered ideas: `docs/ideas/video-ideas.md` → "Ideas 11–27" and "Sources for 11–27".
New ideas get numbers `N1`, `N2`, … with their sources on an indented line below.

- [ ] 11 · Fake "From" address — Anyone can send an email "from" your bank.
  - Kit: `server` ×2, `lock`, `person`, Envelope. Number: Gmail/Yahoo bulk-sender rules since Feb 2024 (5,000+/day).
- [ ] 14 · Optimized charging — Your iPhone pauses at 80% on purpose.
  - Kit: `phone`, `battery`, `server`. It doesn't hold at 80% (that's Charge Limit, a separate setting).
- [ ] 15 · SIM swap and passkeys — One phone call to your carrier can steal your text codes.
  - Kit: `phone` ×2, `person`, `lock`, `key`, `cell-tower`, `server`. Number: FBI, $68M+ lost in 2021.
- [ ] 16 · ChatGPT predicts words — ChatGPT doesn't look up answers. It guesses the next word.
  - Kit: `laptop`, `ai-chip`, `server`, chat bubbles. Say "the model itself" (ChatGPT can browse).
- [ ] 17 · Ticketmaster crash — 3.5 billion requests in one morning.
  - Kit: `queue`, `load-balancer`, `server`, `person`. Number: 3.5B requests, 4× the previous peak.
- [ ] 18 · Indoor location — No GPS indoors, but your phone still knows where you are.
  - Kit: `phone`, `wifi-router`, `server`, `database`, `map-pin`.
- [ ] 19 · Password hashing — Your bank doesn't know your password.
  - Kit: `laptop`, `database`, `lock`, `key`. Number: Argon2id ≥ 19 MiB per guess (OWASP).
- [ ] 21 · Gboard learns on your phone — Your keyboard learns from you without sending what you type.
  - Kit: `phone` ×3, `server`, `lock`, `ai-chip`.
- [ ] 24 · Instagram has no single algorithm — There is no Instagram algorithm.
  - Kit: `phone`, `server` ×4. "Thousands" of signals.
- [ ] 25 · 13 root servers — The internet's phone book has 13 names and 2,058 machines.
  - Kit: `internet`, `server`, `database`. Re-check the instance count on root-servers.org the day you write it.
- [ ] 26 · Cloud copies — Your cloud file exists in at least 3 places.
  - Kit: `cloud-storage`, `database` ×3, `internet`. Don't say "your photos are on S3".
- [ ] 27 · Uber surge — Surge pricing is a magnet, not a penalty.
  - Kit: `phone`, `person`, `car`, `map-pin`, `server`. No hard number: find one from Uber's pages or skip the number card.
