# Research — Vague login errors

Episode: `episodes/2026-12-18-vague-login-errors`. Checked 2026-12-18. The session could not open pages (host not allowed by the proxy), so each row is a web-search result from the official domain, page not opened (search snippet, page not opened). Quoted words are fragments the search summary showed.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Login and recovery should give the same message whatever was wrong | Search result (page not opened), OWASP Top 10 2025 A07: registration, credential recovery and API paths should use the same messages for all outcomes ("Invalid username or password.") (summarised) | https://owasp.org/Top10/2025/A07_2025-Authentication_Failures/ |
| 2 | Different errors let a stranger find real accounts; timing can also leak it | Search result (page not opened), OWASP Web Security Testing Guide: "the application should respond with the same error message and length to the different incorrect requests"; response time "will be different for the same error, allowing the attacker to differentiate between a wrong username and a wrong password" (summarised) | https://owasp.org/www-project-web-security-testing-guide/stable/4-Web_Application_Security_Testing/03-Identity_Management_Testing/04-Testing_for_Account_Enumeration_and_Guessable_User_Account.html |

## Hook
Headline "2 mistakes, 1 message" is the design rule itself. Variants: (1) negation/impossible pair (chosen); (2) myth "Vague login errors aren't lazy"; (3) stakes "One helpful error message can hand a thief your user list."

## Left out
- Official OWASP cheat-sheet wording was not confirmed (only a GitHub mirror came up); not cited.
- No claim that all sites follow this.
