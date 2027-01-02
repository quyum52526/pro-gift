import type { MetadataRoute } from "next";
import { connection } from "next/server";

import { blogHref, getAllPosts } from "@/content/blog";
import { getOccasions } from "@/data/occasions";
import { getCategories, getProducts } from "@/data/products";
import { categoryHref, filterByCategory } from "@/lib/catalog/category-filter";
import { occasionHref } from "@/lib/occasions/types";
import { SITE_URL, absoluteUrl } from "@/lib/site";

/** Lists indexable pages only. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // sitemap.ts is otherwise frozen at build time, so products added after a deploy never appeared.
  // Rendering per request still reads the cached catalogue, which admin saves refresh via updateTag.
  await connection();
  const [products, categories, occasions] = await Promise.all([
    getProducts(),
    getCategories(),
    // Published only. An outage here must not take the rest of the sitemap down.
    getOccasions().catch(() => []),
  ]);
  const posts = getAllPosts();

  // Home and the gift box builder show the catalogue, so they change when it does.
  const catalogueUpdatedAt = products.map((product) => product.updatedAt).sort().at(-1);

  return [
    {
      url: SITE_URL,
      lastModified: catalogueUpdatedAt,
      changeFrequency: "weekly",
      priority: 1,
    },
    {
      url: `${SITE_URL}/gift-box`,
      lastModified: catalogueUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/products`,
      lastModified: catalogueUpdatedAt,
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/corporate-gifts-chittagong`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/printing`,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/privacy`,
      changeFrequency: "yearly",
      priority: 0.2,
    },
    {
      url: `${SITE_URL}/blog`,
      lastModified: posts.map((post) => post.updatedAt).sort().at(-1),
      changeFrequency: "weekly",
      priority: 0.7,
    },
    ...posts.map((post) => ({
      url: `${SITE_URL}${blogHref(post.slug)}`,
      lastModified: post.updatedAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      images: [absoluteUrl(post.coverImage)],
    })),
    ...categories.map((category) => {
      // A category page changes when any of its products does.
      const updatedAt = filterByCategory(products, category.slug)
        .map((product) => product.updatedAt)
        .sort()
        .at(-1);
      return {
        url: `${SITE_URL}${categoryHref(category.slug)}`,
        lastModified: updatedAt,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      };
    }),
    ...products.map((product) => ({
      url: `${SITE_URL}/products/${product.slug}`,
      lastModified: product.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      images: product.images.map((image) => absoluteUrl(image.src)),
    })),
    ...(occasions.length > 0
      ? [{ url: `${SITE_URL}/occasions`, changeFrequency: "weekly" as const, priority: 0.7 }]
      : []),
    ...occasions.map((occasion) => ({
      url: `${SITE_URL}${occasionHref(occasion.slug)}`,
      // Packages are edited separately, so the page changes when any of them does.
      lastModified: [occasion.updated_at, ...occasion.packages.map((pack) => pack.updated_at)].sort().at(-1),
      changeFrequency: "weekly" as const,
      priority: 0.7,
      ...(occasion.hero_image ? { images: [absoluteUrl(occasion.hero_image.src)] } : {}),
    })),
  ];
}
