import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FormSkeleton } from "@/components/admin/form-page";
import { OccasionPageHeader } from "@/components/admin/occasion-ui";
import { PackageForm } from "@/components/admin/package-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getOccasionById } from "@/lib/admin/occasion-queries";
import { listProducts } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "New package" };

export default function NewPackagePage({ params }: PageProps<"/admin/occasions/[id]/packages/new">) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <NewPackage params={params} />
    </Suspense>
  );
}

async function NewPackage({ params }: Pick<PageProps<"/admin/occasions/[id]/packages/new">, "params">) {
  const admin = await requireAdmin();
  const { id } = await params;
  const [occasion, products] = await Promise.all([getOccasionById(admin, id), listProducts(admin)]);
  if (!occasion) notFound();

  return (
    <>
      <OccasionPageHeader
        title="New package"
        back={{ href: `/admin/occasions/${occasion.id}/edit`, label: occasion.name }}
      />
      {/* Next.js keeps the last visited pages mounted; the key resets the form after each save. */}
      <PackageForm
        key={occasion.packages.length}
        occasionId={occasion.id}
        products={products.map(({ id, name, code }) => ({ id, name, code }))}
      />
    </>
  );
}
