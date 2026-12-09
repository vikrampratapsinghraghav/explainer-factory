# Research — Fake "From" address

Episode: `episodes/2026-12-09-fake-from-address`. Checked 2026-12-09 (web search; pages quoted from search summaries). Only claims with a source below go into the script.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The From line is text the sender controls; SPF checks the envelope sender, not the header From | SPF "does not use the header sender address contained in the From: header"; DMARC compares the RFC5322.From domain to SPF/DKIM results | https://datatracker.ietf.org/doc/html/rfc7489 |
| 2 | A DMARC pass needs SPF or DKIM to pass AND align with the From domain | "the domain in the sender's From: header must be aligned with either the SPF domain or the DKIM domain" | https://support.google.com/mail/answer/81126 |
| 3 | Gmail bulk-sender rule: 5,000+/day to personal Gmail, from Feb 1 2024; SPF, DKIM and DMARC | "Starting February 1, 2024, email senders who send more than 5,000 messages per day to Gmail accounts must meet the requirements" | https://support.google.com/mail/answer/81126 |
| 4 | DMARC does not catch lookalike domains or display-name abuse | "it does not address the use of visually similar domain names or abuse of the RFC5322.From human-readable display name" | https://datatracker.ietf.org/doc/html/rfc7489 |

## Left out (not sourced well enough)

- RFC 7489 is being superseded by RFC 9989; the From/SPF/alignment points used here are unchanged.
- Exact wording "trivially forged" not re-confirmed, so it is not quoted.
- Domain owner publishes the DMARC policy (none / quarantine / reject): "spam folder, or reject" paraphrases it.
