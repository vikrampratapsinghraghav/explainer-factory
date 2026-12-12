# Research — The padlock doesn't mean a site is safe

Episode: `episodes/2026-12-12-the-padlock`. Checked 2026-12-12 (web search results; ic3.gov and blog.chromium.org pages could not be opened from the writer session).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Padlock = locked connection, nothing about the site | FBI IC3 PSA190610, 10 Jun 2019 (search result, page not opened): HTTPS "ensures the connection to a given website is secure" but "does nothing to ensure the site itself is benign". | https://www.ic3.gov/PSA/2019/PSA190610 |
| 2 | Criminals use it as cover | Same PSA (search result): criminals are "more often incorporating website certificates" in phishing; advice is not to trust a site just because of a padlock or HTTPS. | https://www.ic3.gov/PSA/2019/PSA190610 |
| 3 | Chrome replaced the lock in 2023 | Chromium Blog "An Update on the Lock Icon", 2 May 2023 (search result mirror, page not opened): the lock is replaced with a "tune" icon from Chrome 117 (Sept 2023); research showed the lock was read as "trustworthy". | https://blog.chromium.org/2023/05/an-update-on-lock-icon.html |

## Hook

viral-hooks variants: (1) negation "The browser padlock doesn't mean a website is safe." (chosen); (2) stakes "A scam site can have a padlock."; (3) question "What does the padlock actually lock?"

## Left out

- No percentage of phishing sites using HTTPS: only seen in secondary summaries.
- The note uses the blog URL as returned by search (`an-update-on-lock-icon.html`), not the queue's older guess.
- Envelope is an analogy.
