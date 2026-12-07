# Research — How a WhatsApp message gets sent

Episode: `episodes/2026-12-07-whatsapp-message`. Only claims with a source below go into the script.

| #   | Claim used in the script                                                                                                                              | Source                                                                                                                                                               |
| --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Phones keep an open connection to WhatsApp's servers (one server held 2+ million open TCP connections).                                               | WhatsApp Blog, "1 million is so 2011" — https://blog.whatsapp.com/1-million-is-so-2011                                                                               |
| 2   | One grey tick = sent; two grey ticks = delivered to the phone; two blue ticks = read.                                                                 | WhatsApp Help Center, "How to check read receipts" — https://faq.whatsapp.com/665923838265756                                                                        |
| 3   | Messages are deleted from WhatsApp's servers once delivered.                                                                                          | WhatsApp Privacy Policy (EEA) — https://www.whatsapp.com/legal/privacy-policy-eea                                                                                    |
| 4   | If a message can't be delivered (e.g. the phone is offline), it is kept encrypted on the server for up to 30 days while WhatsApp tries to deliver it. | WhatsApp Privacy Policy (EEA) — https://www.whatsapp.com/legal/privacy-policy-eea                                                                                    |
| 5   | Messages are end-to-end encrypted, so third parties, including WhatsApp, can't see the content.                                                       | WhatsApp Privacy Policy (EEA) — https://www.whatsapp.com/legal/privacy-policy-eea ; WhatsApp FAQ on end-to-end encryption — https://faq.whatsapp.com/791574747982248 |

## Left out (not sourced well enough)

- Exact push-notification mechanism (APNs / FCM) when the app is closed.
- Protocol details (customised XMPP, Erlang processes) — true per engineering talks, but too deep for this episode.
