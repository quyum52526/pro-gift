"use client";

import Link from "next/link";
import { Gift, Menu } from "lucide-react";

import { Dialog, DialogClose, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { SocialLinks } from "@/components/ui/social-links";
import { categoryHref } from "@/lib/catalog/category-filter";
import { cn } from "@/lib/utils";
import type { ProductCategory } from "@/types/product";

const PAGES: { name: string; href: string; highlight?: boolean }[] = [
  { name: "Blog", href: "/blog" },
  { name: "Contact", href: "/contact" },
  { name: "Build a Gift Box", href: "/gift-box" },
  { name: "Vendor login / enlist", href: "/vendor" },
];

/**
 * Phone/tablet menu (below md). Radix Dialog supplies aria-expanded on the trigger, Escape to close,
 * focus trapping and focus return; each link is a DialogClose so a tap closes the sheet as it navigates.
 */
export function MobileMenu({ categories, showOccasions }: { categories: ProductCategory[]; showOccasions: boolean }) {
  const pages = showOccasions ? [{ name: "Occasions", href: "/occasions", highlight: true }, ...PAGES] : PAGES;
  return (
    <Dialog>
      <DialogTrigger className="pg-btn pg-btn-line w-12 shrink-0 px-0 md:hidden" aria-label="Open menu">
        <Menu className="size-5" aria-hidden />
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="top-0 right-0 left-auto flex h-dvh max-h-dvh w-[min(340px,86vw)] translate-x-0 translate-y-0 flex-col gap-0 rounded-none rounded-l-2xl p-0 pb-[env(safe-area-inset-bottom)] starting:translate-x-full starting:scale-100 starting:opacity-100 md:hidden"
      >
        <DialogTitle className="border-b border-hairline px-6 py-5 text-xs font-semibold tracking-[0.08em] text-teal uppercase">
          Menu
        </DialogTitle>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-3 py-4">
          <ul className="flex flex-col">
            {pages.map((page) => (
              <li key={page.href}>
                <DialogClose asChild>
                  <Link
                    href={page.href}
                    className={cn(
                      "flex min-h-12 items-center gap-2 rounded-lg px-3 text-base font-semibold text-ink transition-colors",
                      page.highlight ? "mb-1 bg-gold hover:bg-ink hover:text-gold" : "hover:bg-surface-tint hover:text-teal",
                    )}
                  >
                    {page.highlight && <Gift className="size-5" aria-hidden />}
                    {page.name}
                  </Link>
                </DialogClose>
              </li>
            ))}
          </ul>
          {categories.length > 0 && (
            <>
              <h2 className="mt-5 px-3 pb-2 text-xs font-semibold tracking-[0.08em] text-teal uppercase">
                Gift categories
              </h2>
              <ul className="flex flex-col">
                {categories.map((category) => (
                  <li key={category.slug}>
                    <DialogClose asChild>
                      <Link
                        href={categoryHref(category.slug)}
                        className="flex min-h-12 items-center rounded-lg px-3 text-[15px] font-medium text-ink transition-colors hover:bg-surface-tint hover:text-teal"
                      >
                        {category.name}
                      </Link>
                    </DialogClose>
                  </li>
                ))}
              </ul>
            </>
          )}
        </nav>
        <div className="border-t border-hairline px-5 py-4">
          <SocialLinks tone="light" />
        </div>
      </DialogContent>
    </Dialog>
  );
}
