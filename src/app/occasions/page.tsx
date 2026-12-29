import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { OccasionBreadcrumbs } from "@/components/occasion/breadcrumbs";
import { OccasionMotif } from "@/components/occasion/motif";
import { getOccasions } from "@/data/occasions";
import { OCCASION_GROUPS, occasionHref } from "@/lib/occasions/types";
import { DEFAULT_OG_IMAGE, OPEN_GRAPH_DEFAULTS } from "@/lib/site";

const PATH = "/occasions";
const TITLE = "Gifts by Occasion in Bangladesh | Pro Gift";
const DESCRIPTION =
  "Find gifts by occasion, from festivals to birthdays and weddings. Order a single gift or boxes for your company on WhatsApp, delivered across Bangladesh.";

/** Shorter card names for occasions whose full name (the H1) wraps on the card. */
const CARD_NAMES: Record<string, string> = { "marriage-day-gifts": "Marriage Day" };

export async function generateMetadata(): Promise<Metadata> {
  if ((await getOccasions()).length === 0) return {};
  return {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: PATH },
    openGraph: { ...OPEN_GRAPH_DEFAULTS, title: TITLE, description: DESCRIPTION, url: PATH, images: [DEFAULT_OG_IMAGE] },
  };
}

export default async function OccasionsPage() {
  const occasions = await getOccasions();
  // Nothing published yet: no thin page, and the header and footer don't link here either.
  if (occasions.length === 0) notFound();

  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-3 pb-16 sm:px-6 md:pt-4">
        <OccasionBreadcrumbs
          trail={[
            { name: "Home", path: "/" },
            { name: "Occasions", path: PATH },
          ]}
        />
        <header className="mt-2 flex max-w-[820px] flex-col gap-4">
          <h1 className="text-[clamp(26px,3.6vw,40px)] leading-[1.2] font-bold text-ink">Gifts by Occasion</h1>
          <p className="text-base leading-7 text-muted-foreground md:text-lg md:leading-8">
            Choose an occasion to see its gifts. Order one gift for someone close to you, or boxes with your company logo
            for your team and clients.
          </p>
        </header>

        {OCCASION_GROUPS.map((group) => {
          const items = occasions.filter((occasion) => occasion.occasion_group === group.value);
          if (items.length === 0) return null;
          return (
            <section key={group.value} aria-labelledby={`occasions-${group.value}`} className="mt-12 md:mt-14">
              <h2 id={`occasions-${group.value}`} className="text-xl font-bold text-ink">
                {group.label}
              </h2>
              <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((occasion) => (
                  <li key={occasion.slug} style={{ "--occasion-accent": occasion.accent_colour } as React.CSSProperties}>
                    <Link
                      href={occasionHref(occasion.slug)}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-hairline bg-surface transition hover:shadow-card"
                    >
                      {occasion.hero_image && (
                        <span className="relative block aspect-[16/9] bg-surface-tint">
                          <Image
                            src={occasion.hero_image.src}
                            alt=""
                            fill
                            sizes="(min-width: 1024px) 380px, (min-width: 640px) 50vw, 100vw"
                            className="object-cover"
                          />
                        </span>
                      )}
                      <span className="flex flex-1 flex-col p-5">
                        <span className="flex items-center gap-2 font-semibold text-ink transition-colors group-hover:text-teal">
                          <OccasionMotif slug={occasion.slug} className="size-5 shrink-0 text-(--occasion-accent)" />
                          {CARD_NAMES[occasion.slug] ?? occasion.name}
                        </span>
                        <span className="mt-1 line-clamp-3 text-sm leading-6 text-muted-foreground">
                          {occasion.intro}
                        </span>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </main>
  );
}
