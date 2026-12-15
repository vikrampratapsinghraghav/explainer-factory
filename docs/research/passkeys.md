# Research — Passkeys

Episode: `episodes/2026-12-15-passkeys`. Checked 2026-12-15. Pages could not be opened from the session (host not resolvable); each row is a web-search result from the official domain, page not opened.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Device keeps the private key; the site gets only the public key | FIDO Alliance "How FIDO works" (search result, page not opened): the device retains the private key and registers the public key with the online service; sign-in is a challenge-response; "the service does not see or ever store the private key". | https://fidoalliance.org/how-fido-works |
| 2 | Face/fingerprint stay on the device | FIDO (search result): biometric information, if used, "never leaves the user's device". | https://fidoalliance.org/passkeys/ |
| 3 | Server receives a public key and a signed response | W3C WebAuthn Level 3 (search result): a public key credential is created and stored by an authenticator at the request of a Relying Party; registration sends the public key to the server; authentication returns a signed assertion. | https://www.w3.org/TR/webauthn-3/ |

## Hook
viral-hooks variants: (1) specificity "A passkey is 2 keys. The website only ever gets 1." (chosen); (2) stakes "A hacked website can't leak what it never held."; (3) negation "A passkey isn't a password you remember."

## Left out
- Synced passkeys travel between your devices through a cloud service (FIDO says so); the script only claims the private key never goes to the website.
- "Lock the site owns" is an analogy for the public key. Script avoids "unhackable"; it says a leak gives thieves the public key, which can't sign you in.
