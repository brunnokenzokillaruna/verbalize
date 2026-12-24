import type { PodcastLine } from './schema';

/** Rows of text that fit on a page of the smallest phone, with the translation showing. */
const PAGE_ROWS = 10;
const ROW_LETTERS = { text: 26, pt: 32 };

const rows = (line: PodcastLine) =>
  Math.ceil(line.text.length / ROW_LETTERS.text) + Math.ceil(line.pt.length / ROW_LETTERS.pt);

/** Splits a conversation into pages that never need to scroll. */
export function toPages(lines: PodcastLine[]): PodcastLine[][] {
  const pages: PodcastLine[][] = [];
  let used = Infinity;
  for (const line of lines) {
    if (used + rows(line) > PAGE_ROWS) {
      pages.push([]);
      used = 0;
    }
    pages[pages.length - 1].push(line);
    used += rows(line);
  }
  return pages;
}
