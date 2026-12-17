# Research — Email open tracking

Episode: `episodes/2026-12-17-email-open-tracking`. Checked 2026-12-17. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened. The search tool returns a summary; quoted words are fragments it showed.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | A picture in an email can tell the sender who opened it and when | Search result (page not opened), EFF Surveillance Self-Defense, phishing guide: images inside an email "can be used to track who opened an email and when"; the advice is to set the email client to ask before loading external images. The URL is the one the search returned (a translated slug of the same module). | see sources in script.json |
| 2 | Mail Privacy Protection stops open tracking | Search result, Apple Support: the feature hides the IP address from senders and prevents senders from seeing if you've opened the email. It needs Limit IP Address Tracking on iPhone, does not extend to links or attachments, and is not available in all regions. | https://support.apple.com/en-euro/guide/iphone/iphf084865c7/ios |

## Hook
viral-hooks variants: (1) specificity "1 picture in an email can tell the sender you opened it." (chosen); (2) negation "Opening an email isn't as private as it feels."; (3) stakes "Your 'read' is not a secret."

## Left out
- The "1 pixel" size is not used: only a Wikipedia and vendor mention was found, no official source. "1 picture" means one image request, not a size.
- No claim about how many emails carry such pictures, or who does it.
- The script says "can", "may", and does not claim Mail Privacy Protection works everywhere (Apple lists limits).
- The doorbell is an analogy. The bubble "opened, 9:41" is a sample label, not data.
