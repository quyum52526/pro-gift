import { WHATSAPP_NUMBER } from "./whatsapp";

/** Postal address, split the way schema.org PostalAddress wants it. */
export const SITE_ADDRESS = {
  streetAddress: "Level 7, Suite 2, A K Complex, 19 Green Road",
  addressLocality: "Dhaka",
  postalCode: "1205",
  addressCountry: "BD",
  /** Exact text shown on the site. */
  full: "Level 7, Suite 2, A K Complex, 19 Green Road, Dhanmondi, Dhaka 1205, Bangladesh",
  mapsHref: "https://www.google.com/maps?q=Pro+Gift,+19+Green+Road,+Dhaka+1205",
  mapsPlaceHref:
    "https://www.google.com/maps/place/Pro+Gift/@23.7437768,90.3848058,17z/data=!4m7!3m6!1s0x3755b9455b11261b:0xb169ca1fa87a192a!8m2!3d23.7437768!4d90.3848058!10e2!16s%2Fg%2F11_02n2ky3",
  mapsEmbed: "https://www.google.com/maps?q=Pro+Gift,+19+Green+Road,+Dhaka+1205&output=embed",
  geo: {
    latitude: 23.7437768,
    longitude: 90.3848058,
  },
} as const;

/** Verified office hours shown on the site and in Store JSON-LD openingHoursSpecification. */
export const SITE_HOURS = {
  label: "Sat–Thu: 9:00 AM – 7:00 PM · Friday: Closed",
  specification: [
    {
      "@type": "OpeningHoursSpecification",
      dayOfWeek: ["Saturday", "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday"],
      opens: "09:00",
      closes: "19:00",
    },
  ],
} as const;

/** Verified external business citations included in Store JSON-LD sameAs alongside social profiles. */
const CITATION_URLS = [
  "https://www.brownbook.net/business/56489056",
  "https://www.openstreetmap.org/node/14511505425",
] as const;

/** Official social profiles. The single source for every social link on the site and the Store JSON-LD sameAs. */
const SOCIAL_URLS = {
  facebook: "https://www.facebook.com/progiftbd",
  instagram: "https://www.instagram.com/pro_gift_bd",
  youtube: "https://www.youtube.com/@PROGIFT-bd",
  linkedin: "https://www.linkedin.com/company/pro-gift-bd",
} as const;

/** Plain WhatsApp chat link, no prefilled message. */
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

/** Icon-button rows in the footer, on /contact and in the mobile menu. WhatsApp is a chat link, so it is not in sameAs. */
export const SOCIAL_LINKS = [
  { platform: "facebook", name: "Facebook", href: SOCIAL_URLS.facebook },
  { platform: "instagram", name: "Instagram", href: SOCIAL_URLS.instagram },
  { platform: "youtube", name: "YouTube", href: SOCIAL_URLS.youtube },
  { platform: "linkedin", name: "LinkedIn", href: SOCIAL_URLS.linkedin },
  { platform: "whatsapp", name: "WhatsApp", href: WHATSAPP_URL },
] as const;

export type SocialPlatform = (typeof SOCIAL_LINKS)[number]["platform"];

/** "https://www.facebook.com/progiftbd" -> "facebook.com/progiftbd" for visible labels. */
const displayUrl = (href: string) => href.replace(/^https:\/\/(www\.)?/, "");

/** Public contact details shown in the footer and on /contact. */
export const SITE_CONTACT = {
  whatsapp: { label: `+${WHATSAPP_NUMBER}` },
  phone: { href: "tel:+8801962434901", label: "+880 1962-434901" },
  email: "info@progift.com.bd",
  website: { href: "https://www.progift.com.bd", label: "www.progift.com.bd" },
  facebook: { href: SOCIAL_URLS.facebook, label: displayUrl(SOCIAL_URLS.facebook) },
  linkedin: { href: SOCIAL_URLS.linkedin, label: displayUrl(SOCIAL_URLS.linkedin) },
  instagram: { href: SOCIAL_URLS.instagram, label: displayUrl(SOCIAL_URLS.instagram) },
  areaServed: "Bangladesh",
  /** Store JSON-LD sameAs: official social profiles and verified directory/map citations. */
  social: [...Object.values(SOCIAL_URLS), ...CITATION_URLS],
} as const;

export const SITE_NAME = "Pro Gift";

function resolveSiteUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/, "");
  if (process.env.NODE_ENV !== "production") return configured ?? "http://localhost:3000";
  // A localhost value copied from .env.example must never reach crawlers or share links.
  return configured && !configured.includes("localhost") ? configured : SITE_CONTACT.website.href;
}

/** Public site origin, without a trailing slash. */
export const SITE_URL = resolveSiteUrl();

/** Uploaded images are absolute Supabase URLs; bundled ones are site-relative. */
export function absoluteUrl(src: string): string {
  return src.startsWith("/") ? `${SITE_URL}${src}` : src;
}

/** Default social share image, 1200x630. Generated from public/pro-gift-logo.png. */
export const DEFAULT_OG_IMAGE = {
  url: "/brand/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Pro Gift – Premium Corporate Gifts in Bangladesh",
};

export const PRINT_OG_IMAGE = {
  url: "/printing/share.jpg",
  width: 1200,
  height: 630,
  alt: "Printed visiting cards from Pro Gift",
};

/** Page-level openGraph replaces the root one entirely, so pages spread these back in. */
export const OPEN_GRAPH_DEFAULTS = {
  type: "website",
  siteName: SITE_NAME,
  locale: "en_BD",
} as const;
