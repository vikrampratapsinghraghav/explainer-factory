# Research — Short links

Episode: `episodes/2026-12-19-short-links`. Checked 2026-12-19. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened (search snippet, page not opened).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | A redirect is a reply with a Location header holding the new address | Search result (page not opened), MDN: "Redirect responses have status codes that start with 3, and a Location header holding the URL to redirect to." | https://developer.mozilla.org/docs/Web/HTTP/Guides/Redirections |
| 2 | 301 permanent, 302 temporary; browsers may follow automatically | Search result (page not opened), RFC 9110: 301 Moved Permanently, servers should include a Location header, "user agents may follow it automatically"; 302 Found means the resource is temporarily elsewhere. | https://www.rfc-editor.org/rfc/rfc9110 |

## Hook
Variants: (1) impossible pair "A short link isn't a page. It's a forwarding note." (chosen); (2) myth "A short link doesn't hold your page."; (3) question "Where does a short link actually go?"

## Left out
- Headline numbers are the status codes 301 and 302 from RFC 9110.
- Not claimed: that short-link services track clicks, or that short links are unsafe.
- "The destination is in the reply" follows from the Location header; not a claim about any service.
