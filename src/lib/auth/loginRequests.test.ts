import { beforeEach, describe, expect, it, vi } from "vitest";
import { AppError } from "@/lib/errors";

const fromMock = vi.fn();
const createUserMock = vi.fn();
const deleteUserMock = vi.fn();

vi.mock("server-only", () => ({}));

vi.mock("@/lib/auth/accessProfile", () => ({
  clearAccessProfileCache: vi.fn(),
}));

vi.mock("@/lib/supabase/server", () => ({
  getSupabaseServiceClient: () => ({
    from: fromMock,
    auth: {
      admin: {
        createUser: createUserMock,
        deleteUser: deleteUserMock,
      },
    },
  }),
}));

import { sendLoginRequest } from "./loginRequests";

type QueryResult = { data?: unknown; error?: unknown };

function chain(result: QueryResult) {
  const api: Record<string, unknown> = {};
  const self = () => api;
  api.select = vi.fn(self);
  api.eq = vi.fn(self);
  api.in = vi.fn(self);
  api.insert = vi.fn(self);
  api.update = vi.fn(self);
  api.upsert = vi.fn(self);
  api.order = vi.fn(self);
  api.limit = vi.fn(self);
  api.is = vi.fn(self);
  api.maybeSingle = vi.fn(async () => result);
  api.single = vi.fn(async () => result);
  api.then = (onFulfilled: (value: unknown) => unknown) =>
    Promise.resolve(result).then(onFulfilled);
  return api;
}

describe("sendLoginRequest", () => {
  beforeEach(() => {
    fromMock.mockReset();
    createUserMock.mockReset();
    deleteUserMock.mockReset();
    deleteUserMock.mockResolvedValue({ error: null });
  });

  it("requires an email", async () => {
    await expect(
      sendLoginRequest({
        email: "  ",
        accountType: "staff",
        invitedBy: "admin-1",
      }),
    ).rejects.toBeInstanceOf(AppError);
  });

  it("rejects an email that already has a pending signup request", async () => {
    fromMock.mockImplementation((table: string) => {
      if (table === "signup_requests") {
        return chain({ data: { id: "req-1" }, error: null });
      }
      return chain({ data: null, error: null });
    });

    await expect(
      sendLoginRequest({
        email: "client@example.com",
        accountType: "client",
        invitedBy: "admin-1",
      }),
    ).rejects.toMatchObject({
      code: "CONFLICT",
    });
    expect(createUserMock).not.toHaveBeenCalled();
  });

  it("does not create a client when invited account creation fails", async () => {
    const clientInsert = vi.fn();
    fromMock.mockImplementation((table: string) => {
      if (table === "signup_requests" || table === "profiles") {
        return chain({ data: null, error: null });
      }
      if (table === "clients") {
        const api = chain({ data: null, error: null });
        api.insert = clientInsert.mockReturnValue(api);
        return api;
      }
      return chain({ data: null, error: null });
    });

    createUserMock.mockResolvedValue({
      data: { user: null },
      error: { message: "Could not create user" },
    });

    await expect(
      sendLoginRequest({
        email: "client@example.com",
        accountType: "client",
        invitedBy: "admin-1",
      }),
    ).rejects.toBeInstanceOf(AppError);
    expect(clientInsert).not.toHaveBeenCalled();
  });

  it("creates a staff account and returns a login link", async () => {
    fromMock.mockImplementation((table: string) => {
      if (table === "signup_requests") {
        return chain({ data: null, error: null });
      }
      if (table === "profiles") {
        return chain({ data: null, error: null });
      }
      if (table === "invitations") {
        return chain({
          data: {
            id: "inv-1",
            email: "staff@example.com",
            role: "agency_staff",
            client_id: null,
            expires_at: new Date(Date.now() + 3600_000).toISOString(),
          },
          error: null,
        });
      }
      if (table === "audit_logs") {
        return chain({ data: null, error: null });
      }
      return chain({ data: null, error: null });
    });

    createUserMock.mockResolvedValue({
      data: { user: { id: "user-staff" } },
      error: null,
    });

    const result = await sendLoginRequest({
      email: "staff@example.com",
      fullName: "Staff One",
      accountType: "staff",
      invitedBy: "admin-1",
    });

    expect(result.role).toBe("agency_staff");
    expect(result.userId).toBe("user-staff");
    expect(result.emailStatus).toBe("not_sent");
    expect(result.loginUrl).toContain("/login?setup=1");
    expect(result.loginUrl).toContain("token=");
    expect(createUserMock).toHaveBeenCalled();
  });

  it("reuses an existing client record when inviting a client", async () => {
    fromMock.mockImplementation((table: string) => {
      if (table === "signup_requests") {
        return chain({ data: null, error: null });
      }
      if (table === "profiles") {
        return chain({ data: null, error: null });
      }
      if (table === "clients") {
        return chain({ data: { id: "client-1" }, error: null });
      }
      if (table === "client_memberships") {
        return chain({ data: null, error: null });
      }
      if (table === "invitations") {
        return chain({
          data: {
            id: "inv-2",
            email: "client@example.com",
            role: "client",
            client_id: "client-1",
            expires_at: new Date(Date.now() + 3600_000).toISOString(),
          },
          error: null,
        });
      }
      return chain({ data: null, error: null });
    });

    createUserMock.mockResolvedValue({
      data: { user: { id: "user-client" } },
      error: null,
    });

    const result = await sendLoginRequest({
      email: "client@example.com",
      fullName: "Client One",
      accountType: "client",
      invitedBy: "admin-1",
    });

    expect(result.role).toBe("client");
    expect(result.clientId).toBe("client-1");
    expect(createUserMock).toHaveBeenCalled();
  });
});
