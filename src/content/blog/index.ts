import { existsSync } from "node:fs";
import path from "node:path";

import { DEFAULT_OG_IMAGE } from "@/lib/site";
import bestChattogramSupplier from "./best-corporate-gifts-supplier-in-chattogram";
import corporateGiftBoxIdeas from "./corporate-gift-box-ideas-bangladesh";
import employeeClientGiftsBangla from "./corporate-gift-ideas-employees-clients-bangla";
import corporateGiftShopDhaka from "./corporate-gift-shop-in-dhaka-guide";
import corporateNewYearGiftSupplier2027 from "./corporate-new-year-gift-supplier-bangladesh-2027";
import giftItemsForClients from "./gift-items-for-corporate-clients-bangladesh";
import howToFindChattogramGifts from "./how-to-find-corporate-gift-items-in-chattogram";
import howToOrderBrandedGifts from "./how-to-order-logo-branded-corporate-gifts-bangladesh";
import type { BlogLang, BlogPost } from "./types";
import yearEndGiftIdeas from "./year-end-new-year-corporate-gift-ideas-bangladesh";

export type { BlogBlock, BlogFaq, BlogLang, BlogPost } from "./types";

// Register each article file here, newest first: same-day posts keep this order.
const POSTS: BlogPost[] = [
  corporateNewYearGiftSupplier2027,
  bestChattogramSupplier,
  howToFindChattogramGifts,
  giftItemsForClients,
  corporateGiftBoxIdeas,
  corporateGiftShopDhaka,
  employeeClientGiftsBangla,
  howToOrderBrandedGifts,
  yearEndGiftIdeas,
].map(resolveCover);

/**
 * A post can name its cover before the image is added to /public. While the file is missing,
 * the post uses the default share image instead of a broken image. Checked where /public is on
 * disk (build and local dev); elsewhere the cover is kept as written.
 */
function resolveCover(post: BlogPost): BlogPost {
  if (/^https?:\/\//.test(post.coverImage)) return post;
  const publicDir = path.join(/* turbopackIgnore: true */ process.cwd(), "public");
  if (!existsSync(publicDir) || existsSync(path.join(publicDir, post.coverImage))) return post;
  return { ...post, coverImage: DEFAULT_OG_IMAGE.url, coverAlt: DEFAULT_OG_IMAGE.alt };
}

/** All articles, newest first. */
export function getAllPosts(): BlogPost[] {
  return [...POSTS].sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
}

export function getPost(slug: string): BlogPost | undefined {
  return POSTS.find((post) => post.slug === slug);
}

export function postLang(post: BlogPost): BlogLang {
  return post.lang ?? "en";
}

export function blogHref(slug: string): string {
  return `/blog/${slug}`;
}

/** SVG covers are portrait product art, so show them whole; photo covers fill the banner. */
export function isSvgCover(src: string): boolean {
  return src.endsWith(".svg");
}

export function coverFitClass(src: string): string {
  return isSvgCover(src) ? "object-contain" : "object-cover";
}

/** "13 November 2026" or "১৩ নভেম্বর, ২০২৬". UTC so the server's zone never shifts the day. */
export function formatPostDate(isoDate: string, lang: BlogLang = "en"): string {
  return new Intl.DateTimeFormat(lang === "bn" ? "bn-BD" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(isoDate));
}
