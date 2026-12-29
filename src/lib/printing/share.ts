import { WHATSAPP_NUMBER } from "@/lib/whatsapp";
import { formatPriceRange } from "@/lib/utils";
import {
  activeOptions,
  canFinishBothSides,
  estimatePrice,
  getPrintSection,
  normalizeChoice,
  PRINT_SECTIONS,
  type PrintChoice,
  type SectionId,
} from "./catalog";

export const PRINT_VIEW_PATH = "/printing/view";

export const DETAIL_FIELDS = [
  "name",
  "title",
  "company",
  "tagline",
  "phone",
  "whatsapp",
  "email",
  "website",
  "facebook",
  "address",
] as const;
export type PrintDetails = Record<(typeof DETAIL_FIELDS)[number], string>;

export const EMPTY_DETAILS = Object.fromEntries(DETAIL_FIELDS.map((field) => [field, ""])) as PrintDetails;

/** Offered under every design, beside the colour picker. */
export const PAPER_COLOURS = [
  { name: "Black", value: "#161517" },
  { name: "White", value: "#faf9f6" },
  { name: "Cream", value: "#efe5d0" },
  { name: "Navy", value: "#15253f" },
  { name: "Green", value: "#0e3a32" },
  { name: "Maroon", value: "#4b1626" },
] as const;

const paperColourName = (colour: string) => PAPER_COLOURS.find(({ value }) => value === colour)?.name ?? colour;

/** Per field; keeps links short enough for WhatsApp. */
export const MAX_DETAIL_LENGTH = 90;
const MAX_ENCODED_LENGTH = 6000;
const HEX_COLOUR = /^#[0-9a-f]{6}$/i;

export interface SharedPrintDesign {
  section: SectionId;
  template: string;
  choice: PrintChoice;
  details: PrintDetails;
  brand: string | null;
  /** Picked for this design alone. */
  paper: string | null;
  /** Logo files are too large for a link, so only the name travels. */
  logoName: string | null;
}

export function encodePrintDesign(design: SharedPrintDesign): string {
  const json = JSON.stringify({
    s: design.section,
    t: design.template,
    o: design.choice.options,
    q: design.choice.quantity,
    v: design.choice.variant,
    f: design.choice.finishBothSides,
    d: DETAIL_FIELDS.map((field) => design.details[field].slice(0, MAX_DETAIL_LENGTH)),
    b: design.brand,
    c: design.paper,
    l: design.logoName?.slice(0, 80) ?? null,
  });
  const binary = Array.from(new TextEncoder().encode(json), (byte) => String.fromCharCode(byte)).join("");
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Links are user-editable: unreadable ones return null and every value is checked again. */
export function decodePrintDesign(encoded: string): SharedPrintDesign | null {
  if (!encoded || encoded.length > MAX_ENCODED_LENGTH) return null;
  try {
    const binary = atob(encoded.replace(/-/g, "+").replace(/_/g, "/"));
    const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
    const value = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(bytes)) as Record<string, unknown> | null;
    const section = PRINT_SECTIONS.find(({ id }) => id === value?.s);
    const template = section?.templates.find(({ id }) => id === value?.t);
    if (!value || !section || !template) return null;
    const texts = Array.isArray(value.d) ? value.d : [];
    return {
      section: section.id,
      template: template.id,
      choice: normalizeChoice(section, {
        options: value.o,
        quantity: value.q,
        variant: value.v,
        finishBothSides: value.f,
      }),
      details: Object.fromEntries(
        DETAIL_FIELDS.map((field, index) => {
          const text: unknown = texts[index];
          return [field, typeof text === "string" ? text.slice(0, MAX_DETAIL_LENGTH) : ""];
        }),
      ) as PrintDetails,
      brand: typeof value.b === "string" && HEX_COLOUR.test(value.b) ? value.b : null,
      paper: typeof value.c === "string" && HEX_COLOUR.test(value.c) ? value.c : null,
      logoName: typeof value.l === "string" && value.l ? value.l.slice(0, 80) : null,
    };
  } catch {
    return null;
  }
}

/** The design sits after the #, so names and phone numbers never reach server logs. */
export function buildPrintViewUrl(origin: string, design: SharedPrintDesign): string {
  return `${origin}${PRINT_VIEW_PATH}#${encodePrintDesign(design)}`;
}

/** Rows describing a design, shared by the WhatsApp message and the view page. */
export function describePrintDesign(design: SharedPrintDesign): [label: string, value: string][] {
  const section = getPrintSection(design.section);
  const { choice } = design;
  const number = section.templates.findIndex(({ id }) => id === design.template) + 1;
  const variant = section.variants?.find(({ id }) => id === choice.variant)?.label;
  const options = activeOptions(section, choice).map(({ label }) => label);
  const [low, high] = estimatePrice(section, choice, design.template);
  return [
    ["Design", `${number}. ${section.templates[number - 1].name}`],
    ...(variant ? [[section.variantLabel ?? "Type", variant] as [string, string]] : []),
    ...(design.paper ? [["Colour", paperColourName(design.paper)] as [string, string]] : []),
    ["Options", options.join(", ") || "Standard"],
    ...(canFinishBothSides(section, choice)
      ? [["Special finish on", choice.finishBothSides ? "Both sides" : "Front only"] as [string, string]]
      : []),
    ["Quantity", `${choice.quantity.toLocaleString("en-IN")} pcs`],
    ["Estimated price", formatPriceRange(low, high)],
  ];
}

export function buildPrintWhatsAppUrl(design: SharedPrintDesign, origin: string): string {
  const lines = [
    `Hello Pro Gift! I'd like to print ${getPrintSection(design.section).product}.`,
    "",
    ...(design.details.company ? [`Company: ${design.details.company}`] : []),
    ...(design.details.name ? [`Name: ${design.details.name}`] : []),
    ...describePrintDesign(design).map(([label, value]) => `${label}: ${value}`),
    design.logoName ? "Logo: I'll send the file here." : "Logo: not added yet.",
    ...(design.section === "id" ? ["Photos: I'll send the employee photos, names and ID numbers here."] : []),
    "",
    `My design: ${buildPrintViewUrl(origin, design)}`,
  ];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}
