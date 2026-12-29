import type { Metadata } from "next";

import { PrintDesignView } from "@/components/printing/print-design-view";

export const metadata: Metadata = {
  title: "Print Design",
  robots: { index: false },
};

export default function PrintViewPage() {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1100px] px-4 pt-8 pb-16 sm:px-6">
        <PrintDesignView />
      </div>
    </main>
  );
}
