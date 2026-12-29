import Image from "next/image";
import Link from "next/link";

import { WhatsAppIcon } from "@/components/product/whatsapp-icon";
import { Button } from "@/components/ui/button";
import { formatPriceRange } from "@/lib/utils";
import { AUDIENCES } from "@/lib/occasions/types";
import { buildOccasionProductWhatsAppUrl } from "@/lib/whatsapp";
import type { Product } from "@/types/product";
import { AudiencePanel } from "./audience";

/**
 * Same look as ProductCard, without its quick view: that dialog states the site-wide
 * 100-piece minimum, which doesn't apply to occasion orders. Follows the Personal / Corporate switch.
 */
export function OccasionProductCard({ product, occasionName }: { product: Product; occasionName: string }) {
  const cover = product.images.at(0);
  return (
    <article className="group flex flex-col overflow-hidden rounded-2xl border bg-surface transition hover:shadow-card">
      {/* The name below links to the same page, so this one is skipped by keyboards and screen readers. */}
      <Link href={`/products/${product.slug}`} tabIndex={-1} aria-hidden className="block">
        <div className="relative aspect-square overflow-hidden bg-surface-tint">
          {cover && (
            <Image
              src={cover.src}
              alt={cover.alt}
              fill
              sizes="(min-width: 1024px) 300px, (min-width: 768px) 33vw, 50vw"
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          )}
        </div>
      </Link>
      <div className="px-4 pt-4">
        <p className="font-mono text-xs text-muted-foreground">{product.code}</p>
        <h3 className="mt-1 line-clamp-1 font-semibold text-ink">
          <Link
            href={`/products/${product.slug}`}
            className="rounded-sm transition-colors hover:text-teal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {product.name}
          </Link>
        </h3>
        <p className="mt-1 text-sm font-medium text-teal">
          <span className="font-normal text-muted-foreground">Bulk price:</span>{" "}
          {formatPriceRange(product.priceRange.min, product.priceRange.max)}
        </p>
        <AudiencePanel audience="personal">
          <p className="mt-2 text-sm font-medium text-ink">Personal orders from 1 piece</p>
          <p className="mt-0.5 text-xs leading-5 text-muted-foreground">Ask for the 1-piece price on WhatsApp</p>
        </AudiencePanel>
      </div>
      <div className="mt-auto p-4 pt-3">
        {AUDIENCES.map(({ value }) => (
          <AudiencePanel key={value} audience={value}>
            <Button asChild variant="whatsapp" size="sm" className="w-full">
              <a
                href={buildOccasionProductWhatsAppUrl(product, occasionName, value)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Ask about ${product.name} on WhatsApp`}
              >
                <WhatsAppIcon className="h-4 w-4" />
                WhatsApp inquiry
              </a>
            </Button>
          </AudiencePanel>
        ))}
      </div>
    </article>
  );
}
