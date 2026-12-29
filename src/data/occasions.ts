import { cacheLife, cacheTag } from "next/cache";

import { todayInDhaka } from "@/lib/occasions/dates";
import { OCCASION_SELECT, isMissingOccasionsTable, type OccasionRow } from "@/lib/occasions/types";
import { createPublicClient } from "@/lib/supabase/server";
import { PRODUCTS_CACHE_TAG } from "./products";

/** Tag on every cached occasion read; admin actions call updateTag() with it. */
export const OCCASIONS_CACHE_TAG = "occasions";

/** Published occasions with their published packages, in display order. */
export async function getOccasions(): Promise<OccasionRow[]> {
  "use cache";
  // Package items show product names, so product edits refresh this too.
  cacheTag(OCCASIONS_CACHE_TAG, PRODUCTS_CACHE_TAG);
  cacheLife("hours");

  // RLS already limits visitors to published rows; the filters keep that explicit.
  const { data, error } = await createPublicClient()
    .from("occasions")
    .select(OCCASION_SELECT)
    .eq("published", true)
    .order("sort_order", { ascending: true })
    .overrideTypes<OccasionRow[], { merge: false }>();

  if (error) {
    if (isMissingOccasionsTable(error)) return [];
    throw new Error(`Failed to load occasions: ${error.message}`);
  }
  return data.map((occasion) => ({
    ...occasion,
    packages: occasion.packages
      .filter((pack) => pack.published)
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((pack) => ({ ...pack, items: [...pack.items].sort((a, b) => a.position - b.position) })),
    product_occasions: [...occasion.product_occasions].sort((a, b) => a.position - b.position),
  }));
}

export async function getOccasionBySlug(slug: string): Promise<OccasionRow | undefined> {
  return (await getOccasions()).find((occasion) => occasion.slug === slug);
}

/** Whether to link to /occasions. An outage only drops the link, like the header's category tabs. */
export async function hasOccasions(): Promise<boolean> {
  const occasions = await getOccasions().catch((error: unknown) => {
    console.error("[occasions] Could not load occasions:", error);
    return [];
  });
  return occasions.length > 0;
}

/** Refreshed often enough for passed order-by dates to drop out of the prerendered page. */
export async function getTodayInDhaka(): Promise<string> {
  "use cache";
  cacheLife({ stale: 300, revalidate: 900, expire: 86400 });
  return todayInDhaka();
}
