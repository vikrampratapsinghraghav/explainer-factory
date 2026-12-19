# Research — Café Wi-Fi login page

Episode: `episodes/2026-12-19-cafe-wifi-login`. Checked 2026-12-19. The session could not open pages (host not resolvable), so each row is a web-search result from the official domain, page not opened (search snippet, page not opened).

| # | Claim used in the script | Source quote or number | Link |
| - | ------------------------ | ---------------------- | ---- |
| 1 | The network intercepts and redirects the user; newer networks tell the client via DHCP / RA | Search result (page not opened), RFC 7710: "Captive portals normally have to intercept the user's connections and redirect the user to the captive portal"; a DHCP / Router Advertisement option informs clients "that they are behind some sort of captive-portal device and that they will need to authenticate". | https://www.rfc-editor.org/rfc/rfc7710 |
| 2 | Portal address is provisioned through DHCP or RAs | Search result (page not opened), RFC 8952: "The API URI is provisioned through DHCP or Router Advertisements"; RFC 7710 is obsoleted by RFC 8910. | https://www.rfc-editor.org/rfc/rfc8952 |

## Hook
Variants: (1) impossible pair "You never opened that Wi-Fi login page. The network did." (chosen); (2) everyday mystery "Why does café Wi-Fi show a login page?"; (3) hidden helper "Your café's router is sending you somewhere right now."

## Left out
- Headline number: 2015 = publication date of RFC 7710 (December 2015, now obsoleted by RFC 8910).
- Not claimed: that the network blocks other traffic until login (not quoted in the snippets); only the name "captive portal".
- "Newer networks": RFC 7710 says legacy clients still need interception; not every network supports the option.
