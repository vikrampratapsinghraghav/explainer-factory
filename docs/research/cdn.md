# Research — CDN

Episode: `episodes/2026-12-15-cdn`. Checked 2026-12-15. Pages could not be opened (host not resolvable); rows are web-search results from the official domains, page not opened.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Copies of content are kept on servers closer to users | Cloudflare learning centre (search result, page not opened): a CDN is a geographically distributed group of servers that speeds up delivery of web content by caching it closer to users; the nearest copy serves the request so data travels a shorter distance. | https://www.cloudflare.com/learning/cdn/what-is-a-cdn/ |
| 2 | First request fetches from the original; the copy is kept | Same page (search result): when content isn't cached yet, the CDN fetches it from an origin server, then saves a copy of the content for future requests. | https://www.cloudflare.com/learning/cdn/what-is-a-cdn/ |
| 3 | Definition agrees | MDN (search result): a CDN is a group of geographically distributed servers that speed up delivery of content. | https://developer.mozilla.org/en-US/docs/Glossary/CDN |

## Hook
viral-hooks variants: (1) specificity "A site has 1 original. Your page may be a copy." (chosen); (2) myth "That website isn't coming from where you think."; (3) mystery "Why does a faraway site load so fast?"

## Left out
- No city or server counts (Cloudflare's own figure changes). Script says "may be a copy": not every site uses a CDN. "Local shop and warehouse" is an analogy.
