# Idea queue — kit-only

The daily writer (`docs/automation/daily-writer.md`) takes the first 5 open ideas each day, top to bottom.
Every idea here can be told with the **existing kit** (nodes in `packages/core/src/storyboard.ts`, packets
`message encrypted data`, the Envelope, chat bubbles). Ideas that need a new kit element stay in
`docs/ideas/video-ideas.md` for a human.

Line format (parsed by `pnpm daily ideas docs/ideas/queue.md`; keep it exact):
`- [ ] <number> · <title> — <hook>`. Tick `[x]` when the episode is merged, and add the episode id after it.
Sources and insight for numbered ideas: `docs/ideas/video-ideas.md` → "Ideas 11–27" and "Sources for 11–27".
New ideas get numbers `N1`, `N2`, … with their sources on an indented line below.

- [x] 11 · Fake "From" address — Anyone can send an email "from" your bank. → 2026-12-09-fake-from-address
  - Kit: `server` ×2, `lock`, `person`, Envelope. Number: Gmail/Yahoo bulk-sender rules since Feb 2024 (5,000+/day).
- [x] 14 · Optimized charging — Your iPhone pauses at 80% on purpose. → 2026-12-09-optimized-charging
  - Kit: `phone`, `battery`, `server`. It doesn't hold at 80% (that's Charge Limit, a separate setting).
- [x] 15 · SIM swap and passkeys — One phone call to your carrier can steal your text codes. → 2026-12-09-sim-swap
  - Kit: `phone` ×2, `person`, `lock`, `key`, `cell-tower`, `server`. Number: FBI, $68M+ lost in 2021.
- [x] 16 · ChatGPT predicts words — ChatGPT doesn't look up answers. It guesses the next word. → 2026-12-09-chatgpt-next-word
  - Kit: `laptop`, `ai-chip`, `server`, chat bubbles. Say "the model itself" (ChatGPT can browse).
- [x] 17 · Ticketmaster crash — 3.5 billion requests in one morning. → 2026-12-09-ticketmaster-crash
  - Kit: `queue`, `load-balancer`, `server`, `person`. Number: 3.5B requests, 4× the previous peak.
- [x] 18 · Indoor location — No GPS indoors, but your phone still knows where you are. → 2026-12-11-indoor-location
  - Kit: `phone`, `wifi-router`, `server`, `database`, `map-pin`.
- [x] 19 · Password hashing — Your bank doesn't know your password. → 2026-12-11-password-hashing
  - Kit: `laptop`, `database`, `lock`, `key`. Number: Argon2id ≥ 19 MiB per guess (OWASP).
- [x] 21 · Gboard learns on your phone — Your keyboard learns from you without sending what you type. → 2026-12-11-keyboard-learns
  - Kit: `phone` ×3, `server`, `lock`, `ai-chip`.
- [x] 24 · Instagram has no single algorithm — There is no Instagram algorithm. → 2026-12-11-instagram-no-algorithm
  - Kit: `phone`, `server` ×4. "Thousands" of signals.
- [x] 25 · 13 root servers — The internet's phone book has 13 names and 2,058 machines. → 2026-12-11-dns-root-servers
  - Kit: `internet`, `server`, `database`. Re-check the instance count on root-servers.org the day you write it.
- [ ] 26 · Cloud copies — Your cloud file exists in at least 3 places.
  - Kit: `cloud-storage`, `database` ×3, `internet`. Don't say "your photos are on S3".
- [ ] 27 · Uber surge — Surge pricing is a magnet, not a penalty.
  - Kit: `phone`, `person`, `car`, `map-pin`, `server`. No hard number: find one from Uber's pages or skip the number card.
- [ ] N1 · Sign in with Google — "Sign in with Google" never gives the site your password.
  - Kit: `browser`, `person`, `server` ×2, `key`. Sources: [RFC 6749 (OAuth 2.0)](https://datatracker.ietf.org/doc/html/rfc6749) · [Google Identity: OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [ ] N2 · The padlock — The browser padlock never meant a site is safe.
  - Kit: `browser`, `lock`, `server`, `person`. Sources: [Chrome blog, May 2023 (lock icon replaced in Chrome 117)](https://blog.chromium.org/2023/05/an-update-on-chromes-lock-icon.html) · [FBI/IC3 PSA on the lock icon, 2019](https://www.ic3.gov/PSA/2019/PSA190610)
- [ ] N3 · Push notifications — Your app can't ring your phone. Apple's and Google's computers do.
  - Kit: `server`, `push-service`, `phone`. Sources: [Apple: setting up a remote notification server](https://developer.apple.com/documentation/usernotifications/setting-up-a-remote-notification-server) · [Firebase Cloud Messaging overview](https://firebase.google.com/docs/cloud-messaging)
- [ ] N4 · Authenticator codes work offline — Your authenticator app never talks to the internet.
  - Kit: `phone`, `server`, `key`. Sources: [RFC 6238 (TOTP)](https://datatracker.ietf.org/doc/html/rfc6238) · [RFC 4226 (HOTP)](https://datatracker.ietf.org/doc/html/rfc4226). Number: 30-second time step (RFC default).
- [ ] N5 · Cookies — A website remembers you with a note you carry yourself.
  - Kit: `browser`, `server`, `tag`, `person`. Sources: [MDN: HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies) · [RFC 6265](https://datatracker.ietf.org/doc/html/rfc6265)
- [ ] N6 · Password manager vault — Your password manager can't open your own vault.
  - Kit: `laptop`, `lock`, `key`, `server`, `database`. Sources: [Bitwarden security white paper](https://bitwarden.com/help/bitwarden-security-white-paper/) · [1Password security design white paper](https://1passwordstatic.com/files/security/1password-white-paper.pdf). Say "designed so"; a lost master password can't be recovered.
- [ ] N7 · Search autocomplete — Google's suggestions are other people's searches.
  - Kit: `laptop`, `server`, `person`, `database`. Sources: [Google Search Help: how autocomplete predictions work](https://support.google.com/websearch/answer/7368877) · [Google blog: how autocomplete works](https://blog.google/products/search/how-google-autocomplete-predictions-work/)
- [ ] N8 · VPN limits — A VPN hides your traffic from the café Wi-Fi, not from the VPN.
  - Kit: `laptop`, `wifi-router`, `internet`, `lock`. Sources: [FTC: VPN apps tips (2018)](https://www.ftc.gov/business-guidance/blog/2018/02/market-vpn-app) · [EFF SSD: choosing a VPN](https://ssd.eff.org/module/choosing-vpn-thats-right-you). FTC: a VPN doesn't make you anonymous; it shifts trust to the provider.
