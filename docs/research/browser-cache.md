# Research — Browser cache

Episode: `episodes/2026-12-16-browser-cache`. Checked 2026-12-16. The session could not open the pages (host not resolvable), so each row is a web-search result from the official domain, page not opened.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The browser keeps a copy and reuses it on later visits | Search result (page not opened): "The HTTP cache stores a response associated with a request and reuses the stored response for subsequent requests." | https://developer.mozilla.org/en-US/docs/Web/HTTP/Caching |
| 2 | Each file has a freshness time; while fresh it is reused | Search result (page not opened): "the max-age=N response directive indicates that the response remains fresh until N seconds after the response is generated"; the response "can be reused while fresh". | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control |
| 3 | When stale, the cache asks the server; the server can answer "no change" | Search result (page not opened): "If the response becomes stale, it must be validated with the origin server before reuse." and "the HTTP 304 Not Modified ... status code indicates that there is no need to retransmit the requested resources". | https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/304 |

## Hook
viral-hooks variants: (1) everyday mystery "Why does a website load faster the second time?" (chosen); (2) negation "Websites don't get faster. You just kept a copy."; (3) specificity "Your phone is hiding a copy of every site you visit."

## Left out
- No sizes, speeds or "clear your cache" advice. "Heavy parts", "pictures and page designs" are plain-words stand-ins, not a claim about every file.
- "A page can look old for a while" follows from fresh copies being reused without asking; no claim about how long.
- Fridge is an analogy.
