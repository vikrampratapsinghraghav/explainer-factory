# Research — Authenticator codes work offline

Episode: `episodes/2026-12-13-authenticator-offline`. Checked 2026-12-13 (web search results; pages were not opened from the writer session).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The code is made from a shared secret and the current time | RFC 6238 (search result, page not opened): TOTP is a time-based variant of HOTP in which "the time-derived value replaces the HOTP counter"; prover and verifier "must share the same secret or a way to derive it". | https://datatracker.ietf.org/doc/html/rfc6238 |
| 2 | 30 seconds | RFC 6238 (search result): the time step X is 30 seconds by default, described as "a balance between security and usability". Script says "every 30 seconds or so" because apps may differ. | https://datatracker.ietf.org/doc/html/rfc6238 |
| 3 | Wrong clock breaks codes | RFC 6238 (search result): a validator accepts only "a limited number of time steps" of drift. Script says codes fail when the clock is "far off". | https://datatracker.ietf.org/doc/html/rfc6238 |
| 4 | Secret shared once; counter-based base algorithm | RFC 4226 (HOTP), the algorithm TOTP builds on; listed as a source, not separately opened. | https://datatracker.ietf.org/doc/html/rfc4226 |

## Hook

viral-hooks variants: (1) number + impossible pair "Your login code changes every 30 seconds, with no internet." (chosen); (2) question "How does an app know a code with no signal?"; (3) myth "Your authenticator app never talks to the website."

## Left out

- No "6-digit" claim (apps vary).
- Not every site/app uses TOTP (SMS, push and passkeys differ); script only talks about authenticator apps.
- "Recipe" is an analogy, not a sourced claim.
