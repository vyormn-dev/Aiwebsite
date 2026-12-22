import { afterEach, describe, expect, it, vi } from "vitest";
import { clearSupabaseJwksCache, loadSupabaseJwks } from "./jwks";

describe("loadSupabaseJwks", () => {
  afterEach(() => {
    clearSupabaseJwksCache();
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("reuses a cached JWKS instead of fetching Auth on every session check", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ keys: [{ kid: "key-1", alg: "ES256" }] }),
    });
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadSupabaseJwks()).resolves.toEqual({
      keys: [{ kid: "key-1", alg: "ES256" }],
    });
    await expect(loadSupabaseJwks()).resolves.toEqual({
      keys: [{ kid: "key-1", alg: "ES256" }],
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
