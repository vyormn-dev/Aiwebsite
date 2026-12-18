import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

describe("n8n callback HMAC config", () => {
  const original = {
    N8N_BASE_URL: process.env.N8N_BASE_URL,
    N8N_WEBHOOK_HMAC_SECRET: process.env.N8N_WEBHOOK_HMAC_SECRET,
  };

  afterEach(() => {
    process.env.N8N_BASE_URL = original.N8N_BASE_URL;
    process.env.N8N_WEBHOOK_HMAC_SECRET = original.N8N_WEBHOOK_HMAC_SECRET;
    vi.resetModules();
  });

  it("accepts inbound callbacks when HMAC is set and N8N_BASE_URL is missing", async () => {
    delete process.env.N8N_BASE_URL;
    process.env.N8N_WEBHOOK_HMAC_SECRET = "callback-hmac-secret-ok";
    const { isN8nConfigured, isCallbackHmacConfigured, getCallbackHmacSecret } =
      await import("./config");

    expect(isN8nConfigured()).toBe(false);
    expect(isCallbackHmacConfigured()).toBe(true);
    expect(getCallbackHmacSecret()).toBe("callback-hmac-secret-ok");
  });

  it("still requires N8N_BASE_URL for outbound n8n triggers", async () => {
    delete process.env.N8N_BASE_URL;
    process.env.N8N_WEBHOOK_HMAC_SECRET = "callback-hmac-secret-ok";
    const { getN8nConfig } = await import("./config");
    expect(() => getN8nConfig()).toThrow(/not_configured/);
  });

  it("rejects callbacks when the HMAC secret is missing", async () => {
    process.env.N8N_BASE_URL = "https://n8n.example.test";
    delete process.env.N8N_WEBHOOK_HMAC_SECRET;
    const { isCallbackHmacConfigured, getCallbackHmacSecret } = await import(
      "./config"
    );
    expect(isCallbackHmacConfigured()).toBe(false);
    expect(() => getCallbackHmacSecret()).toThrow(/HMAC/);
  });
});
