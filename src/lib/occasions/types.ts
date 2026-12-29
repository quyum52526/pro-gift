import type { StoredImage } from "@/lib/catalog/types";

export type Audience = "personal" | "corporate";
export type OccasionGroup = "seasonal" | "personal";

export const OCCASION_GROUPS: { value: OccasionGroup; label: string }[] = [
  { value: "seasonal", label: "Seasonal" },
  { value: "personal", label: "Personal" },
];

export const AUDIENCES: { value: Audience; label: string }[] = [
  { value: "personal", label: "Personal" },
  { value: "corporate", label: "Corporate" },
];

/** Hero and package photos: one image in the product-images bucket. */
export type OccasionImage = Pick<StoredImage, "src" | "alt" | "path">;

/** Row of public.package_items: exactly one of product_id and custom_name is set. */
export interface PackageItemRow {
  product_id: string | null;
  custom_name: string | null;
  quantity: number;
  position: number;
  product: { name: string } | null;
}

/** Row of public.packages with its items joined in. */
export interface PackageRow {
  id: string;
  occasion_id: string;
  code: string;
  name: string;
  audience: Audience;
  /** Personal packages only. */
  fixed_price: number | null;
  /** Corporate packages only. */
  price_min: number | null;
  price_max: number | null;
  min_quantity: number;
  image: OccasionImage | null;
  sort_order: number;
  published: boolean;
  updated_at: string;
  items: PackageItemRow[];
}

/** Row of public.occasions with its packages and ticked products joined in. */
export interface OccasionRow {
  id: string;
  slug: string;
  name: string;
  occasion_group: OccasionGroup;
  title: string;
  meta_description: string;
  intro: string;
  hero_image: OccasionImage | null;
  accent_colour: string;
  /** YYYY-MM-DD */
  personal_order_by: string | null;
  corporate_order_by: string | null;
  sort_order: number;
  published: boolean;
  updated_at: string;
  packages: PackageRow[];
  product_occasions: { product_id: string; position: number }[];
}

export const PACKAGE_SELECT =
  "*, items:package_items(product_id, custom_name, quantity, position, product:products(name))";

export const OCCASION_SELECT = `*, packages(${PACKAGE_SELECT}), product_occasions(product_id, position)`;

export const occasionHref = (slug: string) => `/occasions/${encodeURIComponent(slug)}`;

/**
 * The tables come from 20261229000000_pro_gift_occasions.sql, which may not have run yet.
 * PostgREST reports a missing table as PGRST205 (42P01 straight from Postgres).
 */
export function isMissingOccasionsTable(error: { code?: string }): boolean {
  return error.code === "PGRST205" || error.code === "42P01";
}
