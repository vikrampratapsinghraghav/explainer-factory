# Research — Email is a postcard

Episode: `episodes/2026-12-17-email-postcard`. Checked 2026-12-17. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened. The search tool returns a summary; quoted words are the quoted fragments it showed.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The email lock (STARTTLS) was standardised in 2002 | Search result (page not opened), RFC 3207: a Standards Track document from February 2002 that adds a STARTTLS keyword servers advertise in EHLO responses. | https://www.rfc-editor.org/rfc/rfc3207 |
| 2 | The lock is used only when both sides agree | Same result: servers advertise STARTTLS; "the client MUST start the TLS negotiation before giving any other SMTP commands" once it asks for it. So the lock needs both an offering server and a client that asks. | https://www.rfc-editor.org/rfc/rfc3207 |
| 3 | By default, mail can still go plain | Search result (page not opened), RFC 8689: "The default opportunistic nature of SMTP TLS enables several on-the-wire attacks on SMTP security between MTAs." The summary adds that delivery takes priority over encryption by default. | https://www.rfc-editor.org/rfc/rfc8689 |
| 4 | The lock is per hop, each hop tries again | STARTTLS is negotiated on each SMTP connection (RFC 3207); RFC 8689 speaks of the message being relayed hop by hop ("all onward relay"). The script says "each hop agrees on its own lock", no more. | https://www.rfc-editor.org/rfc/rfc8689 |

## Hook
viral-hooks variants: (1) specificity/contrarian "Email got a lock in 2002. Mail can still travel without it." (chosen); (2) myth call-out "Your email isn't sealed. It's closer to a postcard."; (3) everyday mystery "Why can an email be locked one day and not the next?"

## Left out
- Google's Safer Email share (about 98% outbound at the time of the search) is not used: the snapshot date could not be confirmed. The script does not say how often mail is locked.
- No claim that mail is unsafe in practice, only that the lock is not guaranteed and covers each hop.
- Dropped note on the queue (2026-12-16) resolved: the claim now rests on RFC 3207 and RFC 8689 search results.
