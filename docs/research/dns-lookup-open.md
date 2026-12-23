# Research — DNS lookup stays open

Episode: `episodes/2026-12-23-dns-lookup-open`. Checked 2026-12-23 (web search results; pages could not be opened from the writer session, so each claim is a search snippet from the official domain).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The lookup can be exposed on HTTPS sites | Cloudflare Learning Center (search snippet, page not opened): even if a website uses HTTPS, "the DNS query required to navigate to that website is exposed". | https://www.cloudflare.com/learning/dns/dns-over-tls/ |
| 2 | DNS over HTTPS wraps the lookup | Cloudflare 1.1.1.1 docs (search snippet, page not opened): DoH "encrypts DNS queries by wrapping them inside regular HTTPS requests"; queries are "hidden within the larger flow of HTTPS traffic". | https://developers.cloudflare.com/1.1.1.1/encryption/dns-over-https/ |
| 3 | The DNS company still sees it | Cloudflare ODoH docs (search snippet, page not opened): the resolver still sees both your IP address and the domain you are looking up. | https://developers.cloudflare.com/1.1.1.1/encryption/oblivious-dns-over-https/ |
| 4 | Protocol exists | RFC 8484 (search snippet, page not opened): a protocol for sending DNS queries and getting DNS responses over HTTP using https URIs. | https://www.rfc-editor.org/info/rfc8484/ |

## Hook

viral-hooks variants: (1) impossible pair "HTTPS locks the page. The address lookup is often open." (chosen); (2) myth "The padlock doesn't hide where you go."; (3) mystery "What does the padlock not lock?"

## Left out

- Script says "often" and "can": many browsers now use encrypted DNS, so no claim that every lookup is open.
- Cloudflare is a vendor; RFC 8484 is the standard behind DoH. No claim about which sites a provider can see beyond the resolver's own view.
- "Phone book" and "postcard" are analogies.
