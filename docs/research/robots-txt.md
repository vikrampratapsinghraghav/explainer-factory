# Research — robots.txt

Episode: `episodes/2026-12-20-robots-txt`. Checked 2026-12-20. The session could not open pages (host not resolvable), so each row is a web-search result, page not opened (search snippet, page not opened).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | robots.txt rules are not access authorization | Search result (page not opened), RFC 9309: "These rules are not a form of access authorization." | https://www.rfc-editor.org/rfc/rfc9309 |
| 2 | Crawlers read the rules and match paths before fetching | Search result (page not opened), RFC 9309: "to evaluate if access to a URI is allowed, a crawler MUST match the paths in "allow" and "disallow" rules against the URI." | https://www.rfc-editor.org/rfc/rfc9309 |
| 3 | Google reads only the first 500 KiB | Search result (page not opened), Google Search Central: "Google enforces a robots.txt file size limit of 500 kibibytes (KiB). Content which is after the maximum file size is ignored." | https://developers.google.com/crawling/docs/robots-txt/robots-txt-spec |
| 4 | Google: not a way to keep a page out of Google; password-protect instead | Search result (page not opened), Google Search Central: "it is not a mechanism for keeping a web page out of Google". The result's summary says Google recommends noindex or password-protecting the page. | https://developers.google.com/search/docs/crawling-indexing/robots/intro |

## Hook
Variants: (1) impossible pair "robots.txt tells robots to keep out. It can't stop one." (chosen); (2) myth "robots.txt doesn't hide your page."; (3) question "Does robots.txt really block anyone?"

## Left out
- Headline number: 500 KiB, Google's limit (Google only; not claimed for other crawlers).
- Not claimed: that bad bots are common, or that Google ever ignores robots.txt.
- "Nothing stops a crawler that ignores it" follows from "not access authorization"; no claim about any specific crawler.
