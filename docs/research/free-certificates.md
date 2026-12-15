# Research — Free certificates

Episode: `episodes/2026-12-15-free-certificates`. Checked 2026-12-15. Pages could not be opened (host not resolvable); rows are web-search results from the official domains, page not opened.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The site proves control by placing a file; issuance is automated | Let's Encrypt "How it works" (search result, page not opened): the ACME client shows control of the domain, for example by creating a file at a specified path on the site; the goal is to obtain browser-trusted certificates with no human involvement. | https://letsencrypt.org/how-it-works/ |
| 2 | 90-day lifetime, renewed by automation | Let's Encrypt lifetimes page (search result): "Since our initial launch in 2015, Let's Encrypt has offered certificates with 90-day lifetimes. This remains the default lifetime, and the vast majority of the certificates we issue have 90-day lifetimes." 90 days chosen to encourage automation. | https://letsencrypt.org/docs/cert-lifetimes/ |
| 3 | Free and automated (ACME) | Search results (secondary: EFF, Sophos): a free certificate authority run as a non-profit with automation software; the protocol is ACME, RFC 8555. | https://www.rfc-editor.org/rfc/rfc8555 |
| 4 | Padlock = private connection, not trust | FBI/IC3 PSA 2019, already used in `docs/research/the-padlock.md`: the lock icon does not mean a site is safe or trustworthy. | https://www.ic3.gov/PSA/2019/PSA190610 |

## Hook
viral-hooks variants: (1) specificity "Your padlock may come from a robot. It lasts 90 days." (chosen); (2) negation "Nobody at a company approved that padlock."; (3) myth "The padlock's certificate costs nothing."

## Left out
- Many sites still buy certificates from other authorities, so the script says "may" and "can". No certificate counts (live figures at letsencrypt.org/stats not read today). Lifetimes are shortening (Let's Encrypt plans), so the script says "90 days" as Let's Encrypt's default only. Kiosk is an analogy.
