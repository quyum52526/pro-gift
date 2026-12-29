"use client";

import * as React from "react";
import Link from "next/link";
import { Loader2, Plus, X } from "lucide-react";

import { savePackage } from "@/app/admin/occasions/actions";
import { Button } from "@/components/ui/button";
import { IDLE_STATE } from "@/lib/admin/form-state";
import { CORPORATE_MIN_BOXES } from "@/lib/occasions/terms";
import { AUDIENCES, type Audience, type PackageItemRow, type PackageRow } from "@/lib/occasions/types";
import { Field, FormSection, controlClass, errorProps } from "./field";
import { ImageUploader } from "./image-uploader";
import type { ProductOption } from "./occasion-form";

interface PackageFormProps {
  occasionId: string;
  products: ProductOption[];
  /** Omit to create a new package. */
  pack?: PackageRow;
}

export function PackageForm({ occasionId, products, pack }: PackageFormProps) {
  const [state, formAction, pending] = React.useActionState(savePackage, IDLE_STATE);
  const [uploading, setUploading] = React.useState(false);
  const [audience, setAudience] = React.useState<Audience>(pack?.audience ?? "personal");
  const errors = state.fieldErrors ?? {};

  // startTransition instead of the `action` prop keeps typed values after a validation error.
  const onSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    React.startTransition(() => formAction(formData));
  };

  const numberField = (name: string, label: string, value: number | null | undefined, min = 0) => (
    <Field label={label} htmlFor={name} error={errors[name]}>
      <input
        id={name}
        name={name}
        type="number"
        inputMode="numeric"
        min={min}
        step={1}
        defaultValue={value ?? ""}
        className={controlClass}
        {...errorProps(name, errors[name])}
      />
    </Field>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="occasion_id" value={occasionId} />
      {pack && <input type="hidden" name="id" value={pack.id} />}
      {state.status === "error" && state.message && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
          {state.message}
        </p>
      )}

      <FormSection title="Package">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Package name" htmlFor="name" error={errors.name}>
            <input
              id="name"
              name="name"
              defaultValue={pack?.name}
              className={controlClass}
              {...errorProps("name", errors.name)}
            />
          </Field>
          <Field
            label="Package code"
            htmlFor="code"
            error={errors.code}
            hint="Shown to customers and prefilled in their WhatsApp message."
          >
            <input
              id="code"
              name="code"
              defaultValue={pack?.code}
              autoCapitalize="characters"
              className={`${controlClass} font-mono uppercase`}
              {...errorProps("code", errors.code)}
            />
          </Field>
          <Field label="For" htmlFor="audience" error={errors.audience}>
            <select
              id="audience"
              name="audience"
              value={audience}
              onChange={(event) => setAudience(event.target.value as Audience)}
              className={controlClass}
            >
              {AUDIENCES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </Field>
          {numberField("sort_order", "Sort order", pack?.sort_order ?? 0)}
        </div>
      </FormSection>

      <FormSection
        title="Price"
        description={
          audience === "corporate" ? "Price range per box in taka (৳)." : "One fixed price for the package in taka (৳)."
        }
      >
        <div className="grid gap-4 sm:grid-cols-3">
          {audience === "corporate" ? (
            <React.Fragment key="corporate">
              {numberField("price_min", "Min price (৳)", pack?.price_min)}
              {numberField("price_max", "Max price (৳)", pack?.price_max)}
              {numberField(
                "min_quantity",
                "Minimum boxes",
                pack?.audience === "corporate" ? pack.min_quantity : CORPORATE_MIN_BOXES,
                1,
              )}
            </React.Fragment>
          ) : (
            <React.Fragment key="personal">{numberField("fixed_price", "Fixed price (৳)", pack?.fixed_price)}</React.Fragment>
          )}
        </div>
      </FormSection>

      <FormSection
        title="What's included"
        description="Choose a catalogue product, or free text for things like dates, chocolates or a greeting card."
      >
        {errors.items && (
          <p role="alert" className="mb-3 text-xs text-red-700">
            {errors.items}
          </p>
        )}
        <ItemRows initial={pack?.items ?? []} products={products} />
      </FormSection>

      <FormSection title="Photo" description="Optional. Without one, the card shows the occasion's icon.">
        {errors.image && <p className="mb-3 text-xs text-red-700">{errors.image}</p>}
        <ImageUploader
          name="image"
          initial={pack?.image ? [pack.image] : []}
          onBusyChange={setUploading}
          invalid={Boolean(errors.image)}
          maxImages={1}
        />
      </FormSection>

      <label className="flex cursor-pointer items-center gap-3 rounded-xl border bg-surface p-5 text-sm font-medium text-ink">
        <input
          type="checkbox"
          name="published"
          defaultChecked={pack?.published ?? false}
          className="h-4 w-4 accent-teal"
        />
        Published (shows once its occasion is published too)
      </label>

      <div className="sticky bottom-0 -mx-4 flex items-center justify-end gap-3 border-t bg-surface/95 px-4 py-3 backdrop-blur md:mx-0 md:rounded-xl md:border">
        {uploading && <span className="mr-auto text-xs text-muted-foreground">Waiting for uploads to finish…</span>}
        <Button asChild variant="ghost">
          <Link href={`/admin/occasions/${occasionId}/edit`}>Cancel</Link>
        </Button>
        <Button type="submit" disabled={pending || uploading}>
          {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {pack ? "Save changes" : "Create package"}
        </Button>
      </div>
    </form>
  );
}

const FREE_TEXT = "free-text";

interface ItemDraft {
  key: string;
  /** Product id, FREE_TEXT, or "" while nothing is chosen. */
  choice: string;
  customName: string;
  quantity: string;
}

let nextKey = 0;
const newDraft = (item?: PackageItemRow): ItemDraft => ({
  key: `item-${nextKey++}`,
  choice: item ? (item.product_id ?? FREE_TEXT) : "",
  customName: item?.custom_name ?? "",
  quantity: String(item?.quantity ?? 1),
});

/** Package contents, serialised into a hidden `items` input as JSON. */
function ItemRows({ initial, products }: { initial: PackageItemRow[]; products: ProductOption[] }) {
  const [rows, setRows] = React.useState<ItemDraft[]>(() =>
    initial.length ? [...initial].sort((a, b) => a.position - b.position).map((item) => newDraft(item)) : [newDraft()],
  );
  const update = (key: string, patch: Partial<ItemDraft>) =>
    setRows((current) => current.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  const serialised = JSON.stringify(
    rows.map(({ choice, customName, quantity }) => ({
      product_id: choice && choice !== FREE_TEXT ? choice : null,
      custom_name: choice === FREE_TEXT ? customName : null,
      quantity,
    })),
  );

  return (
    <div className="flex flex-col gap-3">
      <input type="hidden" name="items" value={serialised} />
      {rows.map((row, index) => (
        <div key={row.key} className="grid grid-cols-[1fr_5rem_auto] items-start gap-2">
          <div className="grid gap-2 sm:grid-cols-2">
            <select
              aria-label={`Item ${index + 1}`}
              value={row.choice}
              onChange={(event) => update(row.key, { choice: event.target.value })}
              className={controlClass}
            >
              <option value="" disabled>
                Choose an item
              </option>
              <option value={FREE_TEXT}>Free text…</option>
              <optgroup label="Catalogue products">
                {products.map((product) => (
                  <option key={product.id} value={product.id}>
                    {product.name} ({product.code})
                  </option>
                ))}
              </optgroup>
            </select>
            {row.choice === FREE_TEXT && (
              <input
                aria-label={`Item ${index + 1} name`}
                placeholder="e.g. Greeting card"
                maxLength={120}
                value={row.customName}
                onChange={(event) => update(row.key, { customName: event.target.value })}
                className={controlClass}
              />
            )}
          </div>
          <input
            aria-label={`Item ${index + 1} quantity`}
            type="number"
            inputMode="numeric"
            min={1}
            step={1}
            value={row.quantity}
            onChange={(event) => update(row.key, { quantity: event.target.value })}
            className={controlClass}
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            onClick={() => setRows((current) => current.filter((item) => item.key !== row.key))}
            aria-label={`Remove item ${index + 1}`}
            className="h-9 w-9 text-muted-foreground hover:text-ink"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
      ))}
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => setRows((current) => [...current, newDraft()])}
        disabled={rows.length >= 30}
        className="self-start"
      >
        <Plus className="h-4 w-4" /> Add item
      </Button>
    </div>
  );
}
