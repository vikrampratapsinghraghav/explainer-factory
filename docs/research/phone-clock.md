# Research — Phone clock

Episode: `episodes/2026-12-16-phone-clock`. Checked 2026-12-16. The session could not open the pages (host not resolvable), so each row is a web-search result from the official domain, page not opened.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | NIST sets clocks in computers and other devices over the internet | Search result (page not opened): the service "distributes NIST estimate of official U.S. time over the Internet", using NTP and other formats "to automatically synchronize clocks in computers and network devices". | https://www.nist.gov/pml/time-and-frequency-division/time-services/internet-time-service-its |
| 2 | "Over 80 billion questions a day" | Search results (pages not opened) from nist.gov disagree: one says "over 100 billion requests per day", an older (April 2023) one "about one million timing requests every second, or about 80 billion requests per day". Script uses the safe floor, "over 80 billion", true under both. | https://www.nist.gov/pml/time-and-frequency-division/time-services/internet-time-service-its |
| 3 | No password needed | Search result (page not opened): "Most of the NIST time servers do not require any authentication when requesting the time in NTP format", "no keys or passwords are needed to use this service". | same |
| 4 | Ask-and-reply from a server to clients | Search result (page not opened), RFC 5905: NTP carries "timekeeping information from primary servers to secondary servers and clients across private networks and the public Internet". | https://www.rfc-editor.org/rfc/rfc5905 |

## Hook
viral-hooks variants: (1) specificity "NIST's clock answers over 80 billion questions a day." (chosen); (2) negation "Your phone doesn't keep time alone."; (3) hidden helper "A government clock is fixing your phone's time right now."

## Left out
- Not claimed: that every phone uses NIST (phones may use other time servers or the mobile network). The script says "many devices" and "a server".
- Not claimed: how often devices check, or how far clocks drift.
- Station clock is an analogy. The "over 80 billion" is NIST's own request count, not a count of phones.
