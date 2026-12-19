# Research — Bluetooth pairing

Episode: `episodes/2026-12-19-bluetooth-pairing`. Checked 2026-12-19. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened (search snippet, page not opened).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Both devices show a six-digit value; the user confirms a match; mismatch aborts pairing | Search result (page not opened), bluetooth.com blog: "the Numeric Comparison Association Model is used. The user is expected to check that these 6-digit values match and to confirm if there is a match. If no match, pairing aborts." Used when both devices have a display and yes/no or keyboard input. | https://bluetooth.com/blog/bluetooth-pairing-part-4 |
| 2 | Do not type the number from one device into the other | Search result (page not opened), Bluetooth SIG security notice: an attacker "is able to negotiate a numeric compare pairing procedure with one device and a passkey pairing procedure with the other" if the user types the numeric comparison value; SIG recommends warnings telling users not to enter it on the remote pairing device. | https://www.bluetooth.com/?p=65558 |

## Hook
Variants: (1) specificity/question "Two Bluetooth screens show the same six digits. Why?" (chosen); (2) negation "Pairing isn't just tapping yes."; (3) stakes "One number you copy can break Bluetooth pairing."

## Left out
- Script says "some pairings": numeric comparison needs a display on both devices (earbuds usually use other methods).
- Not claimed: what the number protects against beyond the SIG notice; not claimed that Bluetooth is unhackable.
- Key exchange and encryption left out: only a non-SIG source (Silicon Labs) was found.
- Storyboard digits "482 913" are an invented example number, shown only as an example.
