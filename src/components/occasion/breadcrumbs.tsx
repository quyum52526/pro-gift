import { Fragment } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";

import { SITE_URL } from "@/lib/site";

/** Visible breadcrumb plus its BreadcrumbList schema. The last crumb is the current page. */
export function OccasionBreadcrumbs({ trail }: { trail: { name: string; path: string }[] }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: trail.map((crumb, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: crumb.name,
      item: `${SITE_URL}${crumb.path}`,
    })),
  };
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <nav aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center text-xs text-muted-foreground sm:text-sm">
          {trail.map((crumb, index) => (
            <Fragment key={crumb.path}>
              {index < trail.length - 1 ? (
                <li className="flex items-center">
                  <Link href={crumb.path} className="transition-colors hover:text-teal">
                    {crumb.name}
                  </Link>
                  <ChevronRight className="mx-1 h-4 w-4 shrink-0" aria-hidden />
                </li>
              ) : (
                <li>
                  <span aria-current="page" className="text-ink">
                    {crumb.name}
                  </span>
                </li>
              )}
            </Fragment>
          ))}
        </ol>
      </nav>
    </>
  );
}
