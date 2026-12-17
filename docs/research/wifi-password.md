# Research — Wi-Fi password

Episode: `episodes/2026-12-17-wifi-password`. Checked 2026-12-17. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened. The search tool returns a summary; quoted words are fragments it showed.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | A password goes with scrambling; an open network is not reliably scrambled | Search result (page not opened), FTC: "A network is only reliably encrypted if it asks for a WPA or WPA2 password. If you're unsure, treat it as insecure." (summarised in the result) | https://consumer.ftc.gov/articles/are-public-wi-fi-networks-safe-what-you-need-know |
| 2 | WPA3: a leaked password doesn't expose earlier traffic | Search result (page not opened), Wi-Fi Alliance: "WPA3 networks include perfect forward secrecy. With this protection, even if an adversary successfully guesses the correct network password, they cannot observe a user's earlier interactions on the network." The result came from the wi-fi.org WPA3 pages; the exact page that holds the sentence was not confirmed, so the PDF overview is linked. | https://www.wi-fi.org/system/files/Wi-Fi_CERTIFIED_WPA3_Technology_Overview_202101.pdf |
| 3 | WPA3-Personal changes how the password is used | Search result: "WPA3-Personal replaces the Pre-Shared Key (PSK) used in WPA2-Personal with Simultaneous Authentication of Equals (SAE)." Not stated in the script beyond "WPA3". | https://www.wi-fi.org/beacon/the-beacon/whats-new-in-wi-fi-security |

## Hook
viral-hooks variants: (1) negation "Your Wi-Fi password isn't a door lock. It's a scrambler." (chosen); (2) stakes "One setting decides if a café can read your Wi-Fi traffic."; (3) everyday mystery "Why does your Wi-Fi ask for a password at all?"

## Left out
- No claim that WPA2 is broken, only that WPA3 adds forward secrecy.
- "Handshake" and "private language" are analogies. The script does not describe key derivation.
- "Password-free café network" is advice drawn from the FTC line "if unsure, treat it as insecure"; no claim about how common attacks are.
