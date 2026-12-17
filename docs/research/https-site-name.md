# Research — HTTPS hides the page, not the site

Episode: `episodes/2026-12-17-https-site-name`. Checked 2026-12-17. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened. The search tool returns a summary; quoted words are fragments it showed.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The site's name goes out unlocked at the start | Search result (page not opened), cloudflare.com: regular SNI "is not encrypted because the client hello message is sent at the start of the TLS handshake"; an attacker monitoring the connection "could determine which website the client was connecting with by reading the SNI part of the handshake, even though the rest of the session is unreadable." | https://www.cloudflare.com/learning/ssl/what-is-sni/ |
| 2 | The client names the site so the right ID (certificate) is shown | Same result: "Without SNI, there is no way for the client to indicate to the server which hostname they're talking to. As a result, the server may produce the SSL certificate for the wrong hostname." | https://www.cloudflare.com/learning/ssl/what-is-sni/ |
| 3 | ECH hides the name where supported | Search result, Cloudflare docs: "ECH encrypts part of the handshake and masks the Server Name Indication (SNI)". On Cloudflare observers "will be able to see that you are visiting a website on Cloudflare, but they will not be able to determine which one." | https://developers.cloudflare.com/ssl/edge-certificates/ech/ |

## Hook
viral-hooks variants: (1) myth call-out/negation "HTTPS hides every page you open. It can still show the site." (chosen); (2) stakes "Your café Wi-Fi can't read your page. It can see where you went."; (3) impossible pair "The page is locked. The site's name isn't."

## Left out
- "2 parts" is our framing (name, then the rest), not a figure from the source.
- The script says "often" and "where a site supports it": ECH is not universal. The viewer's IP-level visibility of the destination is not claimed or denied.
- No claim about what a provider logs or does with the name.
