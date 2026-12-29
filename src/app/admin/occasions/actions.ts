"use server";

import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";

import { OCCASIONS_CACHE_TAG } from "@/data/occasions";
import { getAdminSession, type AdminSession } from "@/lib/admin/auth";
import type { ActionState } from "@/lib/admin/form-state";
import { isUuid, parseOccasionForm, parsePackageForm } from "@/lib/admin/occasion-input";
import type { OccasionImage } from "@/lib/occasions/types";
import { PRODUCT_IMAGES_BUCKET } from "@/lib/supabase/config";

const NOT_AUTHORISED: ActionState = {
  status: "error",
  message: "Your session has expired or you're not an admin. Sign in again.",
};

const UNIQUE_FIELDS: [constraint: string, field: string, message: string][] = [
  ["occasions_slug_key", "slug", "Another occasion already uses this URL."],
  ["occasions_name_key", "name", "Another occasion already uses this name."],
  ["occasions_title_key", "title", "Another occasion already uses this title."],
  ["occasions_meta_description_key", "meta_description", "Another occasion already uses this meta description."],
  ["packages_code_key", "code", "Another package already uses this code."],
];

function saveError(error: { code?: string; message: string }): ActionState {
  const match = error.code === "23505" && UNIQUE_FIELDS.find(([constraint]) => error.message.includes(constraint));
  if (match) {
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors: { [match[1]]: match[2] } };
  }
  return { status: "error", message: error.message };
}

/** Refreshes the storefront (pages, header, footer, sitemap) and the admin list after a write. */
function refreshOccasions() {
  updateTag(OCCASIONS_CACHE_TAG);
  revalidatePath("/admin/occasions", "layout");
}

/** Deletes the previous image once a saved row no longer uses it. Best effort. */
async function removeReplacedImage(admin: AdminSession, before: OccasionImage | null, after: OccasionImage | null) {
  if (before?.path && before.path !== after?.path) {
    await admin.supabase.storage.from(PRODUCT_IMAGES_BUCKET).remove([before.path]);
  }
}

export async function saveOccasion(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await getAdminSession();
  if (!admin) return NOT_AUTHORISED;

  const rawId = formData.get("id");
  const id = isUuid(rawId) ? rawId : null;
  if (rawId && !id) return { status: "error", message: "Missing occasion." };

  const parsed = parseOccasionForm(formData, id === null);
  if (!parsed.ok) {
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
  }

  let before: OccasionImage | null = null;
  if (id) {
    const { data } = await admin.supabase
      .from("occasions")
      .select("hero_image")
      .eq("id", id)
      .maybeSingle<{ hero_image: OccasionImage | null }>();
    if (!data) return { status: "error", message: "This occasion no longer exists." };
    before = data.hero_image;
  }

  const { data: savedId, error } = await admin.supabase.rpc("pro_gift_save_occasion", {
    p_id: id,
    p_occasion: parsed.data,
    p_product_ids: parsed.productIds,
  });
  if (error) return saveError(error);

  await removeReplacedImage(admin, before, parsed.data.hero_image);
  refreshOccasions();
  // A new occasion goes straight to its own page, where packages are added.
  redirect(id ? `/admin/occasions?saved=${encodeURIComponent(parsed.data.name)}` : `/admin/occasions/${savedId}/edit`);
}

export async function savePackage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const admin = await getAdminSession();
  if (!admin) return NOT_AUTHORISED;

  const occasionId = formData.get("occasion_id");
  const rawId = formData.get("id");
  const id = isUuid(rawId) ? rawId : null;
  if (!isUuid(occasionId) || (rawId && !id)) return { status: "error", message: "Missing package." };

  const parsed = parsePackageForm(formData);
  if (!parsed.ok) {
    return { status: "error", message: "Please fix the highlighted fields.", fieldErrors: parsed.fieldErrors };
  }

  let before: OccasionImage | null = null;
  if (id) {
    const { data } = await admin.supabase
      .from("packages")
      .select("image")
      .eq("id", id)
      .maybeSingle<{ image: OccasionImage | null }>();
    if (!data) return { status: "error", message: "This package no longer exists." };
    before = data.image;
  }

  const { error } = await admin.supabase.rpc("pro_gift_save_package", {
    p_id: id,
    p_occasion_id: occasionId,
    p_package: parsed.data,
    p_items: parsed.items,
  });
  if (error) return saveError(error);

  await removeReplacedImage(admin, before, parsed.data.image);
  refreshOccasions();
  redirect(`/admin/occasions/${occasionId}/edit#packages`);
}

async function setPublished(table: "occasions" | "packages", formData: FormData): Promise<void> {
  const admin = await getAdminSession();
  const id = formData.get("id");
  if (!admin || !isUuid(id)) return;

  const { error } = await admin.supabase
    .from(table)
    .update({ published: formData.get("published") === "true" })
    .eq("id", id);
  if (error) console.error(`[admin] Couldn't publish in ${table}:`, error.message);
  refreshOccasions();
}

export async function setOccasionPublished(formData: FormData): Promise<void> {
  await setPublished("occasions", formData);
}

export async function setPackagePublished(formData: FormData): Promise<void> {
  await setPublished("packages", formData);
}
