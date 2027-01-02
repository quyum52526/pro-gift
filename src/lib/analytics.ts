/**
 * Google Analytics helpers. Page addresses lose every query value except campaign
 * tags, because /printing/view and /gift-box/view carry a customer's own details
 * in the query. Nothing typed into a form or a WhatsApp message is ever sent.
 */

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const KEPT_PARAMS = /^(utm_[a-z_]+|gclid|fbclid)$/;

/** Page address that is safe to send: no hash, campaign tags only. */
export function analyticsUrl(href: string): string {
  const url = new URL(href);
  url.hash = "";
  for (const key of [...url.searchParams.keys()]) {
    if (!KEPT_PARAMS.test(key)) url.searchParams.delete(key);
  }
  return url.toString();
}

/** Product code in a prefilled WhatsApp message: "Code: PG-MUG-101". */
export function productCodeFromWhatsApp(href: string): string | undefined {
  const text = new URL(href).searchParams.get("text") ?? "";
  return text.match(/\bCode: ([A-Z0-9-]{2,30})/i)?.[1];
}

/** Does nothing where counting is off (previews, admin, vendor, the owner's browser). */
export function trackWhatsAppClick(productCode?: string) {
  window.gtag?.("event", "whatsapp_click", productCode ? { product_code: productCode } : {});
}
