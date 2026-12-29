import Image from "next/image";
import Link from "next/link";

import { WhatsAppIcon } from "@/components/product/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { PERSONAL_DELIVERY_NOTE } from "@/lib/occasions/terms";
import type { PackageRow } from "@/lib/occasions/types";
import { formatBDT, formatPriceRange } from "@/lib/utils";
import { buildPackageWhatsAppUrl } from "@/lib/whatsapp";
import { OccasionMotif } from "./motif";

interface PackageCardProps {
  pack: PackageRow;
  occasion: { name: string; slug: string };
  /** Slugs of products that have a page, by id. Free-text items never have one. */
  productSlugs: Map<string, string>;
}

export function PackageCard({ pack, occasion, productSlugs }: PackageCardProps) {
  const corporate = pack.audience === "corporate";
  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border bg-surface transition hover:shadow-card">
      <div className="relative aspect-[4/3] bg-surface-tint">
        {pack.image ? (
          <Image
            src={pack.image.src}
            alt={pack.image.alt}
            fill
            sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 85vw"
            className="object-cover"
          />
        ) : (
          <span className="absolute inset-0 flex items-center justify-center text-(--occasion-accent)">
            <OccasionMotif slug={occasion.slug} className="size-12" />
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-mono text-xs text-muted-foreground">{pack.code}</p>
        <h3 className="mt-1 font-semibold text-ink">{pack.name}</h3>
        <p className="mt-1 text-sm font-medium text-teal">
          {corporate
            ? `${formatPriceRange(pack.price_min ?? 0, pack.price_max ?? 0)} per box`
            : formatBDT(pack.fixed_price ?? 0)}
        </p>
        <p className="mt-0.5 text-sm text-muted-foreground">
          {corporate ? `Min. ${pack.min_quantity} boxes` : PERSONAL_DELIVERY_NOTE}
        </p>
        {pack.items.length > 0 && (
          <>
            <p className="mt-4 text-xs font-semibold text-ink">What&rsquo;s included</p>
            <ul className="mt-1.5 flex flex-col gap-1 text-sm leading-6 text-muted-foreground">
              {pack.items.map((item) => {
                const slug = item.product_id ? productSlugs.get(item.product_id) : undefined;
                const name = item.product?.name ?? item.custom_name;
                return (
                  <li key={item.position}>
                    {item.quantity} ×{" "}
                    {slug ? (
                      <Link
                        href={`/products/${slug}`}
                        className="text-ink underline-offset-4 hover:text-teal hover:underline"
                      >
                        {name}
                      </Link>
                    ) : (
                      name
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
        <div className="mt-auto pt-4">
          <Button asChild variant="whatsapp" className="h-11 w-full">
            <a
              href={buildPackageWhatsAppUrl(pack, occasion.name)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Order ${pack.name} (${pack.code}) on WhatsApp`}
            >
              <WhatsAppIcon className="h-4 w-4" />
              Order on WhatsApp
            </a>
          </Button>
        </div>
      </div>
    </article>
  );
}
