/** The tag as a terminal prompt: `> how_whatsapp_works`. */
export function tagPrompt(tag: string): string {
  return `> ${tag.trim().toLowerCase().split(/\s+/).join('_')}`;
}

/** The scene tag as a terminal prompt with the step: `> how_whatsapp_works 03/07`. */
export function tagLine(tag: string, step: number, total: number): string {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${tagPrompt(tag)} ${pad(step)}/${pad(total)}`;
}
