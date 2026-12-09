# Instagram page kit — "Tech, Simply"

Everything the page needs, in the Circuit theme. Images are 1080 px wide and made from the studio. Remake them all with:

```bash
pnpm cover brand brand/instagram episodes
```

`preview.png` shows the whole profile: round avatar, highlight circles and the 4:5 cover grid (every `episodes/*/cover.json`, newest first). Reel covers: `pnpm cover episodes/<id>` → `episodes/<id>/cover.png`; upload it as the Reel's cover (Edit cover → Add from camera roll).

## Profile

| Field                            | Value                                                                                    |
| -------------------------------- | ---------------------------------------------------------------------------------------- |
| Handle                           | `@techsimply.explained`                                                                  |
| Name (searchable, shown in bold) | Tech, Simply · How tech works                                                            |
| Category                         | Education (Creator account)                                                              |
| Profile picture                  | `profile-picture.png` (server mascot carrying a message; readable at 110 px, round crop) |
| Link                             | leave empty for now                                                                      |

**Bio** (150 characters max — this is 118):

```
Everyday tech, explained in 60 seconds 📱
How WhatsApp, UPI & Maps really work
New video every day · sources in captions
```

## Story highlights

Each cover is 1080×1920 with the icon in the centre circle, where Instagram crops highlights.

| Highlight name | Icon              | Cover                        |
| -------------- | ----------------- | ---------------------------- |
| Episodes       | phone             | `highlight-episodes.png`     |
| How it works   | chip              | `highlight-how-it-works.png` |
| Sources        | browser           | `highlight-sources.png`      |
| Next           | notification bell | `highlight-next.png`         |

## First post — "How a WhatsApp message gets sent"

Video: `episodes/2026-12-07-whatsapp-message/video.mp4` · Cover frame: about 0.5 s (the phone with the Send button).

```
You tap Send. Where does your message actually go? 📨

Your phone keeps a line open to WhatsApp. The server gets your message (✓), passes it to your friend (✓✓), and the ticks turn blue when they read it. Friend offline? The server holds it for up to 30 days. And it's end-to-end encrypted, so even WhatsApp can't read it.

Follow for tech explained simple. Next: how one message reaches a whole group.

Sources: WhatsApp Help Center and Privacy Policy.

#techexplained #howitworks #whatsapp #techsimplified #techforeveryone #explainervideo #techfacts #encryption #learnsomethingnew
```

## Setup (owner, ~5 minutes — needs your own password and code)

1. Instagram app → Profile → tap your username → **Add account** → **Create new account**.
2. Choose the handle, set your password, enter the code Instagram sends.
3. **Edit profile:** name, bio, profile picture from this folder.
4. Settings → Account type and tools → **Switch to professional account** → **Creator** → **Education**.
5. Tell Claude the handle: it connects the account to vidIQ (you approve the Instagram login) and posts the first Reel after you approve the caption.
6. After the first post: create the four highlights with the covers above (Instagram needs at least one story per highlight).
