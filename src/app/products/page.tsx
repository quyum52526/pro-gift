import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { getProducts } from "@/data/products";
import { CatalogGrid } from "@/components/product/catalog-grid";
import { DEFAULT_OG_IMAGE, OPEN_GRAPH_DEFAULTS, SITE_URL } from "@/lib/site";

const TITLE = "All Corporate Gift Products";
const DESCRIPTION =
  "Browse every Pro Gift corporate gift: leather gifts, diaries, crests, desk sets, tech gifts and gift boxes, branded with your logo. Quotes on WhatsApp.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: "/products" },
  openGraph: {
    ...OPEN_GRAPH_DEFAULTS,
    title: TITLE,
    description: DESCRIPTION,
    url: "/products",
    images: [DEFAULT_OG_IMAGE],
  },
};

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name: "All products", item: `${SITE_URL}/products` },
  ],
};

/** Every product on one page; each card links to its product page with a plain <a href>. */
export default async function ProductsPage() {
  const products = await getProducts();

  return (
    <main className="flex-1">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(BREADCRUMB_JSON_LD).replace(/</g, "\\u003c") }}
      />
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-3 pb-16 sm:px-6 md:pt-4">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center text-xs text-muted-foreground sm:text-sm">
            <li className="flex items-center">
              <Link href="/" className="transition-colors hover:text-teal">
                Home
              </Link>
              <ChevronRight className="mx-1 h-4 w-4 shrink-0" aria-hidden />
            </li>
            <li>
              <span aria-current="page" className="text-ink">
                All products
              </span>
            </li>
          </ol>
        </nav>

        <header className="mt-2 flex max-w-[980px] flex-col gap-1">
          <h1 className="text-[clamp(22px,3vw,32px)] leading-[1.2] font-bold text-ink">{TITLE}</h1>
          <p className="text-sm leading-6 text-muted-foreground md:text-base">
            Every gift in our catalogue, each available with custom logo branding. Open a product for its details and
            price range, or send us the product codes on WhatsApp for a quote.
          </p>
        </header>

        <CatalogGrid products={products} heading="All Gifts" className="mt-4" />
      </div>
    </main>
  );
}
