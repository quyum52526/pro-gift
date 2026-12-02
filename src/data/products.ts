import { cacheLife, cacheTag } from "next/cache";

import { rowToProduct } from "@/lib/catalog/map";
import { inCategory } from "@/lib/catalog/category-filter";
import { productToGiftItem, type GiftItem } from "@/lib/gift-box/catalog";
import { PRODUCT_SELECT, type ProductRow } from "@/lib/catalog/types";
import { createPublicClient } from "@/lib/supabase/server";
import type { Product, ProductCategory } from "@/types/product";

/** Tag on every cached catalogue read; admin actions call updateTag() with it. */
export const PRODUCTS_CACHE_TAG = "products";

/*
 * Catalogue reads from Supabase. Pages only depend on getProducts /
 * getProductBySlug / getRelatedProducts, so the source can change freely.
 */
export async function getProducts(): Promise<Product[]> {
  "use cache";
  cacheTag(PRODUCTS_CACHE_TAG);
  cacheLife("hours");

  const { data, error } = await createPublicClient()
    .from("products")
    .select(PRODUCT_SELECT)
    .order("created_at", { ascending: true })
    .overrideTypes<ProductRow[], { merge: false }>();

  if (error) throw new Error(`Failed to load products: ${error.message}`);
  return data.filter((row) => !HIDDEN_PRODUCT_SLUGS.has(row.slug)).map(rowToProduct);
}

/**
 * Products kept in Supabase (and in /admin) but left off the storefront: home, category pages,
 * /products, the gift box builder, related products and the sitemap. The products table has no
 * published flag, so the list lives here. Each slug should also have a redirect in next.config.ts.
 */
const HIDDEN_PRODUCT_SLUGS = new Set([
  // Duplicate of executive-leather-diary; 301-redirected there.
  "executive-leather-diary-02",
]);

/**
 * Products the admin marked available for the gift box builder, with a photo.
 * Filters getProducts' cached rows rather than querying again, so admin saves show up at once.
 */
export async function getGiftBoxItems(): Promise<GiftItem[]> {
  const products = await getProducts();
  return products
    .filter((product) => product.images.length > 0 && product.availableForGiftBox)
    .map(productToGiftItem);
}

/** Categories in display order, for the header tabs and catalogue filter. */
export async function getCategories(): Promise<ProductCategory[]> {
  "use cache";
  cacheTag(PRODUCTS_CACHE_TAG);
  cacheLife("hours");

  const { data, error } = await createPublicClient()
    .from("categories")
    .select("slug, name")
    .order("sort_order", { ascending: true })
    .overrideTypes<ProductCategory[], { merge: false }>();

  if (error) throw new Error(`Failed to load categories: ${error.message}`);
  return data;
}

export async function getProductBySlug(slug: string): Promise<Product | undefined> {
  const products = await getProducts();
  return products.find((product) => product.slug === slug);
}

/** Up to `limit` other products from the same category: the primary category first, then its other categories. */
export async function getRelatedProducts(product: Product, limit = 4): Promise<Product[]> {
  const others = (await getProducts()).filter((p) => p.slug !== product.slug);
  const related: Product[] = [];
  for (const category of product.categories) {
    for (const other of others) {
      if (related.length === limit) return related;
      if (inCategory(other, category.slug) && !related.includes(other)) related.push(other);
    }
  }
  return related;
}
