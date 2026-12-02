"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2 } from "lucide-react";

import { saveProduct } from "@/app/admin/products/actions";
import { Button } from "@/components/ui/button";
import { IDLE_STATE } from "@/lib/admin/form-state";
import { generateProductCode } from "@/lib/catalog/product-code";
import { rowCategories, type CategoryRow, type ProductRow } from "@/lib/catalog/types";
import { Field, FormSection, controlClass, errorProps } from "./field";
import { ImageUploader } from "./image-uploader";
import { SpecRows } from "./spec-rows";

interface ProductFormProps {
  categories: CategoryRow[];
  /** Omit to create a new product. */
  product?: ProductRow;
  /** Pre-selected category for new products. */
  defaultCategoryId?: string;
  /** Codes already in use, so a generated code for a new product is unique. */
  existingCodes?: string[];
}

export function ProductForm({ categories, product, defaultCategoryId, existingCodes = [] }: ProductFormProps) {
  const [state, formAction, pending] = React.useActionState(saveProduct, IDLE_STATE);
  const [uploading, setUploading] = React.useState(false);
  const [name, setName] = React.useState(product?.name ?? "");
  const [categoryId, setCategoryId] = React.useState(product?.category_id ?? defaultCategoryId ?? "");
  // Other categories the product is also listed under. The primary is never in here.
  const [extraIds, setExtraIds] = React.useState<string[]>(() =>
    product ? rowCategories(product).map((c) => c.id).filter((id) => id !== product.category_id) : [],
  );
  // Null means the code follows the name and category. Saved products start with their
  // own code, because customers already see it and it must not change by itself.
  const [manualCode, setManualCode] = React.useState<string | null>(product?.code ?? null);
  const errors = state.fieldErrors ?? {};

  const category = categories.find((option) => option.id === categoryId);
  const code = manualCode ?? (category ? generateProductCode(category, name, existingCodes) : "");

  // Submitting through startTransition (not the `action` prop) skips React's
  // automatic form reset, so typed values survive a validation error.
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    React.startTransition(() => formAction(formData));
  };

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      {product && <input type="hidden" name="id" value={product.id} />}

      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </p>
      )}

      <FormSection title="Basics" description="How the product appears in the catalogue.">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Product name" htmlFor="name" error={errors.name} className="sm:col-span-2">
            <input
              id="name"
              name="name"
              required
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Executive Ceramic Mug"
              className={controlClass}
              {...errorProps("name", errors.name)}
            />
          </Field>
          <Field label="Main category" htmlFor="category_id" error={errors.category_id}>
            <select
              id="category_id"
              name="category_id"
              required
              value={categoryId}
              onChange={(event) => {
                const next = event.target.value;
                setCategoryId(next);
                setExtraIds((ids) => ids.filter((id) => id !== next));
              }}
              className={controlClass}
              {...errorProps("category_id", errors.category_id)}
            >
              <option value="" disabled>
                Select a category
              </option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </Field>
          <Field
            label="Product code"
            htmlFor="code"
            error={errors.code}
            hint={
              product
                ? "Shown to customers, e.g. PG-MUG-101."
                : "Filled in from the name and category. Shown to customers; you can edit it."
            }
          >
            <input
              id="code"
              name="code"
              required
              value={code}
              onChange={(event) => setManualCode(event.target.value)}
              placeholder="PG-XXX-000"
              autoCapitalize="characters"
              className={`${controlClass} font-mono uppercase`}
              {...errorProps("code", errors.code)}
            />
            {!product && manualCode !== null && (
              <button
                type="button"
                onClick={() => setManualCode(null)}
                className="self-start text-xs font-medium text-teal hover:text-teal-dark"
              >
                Use generated code
              </button>
            )}
          </Field>
          <fieldset
            className="flex flex-col gap-2 sm:col-span-2"
            aria-describedby={errors.extra_category_ids ? "extra_category_ids-error" : "extra_category_ids-hint"}
          >
            <legend className="text-sm font-medium text-ink">Also list under</legend>
            <p id="extra_category_ids-hint" className="text-xs text-muted-foreground">
              Optional. The product shows in each ticked category; the main category above sets the code and breadcrumb.
            </p>
            <div className="flex flex-wrap gap-2">
              {categories
                .filter((option) => option.id !== categoryId)
                .map((option) => {
                  const checked = extraIds.includes(option.id);
                  return (
                    <label
                      key={option.id}
                      className="flex cursor-pointer items-center gap-2 rounded-lg border bg-surface px-3 py-1.5 text-sm text-ink has-[:checked]:border-teal has-[:checked]:bg-surface-tint"
                    >
                      <input
                        type="checkbox"
                        name="extra_category_ids"
                        value={option.id}
                        checked={checked}
                        onChange={() =>
                          setExtraIds((ids) => (checked ? ids.filter((id) => id !== option.id) : [...ids, option.id]))
                        }
                        className="h-4 w-4 accent-teal"
                      />
                      {option.name}
                    </label>
                  );
                })}
            </div>
            {errors.extra_category_ids && (
              <p id="extra_category_ids-error" className="text-xs text-red-700">
                {errors.extra_category_ids}
              </p>
            )}
          </fieldset>
          <Field
            label="Short description"
            htmlFor="short_description"
            error={errors.short_description}
            hint="One line for cards and search results."
            className="sm:col-span-2"
          >
            <input
              id="short_description"
              name="short_description"
              required
              maxLength={200}
              defaultValue={product?.short_description}
              className={controlClass}
              {...errorProps("short_description", errors.short_description)}
            />
          </Field>
          <Field label="Description" htmlFor="description" error={errors.description} className="sm:col-span-2">
            <textarea
              id="description"
              name="description"
              required
              rows={5}
              defaultValue={product?.description}
              className={`${controlClass} resize-y`}
              {...errorProps("description", errors.description)}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Pricing & ordering" description="Per-piece price range in taka (৳).">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Min price (৳)" htmlFor="price_min" error={errors.price_min}>
            <input
              id="price_min"
              name="price_min"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              required
              defaultValue={product?.price_min}
              className={controlClass}
              {...errorProps("price_min", errors.price_min)}
            />
          </Field>
          <Field label="Max price (৳)" htmlFor="price_max" error={errors.price_max}>
            <input
              id="price_max"
              name="price_max"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              required
              defaultValue={product?.price_max}
              className={controlClass}
              {...errorProps("price_max", errors.price_max)}
            />
          </Field>
          <Field label="MOQ (pcs)" htmlFor="moq" error={errors.moq}>
            <input
              id="moq"
              name="moq"
              type="number"
              inputMode="numeric"
              min={1}
              step={1}
              required
              defaultValue={product?.moq ?? 1}
              className={controlClass}
              {...errorProps("moq", errors.moq)}
            />
          </Field>
          <Field label="Lead time" htmlFor="lead_time" error={errors.lead_time}>
            <input
              id="lead_time"
              name="lead_time"
              defaultValue={product?.lead_time ?? ""}
              placeholder="7–10 working days"
              className={controlClass}
            />
          </Field>
        </div>
      </FormSection>

      <FormSection title="Specifications" description="Shown as a table on the product page.">
        {errors.specs && <p className="mb-3 text-xs text-red-700">{errors.specs}</p>}
        <SpecRows name="specs" initial={product?.specs ?? []} />
        <Field
          label="Branding methods"
          htmlFor="branding_methods"
          hint="Comma-separated, e.g. Laser engraving, UV print"
          className="mt-5"
        >
          <input
            id="branding_methods"
            name="branding_methods"
            defaultValue={product?.branding_methods.join(", ")}
            className={controlClass}
          />
        </Field>
        <label className="mt-5 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="available_for_gift_box"
            defaultChecked={product?.available_for_gift_box ?? true}
            aria-describedby="available_for_gift_box-hint"
            className="mt-0.5 h-4 w-4 accent-teal"
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-ink">Available in Gift Box Builder</span>
            <span id="available_for_gift_box-hint" className="text-xs text-muted-foreground">
              Customers can add it inside a box on /gift-box. Turn off for boxes and packaging.
            </span>
          </span>
        </label>
        {/* A display flag, not a category: it never shows in the category menu. */}
        <label className="mt-4 flex cursor-pointer items-start gap-3">
          <input
            type="checkbox"
            name="show_on_chittagong"
            defaultChecked={product?.show_on_chittagong ?? false}
            aria-describedby="show_on_chittagong-hint"
            className="mt-0.5 h-4 w-4 accent-teal"
          />
          <span className="flex flex-col gap-0.5">
            <span className="text-sm font-medium text-ink">Show on Chittagong page</span>
            <span id="show_on_chittagong-hint" className="text-xs text-muted-foreground">
              Lists it under &ldquo;Popular corporate gifts in Chittagong&rdquo; on /corporate-gifts-chittagong.
            </span>
          </span>
        </label>
      </FormSection>

      <FormSection title="Media" description="Product photos and the 360° / demo video.">
        {errors.images && <p className="mb-3 text-xs text-red-700">{errors.images}</p>}
        <ImageUploader
          name="images"
          initial={product?.images ?? []}
          onBusyChange={setUploading}
          invalid={Boolean(errors.images)}
        />
        <Field
          label="Video link"
          htmlFor="video_url"
          error={errors.video_url}
          hint="YouTube link or direct .mp4 URL. Optional."
          className="mt-5"
        >
          <input
            id="video_url"
            name="video_url"
            type="url"
            defaultValue={product?.video_url ?? ""}
            placeholder="https://www.youtube.com/watch?v=…"
            className={controlClass}
            {...errorProps("video_url", errors.video_url)}
          />
        </Field>
      </FormSection>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t bg-surface/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-xl md:border">
        {uploading && <span className="mr-auto text-xs text-muted-foreground">Waiting for uploads to finish…</span>}
        <Button asChild variant="ghost">
          <Link href="/admin/products">Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending || uploading}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {product ? "Save changes" : "Create product"}
        </Button>
      </div>
    </form>
  );
}
