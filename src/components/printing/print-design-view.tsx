"use client";

import * as React from "react";
import Link from "next/link";

import { getPrintSection } from "@/lib/printing/catalog";
import { decodePrintDesign, describePrintDesign, DETAIL_FIELDS } from "@/lib/printing/share";
import { PrintMockup } from "./print-mockup";

const subscribe = (notify: () => void) => {
  window.addEventListener("hashchange", notify);
  return () => window.removeEventListener("hashchange", notify);
};

const FIELD_LABELS: Record<(typeof DETAIL_FIELDS)[number], string> = {
  name: "Name",
  title: "Designation",
  company: "Company",
  tagline: "Tagline",
  phone: "Mobile",
  whatsapp: "WhatsApp",
  email: "Email",
  website: "Website",
  facebook: "Facebook",
  address: "Address",
};

/** Opens a design from a WhatsApp link. The design sits after the #, so it is only read in the browser. */
export function PrintDesignView() {
  const hash = React.useSyncExternalStore(subscribe, () => window.location.hash, () => null);
  if (hash === null) return <p className="text-muted-foreground">Loading design…</p>;

  const design = decodePrintDesign(hash.slice(1));
  if (!design) {
    return (
      <div className="py-8 text-center">
        <h1 className="text-2xl font-bold text-ink">This design link isn&apos;t valid</h1>
        <p className="mt-2 text-muted-foreground">It may be incomplete. Check that the whole link was copied.</p>
        <Link href="/printing" className="pg-btn pg-btn-teal mt-6">See print designs</Link>
      </div>
    );
  }

  const section = getPrintSection(design.section);
  const sides = design.section === "card" ? [false, true] : [false];
  const rows = [
    ...describePrintDesign(design),
    ["Brand colour", design.brand ?? "Original"],
    ["Logo", design.logoName ? `${design.logoName} (customer sends the file on WhatsApp)` : "Not added"],
    ...DETAIL_FIELDS.filter((field) => design.details[field].trim()).map((field) => [FIELD_LABELS[field], design.details[field]]),
  ];

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-ink">{section.title}</h1>
      <p className="mt-2 text-muted-foreground">{design.details.company || design.details.name || "Customer"}&apos;s design.{design.logoName && " The logo here is a placeholder until the file arrives."}</p>
      <div className={`mt-6 grid gap-5 ${sides.length > 1 ? "md:grid-cols-2" : "max-w-[720px]"}`}>
        {sides.map((flipped) => (
          <PrintMockup
            key={String(flipped)}
            section={design.section}
            template={design.template}
            choice={design.choice}
            details={design.details}
            logo={null}
            brand={design.brand}
            paper={design.paper}
            flipped={flipped}
            label={flipped ? "Back of the card" : `Front of the ${section.product}`}
            className="rounded-2xl"
          />
        ))}
      </div>
      <dl className="mt-6 max-w-[720px] divide-y rounded-2xl border bg-surface px-5 shadow-card">
        {rows.map(([label, value]) => (
          <div key={label} className="flex justify-between gap-6 py-3 text-sm">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="min-w-0 text-right font-medium break-words text-ink">{value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-3 text-xs text-muted-foreground">The price is an estimate from today&apos;s rates.</p>
    </div>
  );
}
