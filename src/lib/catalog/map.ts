import type { Product } from "@/types/product";
import { rowCategories, type ProductRow } from "./types";

const LEAD_TIME_LABEL = "Lead time";

/** Placeholder category for products filed under none; it has no category page. */
export const UNCATEGORISED_SLUG = "uncategorised";
const UNCATEGORISED = { name: "Uncategorised", slug: UNCATEGORISED_SLUG };

function categoriesOf(row: ProductRow): Product["categories"] {
  const categories = rowCategories(row).map(({ name, slug }) => ({ name, slug }));
  return categories.length > 0 ? categories : [UNCATEGORISED];
}

/** Converts a database row to the shape the storefront components use. */
export function rowToProduct(row: ProductRow): Product {
  // Lead time has its own column; the storefront reads it from the specs list.
  const specs =
    row.lead_time && !row.specs.some((spec) => spec.label === LEAD_TIME_LABEL)
      ? [...row.specs, { label: LEAD_TIME_LABEL, value: row.lead_time }]
      : row.specs;

  const categories = categoriesOf(row);
  // Admin uploads may leave alt empty; describe the product instead.
  const fallbackAlt = (index: number) =>
    `${row.name}, ${categories[0].name} corporate gift by Pro Gift${index > 0 ? ` (photo ${index + 1})` : ""}`;

  return {
    id: row.id,
    slug: row.slug,
    code: row.code,
    name: row.name,
    categories,
    shortDescription: row.short_description,
    description: row.description,
    priceRange: { min: row.price_min, max: row.price_max },
    moq: row.moq,
    images: row.images.map(({ src, alt, printArea }, index) => ({
      src,
      alt: alt?.trim() || fallbackAlt(index),
      printArea,
    })),
    videoUrl: row.video_url ?? undefined,
    tags: [],
    specs,
    brandingMethods: row.branding_methods,
    availableForGiftBox: row.available_for_gift_box,
    // Missing column (migration not run yet) reads as false.
    showOnChittagong: row.show_on_chittagong === true,
    updatedAt: row.updated_at,
  };
}
