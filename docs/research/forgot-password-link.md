# Research — Forgot-password link

Episode: `episodes/2026-12-19-forgot-password-link`. Checked 2026-12-19. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened (search snippet, page not opened).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Sites should store a salted, hashed password, so they cannot read it back | Search result (page not opened), NIST SP 800-63B: verifiers "must store memorized secrets in a form that resists offline attacks"; secrets "salted and hashed with a suitable one-way key derivation function". | https://pages.nist.gov/800-63-3/sp800-63b.html |
| 2 | The reset link works once and expires | Search result (page not opened), OWASP Forgot Password Cheat Sheet: reset token should be "Single use and expire after an appropriate period." | https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html |

## Hook
Variants: (1) impossible pair/negation "A well-built site can't email you your old password." (chosen); (2) myth "Forgot password doesn't look up your password."; (3) hidden helper "That reset link is a one-time key."

## Left out
- The "1-time" number is OWASP's "single use"; OWASP gives no fixed lifetime and none is claimed.
- "Should", "well-built": sites differ; not claimed that every site hashes.
- Not claimed: any email-security point.
