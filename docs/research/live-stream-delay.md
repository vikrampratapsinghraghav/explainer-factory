# Research — live stream delay

Episode: `episodes/2026-12-23-live-stream-delay`. Checked 2026-12-23 (web search results; pages could not be opened from the writer session, so each claim is a search snippet from the official domain).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Pieces of about 6 seconds | Apple HLS authoring specification (search snippet, page not opened): "Target durations SHOULD be 6 seconds". | https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices |
| 2 | Each piece waits to be finished first | Apple WWDC20 session (search snippet, page not opened): "each segment has a six-second publishing delay". | https://developer.apple.com/videos/play/wwdc2020/10231/ |
| 3 | Low-latency modes use tiny pieces | Apple developer docs (search snippet, page not opened): "While regular Media Segments might be 6 seconds each, an example Partial Segment might be only 200 milliseconds." | https://developer.apple.com/documentation/http-live-streaming/enabling-low-latency-http-live-streaming-hls |

## Hook

viral-hooks variants: (1) myth call-out "A live stream is never really live." (chosen); (2) mystery "Why does the live score reach you late?"; (3) number "A live stream waits 6 seconds for each piece."

## Left out

- No claim about total delay of any service; only the piece length Apple suggests. Script says "about" and "suggest".
- Not every live service uses HLS; the script says "Apple's streaming rules".
- "Boxes on a belt" is an analogy.
