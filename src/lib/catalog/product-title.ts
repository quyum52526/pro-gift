import { SITE_NAME } from "@/lib/site";

/** Google shows about 60 characters of a title before cutting it off. */
const MAX_TITLE_LENGTH = 60;
const SUFFIX = ` | ${SITE_NAME}`;

/** Words and marks that read as unfinished at the end of a shortened title. */
const TRAILING_FILLER = /[\s,:;&–—-]+$|\s+(?:with|and|for|of|in|on|by|the|a|an)$/i;

/**
 * Product page <title>. The SKU is left out (it stays on the page and in the schema).
 * "Name | Pro Gift" when that fits in 60 characters, otherwise the name alone,
 * and a name longer than 60 is cut at a word boundary.
 */
export function productTitle(name: string): string {
  const clean = name.replace(/\s+/g, " ").trim();
  if (clean.length + SUFFIX.length <= MAX_TITLE_LENGTH) return `${clean}${SUFFIX}`;
  if (clean.length <= MAX_TITLE_LENGTH) return clean;

  const cut = clean.lastIndexOf(" ", MAX_TITLE_LENGTH);
  let short = cut > 0 ? clean.slice(0, cut) : clean.slice(0, MAX_TITLE_LENGTH);
  while (TRAILING_FILLER.test(short)) short = short.replace(TRAILING_FILLER, "");
  return short;
}
