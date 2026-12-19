# Research — Adaptive streaming

Episode: `episodes/2026-12-19-adaptive-streaming`. Checked 2026-12-19. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened (search snippet, page not opened).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Apple suggests 6-second segments (headline number) | Search result (page not opened), developer.apple.com HLS authoring specification: target durations "SHOULD be 6 seconds"; segment durations "nominally 6 seconds". | https://developer.apple.com/documentation/http-live-streaming/hls-authoring-specification-for-apple-devices |
| 2 | Streams are split into short segments offered at different qualities; the player drops to a lower-quality stream when the network is slow | Search result (page not opened), MDN: "Livestreaming formats generally allow adaptive streaming by breaking streams into a series of small segments and making those segments available at different qualities and bit rates"; "if we detect that the network is slow, we can start requesting lower quality (smaller) chunks for the next segment" | https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/Live_streaming_web_audio_and_video |
| 3 | The client picks the next segment | Search result (page not opened), Mozilla Hacks: "Once we have a bunch of small files, the client can use more advanced heuristics for fetching the preferred next segment." | https://hacks.mozilla.org/2015/07/streaming-media-on-demand-with-media-source-extensions/ |

## Hook
Variants: (1) negation/impossible pair "Your video went blurry. Your phone asked for that." (chosen); (2) everyday mystery "Why does video blur then sharpen by itself?"; (3) myth "Blurry video isn't your Wi-Fi dying."

## Left out
- The 6 s figure is Apple's HLS recommendation, not a rule for all services; the script says "Apple suggests".
- "Can ask for a sharper one again" is the reverse of the sourced drop-down; the sources show the client chooses the next segment, so it is stated with "can".
- Not claimed: any one algorithm; services differ.
