import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@supabase/supabase-js", () => ({
  createClient: vi.fn(),
}));

describe("access profile cache", () => {
  afterEach(() => {
    vi.resetModules();
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("reuses a ready role instead of querying profiles again", async () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://example.supabase.co");
    vi.stubEnv("SUPABASE_SERVICE_ROLE_KEY", "service-role");

    const maybeSingle = vi.fn().mockResolvedValue({
      data: { role: "agency_admin", is_active: true },
      error: null,
    });
    const { createClient } = await import("@supabase/supabase-js");
    vi.mocked(createClient).mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({ maybeSingle }),
        }),
      }),
    } as never);

    const { loadAccessProfileCached, clearAccessProfileCache } = await import(
      "./accessProfile"
    );
    clearAccessProfileCache();

    await expect(loadAccessProfileCached("user-1")).resolves.toEqual({
      status: "ready",
      role: "agency_admin",
    });
    await expect(loadAccessProfileCached("user-1")).resolves.toEqual({
      status: "ready",
      role: "agency_admin",
    });
    expect(maybeSingle).toHaveBeenCalledTimes(1);
  });
});
