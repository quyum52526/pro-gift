import { Suspense } from "react";
import type { Metadata } from "next";

import { FormSkeleton } from "@/components/admin/form-page";
import { OccasionForm } from "@/components/admin/occasion-form";
import { OccasionPageHeader } from "@/components/admin/occasion-ui";
import { requireAdmin } from "@/lib/admin/auth";
import { listOccasions } from "@/lib/admin/occasion-queries";
import { listProducts } from "@/lib/admin/queries";

export const metadata: Metadata = { title: "New occasion" };

export default function NewOccasionPage() {
  return (
    <>
      <OccasionPageHeader title="New occasion" back={{ href: "/admin/occasions", label: "All occasions" }} />
      <Suspense fallback={<FormSkeleton />}>
        <NewOccasionForm />
      </Suspense>
    </>
  );
}

async function NewOccasionForm() {
  const admin = await requireAdmin();
  const [products, occasions] = await Promise.all([listProducts(admin), listOccasions(admin)]);
  return (
    // Next.js keeps the last visited pages mounted; the key resets the form after each new occasion.
    <OccasionForm
      key={occasions?.length ?? 0}
      products={products.map(({ id, name, code }) => ({ id, name, code }))}
    />
  );
}
