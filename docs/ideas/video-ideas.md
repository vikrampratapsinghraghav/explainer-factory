# Video ideas — @techsimply.explained

**Top pick:** "99 phones in a wagon made a fake traffic jam on Google Maps." It has a huge surprise, a one-line mechanism, and every viewer uses Maps.

Ranked by **fit to the template** in [script-formula.md](script-formula.md) (sections 8–9), not by popularity alone.

**Fit score:**

- **Surprise (S):** does it overturn a belief most viewers hold?
- **Easy mechanism (M):** can it be drawn as one path with 2–4 nodes?
- **Everyday (E):** do they use it weekly?

Each scores 1–5, so fit = S + M + E, out of 15. Performance evidence and kit fit break ties.

**Performance evidence.** vidIQ had only 4 credits left (each call costs 5), so none of its tools ran. Evidence is from YouTube search results read on 2026-12-08 (views and age; "Short" = YouTube Shorts filter). Instagram view counts weren't available. Treat these as topic-demand signals, not Reels benchmarks.

**Pattern in the evidence.** Generic "how X works" Shorts on Netflix servers, torn QR codes, password hashing, DNS and Maps traffic are flooded with faceless AI uploads getting 0–500 views. Winners have a **concrete object plus stakes or a visual surprise**: sharks and cables, a phone listening, a stranger finding your AirTag. Our edge has to be the myth-bust and the clarity, not the topic.

**Kit:** nodes `phone laptop person server load-balancer database cache queue internet api-gateway push-service lock`. Packets `message encrypted data`. Scenes `hook diagram recap`. **NEW** = needs a new kit element.

---

## Top 10 (ranked by template fit)

| #   | Idea                                        | S   | M   | E   | Fit | Evidence                                            | New visuals?        |
| --- | ------------------------------------------- | --- | --- | --- | --- | --------------------------------------------------- | ------------------- |
| 1   | Google Maps traffic is made of phones       | 5   | 5   | 5   | 15  | Stunt video ~590K views in 2 days; Techquickie 780K | Optional road strip |
| 2   | A stranger's iPhone finds your AirTag       | 5   | 5   | 4   | 14  | Shorts 912K, 597K, 336K (2 weeks old)               | Optional tag node   |
| 3   | WhatsApp delivers it but can't read it      | 4   | 5   | 5   | 14  | E2E Shorts 3.7M, 150K, 42K                          | **None**            |
| 4   | Gmail "Undo Send" never recalls anything    | 5   | 5   | 4   | 14  | How-to Shorts 1.4M, 499K (explainer angle untested) | **None**            |
| 5   | Your Netflix comes from a box at your ISP   | 5   | 5   | 4   | 14  | Shorts saturated, low (< 500 views)                 | **None**            |
| 6   | 99% of the internet crosses the ocean floor | 5   | 4   | 4   | 13  | **Strongest:** Shorts 6M, 4.6M, 2.9M; VISION 11.9M  | NEW ocean/cable     |
| 7   | "My phone is listening to me"               | 4   | 4   | 5   | 13  | Shorts 3M, 2.1M; long 11.8M, 5.9M                   | None                |
| 8   | GPS only listens, and needs Einstein        | 5   | 3   | 5   | 13  | Short 1.2M; relativity Shorts ≤ 14K                 | NEW satellite       |
| 9   | Tap-to-pay never sends your card number     | 4   | 4   | 4   | 12  | ByteByteGo 342K; WSJ 1.8M                           | Optional card node  |
| 10  | Incognito doesn't hide you                  | 4   | 4   | 4   | 12  | Long 3.76M; explainer Shorts ~6K                    | **None**            |

**Suggested order to film:** 3 (the episode 1 remake, no new visuals), then 1, 4, 2, 7, 10, 5, 9, then 6 and 8 once the satellite and cable nodes exist.

---

### 1. Google Maps traffic is made of phones

- **Hook:** "99 phones in a wagon. Google Maps saw a traffic jam."
- **Insight:** Maps doesn't see cars. It sees phones moving slowly, from aggregated location data. An artist pulled 99 phones down empty Berlin streets and Maps turned them red.
- **Myth busted:** "Maps uses road sensors or cameras."
- **Why people care:** they trust Maps' red lines every day. It shows their own phone is part of the traffic data.
- **Number:** 99 phones, one handcart, Berlin, February 2020.
- **Sources:**
  - [Google Blog: How AI helps predict traffic](https://blog.google/products/maps/google-maps-101-how-ai-helps-predict-traffic-and-determine-routes/) (aggregate location data; Google says "aggregate", not "anonymous phones")
  - [Simon Weckert, Google Maps Hacks](http://www.simonweckert.com/googlemapshacks.html)
  - [Hyperallergic](https://hyperallergic.com/541451/google-maps-hacks/)
- **Kit:** `phone` ×3, `server` (Google), `person`, `internet`; `data` packets. Optional NEW road strip. A row of phones at `bottom` can stand in for the road.
- **Evidence:** the stunt video reached ~590K views in two days ([Know Your Meme](https://knowyourmeme.com/memes/events/google-maps-traffic-jam)). Techquickie "How Does Google Traffic Work?" has 780K. Generic traffic-explainer Shorts are weak, so lead with the wagon, not "how Maps works".

### 2. A stranger's iPhone finds your AirTag

- **Hook:** "Your AirTag has no GPS and no internet. A stranger's iPhone finds it."
- **Insight:** the AirTag only whispers over Bluetooth. Any passing iPhone quietly sends its location, end-to-end encrypted, to Apple. Apple can't read the location and doesn't know who the finder is.
- **Myth busted:** "AirTags have GPS."
- **Why people care:** lost keys and luggage, plus the creepy-but-safe feeling of strangers helping.
- **Number:** the AirTag's broadcast key changes about every 15 minutes, so it can't be followed by its signal.
- **Sources:**
  - [Apple Platform Security: Find My](https://support.apple.com/guide/security/find-my-security-sec6cbc80fd0/web)
  - [Heinrich et al., PETS 2021, "Who Can Find My Devices?"](https://petsymposium.org/popets/2021/popets-2021-0045.php) (found flaws, partly fixed; don't claim "perfect")
- **Kit:** `phone` (stranger), `person`, `lock`, `server` (Apple), `phone` (owner); `encrypted` packet. Optional NEW tag node; a small labelled `lock` works for now.
- **Evidence:** Shorts "How apple air tags work?" 912K, "How Apple AirTags actually work!" 597K, and another at 336K after 2 weeks. Max's Tech has 675K (1:32 long). There is clearly room for a myth-bust angle.

### 3. WhatsApp delivers it but can't read it (episode 1 remake)

- **Hook:** "WhatsApp delivers 100 billion messages a day. It can't read one."
- **Insight:** the server is a waiting room for locked boxes. It holds what it can't open, then deletes it once delivered.
- **Myth busted:** "WhatsApp stores all my chats."
- **Why people care:** privacy, backups, and what happens when they lose a phone.
- **Number:** about 100 billion messages a day (2020). One server once held 2M+ open connections.
- **Sources:**
  - [TechCrunch: 100B/day](https://techcrunch.com/2020/10/29/whatsapp-is-now-delivering-roughly-100-billion-messages-a-day/)
  - [WhatsApp Blog](https://blog.whatsapp.com/1-million-is-so-2011)
  - [Privacy Policy (EEA)](https://www.whatsapp.com/legal/privacy-policy-eea)
  - [Security Whitepaper](https://www.whatsapp.com/security/WhatsApp-Security-Whitepaper.pdf)
- **Kit:** all existing: `phone`, `server`, `database`, `lock`, `internet`; `encrypted` packet; `wait` and `state` beats. Full outline in [script-formula.md §6](script-formula.md).
- **Evidence:** E2E Shorts 3.7M (Hindi), 150K and 42K. The owner wants a deeper episode 1, and this one is 100% kit.

### 4. Gmail "Undo Send" never recalls anything

- **Hook:** "Gmail's Undo Send can't unsend. It just waits."
- **Insight:** your email doesn't leave when you hit Send. Gmail holds it in a queue for 5–30 seconds, and "Undo" just cancels before it goes. Once sent, nothing can pull it back.
- **Myth busted:** "Undo reaches into their inbox."
- **Why people care:** everyone has sent a wrong email. Practical tip: set the delay to 30 s.
- **Number:** 5, 10, 20 or 30 seconds, your choice.
- **Sources:**
  - [Gmail Help: Unsend](https://support.google.com/mail/answer/2819488) (the delay setting)
  - [Computerworld](https://www.computerworld.com/article/1635536/why-the-gmail-undo-send-feature-spent-six-years-in-beta-hell.html) (the "holds it" mechanism; Google's page doesn't spell it out)
- **Kit:** `laptop`, `queue`, `server` (Gmail), `person`; `message` packet waits in `queue`. Kit fit is perfect, and `Envelope.tsx` exists.
- **Evidence:** how-to Shorts "Undo Your Send Email" 1.4M and "How to Unsend an Email in Gmail" 499K. Demand is proven, the explainer angle is untested, and only one tiny competitor ("It's a Queue", 142 views).

### 5. Your Netflix comes from a box at your ISP

- **Hook:** "Your Netflix movie isn't streaming from Netflix HQ. It's next door."
- **Insight:** Netflix gives free servers to internet providers. Popular shows are copied there overnight, so your stream travels a short way and doesn't buffer.
- **Myth busted:** "Streaming comes from one big Netflix data centre."
- **Why people care:** it explains buffering and why some providers stream better.
- **Number:** about 90% of Netflix traffic goes over direct connections with ISPs (Netflix, 2016). Appliances are free to ISPs.
- **Sources:**
  - [Netflix Open Connect](https://openconnect.netflix.com/en/)
  - [Netflix: How Netflix works with ISPs](https://about.netflix.com/en/news/how-netflix-works-with-isps-around-the-globe-to-deliver-a-great-viewing-experience)
  - Caveat: the 90% includes exchange points, so say "near you", not "inside your provider, always".
- **Kit:** `server` (Netflix), `cache` (the box), `internet`, `phone`/`laptop`; `data` packets. Kit fit is perfect.
- **Evidence:** weak. A dozen near-identical AI Shorts sit under 500 views. It ranks high on fit, so it's only worth doing with a sharper hook (pattern 6, the "wrong-guess quiz").

### 6. 99% of the internet crosses the ocean floor

- **Hook:** "Your video call to another country? It went under the sea, not to space."
- **Insight:** almost all data between continents runs through cables about as thick as a garden hose on the seabed. Satellites carry a tiny share.
- **Myth busted:** "The internet is wireless or comes from satellites."
- **Why people care:** it explains outages when a cable is cut, and it's an awe moment.
- **Number:** about 99% of international traffic goes by submarine cable. Satellites were 0.37% of US international capacity (2013 data).
- **Sources:**
  - [TeleGeography mythbusting 2023](https://resources.telegeography.com/2023-mythbusting-part-3)
  - [ITU: submarine cable resilience](https://www.itu.int/en/mediacentre/backgrounders/Pages/submarine-cable-resilience.aspx)
  - [TeleGeography FAQ](https://www2.telegeography.com/submarine-cable-faqs-frequently-asked-questions)
- **Kit:** `phone`, `internet`, `server`. **NEW:** ocean band, cable line, and maybe a satellite for the myth.
- **Evidence:** **the strongest topic in the data.** Shorts at 6M, 4.6M, 2.9M (4 months old) and 231K. Long-form: VISION 11.9M, Cleo Abram 2.9M in 7 days, Fluctus 4.4M. Worth building the cable visual for.

### 7. "My phone is listening to me"

- **Hook:** "Researchers checked 17,000 apps for secret listening. Here's what they found."
- **Insight:** the study found no app secretly turning on the microphone. Ads feel psychic because of the data trail: location, searches, contacts, what you browse. Some apps did send **screen recordings**.
- **Myth busted:** "Ads come from my mic."
- **Why people care:** it's one of the most common tech fears.
- **Number:** 17,000+ Android apps; "not a single app activated the microphone".
- **Sources:**
  - [Northeastern University, 2018](https://news.northeastern.edu/2018/07/06/is-your-smartphone-spying-on-you/)
  - [404 Media: Cox Media Group "Active Listening" deck](https://www.404media.co/heres-the-pitch-deck-for-active-listening-ad-targeting/) (a sales pitch, no proof it works). Include it for honesty: "one ad company _claimed_ it could."
- **Kit:** `phone`, `server` (ad network), `database` (profile), `person`; `data` packets. The mic can be a `lock` in state `normal`.
- **Evidence:** Shorts 3M and 2.1M. Long-form "turn this off" videos 11.8M, 5.9M and 5.2M. That's huge demand, mostly fear-driven; a calm, sourced myth-bust stands out.

### 8. GPS only listens, and needs Einstein

- **Hook:** "Your phone never talks to GPS satellites. It only listens."
- **Insight:** satellites broadcast the time, and your phone works out its position from the tiny delays. Their clocks run fast by about 38 microseconds a day because of relativity. Without the fix, positions would drift about 10 km a day.
- **Myth busted:** "My phone sends my location to the satellite."
- **Why people care:** they use maps daily, and "Einstein in your pocket" is a send-worthy fact.
- **Number:** 38 µs/day, about 10 km/day drift.
- **Sources:**
  - [GPS.gov](https://www.gps.gov/gps)
  - [Ashby, _Physics Today_ 2002](https://physicstoday.aip.org/features/relativity-and-the-global-positioning-system) ("more than 11 km" after a day)
  - [Ohio State, Pogge](https://www.astronomy.ohio-state.edu/pogge.1/Ast162/Unit5/gps) (45 − 7 = 38 µs)
  - Caveat: phones also use A-GPS helper data over mobile data.
- **Kit:** `phone`, `person`; `data` packets one-way. **NEW:** satellite node.
- **Evidence:** Short "How GPS Actually Works" 1.2M (10 months old). Relativity-angle Shorts top out at 14K. Lead with "only listens", and keep Einstein for the crack.

### 9. Tap-to-pay never sends your card number

- **Hook:** "When you tap your phone to pay, your card number never leaves it."
- **Insight:** your phone stores a stand-in number (Device Account Number) and makes a one-time code for every payment. A leaked receipt or a hacked shop gets nothing reusable.
- **Myth busted:** "Phone pay is less safe than the card."
- **Why people care:** money and safety, and it's the reason to prefer phone pay at sketchy terminals.
- **Number:** a new one-time code for every single tap.
- **Sources:**
  - [Apple: Apple Pay security and privacy](https://support.apple.com/en-us/101554) ("Neither Apple nor your device sends your actual payment card number.")
  - [Apple Platform Security: Apple Pay components](https://support.apple.com/guide/security/apple-pay-component-security-sec2561eb018/web)
  - Caveat: Google Pay wasn't checked; say "Apple Pay" or source Google separately.
- **Kit:** `phone`, `api-gateway` (shop terminal), `server` (bank), `lock`; `encrypted` packet. Optional NEW card node.
- **Evidence:** ByteByteGo "How Does Apple/Google Pay Work?" 342K. WSJ "Apple vs. Banks" 1.8M. Shorts are only how-tos ("add a card" 2.9M), so the explainer slot is open.

### 10. Incognito doesn't hide you

- **Hook:** "Incognito hides you from one person: whoever uses your laptop next."
- **Insight:** incognito only stops your own device saving history. Your internet provider, your employer or school, and the websites themselves still see you.
- **Myth busted:** "Incognito makes me invisible."
- **Why people care:** a very common belief, and the lawsuit makes it real.
- **Number:** Google agreed to delete "billions of data records" in the 2024 incognito lawsuit settlement.
- **Sources:**
  - [Chrome Help: How private browsing works](https://support.google.com/chrome/answer/95464)
  - [ABC7 / CNN Wire on the Brown v. Google settlement](https://abc7.com/post/google-lawsuit-incognito-searching-browsing-history-third-party-cookies/14606586/)
- **Kit:** `laptop`, `internet` (ISP), `server` (website), `person` (employer), `database`. Kit fit is perfect.
- **Evidence:** "What Really Happens When You Use Incognito Mode" (The Passive Explainer) has 3.76M. Explainer Shorts get only ~6K, while "how to open incognito" tutorials get 1M. The hook must be sharp.

---

## Ideas 11–27

| #   | Idea → hook                                                                                      | Insight                                                                                                                               | Number                                                       | S·M·E = Fit | Evidence                                  | Kit / NEW                                           |
| --- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------ | ----------- | ----------------------------------------- | --------------------------------------------------- |
| 11  | **Fake "From" address** → "Anyone can send an email 'from' your bank."                           | The From line is just text, like a return address on an envelope. SPF, DKIM and DMARC are the checks.                                 | Gmail/Yahoo bulk-sender rules since Feb 2024 (5,000+/day)    | 4·4·4 = 12  | Spoofing how-to Shorts 78K; explainer gap | `server` ×2, `lock`, `person`, Envelope ✓           |
| 12  | **Face ID** → "Your iPhone fires thousands of invisible dots at your face."                      | It builds a 3D depth map, so a photo can't fool it.                                                                                   | Under 1 in 1,000,000 false match vs 1 in 50,000 for Touch ID | 4·3·5 = 12  | Short 165K; Insider IR camera 1.2M        | `phone`, `lock`; NEW face/dots                      |
| 13  | **Deleted photos** → "Deleting a photo doesn't delete it — for 30 days."                         | Deleted photos sit in a hidden bin for 30 days, and they may still be in your cloud backup.                                           | 30 days (iPhone and Google Photos)                           | 3·5·5 = 13* | Shorts 816K, 191K                         | `phone`, `database`, `internet`; NEW photo          |
| 14  | **Optimized charging** → "Your iPhone pauses at 80% on purpose."                                 | It learns your routine, waits at 80%, and finishes just before you unplug. (It doesn't hold there; that's the separate Charge Limit.) | 80%                                                          | 3·4·5 = 12  | Apple Explained 360K; Short 41K in 1 day  | `phone`, `server`; NEW battery                      |
| 15  | **SIM swap and passkeys** → "One phone call to your carrier can steal your text codes."          | SMS codes follow your number, not your phone. Passkeys share no secret at all.                                                        | FBI: $68M+ lost to SIM swaps in 2021, vs $12M across 2018–20 | 4·4·4 = 12  | Passkeys Shorts 185K, 148K                | `phone` ×2, `person`, `lock`, `server`              |
| 16  | **ChatGPT predicts words** → "ChatGPT doesn't look up answers. It guesses the next word."        | The model writes one token (about ¾ of a word) at a time, from patterns. It doesn't search a database of answers.                     | 1 token ≈ 4 characters                                       | 4·3·5 = 12  | ByteByteGo 965K; Shorts weak (20K)        | `laptop`, `server`, chat bubble; NEW token strip    |
| 17  | **Ticketmaster crash** → "3.5 billion requests in one morning."                                  | Everyone arriving at once breaks any site, which is why queues and waiting rooms exist.                                               | 3.5B requests, 4× the previous peak                          | 4·5·3 = 12  | Old news, weak                            | `queue`, `load-balancer`, `server` — perfect        |
| 18  | **Indoor location** → "No GPS indoors, but your phone still knows where you are."                | Phones look up nearby Wi-Fi routers in a giant map of hotspots that phones built.                                                     | Every iPhone helps build it (encrypted, periodically)        | 4·4·4 = 12  | Weak                                      | `phone`, `server`, `database`; optional router node |
| 19  | **Password hashing** → "Your bank doesn't know your password."                                   | Sites store a scrambled fingerprint (a hash), which is why they reset passwords instead of emailing them.                             | Argon2id: ≥ 19 MiB of memory per guess                       | 4·3·4 = 11  | Saturated; low                            | `laptop`, `database`, `lock`                        |
| 20  | **Shazam** → "Shazam ignores almost all of the song."                                            | It keeps only the loudest peaks and matches their pattern, like a star map.                                                           | A match in 5–500 ms (2003 paper)                             | 4·3·4 = 11  | Short 3.5M; Real Engineering 2.75M        | `phone`, `server`, `database`; NEW spectrogram      |
| 21  | **Gboard learns on your phone** → "Your keyboard learns from you without sending what you type." | Federated learning: training happens on the phone, and only averaged updates leave it.                                                | The server sees only the average of hundreds of phones       | 4·3·4 = 11  | Weak                                      | `phone` ×3, `server`, `lock`                        |
| 22  | **Torn QR code** → "Rip off part of a QR code and it still works."                               | Built-in spare data (Reed–Solomon) rebuilds missing parts.                                                                            | Up to 30% of codewords at level H (most codes use 15%)       | 4·3·4 = 11  | Veritasium 9.8M; Shorts saturated         | NEW QR                                              |
| 23  | **WhatsApp groups** → "Send to 100 people, lock it once."                                        | Sender keys: one locked copy, and the server copies it to everyone.                                                                   | One ciphertext per message                                   | 3·4·4 = 11  | 10K Short                                 | All kit (now part of #3)                            |
| 24  | **Instagram has no single algorithm** → "There is no Instagram algorithm."                       | Feed, Stories, Explore and Reels each rank differently, using thousands of signals.                                                   | "Thousands" of signals                                       | 3·3·5 = 11  | Weak                                      | `phone`, `server` ×4                                |
| 25  | **13 root servers** → "The internet's phone book has 13 names and 2,058 machines."               | The DNS root has 13 identities copied worldwide.                                                                                      | 2,058 instances (8 Dec 2026)                                 | 3·3·3 = 9   | Saturated                                 | `internet`, `server`, `database`                    |
| 26  | **Cloud copies** → "Your cloud file exists in at least 3 places."                                | Storage like S3 keeps copies across separate buildings.                                                                               | 11 nines durability, ≥ 3 Availability Zones                  | 3·4·3 = 10  | Weak                                      | `database` ×3, `internet`                           |
| 27  | **Uber surge** → "Surge pricing is a magnet, not a penalty."                                     | Higher prices pull drivers into busy areas.                                                                                           | —                                                            | 2·4·4 = 10  | Weak                                      | `phone`, `person`, `server`                         |

\* #13 scores 13, but its surprise is mild: many people know "Recently Deleted". Use it as a quick tip, not a flagship.

**Flagged, not ready:** "Full bars but no internet" (bars show the signal to the tower, not how busy it is). It's a good mystery hook, but only carrier blogs source it ([Vodafone UK](https://www.vodafone.co.uk/blog/why-is-5g-slow), [Telstra](https://www.telstra.com.au/exchange/signal-bars-explained)). Find an Ofcom, FCC or standards source first.

### Sources for 11–27

- **11:**
  - [RFC 7489 (DMARC)](https://datatracker.ietf.org/doc/html/rfc7489) (From "trivially forged")
  - [Google Workspace: email sender guidelines](https://support.google.com/a/answer/81126)
  - [Yahoo sender best practices](https://senders.yahooinc.com/best-practices/)
- **12:**
  - [Apple Newsroom 2017](https://www.apple.com/newsroom/2017/09/the-future-is-here-iphone-x/) ("more than 30,000 dots" at launch; the support page now says "thousands")
  - [Apple Platform Security: Face ID and Touch ID](https://support.apple.com/guide/security/face-id-touch-id-passcodes-and-passwords-sec9479035f1/web)
  - [About Face ID](https://support.apple.com/en-us/102381)
- **13:**
  - [Apple: Recently Deleted](https://support.apple.com/en-us/104967)
  - [Google Photos: delete and restore](https://support.google.com/photos/answer/6128858) (30 days)
  - Don't claim flash-storage erasure (no credible source).
- **14:**
  - [Apple: Optimized Battery Charging](https://support.apple.com/en-us/108055)
  - [Apple: Why lithium-ion](https://www.apple.com/batteries/why-lithium-ion/)
- **15:**
  - [FBI IC3 PSA 2022](https://www.ic3.gov/PSA/2022/PSA220208)
  - [FTC: two-factor authentication](https://consumer.ftc.gov/articles/use-two-factor-authentication-protect-your-accounts)
  - [FIDO Alliance: passkeys](https://fidoalliance.org/passkeys/)
  - [Google: passkeys](https://developers.google.com/identity/passkeys)
- **16:**
  - [OpenAI: how ChatGPT is developed](https://help.openai.com/en/articles/7842364-how-chatgpt-and-our-foundation-models-are-developed)
  - [OpenAI: what are tokens](https://help.openai.com/en/articles/4936856-what-are-tokens-and-how-to-count-them)
  - ChatGPT can browse, so say "the model itself".
- **17:**
  - [Ticketmaster: Eras Tour onsale explained](https://business.ticketmaster.com/press-release/taylor-swift-the-eras-tour-onsale-explained/)
  - [NPR, Senate hearing](https://www.npr.org/2023/01/24/1150942804/taylor-swift-ticketmaster-senate-hearing-live-nation)
- **18:**
  - [Apple: Location Services and privacy](https://support.apple.com/en-us/102515)
  - [Google: location accuracy](https://support.google.com/accounts/answer/3467281)
- **19:**
  - [OWASP Password Storage Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html)
  - [NIST SP 800-63B](https://pages.nist.gov/800-63-4/sp800-63b.html) ("SHALL be salted and hashed")
- **20:**
  - [Wang 2003, ISMIR (Shazam)](https://www.ee.columbia.edu/~dpwe/papers/Wang03-shazam.pdf)
- **21:**
  - [Google Research: Federated Learning](https://research.google/blog/federated-learning-collaborative-machine-learning-without-centralized-training-data/)
  - [Hard et al., Gboard (arXiv)](https://arxiv.org/abs/1811.03604)
- **22:**
  - [DENSO WAVE: error correction](https://www.qrcode.com/en/about/error_correction.html)
  - [DENSO WAVE: standards](https://www.qrcode.com/en/about/standards.html)
- **23:**
  - [WhatsApp Security Whitepaper](https://www.whatsapp.com/security/WhatsApp-Security-Whitepaper.pdf)
  - [Rösler et al., IACR 2017/713](https://eprint.iacr.org/2017/713)
- **24:**
  - [Instagram ranking explained (2023)](https://about.instagram.com/blog/announcements/instagram-ranking-explained)
  - [Shedding more light on how Instagram works](https://about.instagram.com/blog/announcements/shedding-more-light-on-how-instagram-works)
- **25:**
  - [root-servers.org](https://root-servers.org/)
  - [IANA root servers](https://www.iana.org/domains/root/servers)
- **26:**
  - [AWS S3 storage classes](https://aws.amazon.com/s3/storage-classes/)
  - [AWS S3 FAQ](https://aws.amazon.com/s3/faqs/)
  - Don't say "your photos are on S3".
- **27:**
  - [Uber: surge pricing](https://www.uber.com/us/en/marketplace/pricing/surge-pricing/)
  - [Uber: how surge works](https://www.uber.com/us/en/drive/driver-app/how-surge-works/)

---

## New kit elements, by how many ideas they unlock

| Element                                          | Unlocks                                          |
| ------------------------------------------------ | ------------------------------------------------ |
| **Number card** (big animated number)            | Every idea (B1/B3 in the template)               |
| **Satellite** node                               | 6 (myth side), 8                                 |
| **Ocean band and cable**                         | 6                                                |
| **Photo / file** node                            | 13, 26                                           |
| **Card / wallet** node                           | 9                                                |
| **Tag** (AirTag-like) node                       | 2                                                |
| **Road strip**                                   | 1                                                |
| Face/dots, battery, QR, spectrogram, token strip | 12, 14, 22, 20, 16 (one each, so lower priority) |
