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
- [x] 26 · Cloud copies — Your cloud file exists in at least 3 places. → 2026-12-12-cloud-copies
  - Kit: `cloud-storage`, `database` ×3, `internet`. Don't say "your photos are on S3".
- [x] 27 · Uber surge — Surge pricing is a magnet, not a penalty. → 2026-12-12-uber-surge
  - Kit: `phone`, `person`, `car`, `map-pin`, `server`. No hard number: find one from Uber's pages or skip the number card.
- [x] N1 · Sign in with Google — "Sign in with Google" never gives the site your password. → 2026-12-12-sign-in-with-google
  - Kit: `browser`, `person`, `server` ×2, `key`. Sources: [RFC 6749 (OAuth 2.0)](https://datatracker.ietf.org/doc/html/rfc6749) · [Google Identity: OAuth 2.0](https://developers.google.com/identity/protocols/oauth2)
- [x] N2 · The padlock — The browser padlock never meant a site is safe. → 2026-12-12-the-padlock
  - Kit: `browser`, `lock`, `server`, `person`. Sources: [Chrome blog, May 2023 (lock icon replaced in Chrome 117)](https://blog.chromium.org/2023/05/an-update-on-chromes-lock-icon.html) · [FBI/IC3 PSA on the lock icon, 2019](https://www.ic3.gov/PSA/2019/PSA190610)
- [x] N3 · Push notifications — Your app can't ring your phone. Apple's and Google's computers do. → 2026-12-12-push-notifications
  - Kit: `server`, `push-service`, `phone`. Sources: [Apple: setting up a remote notification server](https://developer.apple.com/documentation/usernotifications/setting-up-a-remote-notification-server) · [Firebase Cloud Messaging overview](https://firebase.google.com/docs/cloud-messaging)
- [x] N4 · Authenticator codes work offline — Your authenticator app never talks to the internet. → 2026-12-13-authenticator-offline
  - Kit: `phone`, `server`, `key`. Sources: [RFC 6238 (TOTP)](https://datatracker.ietf.org/doc/html/rfc6238) · [RFC 4226 (HOTP)](https://datatracker.ietf.org/doc/html/rfc4226). Number: 30-second time step (RFC default).
- [x] N5 · Cookies — A website remembers you with a note you carry yourself. → 2026-12-13-cookies
  - Kit: `browser`, `server`, `tag`, `person`. Sources: [MDN: HTTP cookies](https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies) · [RFC 6265](https://datatracker.ietf.org/doc/html/rfc6265)
- [x] N6 · Password manager vault — Your password manager can't open your own vault. → 2026-12-13-password-manager-vault
  - Kit: `laptop`, `lock`, `key`, `server`, `database`. Sources: [Bitwarden security white paper](https://bitwarden.com/help/bitwarden-security-white-paper/) · [1Password security design white paper](https://1passwordstatic.com/files/security/1password-white-paper.pdf). Say "designed so"; a lost master password can't be recovered.
- [x] N7 · Search autocomplete — Google's suggestions are other people's searches. → 2026-12-13-search-autocomplete
  - Kit: `laptop`, `server`, `person`, `database`. Sources: [Google Search Help: how autocomplete predictions work](https://support.google.com/websearch/answer/7368877) · [Google blog: how autocomplete works](https://blog.google/products/search/how-google-autocomplete-predictions-work/)
- [x] N8 · VPN limits — A VPN hides your traffic from the café Wi-Fi, not from the VPN. → 2026-12-13-vpn-limits
  - Kit: `laptop`, `wifi-router`, `internet`, `lock`. Sources: [FTC: VPN apps tips (2018)](https://www.ftc.gov/business-guidance/blog/2018/02/market-vpn-app) · [EFF SSD: choosing a VPN](https://ssd.eff.org/module/choosing-vpn-thats-right-you). FTC: a VPN doesn't make you anonymous; it shifts trust to the provider.
- [ ] N9 · QR codes — A QR code is just a web link drawn as a pattern.
  - Dropped 2026-12-14: no official-domain source (Denso Wave / ISO) could be read or found in search; only press and vendor pages. Retry when qrcode.com or iso.org is reachable.
  - Kit: `phone`, `camera`, `browser`, `server`. Sources: [Denso Wave: about QR codes](https://www.qrcode.com/en/about/) · [ISO/IEC 18004 (QR code symbology)](https://www.iso.org/standard/62021.html)
- [x] N10 · Passkeys — A passkey leaves nothing on the website's server for a thief to steal. → 2026-12-14-passkeys
  - Kit: `phone`, `server`, `key`, `lock`. Sources: [FIDO Alliance: passkeys](https://fidoalliance.org/passkeys/) · [W3C WebAuthn Level 2](https://www.w3.org/TR/webauthn-2/)
- [x] N11 · CDN — A website you open is usually served from a copy near you. → 2026-12-14-cdn-copies
  - Kit: `server`, `cache`, `internet`, `person`. Sources: [Cloudflare: what is a CDN](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) · [MDN: CDN](https://developer.mozilla.org/en-US/docs/Glossary/CDN)
- [x] N12 · DDoS — A DDoS attack isn't a hack, it's a crowd. → 2026-12-14-ddos-crowd
  - Kit: `phone` ×3, `server`, `load-balancer`, `queue`. Sources: [Cloudflare: what is a DDoS attack](https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/) · [CISA: understanding denial-of-service attacks](https://www.cisa.gov/news-events/news/understanding-denial-service-attacks)
- [x] N13 · Free certificates — The padlock's certificate is issued free, by a robot, in seconds. → 2026-12-14-free-certificates
  - Kit: `browser`, `lock`, `server`, `key`. Sources: [Let's Encrypt: how it works](https://letsencrypt.org/how-it-works/) · [RFC 8555 (ACME)](https://www.rfc-editor.org/rfc/rfc8555). Check the current certificate count on letsencrypt.org/stats the day you write it.
- [ ] N14 · Email is a postcard — Email between servers can travel unlocked.
  - Kit: `server` ×2, `laptop`, `lock`, `internet`. Sources: [RFC 3207 (SMTP STARTTLS)](https://www.rfc-editor.org/rfc/rfc3207) · [Google Transparency Report: Safer email](https://transparencyreport.google.com/safer-email). Use Google's current encrypted-share figure only after reading it that day.
- [ ] N15 · "I'm not a robot" — The checkbox watches how you move, not what you tick.
  - Kit: `browser`, `person`, `server`, `ai-chip`. Sources: [Google reCAPTCHA v3 docs](https://developers.google.com/recaptcha/docs/v3) · [Google reCAPTCHA overview](https://developers.google.com/recaptcha). Say "Google says it uses signals"; no accuracy claims.
- [ ] N16 · Browser cache — The second visit is faster because your browser kept a copy.
  - Kit: `browser`, `cache`, `server`, `person`. Sources: [MDN: HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching) · [RFC 9111 (HTTP caching)](https://www.rfc-editor.org/rfc/rfc9111)
- [ ] N17 · Phone clock — Your phone doesn't keep time. It asks.
  - Kit: `phone`, `server`, `internet`, `cell-tower`. Sources: [NIST Internet Time Service](https://www.nist.gov/pml/time-and-frequency-division/time-services/internet-time-service-its) · [RFC 5905 (NTPv4)](https://www.rfc-editor.org/rfc/rfc5905)
- [ ] N18 · One home address — Every device at home shares one address on the internet.
  - Kit: `wifi-router`, `laptop`, `phone`, `internet`. Sources: [RFC 3022 (traditional NAT)](https://www.rfc-editor.org/rfc/rfc3022) · [Cloudflare: what is NAT](https://www.cloudflare.com/learning/network-layer/what-is-nat/)
- [ ] N19 · Forgot-password link — "Forgot password" can't email you your password.
  - Kit: `laptop`, `server`, `person`, `key`, `lock`. Sources: [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) · [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html). Ties to the password-hashing episode.
- [ ] N20 · Email open tracking — A marketing email can know you opened it.
  - Kit: `laptop`, `server`, `tag`, `person`. Sources: [Apple Newsroom: Mail Privacy Protection (2021)](https://www.apple.com/newsroom/2021/06/apple-advances-its-privacy-leadership-with-ios-15-ipados-15-macos-monterey-and-watchos-8/) · [Mailchimp: about open tracking](https://mailchimp.com/help/about-open-and-click-rates/). Say "can"; Apple's feature blocks it.
- [ ] N21 · Same-name Wi-Fi — A free Wi-Fi with a familiar name can be a copy.
  - Kit: `laptop`, `wifi-router` ×2, `person`. Sources: [FTC: tips for using public Wi-Fi](https://consumer.ftc.gov/articles/are-public-wi-fi-networks-safe-what-you-need-know) · [CISA: security tip on public Wi-Fi](https://www.cisa.gov/news-events/news/holiday-traveling-sensible-cybersecurity).
- [ ] N22 · Real website name — The real website is the part just before the first slash.
  - Kit: `browser`, `person`, `server`. Sources: [MDN: What is a URL?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_URL) · [MDN: What is a domain name?](https://developer.mozilla.org/en-US/docs/Learn_web_development/Howto/Web_mechanics/What_is_a_domain_name).
- [ ] N23 · Video quality changes — Your video gets blurry because your phone asked for it.
  - Kit: `phone`, `server`, `cache`, `internet`. Sources: [Apple: HTTP Live Streaming](https://developer.apple.com/streaming/) · [MDN: Adaptive streaming](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/Adaptive_streaming).
- [ ] N24 · Approximate location — "Approximate location" shares an area, not your spot.
  - Kit: `phone`, `map-pin`, `server`, `person`. Sources: [Android Developers: location permissions](https://developer.android.com/develop/sensors-and-location/location/permissions) · [Apple Support: location services](https://support.apple.com/en-us/102647). Don't state the area size unless read that day.
- [ ] N25 · Deleted isn't erased — Deleting a file removes its name, not its data.
  - Kit: `laptop`, `database`, `lock`, `person`. Sources: [NIST SP 800-88 Rev. 1: media sanitization](https://csrc.nist.gov/pubs/sp/800/88/r1/final) · [EFF SSD: how to delete your data securely](https://ssd.eff.org/module/how-to-delete-your-data-securely-on-windows).
- [ ] N26 · Short links — A short link is a sticky note pointing to the real address.
  - Kit: `browser`, `server` ×2, `person`. Sources: [MDN: HTTP redirections](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections) · [RFC 9110, section 15.4 (redirection)](https://www.rfc-editor.org/rfc/rfc9110#section-15.4).
- [ ] N27 · What the network sees — Wi-Fi owners can see which site you visit, not which page.
  - Kit: `laptop`, `wifi-router`, `internet`, `lock`. Sources: [Cloudflare: what is SNI](https://www.cloudflare.com/learning/ssl/what-is-sni/) · [EFF: HTTPS Everywhere / what HTTPS hides](https://www.eff.org/pages/https-everywhere). Check the claim against current SNI/ECH status first.
