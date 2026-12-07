/** Average Nunito ExtraBold glyph width as a share of the font size; Black is wider (pass ~0.62). */
const CHAR_WIDTH_EM = 0.56;
const STEP = 2;

/** Largest font size (max → min) at which `text` fits in `maxLines` lines of `widthPx`. */
export function fitFontSize(
  text: string,
  maxSize: number,
  minSize: number,
  widthPx: number,
  maxLines: number,
  charWidthEm = CHAR_WIDTH_EM,
): number {
  for (let size = maxSize; size > minSize; size -= STEP) {
    if (linesAt(text, size, widthPx, charWidthEm) <= maxLines) return size;
  }
  return minSize;
}

function linesAt(text: string, size: number, widthPx: number, charWidthEm: number): number {
  const charsPerLine = Math.max(1, Math.floor(widthPx / (size * charWidthEm)));
  let lines = 1;
  let used = 0;
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const needed = used === 0 ? word.length : used + 1 + word.length;
    if (needed <= charsPerLine) {
      used = needed;
    } else {
      lines += 1;
      used = word.length;
    }
  }
  return lines;
}
