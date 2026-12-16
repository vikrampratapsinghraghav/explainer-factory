# Research — "I'm not a robot"

Episode: `episodes/2026-12-16-not-a-robot`. Checked 2026-12-16. The session could not open the pages (host not resolvable), so each row is a web-search result from the official domain, page not opened.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | v3 scores you with no click; 0.0 bot, 1.0 person | Search result (page not opened): the API returns a score "without user friction"; "1.0 is very likely a good interaction, 0.0 is very likely a bot". | https://developers.google.com/recaptcha/docs/v3 |
| 2 | Detects abuse without interaction | Search result (page not opened): detect abusive traffic on your website "without user interaction". | https://developers.google.com/recaptcha/ |
| 3 | The site's server checks the score and sets its own cut-off | Search result (page not opened): score comes with details "you should check on your server"; "start with a default threshold of 0.5 and adjust it ... based on your traffic and risk tolerance". | https://developers.google.com/recaptcha/docs/v3 |
| 4 | Signals like behavior and device | Search result, Google Cloud product page (page not opened): "Adaptive risk-analysis engine: analyzes a vast array of signals, including user behavior, device information, IP addresses, and historical interaction patterns". | https://cloud.google.com/security/products/recaptcha |

## Hook
viral-hooks variants: (1) negation/curiosity "Some 'I'm not a robot' checks give you a score. Silently." (chosen); (2) myth call-out "The robot test isn't the box you tick."; (3) hidden helper "A bouncer is judging you before you click."

## Left out
- No accuracy claims, no claim about what the old checkbox (v2) watches, no claim that low scores trigger puzzles: the sources don't say it. The script says only "the site picks the next step".
- The page says "the box" in the myth only as what viewers believe.
- Bouncer is an analogy.
