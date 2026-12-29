import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Pencil, Plus } from "lucide-react";

import { FormSkeleton } from "@/components/admin/form-page";
import { PublishButton, PublishedBadge } from "@/components/admin/occasion-ui";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { listOccasions } from "@/lib/admin/occasion-queries";
import { OCCASION_GROUPS, occasionHref } from "@/lib/occasions/types";
import { setOccasionPublished } from "./actions";

export const metadata: Metadata = { title: "Occasions" };

export default function AdminOccasionsPage({ searchParams }: PageProps<"/admin/occasions">) {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-ink">Occasions</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Open an occasion to edit its page, packages and products. Drafts aren&rsquo;t visible on the site.
          </p>
        </div>
        <Button asChild>
          <Link href="/admin/occasions/new">
            <Plus className="h-4 w-4" /> New occasion
          </Link>
        </Button>
      </div>
      <div className="mt-6">
        <Suspense fallback={<FormSkeleton />}>
          <OccasionList searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function OccasionList({ searchParams }: Pick<PageProps<"/admin/occasions">, "searchParams">) {
  const admin = await requireAdmin();
  const [occasions, params] = await Promise.all([listOccasions(admin), searchParams]);
  const saved = typeof params.saved === "string" ? params.saved : null;

  if (!occasions) {
    return (
      <p role="alert" className="rounded-xl border bg-surface px-4 py-5 text-sm text-ink">
        The occasions tables don&rsquo;t exist yet. Run{" "}
        <span className="font-mono">supabase/migrations/20261229000000_pro_gift_occasions.sql</span> in the Supabase SQL
        Editor, then reload this page.
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {saved && (
        <p
          role="status"
          className="flex items-center gap-2 rounded-xl border border-teal/30 bg-surface px-4 py-3 text-sm text-ink"
        >
          <CheckCircle2 className="h-4 w-4 text-teal" aria-hidden /> Saved {saved}.
        </p>
      )}
      {OCCASION_GROUPS.map((group) => (
        <section
          key={group.value}
          aria-labelledby={`group-${group.value}`}
          className="overflow-hidden rounded-xl border bg-surface"
        >
          <h2 id={`group-${group.value}`} className="border-b bg-surface-tint/60 px-4 py-3 font-semibold text-ink">
            {group.label}
          </h2>
          <ul className="divide-y">
            {occasions
              .filter((occasion) => occasion.occasion_group === group.value)
              .map((occasion) => (
                <li key={occasion.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
                  <span
                    className="h-4 w-4 shrink-0 rounded-full"
                    style={{ background: occasion.accent_colour }}
                    aria-hidden
                  />
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-medium text-ink">{occasion.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {occasion.packages.filter((pack) => pack.published).length} of {occasion.packages.length} packages
                      published · {occasion.product_occasions.length} products
                    </p>
                  </div>
                  <PublishedBadge published={occasion.published} />
                  <div className="flex items-center gap-1">
                    {occasion.published && (
                      <Button asChild variant="ghost" size="sm">
                        <Link
                          href={occasionHref(occasion.slug)}
                          target="_blank"
                          aria-label={`View ${occasion.name} on the site`}
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                      </Button>
                    )}
                    <PublishButton
                      id={occasion.id}
                      name={occasion.name}
                      published={occasion.published}
                      action={setOccasionPublished}
                    />
                    <Button asChild variant="outline" size="sm">
                      <Link href={`/admin/occasions/${occasion.id}/edit`} aria-label={`Edit ${occasion.name}`}>
                        <Pencil className="h-3.5 w-3.5" /> Edit
                      </Link>
                    </Button>
                  </div>
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
