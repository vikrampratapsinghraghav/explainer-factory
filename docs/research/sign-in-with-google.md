# Research — Sign in with Google never shares your password

Episode: `episodes/2026-12-12-sign-in-with-google`. Checked 2026-12-12 (web search results; pages could not be opened from the writer session, datatracker.ietf.org is blocked here).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Site never gets the password; gets name, email, picture | Google Account Help (search snippet, page not opened): "We never share your Google Account password with a third party." You consent to share your name, email address and profile picture. | https://support.google.com/accounts/answer/12849458 |
| 2 | You can stop it per app | Google Account Help (search result, page not opened): select the app, then "Stop using Sign in with Google". Google notes data the app already holds is not deleted. | https://support.google.com/accounts/answer/13533235 |
| 3 | Token instead of password | RFC 6749 abstract (search result, page not opened): the framework lets a third-party application get limited access to an HTTP service. | https://datatracker.ietf.org/doc/html/rfc6749 |

## Hook

viral-hooks variants: (1) negation "'Sign in with Google' never gives the site your password." (chosen); (2) question "How does a site know you without your password?"; (3) stakes "One button logs you in everywhere."

## Left out

- "Valet key" is an analogy, not a claim from a source.
- "Cut a site off": Google removes the app's access, but the app may keep data it already got; script says only "cut a site off", caption does not claim deletion.
- Not every site's login is OAuth; the script only talks about "Sign in with Google".
