# Research — One home address (NAT)

Episode: `episodes/2026-12-16-one-home-address`. Checked 2026-12-16. The session could not open the pages (host not resolvable), so each row is a web-search result from the official domain, page not opened.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Many devices are mapped to one address, and ports are translated too | Search result (page not opened), RFC 3022: "Network Address Port Translation, or NAPT is a method by which many network addresses and their TCP/UDP ports are translated into a single network address and its TCP/UDP ports." Also: nodes on the private network get simultaneous access "using the single registered IP address with the aid of NAPT". | https://www.rfc-editor.org/rfc/rfc3022 |
| 2 | Home routers do this | Search result (page not opened), cloudflare.com blog: NAT is "one of the most common and versatile network functions, used by everything from your home router to the largest ISPs". | https://www.cloudflare.com/learning/network-layer/what-is-nat/ |
| 3 | Sessions start from inside; the router matches replies | RFC 3022 search result: "sessions are uni-directional, outbound from the private network". The "router checks its notes" line is a plain-words picture of the translation table; no claim about its details. | https://www.rfc-editor.org/rfc/rfc3022 |

## Hook
viral-hooks variants: (1) hidden helper/surprise "At home, your phone and laptop often share 1 internet address." (chosen); (2) myth call-out "Your phone doesn't have its own internet address."; (3) everyday mystery "How do ten devices share one internet connection?"

## Left out
- No number of addresses, no IPv4 exhaustion claim, no claim about phones on mobile data (carriers may differ). The script says "often", "at home".
- The third link on cover and "block of flats" are analogies. "A website sees your home" is the shared public address, not a claim about location accuracy.
- No claim that NAT is a security feature.
