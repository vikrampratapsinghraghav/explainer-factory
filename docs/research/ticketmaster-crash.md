# Research — Ticketmaster crash

Episode: `episodes/2026-12-09-ticketmaster-crash`. Checked 2026-12-09 (web search; pages quoted from search summaries). Only claims with a source below go into the script.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | 3.5 billion total system requests, about 4x the previous peak | Ticketmaster (Nov 2022, company statement): "3.5 billion total system requests – 4x our previous peak". Company figure, not independently verified; script says "Ticketmaster said". | https://business.ticketmaster.com/press-release/taylor-swift-the-eras-tour-onsale-explained/ |
| 2 | Bots and fans without invite codes added to the load | Same statement blames bot attacks and fans without invite codes | https://business.ticketmaster.com/press-release/taylor-swift-the-eras-tour-onsale-explained/ |
| 3 | A waiting room queues visitors first-in-first-out when traffic is too high | Cloudflare: Waiting Room queues visitors during "unmanageable surges in legitimate traffic"; first-in, first-out | https://developers.cloudflare.com/waiting-room/about |

## Left out (not sourced well enough)

- Script does not say Ticketmaster uses Cloudflare; it says big sites "often" use a queue.
- Load balancer explanation is generic (no source link needed beyond the above); kept to one phrase.
- The 2022 date is left out of the script; the research notes it for context.
