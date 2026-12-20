# Research — DNS caching

Episode: `episodes/2026-12-20-dns-old-address`. Checked 2026-12-20. The session could not open pages (host not resolvable), so each row is a web-search result, page not opened (search snippet, page not opened).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | TTL is a timer on each record telling how long it is cached | Search result (page not opened), Cloudflare docs: "TTL is a field on DNS records that sets how long each record is cached, which also determines how quickly updates reach users." | https://developers.cloudflare.com/dns/manage-dns-records/reference/ttl/ |
| 2 | Longer TTL = faster lookups, slower updates | Search result (page not opened), Cloudflare docs: "Longer TTLs speed up DNS lookups by increasing the chance of cached results, but a longer TTL also means that updates to your records take longer to go into effect." | same link |
| 3 | 300 seconds on Cloudflare | Search result (page not opened), Cloudflare docs: "By default, all proxied records have a TTL of Auto, which is set to 300 seconds. This value cannot be edited." | same link |

## Hook
Variants: (1) hidden helper "Your device keeps an old copy of website addresses." (chosen); (2) question "Why does a new website take time to show up?"; (3) myth "A website change isn't instant."

## Left out
- Headline number: 300 seconds, Cloudflare's proxied-record TTL; "on Cloudflare" is said, not a general default.
- "Some people still reach the old address" follows from per-cache timers; no claim about how long.
- "Computers" means resolvers and devices that cache; not claimed which.
