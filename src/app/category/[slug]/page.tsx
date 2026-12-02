import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";

import { getCategories, getProducts } from "@/data/products";
import { InlineText, plainText } from "@/components/blog/inline-text";
import { CatalogGrid, CatalogGridSkeleton } from "@/components/product/catalog-grid";
import { WhatsAppIcon } from "@/components/product/whatsapp-icon";
import { categoryContent } from "@/lib/catalog/category-content";
import { categoryHref, filterByCategory } from "@/lib/catalog/category-filter";
import { DEFAULT_OG_IMAGE, OPEN_GRAPH_DEFAULTS, SITE_URL } from "@/lib/site";
import { buildCategoryWhatsAppUrl } from "@/lib/whatsapp";

export async function generateStaticParams() {
  const categories = await getCategories();
  return categories.map((category) => ({ slug: category.slug }));
}

async function findCategory(slug: string) {
  const categories = await getCategories();
  return categories.find((category) => category.slug === slug);
}

export async function generateMetadata({ params }: PageProps<"/category/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const category = await findCategory(slug);
  if (!category) return {};

  const { h1, title: customTitle, description } = categoryContent(category);
  const title = customTitle ?? `${h1} | Pro Gift`;
  const path = categoryHref(category.slug);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      ...OPEN_GRAPH_DEFAULTS,
      title,
      description,
      url: path,
      images: [DEFAULT_OG_IMAGE],
    },
  };
}

export default function CategoryPage({ params }: PageProps<"/category/[slug]">) {
  // Same shape as the product page: slug-dependent work suspends inside the boundary.
  return (
    <main className="flex-1">
      <Suspense
        fallback={
          <div className="mx-auto w-full max-w-[1200px] px-4 pt-3 pb-16 sm:px-6 md:pt-4">
            <CatalogGridSkeleton className="mt-4" />
          </div>
        }
      >
        <CategoryContent params={params} />
      </Suspense>
    </main>
  );
}

async function CategoryContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [category, products] = await Promise.all([findCategory(slug), getProducts()]);
  if (!category) notFound();

  const content = categoryContent(category);
  const items = filterByCategory(products, category.slug);
  const whatsappUrl = buildCategoryWhatsAppUrl(category.name);
  const pageUrl = `${SITE_URL}${categoryHref(category.slug)}`;
  const breadcrumbLabel = content.breadcrumb ?? category.name;

  // Below the grid on most categories; below the FAQ when the page leads with ordering steps.
  const aboutSection = (
    <section
      aria-labelledby="category-about"
      className="mt-12 rounded-3xl border border-hairline bg-surface-tint p-6 sm:p-8 md:mt-14 md:p-10"
    >
      <div className="max-w-[820px]">
        <h2 id="category-about" className="text-xl font-bold text-ink">
          {content.introHeading ?? `About our ${category.name.toLowerCase()}`}
        </h2>
        <p className="mt-3 text-base leading-7 text-muted-foreground">{content.intro}</p>
        {content.highlights && (
          <>
            <h3 className="mt-6 font-semibold text-ink">{content.highlights.heading}</h3>
            <ul className="mt-3 grid list-disc gap-x-8 gap-y-1.5 pl-5 text-base leading-7 text-muted-foreground sm:grid-cols-2">
              {content.highlights.items.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </>
        )}
        {!content.howToOrder && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="pg-btn mt-6 bg-whatsapp text-surface shadow-[0_5px_0_var(--color-whatsapp-dark)] hover:shadow-[0_8px_0_var(--color-whatsapp-dark)]"
          >
            <WhatsAppIcon className="size-5" />
            Get a quote on WhatsApp
          </a>
        )}
      </div>
    </section>
  );

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
      { "@type": "ListItem", position: 2, name: breadcrumbLabel, item: pageUrl },
    ],
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: content.faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: plainText(faq.answer) },
    })),
  };

  return (
    <>
      {[breadcrumbJsonLd, faqJsonLd].map((jsonLd) => (
        <script
          key={jsonLd["@type"]}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
      ))}

      <div className="mx-auto w-full max-w-[1200px] px-4 pt-3 pb-16 sm:px-6 md:pt-4">
        <nav aria-label="Breadcrumb">
          <ol className="flex items-center text-xs text-muted-foreground sm:text-sm">
            <li className="flex items-center">
              <Link href="/" className="transition-colors hover:text-teal">
                Home
              </Link>
              <ChevronRight className="mx-1 h-4 w-4 shrink-0" aria-hidden />
            </li>
            <li className="min-w-0">
              <span aria-current="page" className="truncate text-ink">
                {breadcrumbLabel}
              </span>
            </li>
          </ol>
        </nav>

        {/* Kept short so the first row of products shows without scrolling; the full copy sits below the grid.
            A landing category (luxury-boxes) shows its 2-3 sentence lead in full instead. */}
        <header className="mt-2 flex max-w-[980px] flex-col gap-1">
          <h1 className="text-[clamp(22px,3vw,32px)] leading-[1.2] font-bold text-ink">{content.h1}</h1>
          {content.lead ? (
            <p className="text-sm leading-6 text-muted-foreground md:text-base">
              <InlineText text={content.lead} />
            </p>
          ) : (
            <p className="line-clamp-2 text-sm leading-6 text-muted-foreground md:text-base">{content.summary}</p>
          )}
        </header>

        <CatalogGrid products={items} heading={content.gridHeading ?? category.name} className="mt-4" />

        {content.howToOrder ? (
          <section
            aria-labelledby="category-how-to-order"
            className="mt-12 rounded-3xl border border-hairline bg-surface-tint p-6 sm:p-8 md:mt-14 md:p-10"
          >
            <h2 id="category-how-to-order" className="text-xl font-bold text-ink">
              How to order your corporate gift box
            </h2>
            <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {content.howToOrder.map((step, index) => (
                <li key={step.title} className="rounded-2xl bg-surface p-5">
                  <span className="flex size-8 items-center justify-center rounded-full bg-teal text-sm font-bold text-surface">
                    {index + 1}
                  </span>
                  <h3 className="mt-3 font-semibold text-ink">{step.title}</h3>
                  <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link href="/gift-box" className="pg-btn pg-btn-teal">
                Build your gift box
              </Link>
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="pg-btn bg-whatsapp text-surface shadow-[0_5px_0_var(--color-whatsapp-dark)] hover:shadow-[0_8px_0_var(--color-whatsapp-dark)]"
              >
                <WhatsAppIcon className="size-5" />
                Order on WhatsApp
              </a>
            </div>
          </section>
        ) : (
          aboutSection
        )}

        <section aria-labelledby="category-faq" className="mt-12 max-w-[820px] md:mt-14">
          <h2 id="category-faq" className="text-xl font-bold text-ink">
            Frequently asked questions
          </h2>
          <dl className="mt-5 flex flex-col gap-4">
            {content.faqs.map((faq) => (
              <div key={faq.question} className="rounded-2xl bg-surface-tint p-5">
                <dt className="font-semibold text-ink">{faq.question}</dt>
                <dd className="mt-2 text-sm leading-6 text-muted-foreground">
                  <InlineText text={faq.answer} />
                </dd>
              </div>
            ))}
          </dl>
        </section>

        {content.howToOrder && aboutSection}
      </div>
    </>
  );
}
