import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";

import { AudiencePanel, AudienceProvider, AudienceSwitch, OrderByDate } from "@/components/occasion/audience";
import { OccasionBreadcrumbs } from "@/components/occasion/breadcrumbs";
import { OccasionMotif } from "@/components/occasion/motif";
import { OccasionProductCard } from "@/components/occasion/occasion-product-card";
import { PackageCard } from "@/components/occasion/package-card";
import { WhatsAppIcon } from "@/components/product/whatsapp-icon";
import { getOccasionBySlug, getOccasions, getTodayInDhaka } from "@/data/occasions";
import { getProducts } from "@/data/products";
import { ORDER_FAQS, ORDER_STEPS, ORDER_TERMS } from "@/lib/occasions/terms";
import { AUDIENCES, occasionHref } from "@/lib/occasions/types";
import { DEFAULT_OG_IMAGE, OPEN_GRAPH_DEFAULTS } from "@/lib/site";
import { buildOccasionWhatsAppUrl } from "@/lib/whatsapp";
import type { Product } from "@/types/product";

export async function generateStaticParams() {
  const occasions = await getOccasions();
  // Cache Components needs at least one entry. This one matches no slug, so it renders the 404.
  if (occasions.length === 0) return [{ slug: "__none__" }];
  return occasions.map((occasion) => ({ slug: occasion.slug }));
}

export async function generateMetadata({ params }: PageProps<"/occasions/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const occasion = await getOccasionBySlug(slug);
  if (!occasion) return {};

  const { title, meta_description: description, hero_image: hero } = occasion;
  const path = occasionHref(occasion.slug);
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: path },
    openGraph: {
      ...OPEN_GRAPH_DEFAULTS,
      title,
      description,
      url: path,
      images: [hero ? { url: hero.src, alt: hero.alt } : DEFAULT_OG_IMAGE],
    },
  };
}

const whatsappButton =
  "pg-btn self-start bg-whatsapp text-surface shadow-[0_5px_0_var(--color-whatsapp-dark)] hover:shadow-[0_8px_0_var(--color-whatsapp-dark)]";

export default async function OccasionPage({ params }: PageProps<"/occasions/[slug]">) {
  // Outside any <Suspense>, like the product page: an unknown or unpublished slug gets a real HTTP 404.
  const { slug } = await params;
  const occasion = await getOccasionBySlug(slug);
  if (!occasion) notFound();

  const [products, today] = await Promise.all([getProducts(), getTodayInDhaka()]);
  const productById = new Map(products.flatMap((product) => (product.id ? [[product.id, product] as const] : [])));
  const productSlugs = new Map([...productById].map(([id, product]) => [id, product.slug]));
  const ticked = occasion.product_occasions
    .map((link) => productById.get(link.product_id))
    .filter((product): product is Product => product !== undefined);

  const packageGroups = AUDIENCES.map((audience) => ({
    ...audience,
    packages: occasion.packages.filter((pack) => pack.audience === audience.value),
  })).filter((group) => group.packages.length > 0);
  const hero = occasion.hero_image;
  const whatsappUrl = buildOccasionWhatsAppUrl(occasion.name);

  const packageList = (packages: typeof occasion.packages) => (
    // Swipes sideways on phones, a grid from md up.
    <ul className="-mx-4 mt-6 flex snap-x snap-mandatory scroll-px-4 gap-4 overflow-x-auto px-4 pb-3 sm:-mx-6 sm:scroll-px-6 sm:px-6 md:mx-0 md:grid md:grid-cols-2 md:overflow-visible md:px-0 lg:grid-cols-3">
      {packages.map((pack) => (
        <li key={pack.id} className="w-[82%] max-w-[340px] shrink-0 snap-start md:w-auto md:max-w-none">
          <PackageCard pack={pack} occasion={occasion} productSlugs={productSlugs} />
        </li>
      ))}
    </ul>
  );

  return (
    <main className="flex-1" style={{ "--occasion-accent": occasion.accent_colour } as React.CSSProperties}>
      <AudienceProvider initial={packageGroups[0]?.value ?? "personal"}>
        <div className="mx-auto w-full max-w-[1200px] px-4 pt-3 pb-16 sm:px-6 md:pt-4">
          <OccasionBreadcrumbs
            trail={[
              { name: "Home", path: "/" },
              { name: "Occasions", path: "/occasions" },
              { name: occasion.name, path: occasionHref(occasion.slug) },
            ]}
          />

          <header className={`mt-4 grid items-center gap-8 ${hero ? "md:grid-cols-2" : ""}`}>
            <div className="flex max-w-[820px] flex-col gap-4">
              <OccasionMotif slug={occasion.slug} className="size-9 text-(--occasion-accent)" />
              <h1 className="text-[clamp(26px,3.6vw,40px)] leading-[1.2] font-bold text-ink">{occasion.name}</h1>
              {occasion.intro && (
                <p className="text-base leading-7 text-muted-foreground md:text-lg md:leading-8">{occasion.intro}</p>
              )}
              <OrderByDate
                dates={{ personal: occasion.personal_order_by, corporate: occasion.corporate_order_by }}
                today={today}
              />
              <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={whatsappButton}>
                <WhatsAppIcon className="size-5" />
                Ask on WhatsApp
              </a>
            </div>
            {hero && (
              <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-surface-tint">
                <Image
                  src={hero.src}
                  alt={hero.alt}
                  fill
                  priority
                  sizes="(min-width: 1200px) 570px, (min-width: 768px) 50vw, 100vw"
                  className="object-cover"
                />
              </div>
            )}
          </header>

          {packageGroups.length > 0 && (
            <section aria-labelledby="occasion-packages" className="mt-12 md:mt-14">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 id="occasion-packages" className="text-xl font-bold text-ink">
                  {packageGroups.length === 1 ? `${packageGroups[0].label} packages` : "Packages"}
                </h2>
                {packageGroups.length > 1 && <AudienceSwitch label="Show packages for" />}
              </div>
              {packageGroups.length === 1
                ? packageList(packageGroups[0].packages)
                : packageGroups.map((group) => (
                    <AudiencePanel key={group.value} audience={group.value}>
                      {packageList(group.packages)}
                    </AudiencePanel>
                  ))}
            </section>
          )}

          {ticked.length > 0 && (
            <section aria-labelledby="occasion-products" className="mt-12 md:mt-14">
              <h2 id="occasion-products" className="text-xl font-bold text-ink">
                Products for this occasion
              </h2>
              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
                {ticked.map((product) => (
                  <OccasionProductCard key={product.slug} product={product} occasionName={occasion.name} />
                ))}
              </div>
            </section>
          )}

          <section
            aria-labelledby="occasion-how-to-order"
            className="mt-12 rounded-3xl border border-hairline bg-surface-tint p-6 sm:p-8 md:mt-14 md:p-10"
          >
            <div className="flex flex-wrap items-center justify-between gap-4">
              <h2 id="occasion-how-to-order" className="text-xl font-bold text-ink">
                How to order
              </h2>
              <AudienceSwitch label="Show order steps for" />
            </div>
            {AUDIENCES.map(({ value, label }) => (
              <AudiencePanel key={value} audience={value}>
                <h3 className="mt-6 font-semibold text-ink">{label} orders</h3>
                <dl className="mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm">
                  {[
                    ["Minimum order", ORDER_TERMS[value].minimum],
                    ["Payment", ORDER_TERMS[value].payment],
                    ["Delivery time", ORDER_TERMS[value].delivery],
                  ].map(([term, detail]) => (
                    <div key={term} className="flex gap-1.5">
                      <dt className="text-muted-foreground">{term}:</dt>
                      <dd className="font-semibold text-ink">{detail}</dd>
                    </div>
                  ))}
                </dl>
                <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {ORDER_STEPS[value].map((step, index) => (
                    <li key={step.title} className="rounded-2xl bg-surface p-5">
                      <span className="flex size-8 items-center justify-center rounded-full bg-teal text-sm font-bold text-surface">
                        {index + 1}
                      </span>
                      <h4 className="mt-3 font-semibold text-ink">{step.title}</h4>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
                    </li>
                  ))}
                </ol>
              </AudiencePanel>
            ))}
          </section>

          <section aria-labelledby="occasion-faq" className="mt-12 md:mt-14">
            <h2 id="occasion-faq" className="text-xl font-bold text-ink">
              Frequently asked questions
            </h2>
            <div className="mt-5 grid gap-8 md:grid-cols-2">
              {AUDIENCES.map(({ value, label }) => (
                <div key={value}>
                  <h3 className="font-semibold text-ink">{label} orders</h3>
                  <dl className="mt-3 flex flex-col gap-4">
                    {ORDER_FAQS[value].map((faq) => (
                      <div key={faq.question} className="rounded-2xl bg-surface-tint p-5">
                        <dt className="font-semibold text-ink">{faq.question}</dt>
                        <dd className="mt-2 text-sm leading-6 text-muted-foreground">{faq.answer}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </section>
        </div>
      </AudienceProvider>
    </main>
  );
}
