import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FormSkeleton } from "@/components/admin/form-page";
import { OccasionPageHeader } from "@/components/admin/occasion-ui";
import { PackageForm } from "@/components/admin/package-form";
import { requireAdmin } from "@/lib/admin/auth";
import { getPackageById } from "@/lib/admin/occasion-queries";
import { listProducts } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "Edit package" };

type Props = PageProps<"/admin/occasions/[id]/packages/[packageId]/edit">;

export default function EditPackagePage({ params }: Props) {
  return (
    <Suspense fallback={<FormSkeleton />}>
      <EditPackage params={params} />
    </Suspense>
  );
}

async function EditPackage({ params }: Pick<Props, "params">) {
  const admin = await requireAdmin();
  const { id, packageId } = await params;
  const [pack, products] = await Promise.all([getPackageById(admin, id, packageId), listProducts(admin)]);
  if (!pack) notFound();

  return (
    <>
      <OccasionPageHeader
        title={pack.name}
        subtitle={pack.code}
        back={{ href: `/admin/occasions/${id}/edit`, label: "Back to occasion" }}
      />
      {/* Next.js keeps the last visited pages mounted; the key resets the form after each save. */}
      <PackageForm
        key={pack.updated_at}
        occasionId={id}
        pack={pack}
        products={products.map(({ id, name, code }) => ({ id, name, code }))}
      />
    </>
  );
}
