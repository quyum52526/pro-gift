import type { Metadata } from "next";

import { PrintDesignView } from "@/components/printing/print-design-view";
import { OPEN_GRAPH_DEFAULTS, PRINT_OG_IMAGE } from "@/lib/site";

const TITLE = "Your print design | Pro Gift";
const DESCRIPTION = "Open the link to see the design, finishes, quantity and estimated price.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  robots: { index: false },
  // Shown in the WhatsApp message. The design itself sits after the #, so the picture is the same for all.
  openGraph: { ...OPEN_GRAPH_DEFAULTS, title: TITLE, description: DESCRIPTION, url: "/printing/view", images: [PRINT_OG_IMAGE] },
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
