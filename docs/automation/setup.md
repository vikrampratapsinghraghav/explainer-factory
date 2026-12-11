# Cloud daily pipeline — owner setup

What runs where (design: `docs/superpowers/specs/2026-12-09-cloud-daily-pipeline-design.md`):

| When (UTC)                          | What                                         | Where                          |
| ----------------------------------- | -------------------------------------------- | ------------------------------ |
| 06:00 daily                         | write 5 episodes, merge to `main`            | Claude routine (daily-writer)  |
| on push of `episodes/*/script.json` | voice, render, QA, cover → release `ep-<id>` | GitHub Actions `make`          |
| 03:30, 06:30, 09:30, 12:30, 15:30   | post the oldest released episode             | GitHub Actions `post`          |
| Sunday 07:00                        | weekly report → `docs/reports/`              | Claude routine (weekly-report) |

You add 3 secrets once. Claude never sees their values. Run each command yourself in Terminal.

## 1. `IG_USER_ID`

```bash
gh secret set IG_USER_ID --repo vikrampratapsinghraghav/explainer-factory --body 17841437648183555
```

## 2. `IG_ACCESS_TOKEN`

The token publisher already keeps in your Keychain (a Unified-login `EAA…` system-user token, never expires). This pipes it straight into GitHub without showing it:

```bash
security find-generic-password -s publisher -a techsimply -w | sed 's/^fbg\.//' | base64 -d | jq -r .token | gh secret set IG_ACCESS_TOKEN --repo vikrampratapsinghraghav/explainer-factory
```

macOS may ask to allow Keychain access: click **Allow** (not Always Allow).

If you ever switch to an `IGAA…` token (expires after 60 days), also set its expiry date so `post` refreshes it 10 days before:

```bash
gh variable set IG_TOKEN_EXPIRES_AT --repo vikrampratapsinghraghav/explainer-factory --body 2027-02-06T10:00:00Z
```

## 3. `PUBLISHER_REPO_TOKEN`

1. Open <https://github.com/settings/personal-access-tokens/new> (fine-grained token).
2. Name `explainer-factory post`, expiration 1 year, owner `vikrampratapsinghraghav`.
3. **Repository access → Only select repositories:** `publisher` and `explainer-factory`.
4. **Permissions → Repository:**
   - Contents: **Read-only** (lets `post` clone `publisher`)
   - Secrets: **Read and write** (lets `post` save a refreshed Instagram token)
   - Variables: **Read and write** (lets `post` save the new expiry date)
5. **Generate token**, copy it, then run this and paste at the prompt (input stays hidden):

```bash
gh secret set PUBLISHER_REPO_TOKEN --repo vikrampratapsinghraghav/explainer-factory
```

## 4. Check with a dry run (posts nothing)

```bash
gh workflow run post.yml --repo vikrampratapsinghraghav/explainer-factory --field dry_run=true --field ignore_slot=true
```

```bash
gh run watch --repo vikrampratapsinghraghav/explainer-factory $(gh run list --repo vikrampratapsinghraghav/explainer-factory --workflow post.yml --limit 1 --json databaseId --jq '.[0].databaseId')
```

The run summary shows the episode it would post, the publisher's full dry-run plan (account verified as `@techsimply.explained`, caption, cover) and "Dry run: would post …".

## 5. Turn on posting

Only when you're happy with the dry run. Scheduled runs stay dry runs until this variable is `true`:

```bash
gh variable set POSTING_ENABLED --repo vikrampratapsinghraghav/explainer-factory --body true
```

To post one right now instead of waiting for a slot: `gh workflow run post.yml --repo vikrampratapsinghraghav/explainer-factory --field dry_run=false`.

To pause everything: `gh variable set POSTING_ENABLED --repo vikrampratapsinghraghav/explainer-factory --body false`.

## 6. Add YouTube Shorts and Facebook (optional)

Each platform is added only when its secret and variable exist; Instagram keeps the schedule and each Reel goes to the others in the same run. You do every sign-in; values go straight from your Mac into GitHub.

**YouTube** (Google Cloud steps: publisher `docs/setup-youtube.md`; set the app to **In production** or the sign-in expires in 7 days):

```bash
cd ~/ContentStudio/publisher && node src/cli/main.ts accounts add techsimply-yt --platform youtube --username @YOURHANDLE --privacy public
```

```bash
security find-generic-password -s publisher -a techsimply-yt -w | gh secret set YT_CREDENTIAL --repo vikrampratapsinghraghav/explainer-factory
```

```bash
gh variable set YT_HANDLE --repo vikrampratapsinghraghav/explainer-factory --body @YOURHANDLE
```

**Facebook Page** (Page token steps: publisher `docs/setup-facebook.md`):

```bash
cd ~/ContentStudio/publisher && node src/cli/main.ts accounts add techsimply-fb --platform facebook --username "YOUR PAGE NAME"
```

```bash
security find-generic-password -s publisher -a techsimply-fb -w | gh secret set FB_PAGE_TOKEN --repo vikrampratapsinghraghav/explainer-factory
```

```bash
gh variable set FB_PAGE --repo vikrampratapsinghraghav/explainer-factory --body "YOUR PAGE NAME"
```

Then run the dry run in step 4: the summary lists `Targets: techsimply,techsimply-yt,techsimply-fb`.

## How it stays safe

- `post` re-checks `qa/sync.json` and `qa/script-review.json` from the release before posting; `make` only publishes a release when every step passed.
- Runs hourly 9 am–11 pm IST; posts when a slot (9, 12, 15, 18, 21 IST) is due, catching up after late runs; at most 5 per IST day, at least 90 minutes apart, one run at a time; a "processing failed" upload is retried once; `published.json` records each post and the next run skips it.
- Any failed run opens a GitHub issue (GitHub emails you). A post that went out but couldn't be recorded says so in the issue title and body.
- The cover is the video frame at 0.5 s and there is no first comment yet: the Instagram API can only take a cover image from a public URL, and comments need an extra permission (see follow-ups in the final report).

## 7. Let Instagram fetch the video from a public link (recommended)

Direct uploads from GitHub's servers fail often ("ProcessingFailedError"). With this secret, each post first puts `video.mp4` and `cover.png` in a temporary release of the public repo `vikrampratapsinghraghav/techsimply-media`; Instagram fetches them from there, and the release is deleted once the Reel is live (kept after a failure so the next hourly run can retry). YouTube and Facebook still upload the file.

1. Create a fine-grained token at github.com → Settings → Developer settings → Fine-grained tokens: repository access **only** `techsimply-media`, permission **Contents: Read and write**, expiry up to a year.
2. Save it without printing it:

```bash
pbpaste | gh secret set MEDIA_REPO_TOKEN -R vikrampratapsinghraghav/explainer-factory
```

Without this secret the post job keeps the old direct upload.
