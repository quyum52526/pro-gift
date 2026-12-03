import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { getProductBySlug, getProducts, getRelatedProducts } from "@/data/products";
import { categoryHref, primaryCategory } from "@/lib/catalog/category-filter";
import { UNCATEGORISED_SLUG } from "@/lib/catalog/map";
import { productTitle } from "@/lib/catalog/product-title";
import { DEFAULT_OG_IMAGE, OPEN_GRAPH_DEFAULTS, SITE_URL, absoluteUrl } from "@/lib/site";
import { formatPriceRange } from "@/lib/utils";
import { ProductDetailPage } from "@/components/product/product-detail-page";
import { ProductCard } from "@/components/product/product-card";
import type { Product } from "@/types/product";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/products/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return {};

  const price = formatPriceRange(product.priceRange.min, product.priceRange.max);
  const image = product.images.at(0);
  return {
    // absolute: productTitle adds the "| Pro Gift" suffix itself, only when it fits.
    title: { absolute: productTitle(product.name) },
    description: `${product.shortDescription} Price range ${price}. Custom logo branding available.`,
    alternates: { canonical: `/products/${product.slug}` },
    openGraph: {
      ...OPEN_GRAPH_DEFAULTS,
      title: product.name,
      description: product.shortDescription,
      url: `/products/${product.slug}`,
      images: [image ? { url: image.src, alt: image.alt } : DEFAULT_OG_IMAGE],
    },
  };
}

export default async function ProductPage({ params }: PageProps<"/products/[slug]">) {
  // Resolved outside any <Suspense>: an unknown slug calls notFound() before the response
  // starts streaming, so it gets a real HTTP 404 instead of a 200 with noindex. Without Partial
  // Prefetching this also lets Next.js store an ISR entry for products added after the build.
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  return (
    <main className="flex-1">
      <ProductContent product={product} />
    </main>
  );
}

async function ProductContent({ product }: { product: Product }) {
  const related = await getRelatedProducts(product);
  const productUrl = `${SITE_URL}/products/${product.slug}`;
  const category = primaryCategory(product);
  // A product with no category gets a placeholder that has no page, so its crumb is left out.
  const trail = [
    { name: "Home", item: `${SITE_URL}/` },
    ...(category.slug === UNCATEGORISED_SLUG
      ? []
      : [{ name: category.name, item: `${SITE_URL}${categoryHref(category.slug)}` }]),
    { name: product.name, item: productUrl },
  ];

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({ "@type": "ListItem", position: index + 1, ...crumb })),
  };

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.code,
    description: product.description,
    image: product.images.map((img) => absoluteUrl(img.src)),
    brand: { "@type": "Brand", name: "Pro Gift" },
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "BDT",
      lowPrice: product.priceRange.min,
      highPrice: product.priceRange.max,
      // Every item is branded per order. Schema only: no stock status is shown on the page.
      availability: "https://schema.org/MadeToOrder",
      url: productUrl,
    },
  };

  return (
    <>
      {[productJsonLd, breadcrumbJsonLd].map((jsonLd) => (
        <script
          key={jsonLd["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      ))}

      <ProductDetailPage
        product={product}
        productUrl={productUrl}
        breadcrumbs={[
          { label: "Home", href: "/" },
          { label: category.name, href: categoryHref(category.slug) },
          { label: product.name },
        ]}
      />

      <div className="mx-auto w-full max-w-7xl px-4 pb-28 md:px-8 md:pb-16">
        {related.length > 0 && (
          <section aria-labelledby="related-heading">
            <h2 id="related-heading" className="text-2xl font-bold tracking-tight text-ink">
              Related products
            </h2>
            <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {related.map((item) => (
                <ProductCard key={item.slug} product={item} />
              ))}
            </div>
          </section>
        )}
        {/* On every product page, with or without related products. */}
        <p className={`text-sm text-muted-foreground ${related.length > 0 ? "mt-8" : ""}`}>
          Need ideas? See our guide to{" "}
          <Link
            href="/blog/gift-items-for-corporate-clients-bangladesh"
            className="font-medium text-teal underline-offset-4 hover:underline"
          >
            gift items for corporate clients
          </Link>
          .
        </p>
      </div>
    </>
  );
}
