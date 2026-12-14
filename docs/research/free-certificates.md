# Research — Free certificates

Episode: `episodes/2026-12-14-free-certificates`. Checked 2026-12-14 (web search results; pages were not opened from the writer session: `(search snippet, page not opened)`).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Issued automatically, no human involved; client proves domain control | Let's Encrypt how-it-works (search snippet, page not opened): goal is "automatic issuance of browser-trusted certificates with no human involvement"; the ACME client "first proves to the Certificate Authority that the web server controls a domain". | https://letsencrypt.org/how-it-works/ |
| 2 | Free; 90 days; domain validation only | Let's Encrypt FAQ (search snippet, page not opened): "does not charge a fee for its certificates"; "Default certificates are valid for 90 days"; issues only domain-validated certificates, no Organization or Extended Validation "because it cannot automate issuance for those types". | https://letsencrypt.org/docs/faq/ |
| 3 | Automated protocol (challenge task, renewal repeats the process) | Let's Encrypt (search snippet): validation "can use several challenge types"; "Renewal repeats the process". Protocol: RFC 8555 (ACME), not opened. | https://www.rfc-editor.org/rfc/rfc8555 |

## Hook

viral-hooks variants: (1) impossible pair (chosen) "A website's padlock certificate can be free, issued by a robot."; (2) myth call-out "The padlock isn't bought from a human."; (3) negation "No human checks your website's padlock."

## Left out

- No count of issued certificates: the stats page was not read; the snippets disagreed.
- "Bouncer" is an analogy.
- The last line (padlock shows the address was checked) follows from domain-only validation and matches the earlier the-padlock episode; it makes no claim about any other CA.
