import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { getCategories, getProducts } from "@/data/products";
import { ProductCard } from "@/components/product/product-card";
import { WhatsAppIcon } from "@/components/product/whatsapp-icon";
import { GIFT_BOX_ORDER_STEPS, categoryContent } from "@/lib/catalog/category-content";
import { categoryHref } from "@/lib/catalog/category-filter";
import { MOQ_STATEMENT } from "@/lib/catalog/order-policy";
import { DEFAULT_OG_IMAGE, OPEN_GRAPH_DEFAULTS, SITE_URL } from "@/lib/site";
import { buildGeneralWhatsAppUrl } from "@/lib/whatsapp";

/*
 * City landing page. Only facts the business has confirmed: a team in Chittagong that meets
 * clients in person with samples, logo branding on every product, delivery across Bangladesh.
 * The business address stays Dhaka (Store JSON-LD in the root layout): no Chittagong address
 * and no second LocalBusiness schema here.
 */

const PATH = "/corporate-gifts-chittagong";
const TITLE = "Corporate Gifts in Chittagong | Custom Logo – Pro Gift";
const H1 = "Corporate Gifts in Chittagong";
const DESCRIPTION =
  "Custom logo-branded corporate gifts for companies in Chittagong (Chattogram). Our local team shows samples in person, and we deliver across Bangladesh.";

export const metadata: Metadata = {
  // absolute: the title already names the brand.
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: PATH },
  openGraph: {
    ...OPEN_GRAPH_DEFAULTS,
    title: TITLE,
    description: DESCRIPTION,
    url: PATH,
    images: [DEFAULT_OG_IMAGE],
  },
};

const REASONS = [
  {
    title: "Samples shown in person",
    text: "Our team is based in Chittagong and can meet you in person to show samples before you order.",
  },
  {
    title: "Your logo on every product",
    text: "Every product we sell can carry your company logo.",
  },
  {
    title: "Delivery across Bangladesh",
    text: "We deliver across Bangladesh, including Chattogram.",
  },
] as const;

// Same steps as the gift box page; the first one points to the box range rather than "below".
const ORDER_STEPS = GIFT_BOX_ORDER_STEPS.map((step, index) =>
  index === 0 ? { ...step, text: "Pick one of our corporate gift boxes or start in our gift box builder." } : step,
);

const FAQS = [
  {
    question: "Can we see samples in Chittagong?",
    answer:
      "Yes. Our team is based in Chittagong and can meet you in person to show samples. Message us on WhatsApp to arrange a meeting.",
  },
  {
    question: "Do you add our company logo?",
    answer: "Yes. Every product can carry your company logo.",
  },
  {
    question: "What is the minimum order?",
    answer: MOQ_STATEMENT,
  },
  {
    question: "How do we order corporate gifts in Chattogram?",
    answer:
      "Choose products from our catalogue or build a gift box, then send us the product codes, the quantity and your logo on WhatsApp. We reply with a quote.",
  },
  {
    question: "Do you deliver outside Chittagong?",
    answer: "Yes. We deliver across Bangladesh.",
  },
] as const;

const BREADCRUMB_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: [
    { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
    { "@type": "ListItem", position: 2, name: H1, item: `${SITE_URL}${PATH}` },
  ],
};

const FAQ_JSON_LD = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: FAQS.map((faq) => ({
    "@type": "Question",
    name: faq.question,
    acceptedAnswer: { "@type": "Answer", text: faq.answer },
  })),
};

const whatsappButton =
  "pg-btn bg-whatsapp text-surface shadow-[0_5px_0_var(--color-whatsapp-dark)] hover:shadow-[0_8px_0_var(--color-whatsapp-dark)]";

export default async function CorporateGiftsChittagongPage() {
  // Same fallback as the header: an outage only drops the category links.
  const [categories, products] = await Promise.all([
    getCategories().catch(() => []),
    getProducts().catch(() => []),
  ]);
  // Ticked with "Show on Chittagong page" in /admin; the section hides when none are.
  const featured = products.filter((product) => product.showOnChittagong);
  const whatsappUrl = buildGeneralWhatsAppUrl();

  return (
    <main className="flex-1">
      {[BREADCRUMB_JSON_LD, FAQ_JSON_LD].map((jsonLd) => (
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
            <li>
              <span aria-current="page" className="text-ink">
                {H1}
              </span>
            </li>
          </ol>
        </nav>

        <header className="mt-2 flex max-w-[820px] flex-col gap-4">
          <h1 className="text-[clamp(26px,3.6vw,40px)] leading-[1.2] font-bold text-ink">{H1}</h1>
          <p className="text-base leading-7 text-muted-foreground md:text-lg md:leading-8">
            Pro Gift supplies custom logo-branded corporate gifts to companies in Chittagong (Chattogram). Our team is
            based in Chittagong and can meet clients in person to show samples. Every product can carry your company
            logo, and we deliver across Bangladesh.
          </p>
          <div className="flex flex-wrap gap-4 pb-1.5">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={whatsappButton}>
              <WhatsAppIcon className="size-5" />
              Get a quote on WhatsApp
            </a>
            <Link href="/gift-box" className="pg-btn pg-btn-line">
              Build your gift box
            </Link>
          </div>
        </header>

        <section aria-labelledby="ctg-why" className="mt-12 md:mt-14">
          <h2 id="ctg-why" className="text-xl font-bold text-ink">
            Why companies in Chittagong choose Pro Gift
          </h2>
          <ul className="mt-6 grid gap-4 sm:grid-cols-3">
            {REASONS.map((reason) => (
              <li key={reason.title} className="rounded-2xl bg-surface-tint p-5">
                <h3 className="font-semibold text-ink">{reason.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{reason.text}</p>
              </li>
            ))}
          </ul>
        </section>

        {categories.length > 0 && (
          <section aria-labelledby="ctg-categories" className="mt-12 md:mt-14">
            <h2 id="ctg-categories" className="text-xl font-bold text-ink">
              Popular corporate gift categories
            </h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {categories.map((category) => (
                <li key={category.slug}>
                  <Link
                    href={categoryHref(category.slug)}
                    className="group flex h-full flex-col rounded-2xl border border-hairline bg-surface p-5 transition hover:shadow-card"
                  >
                    <span className="font-semibold text-ink transition-colors group-hover:text-teal">
                      {category.name}
                    </span>
                    <span className="mt-1 text-sm leading-6 text-muted-foreground">
                      {categoryContent(category).summary}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {featured.length > 0 && (
          <section aria-labelledby="ctg-popular" className="mt-12 md:mt-14">
            <h2 id="ctg-popular" className="text-xl font-bold text-ink">
              Popular corporate gifts in Chittagong
            </h2>
            {/* ProductCard links each product with a plain <a href> to its page. */}
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {featured.map((product) => (
                <ProductCard key={product.slug} product={product} />
              ))}
            </div>
          </section>
        )}

        <section
          aria-labelledby="ctg-how-to-order"
          className="mt-12 rounded-3xl border border-hairline bg-surface-tint p-6 sm:p-8 md:mt-14 md:p-10"
        >
          <h2 id="ctg-how-to-order" className="text-xl font-bold text-ink">
            How to order
          </h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {ORDER_STEPS.map((step, index) => (
              <li key={step.title} className="rounded-2xl bg-surface p-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-teal text-sm font-bold text-surface">
                  {index + 1}
                </span>
                <h3 className="mt-3 font-semibold text-ink">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-sm leading-6 text-muted-foreground">{MOQ_STATEMENT}</p>
          <div className="mt-6 flex flex-wrap gap-4">
            <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={whatsappButton}>
              <WhatsAppIcon className="size-5" />
              Order on WhatsApp
            </a>
            <Link href="/gift-box" className="pg-btn pg-btn-teal">
              Build your gift box
            </Link>
          </div>
        </section>

        <section aria-labelledby="ctg-faq" className="mt-12 max-w-[820px] md:mt-14">
          <h2 id="ctg-faq" className="text-xl font-bold text-ink">
            Frequently asked questions
          </h2>
          <dl className="mt-5 flex flex-col gap-4">
            {FAQS.map((faq) => (
              <div key={faq.question} className="rounded-2xl bg-surface-tint p-5">
                <dt className="font-semibold text-ink">{faq.question}</dt>
                <dd className="mt-2 text-sm leading-6 text-muted-foreground">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>
    </main>
  );
}
