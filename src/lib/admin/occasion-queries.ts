import "server-only";

import {
  OCCASION_SELECT,
  PACKAGE_SELECT,
  isMissingOccasionsTable,
  type OccasionRow,
  type PackageRow,
} from "@/lib/occasions/types";
import type { AdminSession } from "./auth";

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Every occasion, drafts included, or null while the occasions migration hasn't run. */
export async function listOccasions({ supabase }: AdminSession): Promise<OccasionRow[] | null> {
  const { data, error } = await supabase
    .from("occasions")
    .select(OCCASION_SELECT)
    .order("sort_order")
    .overrideTypes<OccasionRow[], { merge: false }>();
  if (error) {
    if (isMissingOccasionsTable(error)) return null;
    throw new Error(`Failed to load occasions: ${error.message}`);
  }
  return data;
}

export async function getOccasionById({ supabase }: AdminSession, id: string): Promise<OccasionRow | null> {
  if (!UUID.test(id)) return null;
  const { data, error } = await supabase
    .from("occasions")
    .select(OCCASION_SELECT)
    .eq("id", id)
    .maybeSingle<OccasionRow>();
  if (error) throw new Error(`Failed to load occasion: ${error.message}`);
  return data;
}

export async function getPackageById(
  { supabase }: AdminSession,
  occasionId: string,
  id: string,
): Promise<PackageRow | null> {
  if (!UUID.test(id) || !UUID.test(occasionId)) return null;
  const { data, error } = await supabase
    .from("packages")
    .select(PACKAGE_SELECT)
    .eq("id", id)
    .eq("occasion_id", occasionId)
    .maybeSingle<PackageRow>();
  if (error) throw new Error(`Failed to load package: ${error.message}`);
  return data;
}
