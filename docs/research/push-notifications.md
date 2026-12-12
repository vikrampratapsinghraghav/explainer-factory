# Research — Your app can't ring your phone, Apple or Google does

Episode: `episodes/2026-12-12-push-notifications`. Checked 2026-12-12 (web search results from Apple and Firebase domains; the pages could not be opened from the writer session).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | App's computer → Apple, addressed by token | Apple developer docs (search result, page not opened): "Your provider must construct a POST request and send it to APNs"; "APNs uses the device token to identify the user's device." | https://developer.apple.com/documentation/usernotifications/setting-up-a-remote-notification-server |
| 2 | One shared line (the headline "1") | Apple TN2265 (search result, archived page not opened): iOS "attempts to establish a persistent network connection to the push service that will be shared by all push-capable apps on the system." | https://developer.apple.com/library/archive/technotes/tn2265/_index.html |
| 3 | Google's side works the same way | Firebase docs (search result, page not opened): a trusted server sends requests to the FCM backend, and a platform transport layer routes each message to the device. | https://firebase.google.com/docs/cloud-messaging |

## Hook

viral-hooks variants: (1) impossible pair "An app can't buzz your phone. Apple or Google does." (chosen); (2) question "How does an app you closed still ping you?"; (3) negation "Your apps aren't running in the background."

## Left out

- The one-connection fact is Apple's (archived note, also described in a WWDC20 talk); the script says it only for iPhone. Google's equivalent is not claimed beyond "does the same job".
- Local notifications (scheduled on the phone) are not covered; the script speaks of alerts sent by an app's computer.
- "Can arrive when the app is closed" is a mild inference from the shared system connection.
