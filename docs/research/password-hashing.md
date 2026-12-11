# Research — A good site never stores your password

Episode: `episodes/2026-12-11-password-hashing`. Checked 2026-12-11 (web search summaries; the publisher pages could not be opened from the writer session). Only claims with a source below go into the script.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Passwords are salted and hashed with a one-way function before storage | NIST SP 800-63B (2017): "Memorized secrets SHALL be salted and hashed using a suitable one-way key derivation function." Superseded by SP 800-63-4 (Aug 2025), which describes salting and iterated hashing as standard practice. | https://pages.nist.gov/800-63-3/sp800-63b.html |
| 2 | Argon2id minimum: 19 MiB memory, 2 iterations, parallelism 1 | OWASP Password Storage Cheat Sheet: "Use Argon2id with a minimum configuration of 19 MiB of memory, an iteration count of 2, and 1 degree of parallelism." | https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html |

## Hook

viral-hooks variants: (1) negation "A well-built website never stores your password." (chosen: true as "well-built", matches the myth); (2) specificity "Your bank stores 0 copies of your password."; (3) question "How does a site check a password it never kept?"

## Left out (not sourced well enough)

- "Your bank doesn't know your password" dropped as a hook: a site sees it for a moment at login. Script says "never stores".
- Meat grinder is an analogy, so "no way back" is "can't be turned back", not "impossible to crack".
- 19 MB is OWASP's advice, not a law; the caption says "OWASP advises". Older mirrors show 15 MiB; the live page says 19.
- Sites that email an old password: the inference (it must have stored it) is logical from the hashing rule, stated as "stored it" not as a legal fact.
