# Research — CDN copies

Episode: `episodes/2026-12-14-cdn-copies`. Checked 2026-12-14 (web search results; pages were not opened from the writer session: `(search snippet, page not opened)`).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Big sites keep copies in many cities; yours comes from close by | Cloudflare learning (search snippet, page not opened): a CDN is "a geographically distributed group of servers that speeds up the delivery of web content by caching it closer to users". | https://www.cloudflare.com/learning/cdn/what-is-a-cdn/ |
| 2 | First visit fetches from the origin, a copy is kept, later visits are served from it | Cloudflare (search snippet, page not opened): the CDN gets content from the origin server and keeps a copy for later requests; a cache hit serves content right away, a miss goes back to the origin. | https://www.cloudflare.com/learning/cdn/caching/ |
| 3 | Less distance = faster page; London and Sydney can both be served nearby | Cloudflare (search snippet, page not opened): a CDN "reduces the physical distance data must travel", minimizing latency; a user in London and one in Sydney can both load content from CDN servers only a few miles away. | https://www.cloudflare.com/learning/cdn/performance/ |
| 4 | CDN = group of distributed servers closer to users | MDN Glossary (search result, page not opened): CDN = content delivery network, distributed servers that deliver content closer to users. | https://developer.mozilla.org/en-US/docs/Glossary/CDN |

## Hook

viral-hooks variants: (1) everyday mystery "Why does a far-away website load in a blink?"; (2) myth call-out "Websites don't live in one place."; (3) hidden helper (chosen) "That website isn't far away. A copy of it is probably nearby."

## Left out

- "Probably nearby": it depends on the site; small sites may not use a CDN, so the script says "big sites" and "can".
- No number: Cloudflare's city count was not read from its own page.
- Chain-store analogy is ours.
