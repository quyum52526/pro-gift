"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import { saveOccasion } from "@/app/admin/occasions/actions";
import { Button } from "@/components/ui/button";
import { IDLE_STATE } from "@/lib/admin/form-state";
import { OCCASION_GROUPS, type OccasionRow } from "@/lib/occasions/types";
import { Field, FormSection, controlClass, errorProps } from "./field";
import { ImageUploader } from "./image-uploader";

/** The product fields the occasion and package forms need. */
export interface ProductOption {
  id: string;
  name: string;
  code: string;
}

interface OccasionFormProps {
  products: ProductOption[];
  /** Omit to create a new occasion. */
  occasion?: OccasionRow;
}

export function OccasionForm({ products, occasion }: OccasionFormProps) {
  const [state, formAction, pending] = React.useActionState(saveOccasion, IDLE_STATE);
  const [uploading, setUploading] = React.useState(false);
  const errors = state.fieldErrors ?? {};

  // Submitting through startTransition (not the `action` prop) skips React's
  // automatic form reset, so typed values survive a validation error.
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    React.startTransition(() => formAction(formData));
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {occasion && <input type="hidden" name="id" value={occasion.id} />}
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </p>
      )}

      <FormSection title="Page" description="What visitors and search engines see.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Name" htmlFor="name" error={errors.name} hint="The page heading, e.g. Eid Gifts.">
            <input
              id="name"
              name="name"
              defaultValue={occasion?.name}
              className={controlClass}
              {...errorProps("name", errors.name)}
            />
          </Field>
          {occasion ? (
            <Field label="URL" htmlFor="slug" hint="Stays fixed so shared links keep working.">
              <input id="slug" disabled value={occasion.slug} className={`${controlClass} font-mono`} />
            </Field>
          ) : (
            <Field label="URL" htmlFor="slug" error={errors.slug} hint="Optional; made from the name. No year.">
              <input
                id="slug"
                name="slug"
                placeholder="eid-gifts"
                className={`${controlClass} font-mono`}
                {...errorProps("slug", errors.slug)}
              />
            </Field>
          )}
          <Field label="Group" htmlFor="occasion_group" error={errors.occasion_group}>
            <select
              id="occasion_group"
              name="occasion_group"
              defaultValue={occasion?.occasion_group ?? "seasonal"}
              className={controlClass}
              {...errorProps("occasion_group", errors.occasion_group)}
            >
              {OCCASION_GROUPS.map((group) => (
                <option key={group.value} value={group.value}>
                  {group.label}
                </option>
              ))}
            </select>
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Accent colour" htmlFor="accent_colour" error={errors.accent_colour}>
              <input
                id="accent_colour"
                name="accent_colour"
                type="color"
                defaultValue={occasion?.accent_colour ?? "#1f6f8b"}
                className={`${controlClass} h-10 cursor-pointer p-1`}
              />
            </Field>
            <Field label="Sort order" htmlFor="sort_order" error={errors.sort_order}>
              <input
                id="sort_order"
                name="sort_order"
                type="number"
                min={0}
                step={1}
                defaultValue={occasion?.sort_order ?? 0}
                className={controlClass}
                {...errorProps("sort_order", errors.sort_order)}
              />
            </Field>
          </div>
          <Field
            label="SEO title"
            htmlFor="title"
            error={errors.title}
            hint="Used exactly as typed. About 60 characters or fewer."
            className="sm:col-span-2"
          >
            <input
              id="title"
              name="title"
              maxLength={120}
              defaultValue={occasion?.title}
              className={controlClass}
              {...errorProps("title", errors.title)}
            />
          </Field>
          <Field
            label="Meta description"
            htmlFor="meta_description"
            error={errors.meta_description}
            hint="About 155 characters or fewer."
            className="sm:col-span-2"
          >
            <textarea
              id="meta_description"
              name="meta_description"
              rows={2}
              maxLength={200}
              defaultValue={occasion?.meta_description}
              className={controlClass}
              {...errorProps("meta_description", errors.meta_description)}
            />
          </Field>
          <Field label="Intro" htmlFor="intro" className="sm:col-span-2">
            <textarea id="intro" name="intro" rows={3} defaultValue={occasion?.intro} className={controlClass} />
          </Field>
        </div>
      </FormSection>

      <FormSection
        title="Order-by dates"
        description="Optional. Each shows for its order type and hides the day after it passes."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Personal orders" htmlFor="personal_order_by" error={errors.personal_order_by}>
            <input
              id="personal_order_by"
              name="personal_order_by"
              type="date"
              defaultValue={occasion?.personal_order_by ?? ""}
              className={controlClass}
              {...errorProps("personal_order_by", errors.personal_order_by)}
            />
          </Field>
          <Field label="Corporate orders" htmlFor="corporate_order_by" error={errors.corporate_order_by}>
            <input
              id="corporate_order_by"
              name="corporate_order_by"
              type="date"
              defaultValue={occasion?.corporate_order_by ?? ""}
              className={controlClass}
              {...errorProps("corporate_order_by", errors.corporate_order_by)}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Hero image" description="Optional. Shown at the top of the page and when it's shared.">
        {errors.hero_image && <p className="mb-3 text-xs text-red-700">{errors.hero_image}</p>}
        <ImageUploader
          name="hero_image"
          initial={occasion?.hero_image ? [occasion.hero_image] : []}
          onBusyChange={setUploading}
          invalid={Boolean(errors.hero_image)}
          maxImages={1}
        />
      </FormSection>

      <FormSection title="Products" description="Ticked products are listed on the page.">
        {errors.product_ids && <p className="mb-3 text-xs text-red-700">{errors.product_ids}</p>}
        <ProductTicks products={products} occasion={occasion} />
      </FormSection>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border bg-surface p-5 text-sm font-medium text-ink">
        <input
          type="checkbox"
          name="published"
          defaultChecked={occasion?.published ?? false}
          className="h-4 w-4 accent-teal"
        />
        Published (visible on the site and in the sitemap)
      </label>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t bg-surface/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-xl md:border">
        {uploading && <span className="mr-auto text-xs text-muted-foreground">Waiting for uploads to finish…</span>}
        <Button asChild variant="ghost">
          <Link href="/admin/occasions">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending || uploading}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {occasion ? "Save changes" : "Create occasion"}
        </Button>
      </div>
    </form>
  );
}

function ProductTicks({ products, occasion }: OccasionFormProps) {
  const [query, setQuery] = React.useState("");
  // Already ticked products come first, in their saved order; the page lists them in this order.
  const [ordered] = React.useState(() => {
    const position = new Map(occasion?.product_occasions.map((link) => [link.product_id, link.position]));
    const rank = (product: ProductOption) => position.get(product.id) ?? Number.MAX_SAFE_INTEGER;
    return [...products].sort((a, b) => rank(a) - rank(b));
  });
  const [initial] = React.useState(() => new Set(occasion?.product_occasions.map((link) => link.product_id)));
  const needle = query.trim().toLowerCase();

  return (
    <>
      <input
        type="search"
        aria-label="Filter products"
        placeholder="Filter by name or code"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.preventDefault();
        }}
        className={controlClass}
      />
      {/* Filtered-out rows are only hidden, so their ticks are still submitted. */}
      <ul className="mt-3 grid max-h-96 gap-1 overflow-y-auto sm:grid-cols-2">
        {ordered.map((product) => (
          <li key={product.id} hidden={!`${product.name} ${product.code}`.toLowerCase().includes(needle)}>
            <label className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-ink hover:bg-surface-tint has-[:checked]:bg-surface-tint">
              <input
                type="checkbox"
                name="product_ids"
                value={product.id}
                defaultChecked={initial.has(product.id)}
                className="h-4 w-4 shrink-0 accent-teal"
              />
              <span className="min-w-0 truncate">{product.name}</span>
              <span className="ml-auto shrink-0 font-mono text-xs text-muted-foreground">{product.code}</span>
            </label>
          </li>
        ))}
      </ul>
    </>
  );
}
