import "server-only";

import type { Audience, OccasionGroup, OccasionImage } from "@/lib/occasions/types";
import { PRODUCT_IMAGES_PUBLIC_PREFIX } from "@/lib/supabase/config";
import { slugify } from "./product-input";

type FieldErrors = Partial<Record<string, string>>;

export interface OccasionInput {
  /** Only used when creating; the URL stays fixed afterwards. */
  slug: string;
  name: string;
  occasion_group: OccasionGroup;
  title: string;
  meta_description: string;
  intro: string;
  hero_image: OccasionImage | null;
  accent_colour: string;
  personal_order_by: string | null;
  corporate_order_by: string | null;
  sort_order: number;
  published: boolean;
}

export interface PackageInput {
  code: string;
  name: string;
  audience: Audience;
  fixed_price: number | null;
  price_min: number | null;
  price_max: number | null;
  min_quantity: number;
  image: OccasionImage | null;
  sort_order: number;
  published: boolean;
}

export interface PackageItemInput {
  product_id: string | null;
  custom_name: string | null;
  quantity: number;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const MAX_ITEMS = 30;
/** Largest value of a Postgres integer column. */
const MAX_INTEGER = 2147483647;
/** Reserved for the existing Dhaka page and blog post. */
const RESERVED_PHRASE = /corporate\s+gift\s+shop\s+in\s+dhaka/i;

export function isUuid(value: unknown): value is string {
  return typeof value === "string" && UUID.test(value);
}

function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function wholeNumber(value: string): number | null {
  if (!/^\d+$/.test(value)) return null;
  const n = Number(value);
  return n <= MAX_INTEGER ? n : null;
}

/** Order-by dates are optional: null when empty, undefined when invalid. */
function optionalDate(value: string): string | null | undefined {
  if (!value) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value) ? value : undefined;
}

function parseJsonArray(raw: string): unknown[] | null {
  try {
    const parsed: unknown = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

/** The uploader submits a list; occasions and packages keep one image. Undefined when unreadable. */
function parseImage(raw: string, fallbackAlt: string): OccasionImage | null | undefined {
  const items = parseJsonArray(raw);
  if (!items) return undefined;
  if (items.length === 0) return null;
  const { src, alt, path } = (items[0] ?? {}) as Record<string, unknown>;
  // Only files in our bucket, and the path must match the URL so cleanup can't delete another file.
  if (typeof src !== "string" || typeof path !== "string" || !path || src !== PRODUCT_IMAGES_PUBLIC_PREFIX + path) {
    return undefined;
  }
  return { src, path, alt: typeof alt === "string" && alt.trim() ? alt.trim().slice(0, 160) : fallbackAlt };
}

export function parseOccasionForm(formData: FormData, isNew: boolean) {
  const fieldErrors: FieldErrors = {};

  const name = text(formData, "name");
  if (name.length < 2 || name.length > 80) fieldErrors.name = "Name must be 2–80 characters.";
  else if (RESERVED_PHRASE.test(name)) fieldErrors.name = "Another page already targets this phrase. Use a different name.";

  const slug = slugify(text(formData, "slug") || name);
  if (isNew && !slug) fieldErrors.slug = "Use letters and numbers, e.g. eid-gifts.";
  else if (isNew && /(19|20)\d{2}/.test(slug)) fieldErrors.slug = "Leave the year out of the URL.";

  const occasion_group = text(formData, "occasion_group");
  if (occasion_group !== "seasonal" && occasion_group !== "personal") fieldErrors.occasion_group = "Choose a group.";

  const title = text(formData, "title");
  if (title.length < 2 || title.length > 120) fieldErrors.title = "Title must be 2–120 characters.";
  else if (RESERVED_PHRASE.test(title)) fieldErrors.title = "Another page already targets this phrase. Use a different title.";

  const meta_description = text(formData, "meta_description");
  if (meta_description.length < 2 || meta_description.length > 200) {
    fieldErrors.meta_description = "Meta description must be 2–200 characters.";
  }

  const accent_colour = text(formData, "accent_colour").toLowerCase();
  if (!/^#[0-9a-f]{6}$/.test(accent_colour)) fieldErrors.accent_colour = "Choose a colour.";

  const personal_order_by = optionalDate(text(formData, "personal_order_by"));
  if (personal_order_by === undefined) fieldErrors.personal_order_by = "Enter a valid date.";
  const corporate_order_by = optionalDate(text(formData, "corporate_order_by"));
  if (corporate_order_by === undefined) fieldErrors.corporate_order_by = "Enter a valid date.";

  const sort_order = wholeNumber(text(formData, "sort_order") || "0");
  if (sort_order === null) fieldErrors.sort_order = "Enter a whole number.";

  const hero_image = parseImage(text(formData, "hero_image"), name);
  if (hero_image === undefined) fieldErrors.hero_image = "The image couldn't be read. Reload and try again.";

  const productIds = [...new Set(formData.getAll("product_ids"))];
  if (!productIds.every(isUuid)) fieldErrors.product_ids = "Products couldn't be read. Reload and try again.";

  if (Object.keys(fieldErrors).length > 0) return { ok: false as const, fieldErrors };
  const data: OccasionInput = {
    slug,
    name,
    occasion_group: occasion_group as OccasionGroup,
    title,
    meta_description,
    intro: text(formData, "intro"),
    hero_image: hero_image!,
    accent_colour,
    personal_order_by: personal_order_by!,
    corporate_order_by: corporate_order_by!,
    sort_order: sort_order!,
    published: formData.get("published") === "on",
  };
  return { ok: true as const, data, productIds: productIds as string[] };
}

function parseItems(raw: string): PackageItemInput[] | string {
  const rows = parseJsonArray(raw);
  if (!rows) return "Items couldn't be read. Reload and try again.";
  if (rows.length === 0) return "Add at least one item.";
  if (rows.length > MAX_ITEMS) return `Up to ${MAX_ITEMS} items.`;
  const items: PackageItemInput[] = [];
  const seen = new Set<string>();
  for (const [index, row] of rows.entries()) {
    const { product_id, custom_name, quantity } = (row ?? {}) as Record<string, unknown>;
    const n = index + 1;
    const amount = wholeNumber(String(quantity ?? ""));
    if (!amount) return `Item ${n}: enter a quantity of at least 1.`;
    const name = typeof custom_name === "string" ? custom_name.trim() : "";
    // Exactly one of the two, as the database also requires.
    if (product_id && name) return `Item ${n}: choose a product or type a name, not both.`;
    if (isUuid(product_id)) {
      if (seen.has(product_id)) return `Item ${n}: this product is already in the list. Raise its quantity instead.`;
      seen.add(product_id);
      items.push({ product_id, custom_name: null, quantity: amount });
    } else if (name && !product_id) {
      if (name.length > 120) return `Item ${n}: keep the name under 120 characters.`;
      items.push({ product_id: null, custom_name: name, quantity: amount });
    } else {
      return `Item ${n}: choose a product or type a name.`;
    }
  }
  return items;
}

export function parsePackageForm(formData: FormData) {
  const fieldErrors: FieldErrors = {};

  const name = text(formData, "name");
  if (name.length < 2 || name.length > 120) fieldErrors.name = "Name must be 2–120 characters.";

  const code = text(formData, "code").toUpperCase();
  if (!/^[A-Z0-9-]{3,32}$/.test(code)) fieldErrors.code = "Use 3–32 letters, numbers or dashes.";

  const audience = text(formData, "audience");
  if (audience !== "personal" && audience !== "corporate") fieldErrors.audience = "Choose who it's for.";
  const corporate = audience === "corporate";

  const price = (key: string) => {
    const value = wholeNumber(text(formData, key));
    if (value === null) fieldErrors[key] = "Enter a whole taka amount.";
    return value;
  };
  const fixed_price = corporate ? null : price("fixed_price");
  const price_min = corporate ? price("price_min") : null;
  const price_max = corporate ? price("price_max") : null;
  if (price_min !== null && price_max !== null && price_max < price_min) {
    fieldErrors.price_max = "Max must be at least the min price.";
  }
  const min_quantity = corporate ? wholeNumber(text(formData, "min_quantity")) : 1;
  if (!min_quantity) fieldErrors.min_quantity = "Enter at least 1.";

  const sort_order = wholeNumber(text(formData, "sort_order") || "0");
  if (sort_order === null) fieldErrors.sort_order = "Enter a whole number.";

  const image = parseImage(text(formData, "image"), name);
  if (image === undefined) fieldErrors.image = "The image couldn't be read. Reload and try again.";

  const items = parseItems(text(formData, "items"));
  if (typeof items === "string") fieldErrors.items = items;

  if (Object.keys(fieldErrors).length > 0 || typeof items === "string") return { ok: false as const, fieldErrors };
  const data: PackageInput = {
    code,
    name,
    audience: audience as Audience,
    fixed_price,
    price_min,
    price_max,
    min_quantity: min_quantity!,
    image: image!,
    sort_order: sort_order!,
    published: formData.get("published") === "on",
  };
  return { ok: true as const, data, items };
}
