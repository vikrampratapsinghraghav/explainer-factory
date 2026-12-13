# Research — Cookies

Episode: `episodes/2026-12-13-cookies`. Checked 2026-12-13 (web search results; pages were not opened from the writer session).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Each request is a new visit; the site needs a note | MDN (search result, page not opened): "HTTP is stateless" (so after 1 click the server has no memory of you); the browser then returns the cookie's value "with every subsequent request to the server" as a Cookie header. | https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies |
| 2 | The site sends the note, the browser keeps it | MDN Set-Cookie (search result): the header "lets the server pass a cookie to the user agent so the agent can send it back later". | https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies |
| 3 | Goes back only to the site that set it | MDN (search result): without a Domain attribute the cookie goes only to the host that set it. Script says "only to the site that gave it". | https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies |
| 4 | Cart / login use; clearing logs you out | MDN lists session management (logins, shopping carts) as a main use. Script says clearing cookies "can" log you out. | https://developer.mozilla.org/en-US/docs/Web/HTTP/Cookies |
| 5 | The standard | RFC 6265 defines how servers set and user agents store and return cookies (listed, not separately opened). | https://datatracker.ietf.org/doc/html/rfc6265 |

## Hook

viral-hooks variants: (1) impossible pair "After 1 click, a website forgets who you are. Cookies fix that." (chosen); (2) myth "Cookies are not spy programs. They are notes."; (3) question "How does a site know you're logged in?"

## Left out

- No tracking / third-party cookie claims (a separate topic).
- "Coat-check ticket" is an analogy; real sites may also store data on the server keyed by the cookie.
