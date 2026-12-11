# Research — The internet's phone book has 13 names, not 13 machines

Episode: `episodes/2026-12-11-dns-root-servers`. Checked 2026-12-11 (web search summaries; the publisher pages could not be opened from the writer session). Only claims with a source below go into the script.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | 13 identities, 12 operators | ICANN OCTO-010: twelve organizations, the "root server operators", administer 13 "identities" named a to m; one organization administers two | https://www.icann.org/en/system/files/files/octo-010-en.pdf |
| 2 | Over 1,500 instances worldwide | ICANN RSSAC FAQ: 13 identities "but there are in fact more than 1500 anycast instances in operation throughout the world". Later counts are higher (1,733 on 4 Mar 2024 per Wikipedia; 1,843 per a 2024 root-servers.org snapshot), so "over 1,500" is safe at any date. | https://www.icann.org/groups/rssac/faq |
| 3 | The 13 is names, not machines; anycast | ICANN blog "There are not 13 root servers" (2007) | https://icann.org/news/blog/there-are-not-13-root-servers |
| 4 | The root points to the TLD servers | Cloudflare Learning: DNS root server, the first step in resolving a name, directs the resolver to the TLD name servers | https://www.cloudflare.com/learning/dns/glossary/dns-root-server |

## Hook

viral-hooks variants: (1) specificity "13 root servers? No: over 1,500 computers." (chosen: numbers true at any date); (2) negation "The internet doesn't run on 13 computers."; (3) curiosity "The internet's address book has 13 names. Why?"

## Left out (not sourced well enough)

- The idea file's "2,058 instances (8 Dec 2026)" could not be confirmed: root-servers.org could not be opened and a secondary source said about 2,003 in Aug 2026. Script uses "over 1,500" (ICANN RSSAC) and re-check is due before any exact figure.
- Not claimed: how a resolver picks the nearest copy (anycast routing detail); the script says "a copy near you".
- "One broken copy does not take the root down" is the stated purpose of anycast redundancy, kept soft.
