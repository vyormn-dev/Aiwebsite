import { createClient } from "@supabase/supabase-js";
import type { AppRole } from "@/types/database";

const ROLES: readonly AppRole[] = ["agency_admin", "agency_staff", "client"];

function isAppRole(value: unknown): value is AppRole {
  return typeof value === "string" && (ROLES as readonly string[]).includes(value);
}

export type AccessProfile =
  | { status: "ready"; role: AppRole }
  | { status: "inactive" }
  | { status: "missing" }
  | { status: "unavailable" };

const ACCESS_CACHE_TTL_MS = 30_000;
const accessCache = new Map<
  string,
  { expires: number; value: AccessProfile }
>();

/**
 * Role for a user id already verified with Supabase Auth.
 * Uses the service role because hosted `authenticated` may lack table GRANT
 * even when RLS policies exist, which makes the user-scoped read look like
 * "no profile" and bounces a successful sign-in away from the dashboard.
 */
export async function loadAccessProfile(userId: string): Promise<AccessProfile> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !serviceKey) {
    return { status: "unavailable" };
  }

  const supabase = createClient(url, serviceKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { data, error } = await supabase
    .from("profiles")
    .select("role,is_active")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) return { status: "unavailable" };
  if (!data || !isAppRole(data.role)) return { status: "missing" };
  if (!data.is_active) return { status: "inactive" };
  return { status: "ready", role: data.role };
}

/**
 * Short-lived role cache for request gating. Authoritative session reads still
 * call `loadAccessProfile` so login and API checks stay current.
 */
export async function loadAccessProfileCached(
  userId: string,
): Promise<AccessProfile> {
  const cached = accessCache.get(userId);
  if (cached && cached.expires > Date.now()) {
    return cached.value;
  }

  const value = await loadAccessProfile(userId);
  if (value.status !== "unavailable") {
    accessCache.set(userId, {
      expires: Date.now() + ACCESS_CACHE_TTL_MS,
      value,
    });
  }
  return value;
}

export function clearAccessProfileCache(userId?: string) {
  if (userId) {
    accessCache.delete(userId);
    return;
  }
  accessCache.clear();
}
