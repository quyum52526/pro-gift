"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

import { analyticsUrl, productCodeFromWhatsApp, trackWhatsAppClick } from "@/lib/analytics";

/**
 * Google also makes a Tag Manager container (GTM-WRFJLX6Q) for this id. Its own tag must stay ON,
 * with send_page_view=false and "Ignore duplicate instances of on-page configuration"
 * OFF. Otherwise each page is counted twice, or not at all when that tag is paused.
 */
const MEASUREMENT_ID = "G-669WH372NF";
/** Previews and local runs must not count as visits. */
const LIVE_HOSTS = ["www.progift.com.bd", "progift.com.bd"];
/** Set once the admin area is opened, so the owner's own visits are not counted. */
const OWNER_KEY = "pg-owner-browser";

const isInternal = (pathname: string) => /^\/(admin|vendor)(\/|$)/.test(pathname);

function isOwnerBrowser(pathname: string): boolean {
  try {
    // Signed-out visitors only ever reach /admin/login.
    if (pathname.startsWith("/admin") && pathname !== "/admin/login") localStorage.setItem(OWNER_KEY, "1");
    return localStorage.getItem(OWNER_KEY) === "1";
  } catch {
    return false;
  }
}

let lastPage = "";

function load(page: string): (...args: unknown[]) => void {
  if (window.gtag) return window.gtag;
  window.dataLayer = window.dataLayer ?? [];
  // Google's library reads the `arguments` object itself, so not a rest array.
  window.gtag = function gtag() {
    // eslint-disable-next-line prefer-rest-params
    window.dataLayer!.push(arguments);
  };
  // First, so events Google's library sends by itself carry the cleaned address too.
  window.gtag("set", { page_location: page });
  window.gtag("js", new Date());
  window.gtag("config", MEASUREMENT_ID, {
    send_page_view: false,
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
    page_location: page,
  });
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${MEASUREMENT_ID}`;
  document.head.appendChild(script);
  return window.gtag;
}

/** Counts visits and WhatsApp/phone clicks. Needs a <Suspense> boundary (reads the pathname). */
export function GoogleAnalytics() {
  const pathname = usePathname();

  useEffect(() => {
    if (!LIVE_HOSTS.includes(window.location.hostname)) return;
    if (isOwnerBrowser(pathname) || isInternal(pathname)) return;

    const page = analyticsUrl(window.location.href);
    const gtag = load(page);
    gtag("set", { page_location: page });
    gtag("event", "page_view", {
      page_location: page,
      page_referrer: lastPage || (document.referrer ? analyticsUrl(document.referrer) : ""),
      page_title: document.title,
    });
    lastPage = page;

    // One listener for every contact link. Bubbles after React's own handlers, so a
    // click the page cancelled (an unfinished print order) is not counted.
    function onClick(event: MouseEvent) {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const href = event.target.closest("a")?.href;
      if (href?.startsWith("https://wa.me/")) trackWhatsAppClick(productCodeFromWhatsApp(href));
      else if (href?.startsWith("tel:")) gtag("event", "phone_click");
    }
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, [pathname]);

  return null;
}
