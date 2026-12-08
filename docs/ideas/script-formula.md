# Script formula — @techsimply.explained

**One rule above all:** every video corrects one wrong idea the viewer already holds, using one concrete picture. Facts alone don't do that.

Used by: people writing scripts now, and the Phase 3 LLM script writer. Its rule set: the template (section 8), storyboard pattern (9), checklists (7, 10). Test plan: section 11.

Evidence tags: **[P]** primary or official source · **[S]** secondary summary · **[H]** practitioner heuristic or our own call.

---

## 1. Why episode 1 felt shallow

- It explained the **ticks**, which every WhatsApp user already knows. No wrong belief was overturned.
- It had **no tension**. Every line was "and then…", never "but then why…?".
- Its most surprising facts were buried as asides: the server **holds and then deletes** messages, and it **can't read them**.
- **Muller's finding:** clear, smooth explanations feel good but teach almost nothing. Viewers rate them "clear" and stay wrong (section 4).

---

## 2. What top explainers do

| Creator                               | What they do                                                                                                                                                                        | What we copy                                                   |
| ------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------- |
| **Veritasium** (Derek Muller)         | States the common wrong answer first, often from people on the street, then breaks it. Titles are "legit bait": enticing but true. [P]                                              | Say the misconception out loud before the explanation.         |
| **Kurzgesagt**                        | Writes about a dozen drafts per script, gets experts to fact-check it, publishes a source sheet for every video. Sketches a visual metaphor for each idea first. [P]                | One metaphor per idea; a source for every claim.               |
| **Branch Education**                  | Zooms in physically: the object in your hand, then the layer inside it, then the layer inside that. Uses real-looking cutaways, not labelled boxes. Anchors scale with numbers. [H] | Start from the thing the viewer holds, then go one layer down. |
| **ByteByteGo** shorts                 | Animated boxes and arrows. One new element appears at a time and follows one request path end to end. Shorts run about 53 s. [S]                                                    | Our diagram scene is exactly this. Add one node per beat.      |
| **Johnny Harris**                     | Writes script and visuals together. Uses active "who did what" lines. Hints at the stakes early and pays them off. [S]                                                              | Every line must be drawable. Foreshadow the payoff.            |
| **Hussein Nasser**                    | Explains what happens underneath the abstraction (connections, processes, bytes), framed as trade-offs. [S/H]                                                                       | Go one level below what the viewer sees on screen.             |
| **Cleo Abram** (short-form benchmark) | Keeps a story only if it is visual and has a "huge if true" stake. Writes each 60 s video as a stand-alone "brick". About 1.5M median views. [S]                                    | Pick topics with a visual surprise and real stakes.            |

Sources:

- Veritasium: [Khan Academy and the effectiveness of science videos](https://www.youtube.com/watch?v=eVtCO84MDj8) · [We need to talk about clickbait](https://www.veritasium.com/videos/2021/8/17/we-need-to-talk-about-clickbait)
- Kurzgesagt: [How we make videos](https://kurzgesagt.org/youtube/)
- Branch Education: [Inside the System on a Chip](https://www.youtube.com/watch?v=NKfW8ijmRQ4)
- ByteByteGo: [system-design-101](https://github.com/ByteByteGoHq/system-design-101) · [channel stats](https://vidiq.com/youtube-stats/channel/@bytebytego/videos/index.md)
- Johnny Harris: [How I Write, with David Perell](https://castbox.fm/episode/Johnny-Harris%3A-Master-Storytelling-on-YouTube-|-How-I-Write-id5563709-id787324282)
- Hussein Nasser: [Backend Engineering Show](https://podcasts.apple.com/us/podcast/the-backend-engineering-show-with-hussein-nasser/id1330350799)
- Cleo Abram: [Video Consortium interview](https://videoconsortium.org/mag/episode-8-cleo-abram) · [YouTube blog](https://blog.youtube/creator-and-artist-stories/5-huge-if-true-moments-for-cleo-abram/)

---

## 3. Hook types (first 1–3 s)

Instagram's own examples of an opening: "a bold statement, a surprising visual, or a question". [P, via [Social Media Today](https://socialmediatoday.com/news/instagram-shares-tips-on-video-creation/827172)]

| Type                       | Pattern                                 | Example for us                                                                       |
| -------------------------- | --------------------------------------- | ------------------------------------------------------------------------------------ |
| **Misconception call-out** | "You think X. It's Y."                  | "Deleting a photo doesn't delete it."                                                |
| **Impossible pair**        | Two true facts that seem to clash       | "WhatsApp delivers your message. It can't read it."                                  |
| **Surprising number**      | One precise number, then why it matters | "GPS clocks run fast by 38 microseconds a day. Unfixed, your map drifts kilometres." |
| **Everyday mystery**       | A "why" the viewer has noticed          | "Why does your phone show full bars, but nothing loads?"                             |
| **Stakes**                 | Real consequence for the viewer         | "A stranger's iPhone just found your lost keys. Here's how."                         |
| **Visual interrupt**       | A strange image before any words        | A wagon of 99 phones crawling down an empty street.                                  |

Hook rules:

- 12 words or fewer, spoken **and** shown as on-screen text, so it works on mute.
- The payoff must keep the hook's promise: "legit bait", never a "click trap".
- Never open with a greeting, the channel name or "In this video…".
- The `hook` scene shows the hook text plus the main character node, nothing else.

---

## 4. The "aha" engine: say the wrong thing first

**Evidence [P]:** Muller et al., 2008, _Journal of Computer Assisted Learning_ 24(2):144–155, DOI [10.1111/j.1365-2729.2007.00248.x](https://doi.org/10.1111/j.1365-2729.2007.00248.x).

- 364 students were split across four short videos.
- Videos that stated and then refuted common misconceptions beat a clear plain explanation.
- Effect sizes: **0.79** (refutation by one speaker) and **0.83** (dialogue).
- Adding extra interesting facts to the plain explanation did not give a comparable gain.
- In Muller's thesis studies, viewers of the plain explanation called it clear, scored almost the same (6.0 → 6.3 out of 26) and grew _more confident_ in their wrong answers. ([video summary](https://www.youtube.com/watch?v=eVtCO84MDj8) · [thesis record](https://www.compadre.org/portal/items/detail.cfm?ID=11344))

**The pattern every script follows:**

1. **Gap:** a question or impossible pair the viewer can't answer yet.
2. **Wrong guess:** "Most people think…". State the common belief plainly and fairly.
3. **Crack:** one fact the wrong guess can't explain ("But then why…?").
4. **Reveal:** the real mechanism, as one picture (one diagram, one analogy). This is the aha.
5. **So what:** what changes for the viewer: a habit, a setting, or a thing they'll now notice.
6. **Loop:** a last line that echoes the hook, or that gives a reason to send the video to someone.

**The one surprising number:**

- Exactly **one** headline number per video: precise, sourced and concrete ("2 million connections on one server", not "lots").
- Make it physical. Compare it with something the viewer knows, or show it as a count on screen.
- Put it in the hook or at the crack, never in the recap only.
- Keep other numbers to two at most. A pile of numbers reads as trivia, not insight.

**Misconceptions worth busting (with a source per video):**

- "Deleted means gone."
- "Incognito hides me."
- "My phone talks to GPS satellites."
- "The internet comes from satellites."
- "WhatsApp stores my chats."
- "Websites know my password."
- "Tap-to-pay sends my card number."
- "AI looks up answers."

The ranked list is in [video-ideas.md](video-ideas.md).

---

## 5. Pacing for 45–75 s

Platform guidance [P/S]:

- Instagram says the first seconds "decide everything". Fix the hook if viewers drop around 4 s.
- Instagram suggests 15–60 s for tutorials and up to 3 min for how-to stories.
- Mosseri's top ranking signals are watch time, likes per reach and **sends per reach**. Sends matter most for reaching non-followers.
- Sources: [SMT, video tips](https://socialmediatoday.com/news/instagram-shares-tips-on-video-creation/827172) · [SMT, Reels guide](https://www.socialmediatoday.com/news/instagram-shares-reels-creation-tips-in-new-guide/831551/) · [SMT, algorithm 2025](https://www.socialmediatoday.com/news/instagram-shares-algorithm-2025/738034/) · [YouTube Shorts deep dive](https://blog.youtube/creator-and-artist-stories/youtube-shorts-deep-dive/)

Script maths [H]. 150–160 wpm is a narration convention, not a research finding.

| Time (60 s video) | Beat                                           | Section kind        | Words |
| ----------------- | ---------------------------------------------- | ------------------- | ----- |
| 0–3 s             | Hook (gap)                                     | `hook`              | ≤ 12  |
| 3–10 s            | Wrong guess                                    | `analogy` or `rule` | ~20   |
| 10–25 s           | Mechanism, part 1, plus a mini-payoff by ~20 s | `rule`              | ~40   |
| 25–35 s           | Crack ("but then why…?")                       | `rule`              | ~25   |
| 35–50 s           | **Reveal (aha)**, one picture                  | `effect`            | ~35   |
| 50–57 s           | So what                                        | `effect` / `recap`  | ~15   |
| 57–60 s           | Loop or send line                              | `teaser`            | ≤ 10  |

- Total: **130–170 words for 60 s**; about 110 for 45 s and about 190 for 75 s.
- Change the visual every 2–4 s: one beat (show, draw, send, state) per phrase at minimum.
- One core idea per video. A second idea becomes the next episode's teaser.
- No outro padding ("follow for more"). The loop line _is_ the ending.

---

## 6. Worked example: episode 1, rewritten (outline only)

**Old:** "How a WhatsApp message gets sent". Explains ticks; nothing surprising.
**New title / hook:** "WhatsApp delivers 100 billion messages a day. It can't read one."
**Insight the viewer keeps:** WhatsApp's server is a **waiting room for locked boxes**. It holds a message it can't open, then **deletes it** once delivered. Your chats live on phones, not at WhatsApp.
**Misconception busted:** "WhatsApp keeps all my chats on its servers."
**The one number:** 100 billion messages a day (with 2 million connections on one server as support).

| #   | Time    | Beat                      | Line (draft)                                                                                                  | Visual (existing kit)                                     |
| --- | ------- | ------------------------- | ------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 1   | 0–3 s   | Gap                       | "WhatsApp delivers 100 billion messages a day. It can't read one."                                            | `hook`: server, `lock`                                    |
| 2   | 3–9 s   | Wrong guess               | "So where do they all go? Most people think: into WhatsApp's servers, forever."                               | `diagram`: phone → server, server `database`              |
| 3   | 9–20 s  | Mechanism 1               | "Your phone keeps a line open to WhatsApp, all the time. One server once held over 2 million of these lines." | `live` link; many phones fan in                           |
| 4   | 20–28 s | Mechanism 2 (mini-payoff) | "Before your message leaves, your phone locks it. Only your friend's phone has the key."                      | packet `encrypted`, `lock`                                |
| 5   | 28–36 s | Crack                     | "So the server is holding a box it can't open. What if your friend is offline?"                               | friend phone state `offline`                              |
| 6   | 36–46 s | **Reveal**                | "It waits — up to 30 days. The moment it's delivered, it's deleted. A waiting room, not a filing cabinet."    | packet waits at server; `database` empties (state `done`) |
| 7   | 46–53 s | Bonus layer               | "Groups? Your phone locks it once, and the server copies that locked box to everyone."                        | one packet → server → 3 phones                            |
| 8   | 53–58 s | So what                   | "That's why your chat backup goes to your Google Drive or iCloud — not to WhatsApp."                          | phone → `internet` (backup)                               |
| 9   | 58–60 s | Loop                      | "100 billion a day. Read by no one in the middle."                                                            | `recap`                                                   |

About 150 words. Every line maps to an existing node, link style or packet; no new visuals needed.

Sources:

- 100 billion messages a day (Oct 2020 earnings call): [TechCrunch](https://techcrunch.com/2020/10/29/whatsapp-is-now-delivering-roughly-100-billion-messages-a-day/). Say "about 100 billion"; it's a 2020 figure.
- One server held over 2 million open connections: [WhatsApp Blog, "1 million is so 2011"](https://blog.whatsapp.com/1-million-is-so-2011)
- End-to-end encryption; WhatsApp can't read content: [WhatsApp FAQ](https://faq.whatsapp.com/791574747982248) · [WhatsApp Security Whitepaper](https://www.whatsapp.com/security/WhatsApp-Security-Whitepaper.pdf)
- Undelivered messages kept encrypted up to 30 days; deleted once delivered: [WhatsApp Privacy Policy (EEA)](https://www.whatsapp.com/legal/privacy-policy-eea)
- Groups: one ciphertext per message (Sender Keys), server fans it out: [WhatsApp Security Whitepaper](https://www.whatsapp.com/security/WhatsApp-Security-Whitepaper.pdf)
- Backups go to your Google Account (Google-managed storage): [WhatsApp FAQ, back up chat history](https://whatsapp.com/faq/en/android/28000019)

---

## 7. Checklist for the script writer (Phase 3 rules)

**Topic**

- [ ] The viewer uses this tech at least weekly.
- [ ] There is one **misconception** most viewers hold, stated in one sentence.
- [ ] There is one **insight** that corrects it, stated in one sentence a 12-year-old understands.
- [ ] It is not common knowledge: no tutorials, no "what the ticks mean", no "how to turn on X".

**Hook**

- [ ] ≤ 12 words; uses one hook type from section 3.
- [ ] Contains the headline number **or** the impossible pair.
- [ ] The payoff keeps the hook's promise.

**Structure**

- [ ] Beats in order: gap → wrong guess → crack → reveal → so what → loop.
- [ ] The wrong guess is said out loud by ~10 s ("Most people think…").
- [ ] A mini-payoff lands by ~20 s.
- [ ] The reveal sits at 60–80 % of the runtime and is shown as **one** picture.
- [ ] The ending loops to the hook or gives a reason to send the video. No "follow for more".

**Facts**

- [ ] Every factual claim has a source URL in `sources` (official docs, engineering blogs, standards, papers or major news only).
- [ ] Exactly one headline number; at most two others.
- [ ] Dated numbers say so ("in 2020…") or use "about".
- [ ] No claim is stronger than its source (for example "designed so WhatsApp can't read", not "impossible to hack").

**Language and pacing**

- [ ] 130–170 words for 60 s (110 for 45 s, 190 for 75 s).
- [ ] Phrases ≤ 15 words; one idea per phrase; active voice ("your phone locks it").
- [ ] No jargon without an everyday picture next to it (encryption = "locks it"; server = "WhatsApp's computer").
- [ ] Each phrase has a highlight word that carries its meaning.

**Visuals**

- [ ] Every phrase maps to a kit element or beat (show, draw, send, state, bubble, ticks).
- [ ] A new visual idea is flagged as a **new kit element** request; it is never improvised in one episode.

**Final test**

- [ ] Would a viewer say "wait, really?" at least once?
- [ ] Could they explain the insight to a friend in one sentence afterwards?

---

## 8. The reusable template (fill in the blanks)

**One template for every episode.** Target: 45–60 s, 110–150 words, 7 beats. Section kinds match `SECTION_KINDS` in `packages/core/src/script.ts`.

| #   | Beat                     | Target time | Section kind       | Fill in                                                                                                  | Max words |
| --- | ------------------------ | ----------- | ------------------ | -------------------------------------------------------------------------------------------------------- | --------- |
| B1  | **Hook**                 | 0–1.5 s     | `hook`             | "[Impossible pair / surprising number / myth call-out about EVERYDAY THING]."                            | 12        |
| B2  | **Myth** (wrong guess)   | 1.5–8 s     | `rule`             | "Most people think [COMMON BELIEF]." (+ optionally "Makes sense, because [WHY IT SEEMS TRUE].")          | 20        |
| B3  | **Surprising fact**      | 8–18 s      | `rule`             | "Actually, [FACT MOST VIEWERS DON'T KNOW] — [ONE NUMBER, made physical]."                                | 25        |
| B4  | **Analogy**              | 18–24 s     | `analogy`          | "Think of [SYSTEM PART] as [EVERYDAY OBJECT] that [WHAT IT DOES]."                                       | 15        |
| B5  | **The one mechanism**    | 24–42 s     | `rule`             | 2–3 phrases: "[ACTOR] does [ACTION] → [THING] goes to [PLACE] → [RESULT]." One path, end to end.         | 45        |
| B6  | **Everyday consequence** | 42–52 s     | `effect`           | "That's why [THING THE VIEWER HAS NOTICED / SHOULD DO]."                                                 | 20        |
| B7  | **Share / teaser**       | 52–60 s     | `recap` + `teaser` | "[Hook echoed in 5 words]." + "Send this to someone who thinks [MYTH]." _or_ "Next: [ADJACENT MYSTERY]." | 15        |

Rules for filling it:

- B1 and B7 echo each other (loop). B2 and B3 are the aha: the myth must be the exact thing B3 overturns.
- The number appears in B1 or B3, and again on screen as the scene title.
- B5 is **one** path. If it needs a second path, cut it or save it for the next episode.
- Each line is one phrase in `script.json` (`caption` ≤ 12 words; `tts` may add filler words).

### Hook patterns (pick one per video)

| Pattern                       | Template                                                          | Example                                                    |
| ----------------------------- | ----------------------------------------------------------------- | ---------------------------------------------------------- |
| 1. **Impossible pair**        | "[It does X]. It can't [Y]."                                      | "WhatsApp delivers your message. It can't read it."        |
| 2. **Myth call-out**          | "[Common action] doesn't [expected result]."                      | "Deleting a photo doesn't delete it."                      |
| 3. **Surprising number**      | "[Precise number] [unit] — [why it's strange]."                   | "99 phones in a wagon. Google Maps saw a traffic jam."     |
| 4. **Everyday mystery**       | "Why does [thing you've noticed]?"                                | "Why does your phone show full bars, but nothing loads?"   |
| 5. **Hidden helper**          | "[Strangers / a box / a cable] is doing [job] for you right now." | "A stranger's iPhone just found your lost keys."           |
| 6. **Wrong-guess quiz**       | "Where does [X] come from? Most people guess wrong."              | "Where does your Netflix movie come from? Not America."    |
| 7. **Stakes**                 | "One [setting / fact] decides whether [bad thing]."               | "One text message can let a thief into your bank account." |
| 8. **Physics in your pocket** | "[Everyday tool] only works because of [big idea]."               | "Your map only works because Einstein was right."          |

---

## 9. Storyboard pattern per beat

Maps the template to `storyboard.json` mechanically. Only the existing scene types (`hook`, `diagram`, `recap`) and kit are used.

| Beat              | Scene                                                    | `title`                                                            | Props pattern                                                                                                                  | Beats (`do`)                                                                                            |
| ----------------- | -------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| B1 Hook           | `hook`                                                   | The hook in ≤ 6 words; `highlight` = the surprising word or number | `visual: "node"` with the hero node (e.g. `server`, `phone`, `lock`); or `visual: "chat-send"` when the topic starts in a chat | —                                                                                                       |
| B2 Myth           | `diagram` (scene 1)                                      | The myth as a question ("Stored forever?")                         | The **wrong** picture: 2–3 nodes as the viewer imagines them (e.g. `phone` → `database`)                                       | `show` nodes one per phrase; `draw` the link                                                            |
| B3 Fact           | same `diagram` scene, continued                          | The number ("100 billion a day")                                   | Add the node that breaks the myth                                                                                              | `state` on the myth node (`error` or `offline`), then `show` the new node, `highlight` it               |
| B4 Analogy        | `diagram` (scene 2)                                      | The analogy in ≤ 5 words ("A waiting room, not a filing cabinet")  | Same nodes carried over (they keep their slots; the cut is seamless)                                                           | `highlight` the node the analogy is about                                                               |
| B5 Mechanism      | same `diagram` scene 2, or scene 3 if it needs new nodes | The action ("Locked, sent, deleted")                               | Full path: start node → middle node(s) → end node, links `request`/`reply`/`live`                                              | One beat per phrase: `draw` → `send` (packet `message` / `encrypted` / `data`) → `wait` → `state: done` |
| B6 Consequence    | `diagram` (final)                                        | "That's why…" ≤ 5 words                                            | Add one node that stands for the viewer's world (`person`, `laptop`, `internet`)                                               | `send` or `state: active` on that node                                                                  |
| B7 Share / teaser | `recap`                                                  | The hook echoed                                                    | `items`: 3–4 lines (myth ✗ → fact → mechanism → consequence), each with its `kind`; `next`: the teaser                         | —                                                                                                       |

Mechanical rules:

- 1 scene per beat group: **hook → 1–3 diagram scenes → recap**. Never more than 5 scenes in 60 s.
- Every phrase gets at least one beat, at `at: 0.1–0.3`, so the motion follows the voice.
- Nodes keep the same `id` and slot across diagram scenes; the hero node sits at `top` or `center`.
- Max 4 nodes on screen at once; max 3 links.
- Myth visual: show the wrong picture first, then break it with `state: error` / `broken` links. This is how the template "says the wrong thing first" visually.

Kit gaps worth adding once (they would serve most ideas):

- **number card**: a big animated number as its own beat (B1/B3). Today the scene `title` carries it.
- **myth ✗ / fact ✓ stamp** on a node or a recap item.
- **satellite**, **cable/ocean**, **map pin**, **photo/file**, **card/wallet** nodes (see the flags in [video-ideas.md](video-ideas.md)).

---

## 10. Two checklists before an episode ships

### First-watch clarity (a non-technical person gets it on first watch)

- [ ] **One idea per scene.** One sentence states each scene's job.
- [ ] **No unexplained term.** Any tech word is followed in the same phrase by its everyday picture ("server — WhatsApp's computer"), or replaced by it.
- [ ] **Analogy shown on screen**, not only said: the scene title carries it, and the node it describes is highlighted.
- [ ] **Captions ≤ 12 words**, one line of thought; `tts` ≤ 15 words per phrase.
- [ ] **Max 4 nodes and 3 links on screen**; every new node appears at the moment it is named.
- [ ] **Works on mute**: hook text, scene titles and captions tell the story alone.
- [ ] **No step skipped**: B5 is one continuous path the eye can follow left to right or top to bottom.
- [ ] **Read-aloud test**: a non-technical person can repeat the insight in one sentence after one watch.

### Worth it (a reason to watch to the end and share)

- [ ] **A fact most viewers didn't know**: test it by asking 3 people before scripting; at least 2 shouldn't know it.
- [ ] **One precise, sourced number**, made physical.
- [ ] **A myth busted**, stated out loud in B2.
- [ ] **Everyday relevance**: the viewer can act on it or will notice it again within a week.
- [ ] **A reason to send**: the last line names who to send it to, or the fact is one people like to tell friends.
- [ ] **Not a tutorial** and not already common knowledge (no "what the ticks mean").

---

## 11. Test plan for the first 3 videos

Goal: lock the template with real numbers before Phase 3 automates it. Change **one variable per video**; keep everything else fixed.

| Video | Variable tested | Version A                       | Version B                          | How                                                                                                                                |
| ----- | --------------- | ------------------------------- | ---------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------- |
| 1     | **Hook type**   | Impossible pair                 | Surprising number                  | Same body, two hooks. Post A, then B a week later as a re-cut (or use Instagram's Trial Reels for B so only non-followers see it). |
| 2     | **Length**      | ~45 s (drop B4 + one B5 phrase) | ~60 s (full template)              | Same topic and hook.                                                                                                               |
| 3     | **Analogy**     | With B4 analogy scene           | Without (B3 goes straight into B5) | Same topic, hook and length.                                                                                                       |

Metrics that decide (Instagram Insights per Reel, read at 48 h and 7 days):

| Metric                                                                             | What it tells us                                                    | Decision rule                                                                        |
| ---------------------------------------------------------------------------------- | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| **3-second hold** (% still watching at 3 s; Insights' retention graph / skip rate) | Does the hook stop the scroll?                                      | Hook test winner = higher hold. Below ~60 % → rewrite the hook.                      |
| **Average watch %** (avg watch time ÷ length)                                      | Does the body keep its promise?                                     | Length test winner = higher watch % unless shares drop.                              |
| **Shares (sends) per reach**                                                       | Is it worth passing on? Mosseri's top signal for non-follower reach | Main "worth it" score. Tiebreaker in every test.                                     |
| **Saves per reach**                                                                | Is it useful to keep?                                               | Secondary; favour the version with more saves if shares tie.                         |
| Retention drop points                                                              | Which beat loses people                                             | If the drop is at B2/B3, the myth or fact is weak; at B5, the mechanism is too long. |

Rules:

- A difference counts only if it is ≥ 20 % relative on the deciding metric (small accounts are noisy).
- Hold the posting time and day fixed; read numbers at the same age.
- Write each result into this file's rules (via `/update-rules`) so the Phase 3 writer learns it.
