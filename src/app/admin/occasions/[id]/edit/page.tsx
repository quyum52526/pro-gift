import { Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Pencil, Plus } from "lucide-react";

import { FormSkeleton } from "@/components/admin/form-page";
import { OccasionForm } from "@/components/admin/occasion-form";
import { OccasionPageHeader, PublishButton, PublishedBadge } from "@/components/admin/occasion-ui";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/lib/admin/auth";
import { getOccasionById } from "@/lib/admin/occasion-queries";
import { listProducts } from "@/lib/admin/queries";
import { AUDIENCES, occasionHref, type OccasionRow } from "@/lib/occasions/types";
import { formatBDT, formatPriceRange } from "@/lib/utils";
import { setPackagePublished } from "../../actions";

export const metadata: Metadata = { title: "Edit occasion" };

export default function EditOccasionPage({ params }: PageProps<"/admin/occasions/[id]/edit">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditOccasion params={params} />
    </Suspense>
  );
}

async function EditOccasion({ params }: Pick<PageProps<"/admin/occasions/[id]/edit">, "params">) {
  const admin = await requireAdmin();
  const { id } = await params;
  const [occasion, products] = await Promise.all([getOccasionById(admin, id), listProducts(admin)]);
  if (!occasion) notFound();

  return (
    <>
      <OccasionPageHeader
        title={occasion.name}
        subtitle={occasionHref(occasion.slug)}
        back={{ href: "/admin/occasions", label: "All occasions" }}
      />
      <Packages occasion={occasion} />
      {/* Next.js keeps the last visited pages mounted; the key resets the form after each save. */}
      <OccasionForm
        key={occasion.updated_at}
        occasion={occasion}
        products={products.map(({ id, name, code }) => ({ id, name, code }))}
      />
    </>
  );
}

function Packages({ occasion }: { occasion: OccasionRow }) {
  const base = `/admin/occasions/${occasion.id}/packages`;
  const packages = [...occasion.packages].sort((a, b) => a.sort_order - b.sort_order);
  return (
    <section id="packages" aria-labelledby="packages-heading" className="mb-5 overflow-hidden rounded-xl border bg-surface">
      <header className="flex items-center justify-between gap-3 border-b bg-surface-tint/60 px-4 py-3">
        <h2 id="packages-heading" className="font-semibold text-ink">
          Packages
        </h2>
        <Button asChild size="sm">
          <Link href={`${base}/new`}>
            <Plus className="h-4 w-4" /> Add package
          </Link>
        </Button>
      </header>
      {packages.length === 0 && <p className="px-4 py-5 text-sm text-muted-foreground">No packages yet.</p>}
      <ul className="divide-y">
        {packages.map((pack) => (
          <li key={pack.id} className="flex flex-wrap items-center gap-x-4 gap-y-3 px-4 py-3">
            <div className="min-w-0 flex-1 basis-48">
              <p className="font-medium text-ink">{pack.name}</p>
              <p className="flex flex-wrap gap-x-3 text-xs text-muted-foreground">
                <span className="font-mono">{pack.code}</span>
                <span>{AUDIENCES.find((audience) => audience.value === pack.audience)?.label}</span>
                <span>
                  {pack.audience === "corporate"
                    ? `${formatPriceRange(pack.price_min ?? 0, pack.price_max ?? 0)}, min. ${pack.min_quantity} boxes`
                    : formatBDT(pack.fixed_price ?? 0)}
                </span>
              </p>
            </div>
            <PublishedBadge published={pack.published} />
            <div className="flex items-center gap-1">
              <PublishButton id={pack.id} name={pack.name} published={pack.published} action={setPackagePublished} />
              <Button asChild variant="outline" size="sm">
                <Link href={`${base}/${pack.id}/edit`} aria-label={`Edit ${pack.name}`}>
                  <Pencil className="h-3.5 w-3.5" /> Edit
                </Link>
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
