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
- [x] N9 · QR codes — A QR code is just a web link drawn as a pattern. → 2026-12-15-qr-codes
  - Kit: `phone`, `camera`, `browser`, `server`. Sources: [Denso Wave: about QR codes](https://www.qrcode.com/en/about/) · [ISO/IEC 18004 (QR code symbology)](https://www.iso.org/standard/62021.html)
- [x] N10 · Passkeys — A passkey leaves nothing on the website's server for a thief to steal. → 2026-12-15-passkeys
  - Kit: `phone`, `server`, `key`, `lock`. Sources: [FIDO Alliance: passkeys](https://fidoalliance.org/passkeys/) · [W3C WebAuthn Level 2](https://www.w3.org/TR/webauthn-2/)
- [x] N11 · CDN — A website you open is usually served from a copy near you. → 2026-12-15-cdn
  - Kit: `server`, `cache`, `internet`, `person`. Sources: [Cloudflare: what is a CDN](https://www.cloudflare.com/learning/cdn/what-is-a-cdn/) · [MDN: CDN](https://developer.mozilla.org/en-US/docs/Glossary/CDN)
- [x] N12 · DDoS — A DDoS attack isn't a hack, it's a crowd. → 2026-12-15-ddos
  - Kit: `phone` ×3, `server`, `load-balancer`, `queue`. Sources: [Cloudflare: what is a DDoS attack](https://www.cloudflare.com/learning/ddos/what-is-a-ddos-attack/) · [CISA: understanding denial-of-service attacks](https://www.cisa.gov/news-events/news/understanding-denial-service-attacks)
- [x] N13 · Free certificates — The padlock's certificate is issued free, by a robot, in seconds. → 2026-12-15-free-certificates
  - Kit: `browser`, `lock`, `server`, `key`. Sources: [Let's Encrypt: how it works](https://letsencrypt.org/how-it-works/) · [RFC 8555 (ACME)](https://www.rfc-editor.org/rfc/rfc8555). Check the current certificate count on letsencrypt.org/stats the day you write it.
- [x] N14 · Email is a postcard — Email between servers can travel unlocked. → 2026-12-17-email-postcard
  - Kit: `server` ×2, `laptop`, `lock`, `internet`. Sources: [RFC 3207 (SMTP STARTTLS)](https://www.rfc-editor.org/rfc/rfc3207) · [Google Transparency Report: Safer email](https://transparencyreport.google.com/safer-email). Use Google's current encrypted-share figure only after reading it that day.
- [x] N15 · "I'm not a robot" — The checkbox watches how you move, not what you tick. → 2026-12-16-not-a-robot
  - Kit: `browser`, `person`, `server`, `ai-chip`. Sources: [Google reCAPTCHA v3 docs](https://developers.google.com/recaptcha/docs/v3) · [Google reCAPTCHA overview](https://developers.google.com/recaptcha). Say "Google says it uses signals"; no accuracy claims.
- [x] N16 · Browser cache — The second visit is faster because your browser kept a copy. → 2026-12-16-browser-cache
  - Kit: `browser`, `cache`, `server`, `person`. Sources: [MDN: HTTP caching](https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching) · [RFC 9111 (HTTP caching)](https://www.rfc-editor.org/rfc/rfc9111)
- [x] N17 · Phone clock — Your phone doesn't keep time. It asks. → 2026-12-16-phone-clock
  - Kit: `phone`, `server`, `internet`, `cell-tower`. Sources: [NIST Internet Time Service](https://www.nist.gov/pml/time-and-frequency-division/time-services/internet-time-service-its) · [RFC 5905 (NTPv4)](https://www.rfc-editor.org/rfc/rfc5905)
- [x] N18 · One home address — Every device at home shares one address on the internet. → 2026-12-16-one-home-address
  - Kit: `wifi-router`, `laptop`, `phone`, `internet`. Sources: [RFC 3022 (traditional NAT)](https://www.rfc-editor.org/rfc/rfc3022) · [Cloudflare: what is NAT](https://www.cloudflare.com/learning/network-layer/what-is-nat/)
- [x] N19 · Wi-Fi password — A Wi-Fi password is also the key that scrambles your traffic. → 2026-12-17-wifi-password
  - Kit: `wifi-router`, `laptop`, `lock`, `key`. Sources: [Wi-Fi Alliance: security](https://www.wi-fi.org/discover-wi-fi/security) · [CISA: securing wireless networks](https://www.cisa.gov/news-events/news/securing-wireless-networks)
- [x] N20 · Evil twin Wi-Fi — Any phone can broadcast a Wi-Fi name that looks just like the café's. → 2026-12-17-evil-twin-wifi
  - Kit: `wifi-router`, `laptop`, `phone`, `person`. Sources: [FTC: using public Wi-Fi networks](https://consumer.ftc.gov/articles/tips-using-public-wi-fi-networks) · [CISA: avoiding risks of public Wi-Fi](https://www.cisa.gov/news-events/news/holiday-traveling-sensible-cybersecurity)
- [x] N21 · HTTPS hides the page, not the site — Your provider can't read the page you open, but can often see which site. → 2026-12-17-https-site-name
  - Kit: `laptop`, `wifi-router`, `internet`, `lock`. Sources: [EFF: how HTTPS works](https://www.eff.org/pages/how-https-works) · [Cloudflare: what is SNI](https://www.cloudflare.com/learning/ssl/what-is-sni/). Say "often"; encrypted SNI is not universal.
- [x] N22 · Email tracking pixel — An email can tell the sender when you opened it. → 2026-12-17-email-open-tracking
  - Kit: `laptop`, `server`, `camera`, `person`. Sources: [Apple: Mail Privacy Protection](https://support.apple.com/en-us/102420) · [EFF: email tracking](https://ssd.eff.org/glossary/tracking-pixel)
- [x] N23 · Load balancer — A big site is many computers behind one name. → 2026-12-18-load-balancer
  - Kit: `load-balancer`, `server`, `person`, `internet`. Sources: [Cloudflare: what is load balancing](https://www.cloudflare.com/learning/performance/what-is-load-balancing/) · [MDN: load balancing](https://developer.mozilla.org/en-US/docs/Glossary/Load_balancing)
- [x] N24 · Vague login errors — "Wrong username or password" is vague on purpose. → 2026-12-18-vague-login-errors
  - Kit: `laptop`, `server`, `lock`, `person`. Sources: [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [OWASP: testing for account enumeration](https://owasp.org/www-project-web-security-testing-guide/)
- [x] N25 · Cell tower location — Your phone company knows roughly where you are without GPS. → 2026-12-18-cell-tower-location
  - Kit: `phone`, `cell-tower`, `server`, `map-pin`. Sources: [FCC: wireless E911 location accuracy](https://www.fcc.gov/general/wireless-e911-location-accuracy-requirements) · [FCC: 911 wireless services](https://www.fcc.gov/consumers/guides/911-wireless-services)
- [x] N26 · Updates fix known holes — Many software updates fix holes attackers already use. → 2026-12-18-updates-fix-holes
  - Kit: `phone`, `server`, `lock`, `person`. Sources: [CISA: Known Exploited Vulnerabilities catalog](https://www.cisa.gov/known-exploited-vulnerabilities-catalog) · [CISA: understanding patches and software updates](https://www.cisa.gov/news-events/news/understanding-patches-and-software-updates)
- [x] N27 · Ad auction — An ad is auctioned in milliseconds while the page loads. → 2026-12-18-ad-auction
  - Kit: `browser`, `server` ×2, `person`. Sources: [IAB Tech Lab: OpenRTB](https://iabtechlab.com/standards/openrtb/) · [Google Ad Manager: how auctions work](https://support.google.com/admanager/answer/6321605). Find a sourced time figure or skip the number.
- [ ] N28 · Adaptive streaming — Your video quality changes because your phone keeps asking for smaller pieces.
  - Kit: `phone`, `server`, `cache`, `internet`. Sources: [MDN: adaptive streaming](https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/Adaptive_streaming) · [Netflix Tech Blog](https://netflixtechblog.com/)
- [ ] N29 · Bluetooth pairing — Your earbuds and phone agree on a secret before the music starts.
  - Kit: `phone`, `laptop`, `key`, `lock`. Sources: [Bluetooth SIG: tech overview](https://www.bluetooth.com/learn-about-bluetooth/tech-overview/) · [Bluetooth Core Specification](https://www.bluetooth.com/specifications/specs/core-specification/). Say "designed to"; find a sourced number or skip it.
- [ ] N30 · Forgot-password link — "Forgot password" sends you a link because the site never kept your password.
  - Kit: `laptop`, `server`, `key`, `person`. Sources: [OWASP Forgot Password Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) · [NIST SP 800-63B](https://pages.nist.gov/800-63-3/sp800-63b.html). Say "should not"; sites differ.
- [ ] N31 · Short links — A short link is a forwarding note, not the page.
  - Kit: `browser`, `server` ×2, `person`. Sources: [MDN: HTTP redirections](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Redirections) · [RFC 9110 (HTTP semantics)](https://www.rfc-editor.org/rfc/rfc9110).
- [ ] N32 · Café Wi-Fi login page — Why a café Wi-Fi shows a login page before it lets you online.
  - Kit: `phone`, `wifi-router`, `browser`, `internet`. Sources: [RFC 8952 (captive portal architecture)](https://www.rfc-editor.org/rfc/rfc8952) · [RFC 7710 (captive portal identification)](https://www.rfc-editor.org/rfc/rfc7710).
- [ ] N33 · robots.txt — robots.txt is a polite request, not a lock.
  - Kit: `server`, `browser`, `lock`, `person`. Sources: [Google Search Central: robots.txt intro](https://developers.google.com/search/docs/crawling-indexing/robots/intro) · [RFC 9309 (robots exclusion protocol)](https://www.rfc-editor.org/rfc/rfc9309).
- [ ] N34 · Bcc — Bcc hides names from other readers, not from the mail computers.
  - Kit: `laptop`, `server`, `person` ×2. Sources: [RFC 5322 (internet message format)](https://www.rfc-editor.org/rfc/rfc5322) · [RFC 5321 (SMTP)](https://www.rfc-editor.org/rfc/rfc5321).
- [ ] N35 · Wi-Fi 2.4 vs 5 GHz — The faster Wi-Fi band reaches less far.
  - Kit: `wifi-router`, `phone`, `laptop`. Sources: [Wi-Fi Alliance: Wi-Fi bands](https://www.wi-fi.org/discover-wi-fi) · [FCC: Wi-Fi bands](https://www.fcc.gov/wireless/bureau-divisions/technologies-systems-and-innovation-division/rules-regulations-title-47). Find a sourced number the day you write it.
- [ ] N36 · Login lockouts — A site that locks you out after a few wrong tries is stopping a guessing machine.
  - Kit: `laptop`, `server`, `lock`, `person`. Sources: [OWASP Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html) · [NIST SP 800-63B](https://pages.nist.gov/800-63-3/sp800-63b.html).
- [ ] N37 · Signed updates — Your phone checks an update's signature before it installs.
  - Kit: `phone`, `server`, `key`, `lock`. Sources: [Android: APK signing](https://source.android.com/docs/security/features/apksigning) · [Apple Platform Security guide](https://support.apple.com/guide/security/welcome/web).
