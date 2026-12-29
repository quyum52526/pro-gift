"use client";

import * as React from "react";
import { ChevronDown, ImageUp, Maximize2, RefreshCw, Trash2 } from "lucide-react";

import { WhatsAppIcon } from "@/components/product/whatsapp-icon";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import {
  availableOptions,
  canFinishBothSides,
  defaultChoice,
  estimatePrice,
  PRINT_SECTIONS,
  type PrintChoice,
  type PrintSection,
  type SectionId,
} from "@/lib/printing/catalog";
import {
  buildPrintWhatsAppUrl,
  EMPTY_DETAILS,
  MAX_DETAIL_LENGTH,
  type PrintDetails,
  type SharedPrintDesign,
} from "@/lib/printing/share";
import { cn, formatPriceRange } from "@/lib/utils";
import type { PrintLogo } from "./art-kit";
import { PrintMockup } from "./print-mockup";

const LOGO_TYPES = ["image/png", "image/svg+xml", "image/jpeg", "image/webp"];
const MAX_LOGO_BYTES = 5 * 1024 * 1024;

const BRAND_COLOURS = ["#1f6f8b", "#1d3f8f", "#b3282d", "#0f6e56", "#4b3fb0", "#c2571a", "#1d1d1d"];

/** Shown on the mockups until the customer types their own, and never sent. */
const SAMPLE: PrintDetails = {
  name: "Rahim Uddin",
  title: "Managing Director",
  company: "Your Company Ltd.",
  tagline: "Quality you can trust",
  phone: "01XXX-XXXXXX",
  whatsapp: "",
  email: "info@company.com",
  website: "www.company.com",
  facebook: "",
  address: "",
};

const MORE_FIELDS: { field: keyof PrintDetails; label: string; placeholder: string; type?: string }[] = [
  { field: "phone", label: "Mobile", placeholder: "01XXX-XXXXXX", type: "tel" },
  { field: "whatsapp", label: "WhatsApp", placeholder: "01XXX-XXXXXX", type: "tel" },
  { field: "email", label: "Email", placeholder: "info@company.com", type: "email" },
  { field: "website", label: "Website", placeholder: "www.company.com" },
  { field: "facebook", label: "Facebook", placeholder: "/yourpage" },
  { field: "tagline", label: "Tagline (back of the card)", placeholder: "Quality you can trust" },
  { field: "address", label: "Address", placeholder: "Road, area, city" },
];

const inputClass =
  "mt-1 h-11 w-full rounded-lg border bg-surface px-3 text-base text-ink placeholder:text-muted-foreground/70 focus-visible:border-teal focus-visible:outline-2 focus-visible:outline-teal sm:text-sm";

const whatsappButton =
  "inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-lg bg-whatsapp px-3 text-sm font-semibold text-ink transition-colors hover:bg-whatsapp-dark hover:text-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal";

const quietButton =
  "inline-flex h-11 items-center justify-center gap-1.5 rounded-lg border bg-surface px-3 text-sm font-medium text-ink transition-colors hover:border-teal hover:text-teal focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal";

type Choices = Record<SectionId, PrintChoice>;

/** Logos with a see-through corner can be stamped in foil along their own shape. */
function readLogo(file: File): Promise<PrintLogo> {
  const url = URL.createObjectURL(file);
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = 24;
      const context = canvas.getContext("2d", { willReadFrequently: true });
      let transparent = false;
      if (context) {
        context.drawImage(image, 0, 0, 24, 24);
        transparent = [[0, 0], [23, 0], [0, 23], [23, 23]].some(([x, y]) => context.getImageData(x, y, 1, 1).data[3] < 40);
      }
      resolve({ url, fileName: file.name, transparent });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("unreadable"));
    };
    image.src = url;
  });
}

export function PrintStudio() {
  const [details, setDetails] = React.useState(EMPTY_DETAILS);
  const [logo, setLogo] = React.useState<PrintLogo | null>(null);
  const [logoError, setLogoError] = React.useState<string | null>(null);
  const [brand, setBrand] = React.useState<string | null>(null);
  const [more, setMore] = React.useState(false);
  const [sameNumber, setSameNumber] = React.useState(true);
  const [missing, setMissing] = React.useState<"company" | "name" | null>(null);
  const [choices, setChoices] = React.useState<Choices>(
    () => Object.fromEntries(PRINT_SECTIONS.map((section) => [section.id, defaultChoice(section)])) as Choices,
  );
  const fileInput = React.useRef<HTMLInputElement>(null);
  const companyInput = React.useRef<HTMLInputElement>(null);
  const nameInput = React.useRef<HTMLInputElement>(null);

  const logoUrl = logo?.url;
  React.useEffect(() => {
    if (!logoUrl) return;
    return () => URL.revokeObjectURL(logoUrl);
  }, [logoUrl]);

  const own: PrintDetails = { ...details, whatsapp: sameNumber ? details.phone : details.whatsapp };
  // Samples fill the card only until the customer adds any contact detail of their own.
  const anyContact = MORE_FIELDS.some(({ field }) => own[field].trim());
  const shown: PrintDetails = {
    ...(anyContact ? own : { ...own, phone: SAMPLE.phone, whatsapp: SAMPLE.phone, email: SAMPLE.email, website: SAMPLE.website, tagline: SAMPLE.tagline }),
    name: own.name.trim() || SAMPLE.name,
    company: own.company.trim() || SAMPLE.company,
    title: own.title.trim() || (own.name.trim() ? "" : SAMPLE.title),
  };

  const update = (field: keyof PrintDetails, value: string) => {
    setDetails((current) => ({ ...current, [field]: value }));
    if (field === missing) setMissing(null);
  };

  const pickLogo = async (file: File | undefined) => {
    if (!file) return;
    if (!LOGO_TYPES.includes(file.type)) return setLogoError("Please choose a PNG, SVG, JPG or WebP file.");
    if (file.size > MAX_LOGO_BYTES) return setLogoError("This file is larger than 5 MB.");
    try {
      setLogo(await readLogo(file));
      setLogoError(null);
    } catch {
      setLogoError("This image could not be opened. Try a PNG or JPG file.");
    }
  };

  /** False, with the empty field focused, until the section's required details are in. */
  const ready = (section: PrintSection) => {
    const empty = !own.company.trim() ? "company" : section.needsName && !own.name.trim() ? "name" : null;
    setMissing(empty);
    if (!empty) return true;
    const input = empty === "company" ? companyInput.current : nameInput.current;
    input?.scrollIntoView({ block: "center" });
    input?.focus({ preventScroll: true });
    return false;
  };

  const textField = (field: "company" | "name" | "title", label: string, placeholder: string, ref?: React.Ref<HTMLInputElement>) => (
    <label className="block text-sm font-medium text-ink">
      {label}
      <input
        ref={ref}
        value={details[field]}
        maxLength={MAX_DETAIL_LENGTH}
        placeholder={placeholder}
        onChange={(event) => update(field, event.target.value)}
        aria-invalid={missing === field || undefined}
        aria-describedby={missing === field ? `print-${field}-error` : undefined}
        className={cn(inputClass, missing === field && "border-red-600")}
      />
      {missing === field && (
        <span id={`print-${field}-error`} role="alert" className="mt-1 block text-sm font-normal text-red-700">
          {field === "company" ? "Add your company name first." : "Add the name for the card first."}
        </span>
      )}
    </label>
  );

  return (
    <>
      <section aria-labelledby="print-details" className="mt-8 rounded-2xl border bg-surface-tint p-5 sm:p-6">
        <h2 id="print-details" className="text-xl font-bold text-ink">Your details</h2>
        <p className="mt-1 text-sm text-muted-foreground">Fill these in once. Every design below updates as you type.</p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {textField("company", "Company", SAMPLE.company, companyInput)}
          {textField("name", "Name", SAMPLE.name, nameInput)}
          {textField("title", "Designation", SAMPLE.title)}
          <div className="text-sm font-medium text-ink">
            <span id="print-logo-label">Logo</span>
            <input
              ref={fileInput}
              type="file"
              accept={LOGO_TYPES.join(",")}
              className="sr-only"
              tabIndex={-1}
              aria-hidden
              onChange={(event) => {
                void pickLogo(event.target.files?.[0]);
                event.target.value = "";
              }}
            />
            <div className="mt-1 flex gap-2">
              <button type="button" onClick={() => fileInput.current?.click()} aria-describedby="print-logo-label" className={cn(quietButton, "min-w-0 flex-1")}>
                <ImageUp className="size-4 shrink-0" aria-hidden />
                <span className="truncate">{logo ? logo.fileName : "Upload logo"}</span>
              </button>
              {logo && (
                <button type="button" onClick={() => setLogo(null)} aria-label="Remove logo" className={quietButton}>
                  <Trash2 className="size-4" aria-hidden />
                </button>
              )}
            </div>
            <p className={cn("mt-1 text-xs font-normal", logoError ? "text-red-700" : "text-muted-foreground")} role={logoError ? "alert" : undefined}>
              {logoError ?? "A PNG with a clear background looks best. It stays on your device."}
            </p>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <div role="group" aria-label="Brand colour" className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-sm font-medium text-ink">Brand colour</span>
            <button type="button" aria-pressed={brand === null} onClick={() => setBrand(null)} className={cn("h-9 rounded-full border bg-surface px-3 text-sm text-ink", brand === null && "border-ink font-semibold")}>
              Original
            </button>
            {BRAND_COLOURS.map((colour) => (
              <button
                key={colour}
                type="button"
                aria-label={`Colour ${colour}`}
                aria-pressed={brand === colour}
                onClick={() => setBrand(colour)}
                style={{ backgroundColor: colour }}
                className={cn("size-9 rounded-full border-2 border-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal", brand === colour && "ring-2 ring-ink")}
              />
            ))}
            <label className="flex h-9 items-center gap-2 rounded-full border bg-surface pr-3 pl-1.5 text-sm text-ink">
              <input type="color" value={brand ?? BRAND_COLOURS[0]} onChange={(event) => setBrand(event.target.value)} className="size-6 cursor-pointer rounded-full" />
              Your own
            </label>
          </div>
          <button type="button" aria-expanded={more} aria-controls="print-more" onClick={() => setMore(!more)} className="inline-flex h-9 items-center gap-1 text-sm font-semibold text-teal hover:text-teal-dark">
            Phone, email, address and more
            <ChevronDown className={cn("size-4 transition-transform", more && "rotate-180")} aria-hidden />
          </button>
        </div>

        <div id="print-more" hidden={!more} className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {MORE_FIELDS.map(({ field, label, placeholder, type = "text" }) =>
            field === "whatsapp" ? (
              <div key={field} className="text-sm font-medium text-ink">
                <label>
                  {label}
                  <input type={type} value={sameNumber ? details.phone : details.whatsapp} disabled={sameNumber} maxLength={MAX_DETAIL_LENGTH} placeholder={placeholder} onChange={(event) => update(field, event.target.value)} className={cn(inputClass, "disabled:bg-surface-tint disabled:text-muted-foreground")} />
                </label>
                <label className="mt-1.5 flex items-center gap-2 text-xs font-normal">
                  <input type="checkbox" checked={sameNumber} onChange={(event) => setSameNumber(event.target.checked)} className="size-4 accent-teal" />
                  Same as mobile
                </label>
              </div>
            ) : (
              <label key={field} className="block text-sm font-medium text-ink">
                {label}
                <input type={type} value={details[field]} maxLength={MAX_DETAIL_LENGTH} placeholder={placeholder} onChange={(event) => update(field, event.target.value)} className={inputClass} />
              </label>
            ),
          )}
          <p className="text-xs text-muted-foreground sm:col-span-2 lg:col-span-4">All of these are optional. Only what you fill in is printed.</p>
        </div>
      </section>

      <nav aria-label="Print products" className="-mx-4 mt-6 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        <ul className="flex w-max gap-2 pb-1">
          {PRINT_SECTIONS.map((section) => (
            <li key={section.id}>
              <a href={`#${section.id}`} className="inline-flex h-10 items-center rounded-full border bg-surface px-4 text-sm font-medium whitespace-nowrap text-ink transition-colors hover:border-teal hover:text-teal">
                {section.title}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      {PRINT_SECTIONS.map((section) => (
        <StudioSection
          key={section.id}
          section={section}
          choice={choices[section.id]}
          onChoice={(choice) => setChoices((current) => ({ ...current, [section.id]: choice }))}
          shown={shown}
          own={own}
          logo={logo}
          brand={brand}
          ready={() => ready(section)}
        />
      ))}
    </>
  );
}

interface StudioSectionProps {
  section: PrintSection;
  choice: PrintChoice;
  onChoice: (choice: PrintChoice) => void;
  /** What the mockups show, samples included. */
  shown: PrintDetails;
  /** What the customer really typed. */
  own: PrintDetails;
  logo: PrintLogo | null;
  brand: string | null;
  ready: () => boolean;
}

function StudioSection({ section, choice, onChoice, shown, own, logo, brand, ready }: StudioSectionProps) {
  const [help, setHelp] = React.useState<string | null>(null);
  const [flipped, setFlipped] = React.useState<Record<string, boolean>>({});
  const [zoomed, setZoomed] = React.useState<string | null>(null);
  const isCard = section.id === "card";
  const zoomedTemplate = section.templates.find((template) => template.id === zoomed);

  const toggle = (id: string, on: boolean) => {
    onChoice({ ...choice, options: on ? [...choice.options, id] : choice.options.filter((option) => option !== id) });
    const option = section.options.find((candidate) => candidate.id === id);
    if (option) setHelp(`${option.label}: ${option.help}`);
  };

  const mockup = (templateId: string, index: number) => {
    const template = section.templates[index];
    return (
      <PrintMockup
        section={section.id}
        template={templateId}
        choice={choice}
        details={shown}
        logo={logo}
        brand={brand}
        label={`${template.name} design on ${section.product}${isCard ? (flipped[templateId] ? ", back on top" : ", front on top") : ""}`}
        flipped={flipped[templateId]}
        onFlip={isCard ? () => setFlipped((current) => ({ ...current, [templateId]: !current[templateId] })) : undefined}
      />
    );
  };

  const orderLink = (templateId: string) => {
    const design: SharedPrintDesign = { section: section.id, template: templateId, choice, details: own, brand, logoName: logo?.fileName ?? null };
    return (
      <a
        href="https://wa.me/"
        target="_blank"
        rel="noopener noreferrer"
        onClick={(event) => {
          if (!ready()) {
            event.preventDefault();
            setZoomed(null);
            return;
          }
          // Built on click, so the link always carries this site's own address.
          event.currentTarget.href = buildPrintWhatsAppUrl(design, window.location.origin);
        }}
        className={whatsappButton}
      >
        <WhatsAppIcon className="size-4.5" />
        Order on WhatsApp
      </a>
    );
  };

  const flipButton = (templateId: string) =>
    isCard && (
      <button type="button" onClick={() => setFlipped((current) => ({ ...current, [templateId]: !current[templateId] }))} className={quietButton}>
        <RefreshCw className="size-4" aria-hidden />
        {flipped[templateId] ? "See front" : "See back"}
      </button>
    );

  return (
    <section id={section.id} aria-labelledby={`${section.id}-title`} className="mt-12 md:mt-16">
      <h2 id={`${section.id}-title`} className="text-2xl font-bold text-ink">{section.title}</h2>
      <p className="mt-1 max-w-[640px] text-muted-foreground">{section.intro}</p>

      <div className="mt-5 rounded-2xl border bg-surface p-4 sm:p-5">
        <div className="flex flex-wrap items-center gap-2.5">
          {section.variants?.map((variant) => (
            <label key={variant.id} className={optionClass(choice.variant === variant.id)}>
              <input type="radio" name={`${section.id}-variant`} checked={choice.variant === variant.id} onChange={() => {
                  onChoice({ ...choice, variant: variant.id });
                  setHelp(variant.help ? `${variant.label}: ${variant.help}` : null);
                }} className="size-4 accent-teal" />
              {variant.label}
            </label>
          ))}
          {section.variants && <span aria-hidden className="mx-1 hidden h-7 w-px bg-border sm:block" />}
          {availableOptions(section, choice).map((option) => (
            <label key={option.id} className={optionClass(choice.options.includes(option.id))}>
              <input type="checkbox" checked={choice.options.includes(option.id)} onChange={(event) => toggle(option.id, event.target.checked)} className="size-4 accent-teal" />
              {option.label}
            </label>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-x-6 gap-y-3">
          <label className="flex items-center gap-2 text-sm font-medium text-ink">
            Quantity
            <select value={choice.quantity} onChange={(event) => onChoice({ ...choice, quantity: Number(event.target.value) })} className="h-10 rounded-lg border bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-teal">
              {section.quantities.map(({ pieces }) => (
                <option key={pieces} value={pieces}>{pieces.toLocaleString("en-IN")} pcs</option>
              ))}
            </select>
          </label>
          {canFinishBothSides(section, choice) && (
            <label className="flex items-center gap-2 text-sm font-medium text-ink">
              Special finish on
              <select value={choice.finishBothSides ? "both" : "front"} onChange={(event) => onChoice({ ...choice, finishBothSides: event.target.value === "both" })} className="h-10 rounded-lg border bg-surface px-3 text-sm text-ink focus-visible:outline-2 focus-visible:outline-teal">
                <option value="front">Front only</option>
                <option value="both">Both sides</option>
              </select>
            </label>
          )}
          <p aria-live="polite" className="min-w-[220px] flex-1 text-sm text-muted-foreground">{help ?? "Tick an option to see it on the designs and read what it means."}</p>
        </div>
      </div>

      <ul className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {section.templates.map((template, index) => {
          const [low, high] = estimatePrice(section, choice, template.id);
          return (
            <li key={template.id} className="flex flex-col overflow-hidden rounded-2xl border bg-surface shadow-card">
              <div className="relative">
                {mockup(template.id, index)}
                <button type="button" onClick={() => setZoomed(template.id)} aria-label={`Enlarge ${template.name}`} className="absolute top-2.5 right-2.5 flex size-10 items-center justify-center rounded-full bg-surface/90 text-ink shadow-card transition-colors hover:text-teal focus-visible:outline-2 focus-visible:outline-teal">
                  <Maximize2 className="size-4" aria-hidden />
                </button>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <h3 className="text-sm font-medium text-muted-foreground">{index + 1}. {template.name}</h3>
                  <p className="text-lg font-bold text-teal tabular-nums">{formatPriceRange(low, high)}</p>
                </div>
                <div className="mt-auto flex flex-wrap gap-2">
                  {flipButton(template.id)}
                  {orderLink(template.id)}
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      <Dialog open={zoomedTemplate !== undefined} onOpenChange={(open) => !open && setZoomed(null)}>
        <DialogContent className="gap-3 p-3 sm:max-w-4xl sm:p-4">
          {zoomedTemplate && (
            <>
              <DialogTitle className="pr-12">{zoomedTemplate.name}</DialogTitle>
              <DialogDescription className="sr-only">Larger view of this design with your details.</DialogDescription>
              <div className="overflow-hidden rounded-xl">{mockup(zoomedTemplate.id, section.templates.indexOf(zoomedTemplate))}</div>
              <div className="flex flex-wrap items-center gap-2">
                <p className="mr-auto text-lg font-bold text-teal tabular-nums">{formatPriceRange(...estimatePrice(section, choice, zoomedTemplate.id))}</p>
                {flipButton(zoomedTemplate.id)}
                {orderLink(zoomedTemplate.id)}
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </section>
  );
}

const optionClass = (on: boolean) =>
  cn(
    "inline-flex h-11 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium text-ink transition-colors hover:border-teal has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-teal",
    on ? "border-teal bg-surface-tint" : "bg-surface",
  );
