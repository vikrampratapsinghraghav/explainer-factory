# Research — Passkeys

Episode: `episodes/2026-12-14-passkeys`. Checked 2026-12-14 (web search results; pages were not opened from the writer session: `(search snippet, page not opened)`).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Site never gets the secret; keeps a public key | FIDO how-it-works (search snippet, page not opened): "the client device creates a new cryptographic key pair ... bound to the web service domain"; the device keeps the private key while the public key is registered with the service, which "does not see or ever store the private key". | https://fidoalliance.org/how-fido-works |
| 2 | A stolen database holds nothing that logs you in; fake sites fail | FIDO (search snippet, page not opened): passkeys are "inherently resistant to phishing, credential stuffing, and large-scale data breaches"; the key pair is bound to the service's domain. | https://fidoalliance.org/passkeys/ |
| 3 | Key scoped to the real site (address) | W3C WebAuthn (search snippet, page not opened): "the public key credential can only be accessed by origins belonging to that Relying Party". | https://www.w3.org/TR/webauthn-3/ |
| 4 | Login = a challenge the device signs | W3C/OWASP snippet: the signed response is bound to "the web origin and ceremony challenge" (OWASP Passkey Security Cheat Sheet, search snippet). | https://www.w3.org/TR/webauthn-3/ |

## Hook

viral-hooks variants: (1) impossible pair "A hacked site can leak every password. Not your passkey's secret." (chosen); (2) myth "A passkey isn't a fancier password."; (3) stakes "One site breach can't take your passkey."

## Left out

- Synced passkeys can move between your devices through a cloud service (FIDO); the script says "your device keeps the private one" and makes no claim about never leaving the device.
- "Padlock" is an analogy for the public key; "unlock" covers biometric or screen lock.
- No numbers beyond "two keys".
