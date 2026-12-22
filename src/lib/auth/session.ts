import "server-only";

import { cache } from "react";
import { loadAccessProfile } from "@/lib/auth/accessProfile";
import { loadSupabaseJwks } from "@/lib/auth/jwks";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import type { AppRole, Profile } from "@/types/database";

export type SessionUser = {
  id: string;
  email: string | undefined;
  profile: Profile | null;
  role: AppRole | null;
};

async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(null), ms);
    promise
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch(() => {
        clearTimeout(timer);
        resolve(null);
      });
  });
}

export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return null;
  }

  // Verify the JWT locally with the project JWKS. getUser() hits Auth on every
  // request and was stalling login while Auth returned gateway timeouts.
  const jwks = await loadSupabaseJwks();
  const claimsResult = await withTimeout(
    supabase.auth.getClaims(undefined, jwks ? { jwks } : undefined),
    5000,
  );
  const claims = claimsResult?.data?.claims;
  const userId = typeof claims?.sub === "string" ? claims.sub : null;
  if (!userId) {
    return null;
  }

  const email = typeof claims?.email === "string" ? claims.email : undefined;

  const [{ data: profile }, access] = await Promise.all([
    supabase.from("profiles").select("*").eq("user_id", userId).maybeSingle(),
    loadAccessProfile(userId),
  ]);

  const typed = profile as Profile | null;
  const role: AppRole | null =
    access.status === "ready" ? access.role : typed?.is_active ? typed.role : null;

  // Authorisation uses profiles.role — never raw_user_meta_data alone.
  return {
    id: userId,
    email: email ?? typed?.email,
    profile: typed,
    role,
  };
});
