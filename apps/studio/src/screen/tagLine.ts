/** The scene tag as a terminal prompt: `> how_whatsapp_works 03/07`. */
export function tagLine(tag: string, step: number, total: number): string {
  const name = tag.trim().toLowerCase().split(/\s+/).join('_');
  const pad = (n: number) => String(n).padStart(2, '0');
  return `> ${name} ${pad(step)}/${pad(total)}`;
}
