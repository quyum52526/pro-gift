import type { Metadata } from "next";

import { OccasionBreadcrumbs } from "@/components/occasion/breadcrumbs";
import { PrintStudio } from "@/components/printing/print-studio";
import { DEFAULT_OG_IMAGE, OPEN_GRAPH_DEFAULTS } from "@/lib/site";

const TITLE = "Office Printing in Bangladesh: Cards, Letterheads | Pro Gift";
const DESCRIPTION =
  "Put your name and logo on visiting cards, letterheads, folders, envelopes, calendars and ID cards. See the finish and price, then order on WhatsApp.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESCRIPTION,
  alternates: { canonical: "/printing" },
  openGraph: { ...OPEN_GRAPH_DEFAULTS, title: TITLE, description: DESCRIPTION, url: "/printing", images: [DEFAULT_OG_IMAGE] },
};

const STEPS = [
  { title: "Design it here", text: "Add your details, tick the finishes you want and pick a design." },
  { title: "Send it on WhatsApp", text: "Your design link and choices are already in the message. Attach your logo file." },
  { title: "Approve the proof", text: "We send a print proof and the final price. Nothing is printed before you approve." },
  { title: "We print and deliver", text: "A 50% advance starts the job. Delivery cost is confirmed in your quote." },
];

export default function PrintingPage() {
  return (
    <main className="flex-1">
      <div className="mx-auto w-full max-w-[1200px] px-4 pt-3 pb-16 sm:px-6 md:pt-4">
        <OccasionBreadcrumbs trail={[{ name: "Home", path: "/" }, { name: "Office printing", path: "/printing" }]} />
        <h1 className="mt-5 max-w-[820px] text-[clamp(26px,3.6vw,40px)] leading-[1.2] font-bold text-ink">
          Office printing with your name on it
        </h1>
        <p className="mt-3 max-w-[720px] text-base leading-7 text-muted-foreground md:text-lg md:leading-8">
          Type your company name, add your logo and see it on every item before you order.
        </p>
        <PrintStudio />
        <section aria-labelledby="print-how" className="mt-16 rounded-3xl border border-hairline bg-surface-tint p-6 sm:p-8 md:p-10">
          <h2 id="print-how" className="text-xl font-bold text-ink">How to order</h2>
          <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((step, index) => (
              <li key={step.title} className="rounded-2xl bg-surface p-5">
                <span className="flex size-8 items-center justify-center rounded-full bg-teal text-sm font-bold text-surface">{index + 1}</span>
                <h3 className="mt-3 font-semibold text-ink">{step.title}</h3>
                <p className="mt-1 text-sm leading-6 text-muted-foreground">{step.text}</p>
              </li>
            ))}
          </ol>
          <p className="mt-5 text-sm text-muted-foreground">
            Prices are estimates for printing and design. The mockups show how a finish looks; your print proof is the final reference.
          </p>
        </section>
      </div>
    </main>
  );
}
