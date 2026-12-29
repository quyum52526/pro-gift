import { formatBDT } from "@/lib/utils";
import type { Product } from "@/types/product";

/** Business number in international format, digits only (e.g. 8801XXXXXXXXX). */
export const WHATSAPP_NUMBER = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "8801962434901").replace(
  /\D/g,
  "",
);

export interface InquiryOptions {
  quantity?: number;
  /** Absolute product URL, so the sales team can open the exact item. */
  productUrl?: string;
  /** The customer has previewed their logo and will send the file. */
  withLogo?: boolean;
}

export function buildInquiryMessage(
  product: Pick<Product, "name" | "code">,
  { quantity, productUrl, withLogo }: InquiryOptions = {},
): string {
  const lines = [
    "Hello Pro Gift! I'd like a quote for this product:",
    "",
    `Product: ${product.name}`,
    `Code: ${product.code}`,
  ];
  if (quantity) lines.push(`Quantity: ${quantity} pcs`);
  if (withLogo) lines.push("Branding: I'll share my logo file for a mockup.");
  if (productUrl) lines.push(`Link: ${productUrl}`);
  lines.push("", "Please share pricing and delivery time. Thank you!");
  return lines.join("\n");
}

/** General inquiry link for places without a specific product (header, footer). */
export function buildGeneralWhatsAppUrl(): string {
  const text = encodeURIComponent(
    "Hello Pro Gift! I'm looking for corporate gifts. Could you help me with options and pricing?",
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

/** Quote request from a category page. */
export function buildCategoryWhatsAppUrl(categoryName: string): string {
  const text = encodeURIComponent(
    `Hello Pro Gift! I'm looking for ${categoryName} corporate gifts with our logo. Could you share options and a quote?`,
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

/** Short one-line inquiry used by catalogue cards and the quick view. */
export function buildQuickInquiryUrl(product: Pick<Product, "name" | "code">): string {
  const text = encodeURIComponent(
    `Hi, I am interested in ${product.name} (Code: ${product.code}). Please share the quotation.`,
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

/** Inquiry from an occasion page, e.g. Eid Gifts. */
export function buildOccasionWhatsAppUrl(occasionName: string): string {
  const text = encodeURIComponent(
    `Hello Pro Gift! I'm looking for ${occasionName}. Could you help me with options and pricing?`,
  );
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

/** Inquiry for one occasion package, with its code prefilled. */
export function buildPackageWhatsAppUrl(
  pack: { name: string; code: string; audience: "personal" | "corporate" },
  occasionName: string,
): string {
  const lines = [
    "Hello Pro Gift! I'm interested in this package:",
    "",
    `Package: ${pack.name}`,
    `Code: ${pack.code}`,
    `Occasion: ${occasionName}`,
    `Order type: ${pack.audience === "corporate" ? "Corporate" : "Personal"}`,
  ];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

/** Inquiry for one product from an occasion page. */
export function buildOccasionProductWhatsAppUrl(
  product: Pick<Product, "name" | "code">,
  occasionName: string,
  audience: "personal" | "corporate",
): string {
  const lines = [
    "Hello Pro Gift! I'm interested in this product:",
    "",
    `Product: ${product.name}`,
    `Code: ${product.code}`,
    `Occasion: ${occasionName}`,
    `Order type: ${audience === "corporate" ? "Corporate" : "Personal"}`,
    "",
    audience === "corporate" ? "Please share the bulk price." : "Please share the 1-piece price.",
  ];
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export interface GiftBoxOrder {
  boxName: string;
  boxPrice: number;
  lines: { name: string; code: string; quantity: number; unitPrice: number; total: number }[];
  total: number;
  withLogo: boolean;
  logoFileName?: string;
  /** Page showing this exact box, so the sales team can review it in one click. */
  viewUrl?: string;
}

/** Full custom gift box configuration, sent from the builder and the gift box checkout. */
export function buildGiftBoxWhatsAppUrl(order: GiftBoxOrder): string {
  const lines = [
    "Hello Pro Gift! I'd like a quote for this custom gift box:",
    "",
    `Box: ${order.boxName} (${formatBDT(order.boxPrice)})`,
    "",
    "Items:",
    ...order.lines.map(
      (line) =>
        `- ${line.name} (SKU: ${line.code}): ${line.quantity} x from ${formatBDT(line.unitPrice)} = from ${formatBDT(line.total)}`,
    ),
    "",
    `Estimated total: from ${formatBDT(order.total)}`,
  ];
  lines.push(
    "",
    order.withLogo
      ? `Branding: logo added in the preview${order.logoFileName ? ` (${order.logoFileName})` : ""}. I'll attach the logo file in this chat.`
      : "Branding: I'll attach my logo file in this chat if I want it printed.",
  );
  if (order.viewUrl) lines.push("", `View this box: ${order.viewUrl}`);
  lines.push("", "Please confirm pricing and delivery time. Thank you!");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export interface CorporateInquiryDetails {
  companyName: string;
  contactPerson: string;
  phone: string;
  deliveryArea: string;
  categories: string[];
  quantity: string;
  budgetPerUnit?: string;
  sourcePath?: string;
}

/** Formatted corporate gift inquiry from the blog quote form. */
export function buildCorporateInquiryWhatsAppUrl(details: CorporateInquiryDetails): string {
  const lines = [
    "Hello Pro Gift! I'd like a corporate gift quote:",
    "",
    `Company: ${details.companyName}`,
    `Contact: ${details.contactPerson}`,
    `Phone / WhatsApp: ${details.phone}`,
    `Delivery Area (Chattogram): ${details.deliveryArea}`,
    `Gift Categories: ${details.categories.join(", ")}`,
    `Estimated Quantity: ${details.quantity}`,
  ];
  if (details.budgetPerUnit?.trim()) {
    lines.push(`Budget per Unit (BDT): ${details.budgetPerUnit.trim()}`);
  }
  if (details.sourcePath) {
    lines.push(`Page: ${details.sourcePath}`);
  }
  lines.push("", "Please share options, sample availability, and a quotation. Thank you!");
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join("\n"))}`;
}

export function buildWhatsAppUrl(
  product: Pick<Product, "name" | "code">,
  options?: InquiryOptions,
): string {
  const text = encodeURIComponent(buildInquiryMessage(product, options));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}
