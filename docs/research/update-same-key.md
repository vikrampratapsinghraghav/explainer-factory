# Research — Same key for updates

Episode: `episodes/2026-12-20-update-same-key`. Checked 2026-12-20. The session could not open pages (host not resolvable), so each row is a web-search result, page not opened (search snippet, page not opened). Android only; Apple is not claimed.

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | Update must have the same signing certificate (or valid proof-of-rotation) | Search result (page not opened), Android Developers: "The signing certificate of the update must be the same as the signing certificate of the installed app, or it must contain a valid proof-of-rotation." | https://developer.android.com/google/play/app-updates |
| 2 | Apps are signed with a certificate; Package Manager verifies it | Search result (page not opened), Android Open Source Project: "When an app (APK file) is installed onto an Android device, the Package Manager verifies that the APK has been properly signed with the certificate included in that APK." | https://source.android.com/docs/security/features/apksigning |
| 3 | Key rotation exists since Android 9 | Search result (page not opened), AOSP: "Android 9 supports APK key rotation, which gives apps the ability to change their signing key as part of an APK update." | https://source.android.com/docs/security/features/apksigning/v3 |

## Hook
Variants: (1) hidden helper "Android checks a signature before every app update." (chosen); (2) myth "An app update isn't just a new file."; (3) question "How does Android know an update is real?"

## Left out
- Headline number: Android 9 (key rotation). Not claimed: that fake updates never happen, or anything about Apple, or about Google Play's own checks.
- "Copycat with its own key can't update" follows from row 1 (different certificate, no proof-of-rotation).
