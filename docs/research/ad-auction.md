# Research — Ad auction

Episode: `episodes/2026-12-18-ad-auction`. Checked 2026-12-18. The session could not open pages (host not allowed by the proxy), so each row is a web-search result from the official domain, page not opened (search snippet, page not opened). Quoted words are fragments the search summary showed.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | An ad slot is offered to bidders in a request | Search result (page not opened), Google Authorized Buyers: bid request carries "a globally unique bid request or auction ID, with at least one Imp object required"; "an ad placement or impression being auctioned"; sent as an HTTP POST in OpenRTB JSON or Protobuf (summarised) | https://developers.google.com/authorized-buyers/rtb/openrtb-guide |
| 2 | There is a time limit in milliseconds | Search result (page not opened), OpenRTB: `tmax`, the maximum time in milliseconds to submit a bid before timing out (summarised) | https://developers.google.com/authorized-buyers/rtb/openrtb-guide |

## Hook
Headline "1 ad slot" (at least 1 impression per request). Variants: (1) "Some ads are bid on in real time, one slot at a time."; (2) myth "A website doesn't pick your ad."; (3) number-first (chosen).

## Left out
- No timing figure (tmax values vary and none was sourced), no claim that ads are chosen from your personal data, no claim that every ad is auctioned ("some", "can be").
- IAB Tech Lab pages were not returned by search; the spec is cited through Google's guide.
