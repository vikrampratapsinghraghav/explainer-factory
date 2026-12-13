# Research — Password manager vault

Episode: `episodes/2026-12-13-password-manager-vault`. Checked 2026-12-13 (web search results; pages were not opened from the writer session).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Vault is locked on your device first | Bitwarden security white paper (search snippet, page not opened): "Bitwarden always encrypts and/or hashes your data on your local device before it is sent to the cloud servers for syncing." | https://bitwarden.com/help/bitwarden-security-white-paper/ |
| 2 | Company stores only the locked copy | Same page (search snippet): "Bitwarden servers are only used for storing and synchronizing encrypted vault data." | https://bitwarden.com/help/bitwarden-security-white-paper/ |
| 3 | Key made from the master password on the device, 600,000 times | Same page (search result): the key is derived from the master password with PBKDF2, 600,000 iterations by default (Bitwarden's default; other managers differ, so the script names Bitwarden). | https://bitwarden.com/help/bitwarden-security-white-paper/ |
| 4 | Forgotten master password usually can't be reset | Bitwarden help (search snippet): "Bitwarden cannot reset a forgotten master password", unless emergency access or account recovery was set up; hence "usually". Recovery kit = Bitwarden's "security readiness kit" (1Password: Emergency Kit). | https://bitwarden.com/help/bitwarden-security-white-paper/ |
| 5 | Same design at 1Password | Listed from the queue; not separately opened. | https://1passwordstatic.com/files/security/1password-white-paper.pdf |

## Hook

viral-hooks variants: (1) "designed so" impossible pair "Your password manager is designed so it can't open your vault." (chosen); (2) question "Who holds the key to your password vault?"; (3) stakes "Forget one password and lose them all."

## Left out

- Bitwarden's own page notes a hash derived from the master key is sent to the server for login; the script says only that the key stays on the device, not that nothing derived leaves it.
- "Designed so" and "usually" avoid claiming impossibility. Safe analogy is not a claim.
