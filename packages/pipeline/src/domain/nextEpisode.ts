const RELEASE_TAG = /^ep-(\d{4}-\d{2}-\d{2}-[a-z0-9-]+)$/;

export interface Release {
  tagName: string;
  isDraft: boolean;
}

export interface PostedEpisode {
  episodeId: string;
  platform: string;
}

/** Episode ids whose `ep-<id>` release is published (drafts are still uploading). */
export function readyIds(releases: Release[]): string[] {
  return releases.flatMap((r) => {
    const match = RELEASE_TAG.exec(r.tagName);
    return !r.isDraft && match?.[1] ? [match[1]] : [];
  });
}

/** The oldest ready episode (ids start with their date) not yet posted on `platform`. */
export function pickNextEpisode(
  ready: string[],
  published: PostedEpisode[],
  platform = 'instagram',
): string | null {
  const posted = new Set(published.filter((p) => p.platform === platform).map((p) => p.episodeId));
  return [...ready].sort().find((id) => !posted.has(id)) ?? null;
}
