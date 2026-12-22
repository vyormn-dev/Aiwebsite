type Jwk = {
  kty: string;
  key_ops: string[];
  alg?: string;
  kid?: string;
  [key: string]: unknown;
};

type Jwks = { keys: Jwk[] };

const JWKS_TTL_MS = 10 * 60 * 1000;
const JWKS_FETCH_TIMEOUT_MS = 4000;

let cached: { value: Jwks; expires: number } | null = null;

export function clearSupabaseJwksCache() {
  cached = null;
}

/** Cached Auth JWKS so session checks can verify ES256 tokens without calling getUser(). */
export async function loadSupabaseJwks(): Promise<Jwks | null> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anon = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!url || !anon) return null;

  if (cached && cached.expires > Date.now()) {
    return cached.value;
  }

  try {
    const response = await fetch(`${url}/auth/v1/.well-known/jwks.json`, {
      headers: { apikey: anon },
      signal: AbortSignal.timeout(JWKS_FETCH_TIMEOUT_MS),
    });
    if (!response.ok) {
      return cached?.value ?? null;
    }
    const body = (await response.json()) as { keys?: unknown };
    if (!Array.isArray(body.keys) || body.keys.length === 0) {
      return cached?.value ?? null;
    }
    const value = { keys: body.keys as Jwk[] };
    cached = { value, expires: Date.now() + JWKS_TTL_MS };
    return value;
  } catch {
    return cached?.value ?? null;
  }
}
