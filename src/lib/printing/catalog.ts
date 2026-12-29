/**
 * Everything the /printing page offers: products, designs, options and prices.
 * PRICES ARE ESTIMATES based on published Bangladeshi print prices (December 2026).
 * Replace them here once the press confirms its rates; nothing else needs to change.
 */

export type SectionId = "card" | "letterhead" | "folder" | "envelope" | "calendar" | "id";
type Range = readonly [low: number, high: number];

export interface PrintOption {
  id: string;
  label: string;
  /** One plain sentence, shown when the option is ticked. */
  help: string;
  /** Added to the base price: per lot for `lot` sections, per piece for `piece` sections. */
  price: Range;
  /** Costs more when applied to both sides of a visiting card. */
  finish?: boolean;
  /** Offered only with these variants, e.g. emboss needs paper. */
  only?: readonly string[];
  defaultOn?: boolean;
}

export interface PrintSection {
  id: SectionId;
  title: string;
  /** Singular, used in the WhatsApp message. */
  product: string;
  intro: string;
  /** `lot`: base is the price of the quantity with factor 1. `piece`: base is a unit price. */
  pricing: "lot" | "piece";
  quantities: readonly { pieces: number; factor: number }[];
  defaultQuantity: number;
  /** Name of the variant choice in messages, e.g. Material. */
  variantLabel?: string;
  variants?: readonly { id: string; label: string; base: Range; help?: string }[];
  base: Range;
  options: readonly PrintOption[];
  templates: readonly { id: string; name: string; surcharge?: number }[];
  needsName?: boolean;
}

/** Year printed on the sample calendars. */
export const CALENDAR_YEAR = 2027;

/** Special finishes on both sides of a visiting card cost this many times the front-only price. */
const BOTH_SIDES_FINISH_FACTOR = 1.6;

export const PRINT_SECTIONS: readonly PrintSection[] = [
  {
    id: "card",
    title: "Visiting cards",
    product: "visiting cards",
    intro: "Tick a finish and all six cards change. Click the card behind, or “See back”, to bring it to the top.",
    pricing: "lot",
    quantities: [
      { pieces: 500, factor: 0.7 },
      { pieces: 1000, factor: 1 },
      { pieces: 2000, factor: 1.8 },
    ],
    defaultQuantity: 1000,
    variantLabel: "Material",
    variants: [
      { id: "paper", label: "Matte paper", base: [700, 1100], help: "Soft matte art card, printed in full colour." },
      { id: "frosted", label: "Frosted plastic", base: [4800, 6000], help: "Milky see-through PVC. Light glows through it, and it does not tear or get wet." },
      { id: "clear", label: "Clear plastic", base: [4800, 6000], help: "Glass-clear PVC. Only your text and logo are printed." },
    ],
    base: [700, 1100],
    options: [
      { id: "die", label: "Die cut", help: "The card is cut to a special shape instead of a plain rectangle.", price: [500, 900] },
      { id: "emboss", label: "Emboss", help: "Your logo and company name are raised, so you can feel them.", price: [500, 900], finish: true, only: ["paper"] },
      { id: "uv", label: "Spot UV", help: "The background pattern gets a glossy coat that catches the light on the matte card.", price: [400, 700], finish: true, only: ["paper"] },
      { id: "foil", label: "Gold foil", help: "Your logo and accents are stamped in shiny metallic gold.", price: [900, 1600], finish: true, defaultOn: true },
      { id: "round", label: "Round corners", help: "All four corners are cut round.", price: [150, 300], only: ["paper"] },
      { id: "thick", label: "Thick card (350 gsm)", help: "A heavier, stiffer card. Look at the edge.", price: [200, 400], only: ["paper"] },
      { id: "both", label: "Print both sides", help: "The back is printed too. Untick it for a blank back.", price: [200, 300], defaultOn: true, only: ["paper"] },
    ],
    templates: [
      { id: "noir", name: "Noir" },
      { id: "ivory", name: "Ivory" },
      { id: "heirloom", name: "Heirloom" },
      { id: "emerald", name: "Emerald deco" },
      { id: "monolith", name: "Monolith" },
      { id: "contour", name: "Contour" },
    ],
    needsName: true,
  },
  {
    id: "letterhead",
    title: "Letterheads",
    product: "letterheads",
    intro: "A4 letterheads for quotations, invoices and official letters.",
    pricing: "lot",
    quantities: [
      { pieces: 1000, factor: 1 },
      { pieces: 2000, factor: 1.85 },
      { pieces: 5000, factor: 4.4 },
    ],
    defaultQuantity: 1000,
    base: [2200, 2800],
    options: [
      { id: "colour", label: "Full colour", help: "Printed in four colours. Untick it for one-colour printing.", price: [600, 1000], defaultOn: true },
      { id: "watermark", label: "Logo watermark", help: "A pale logo sits behind the text in the middle of the page.", price: [0, 200] },
      { id: "heavy", label: "100 gsm paper", help: "Thicker than the standard 80 gsm office paper.", price: [500, 800] },
      { id: "pad", label: "Bound as pads", help: "Glued along the top in pads of 100 sheets.", price: [400, 700] },
    ],
    templates: [
      { id: "noir", name: "Noir" },
      { id: "heirloom", name: "Heirloom" },
      { id: "contour", name: "Contour" },
    ],
  },
  {
    id: "folder",
    title: "Office file folders",
    product: "office file folders",
    intro: "Printed A4 folders, front and back, for proposals, tenders and client papers.",
    pricing: "lot",
    quantities: [
      { pieces: 500, factor: 0.72 },
      { pieces: 1000, factor: 1 },
      { pieces: 2000, factor: 1.85 },
    ],
    defaultQuantity: 1000,
    base: [15500, 18500],
    options: [
      { id: "gloss", label: "Gloss lamination", help: "A shiny protective film. Without it the folder is matte.", price: [0, 500] },
      { id: "uv", label: "Spot UV", help: "A glossy pattern that stands out on the matte cover.", price: [2500, 4000] },
      { id: "foil", label: "Gold foil", help: "Your logo and company name are stamped in metallic gold.", price: [4000, 7000] },
      { id: "emboss", label: "Emboss", help: "Your logo and company name are raised from the cover.", price: [3000, 5000] },
    ],
    templates: [
      { id: "noir", name: "Noir" },
      { id: "heirloom", name: "Heirloom" },
      { id: "emerald", name: "Emerald deco" },
    ],
  },
  {
    id: "envelope",
    title: "Envelopes",
    product: "envelopes",
    intro: "Long office envelopes that match your letterhead.",
    pricing: "lot",
    quantities: [
      { pieces: 1000, factor: 1 },
      { pieces: 2000, factor: 1.85 },
      { pieces: 5000, factor: 4.4 },
    ],
    defaultQuantity: 1000,
    base: [2200, 2800],
    options: [
      { id: "colour", label: "Full colour", help: "Printed in four colours. Untick it for one-colour printing.", price: [1500, 2200], defaultOn: true },
      { id: "flap", label: "Printed flap", help: "The flap on the back carries your colour, pattern and logo.", price: [600, 1000], defaultOn: true },
      { id: "window", label: "Address window", help: "A clear window shows the address printed on your letter.", price: [800, 1200] },
      { id: "foil", label: "Gold foil logo", help: "Your logo and company name are stamped in metallic gold.", price: [2500, 4000] },
    ],
    templates: [
      { id: "noir", name: "Noir" },
      { id: "heirloom", name: "Heirloom" },
      { id: "contour", name: "Contour" },
    ],
  },
  {
    id: "calendar",
    title: "Calendars",
    product: "calendars",
    intro: "Desk and wall calendars that keep your logo in view all year.",
    pricing: "piece",
    quantities: [
      { pieces: 100, factor: 1.15 },
      { pieces: 300, factor: 1 },
      { pieces: 500, factor: 0.92 },
    ],
    defaultQuantity: 300,
    variants: [
      { id: "desk", label: "Desk calendar", base: [110, 160] },
      { id: "wall", label: "Wall calendar", base: [90, 140] },
    ],
    base: [110, 160],
    options: [
      { id: "twelve", label: "One month per page", help: "12 pages instead of 6, so each month gets its own page.", price: [35, 55] },
      { id: "gloss", label: "Gloss lamination", help: "A shiny protective film on every page.", price: [8, 15] },
      { id: "foil", label: "Gold foil logo", help: "Your logo and company name are stamped in metallic gold.", price: [15, 25] },
    ],
    templates: [
      { id: "emerald", name: "Emerald deco" },
      { id: "heirloom", name: "Heirloom" },
      { id: "ivory", name: "Ivory" },
    ],
  },
  {
    id: "id",
    title: "ID cards and lanyards",
    product: "ID cards",
    intro: "PVC staff cards with a clip and a ribbon. We add each employee’s name and photo.",
    pricing: "piece",
    quantities: [
      { pieces: 20, factor: 1.2 },
      { pieces: 50, factor: 1 },
      { pieces: 100, factor: 0.88 },
    ],
    defaultQuantity: 50,
    base: [90, 130],
    options: [
      { id: "lanyard", label: "Printed lanyard", help: "The ribbon is printed in your brand colour. Without it you get a plain ribbon.", price: [15, 30] },
      { id: "holder", label: "Clear holder", help: "A hard clear cover protects the card.", price: [15, 30] },
      { id: "gloss", label: "Gloss UV print", help: "A shiny, scratch-resistant print surface.", price: [10, 20] },
    ],
    templates: [
      { id: "noir", name: "Noir" },
      { id: "heirloom", name: "Heirloom" },
      { id: "contour", name: "Contour" },
    ],
    needsName: true,
  },
];

export function getPrintSection(id: SectionId): PrintSection {
  return PRINT_SECTIONS.find((section) => section.id === id)!;
}

/** What the customer picked in one section. */
export interface PrintChoice {
  options: string[];
  quantity: number;
  variant: string | null;
  /** Visiting cards only: special finishes on the back as well. */
  finishBothSides: boolean;
}

export function defaultChoice(section: PrintSection): PrintChoice {
  return {
    options: section.options.filter((option) => option.defaultOn).map((option) => option.id),
    quantity: section.defaultQuantity,
    variant: section.variants?.[0].id ?? null,
    finishBothSides: false,
  };
}

/** Options that exist for the chosen variant. */
export function availableOptions(section: PrintSection, choice: PrintChoice): readonly PrintOption[] {
  return section.options.filter(({ only }) => !only || (choice.variant !== null && only.includes(choice.variant)));
}

/** Ticked options that really apply. Ticks for another material are remembered but not used. */
export function activeOptions(section: PrintSection, choice: PrintChoice): readonly PrintOption[] {
  return availableOptions(section, choice).filter((option) => choice.options.includes(option.id));
}

/** True when a finish could go on the back too: it is printed and at least one special finish is ticked. */
export function canFinishBothSides(section: PrintSection, choice: PrintChoice): boolean {
  const active = activeOptions(section, choice);
  return active.some(({ id }) => id === "both") && active.some(({ finish }) => finish);
}

const roundTo50 = (amount: number) => Math.round(amount / 50) * 50;

/** Estimated total for the whole quantity. */
export function estimatePrice(section: PrintSection, choice: PrintChoice, templateId: string): Range {
  const base = section.variants?.find((variant) => variant.id === choice.variant)?.base ?? section.base;
  const surcharge = section.templates.find((template) => template.id === templateId)?.surcharge ?? 0;
  const quantity = section.quantities.find(({ pieces }) => pieces === choice.quantity) ?? section.quantities[0];
  const onBack = choice.finishBothSides && canFinishBothSides(section, choice);

  const total = ([0, 1] as const).map((end) => {
    const extras = activeOptions(section, choice).reduce(
      (sum, option) => sum + option.price[end] * (option.finish && onBack ? BOTH_SIDES_FINISH_FACTOR : 1),
      0,
    );
    const amount = base[end] + surcharge + extras;
    return roundTo50(amount * quantity.factor * (section.pricing === "piece" ? quantity.pieces : 1));
  });
  return [total[0], total[1]];
}

/** Drops anything unknown, so an edited share link can't produce a broken page. */
export function normalizeChoice(section: PrintSection, value: Partial<Record<keyof PrintChoice, unknown>>): PrintChoice {
  const fallback = defaultChoice(section);
  const picked = Array.isArray(value.options) ? value.options : fallback.options;
  return {
    options: section.options.filter((option) => picked.includes(option.id)).map((option) => option.id),
    quantity: section.quantities.find(({ pieces }) => pieces === value.quantity)?.pieces ?? fallback.quantity,
    variant: section.variants?.find(({ id }) => id === value.variant)?.id ?? fallback.variant,
    finishBothSides: value.finishBothSides === true,
  };
}
