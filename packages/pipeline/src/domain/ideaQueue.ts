export interface QueuedIdea {
  number: string;
  title: string;
  done: boolean;
}

// `- [ ] 14 · Optimized charging — Your iPhone pauses at 80% on purpose.`
const LINE = /^- \[( |x)\] (\S+) · (.+?) — /;

export function parseQueue(markdown: string): QueuedIdea[] {
  return markdown.split('\n').flatMap((line) => {
    const m = LINE.exec(line);
    return m?.[2] && m[3] ? [{ number: m[2], title: m[3], done: m[1] === 'x' }] : [];
  });
}

/** The first `count` open ideas, in queue order, and how many open ones stay after them. */
export function pickIdeas(
  markdown: string,
  count: number,
): { picked: QueuedIdea[]; remaining: number } {
  const open = parseQueue(markdown).filter((i) => !i.done);
  return { picked: open.slice(0, count), remaining: Math.max(0, open.length - count) };
}
