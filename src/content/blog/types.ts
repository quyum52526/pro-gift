/**
 * One block of article body. Plain data, rendered without raw HTML.
 * Paragraph and list item text supports [text](/path) links and **bold**.
 */
export type BlogBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  /** Simple table: one header row, then body rows with the same number of cells. Cells support inline markup. */
  | { type: "table"; head: string[]; rows: string[][] };

export interface BlogFaq {
  question: string;
  answer: string;
}

export type BlogLang = "en" | "bn";

export interface BlogPost {
  slug: string;
  /** Optional category label, e.g. "Buying Guide". */
  category?: string;
  /** Article language. Defaults to "en". */
  lang?: BlogLang;
  title: string;
  /** Full <title> tag when it should differ from the H1; used as-is, without the site-name suffix. */
  metaTitle?: string;
  /** 150-160 characters. */
  metaDescription: string;
  /** Shown on the /blog list. */
  excerpt: string;
  /** ISO date, e.g. "2026-11-13". */
  publishedAt: string;
  updatedAt: string;
  /** Site-relative path under /public, or an allowed remote image URL. */
  coverImage: string;
  coverAlt: string;
  body: BlogBlock[];
  faqs?: BlogFaq[];
  /** Category slugs linked under "Related categories". */
  relatedCategories?: string[];
  /** One closing sentence shown just above the quote form or WhatsApp CTA. Supports inline markup. */
  closingLine?: string;
  /** Render the interactive corporate gift inquiry form at the bottom of the post. */
  showInquiryForm?: boolean;
}
