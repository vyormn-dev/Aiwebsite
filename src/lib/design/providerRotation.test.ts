import { describe, expect, it } from "vitest";
import {
  designAgentHeadline,
  designProviderLabel,
  inferDesignAiBackend,
} from "./providerRotation";

describe("providerRotation client labels", () => {
  it("uses ChatGPT / Claude / Gemini names for clients", () => {
    expect(designProviderLabel("openai")).toBe("ChatGPT");
    expect(designProviderLabel("chatgpt")).toBe("ChatGPT");
    expect(designProviderLabel("anthropic")).toBe("Claude");
    expect(designProviderLabel("gemini")).toBe("Gemini");
  });

  it("builds a clear agent + model headline", () => {
    expect(
      designAgentHeadline({
        provider: "anthropic",
        model: "claude-sonnet-3-5",
      }),
    ).toEqual({
      agent: "Claude",
      model: "claude-sonnet-3-5",
      summary: "Created by Claude · claude-sonnet-3-5",
    });

    expect(
      designAgentHeadline({
        providerLabel: "GPT",
        model: "gpt-4.1",
      }).agent,
    ).toBe("ChatGPT");
  });

  it("tags personal-key Claude/ChatGPT/Gemini as api backend", () => {
    expect(
      inferDesignAiBackend({ model: "claude-sonnet-4-5", provider: "anthropic" }),
    ).toBe("api");
    expect(inferDesignAiBackend({ model: "gpt-4.1", provider: "openai" })).toBe(
      "api",
    );
    expect(
      inferDesignAiBackend({ model: "gemini-2.0-flash", provider: "gemini" }),
    ).toBe("api");
    expect(inferDesignAiBackend({ provider: "openai" })).toBe("api");
  });

  it("tags Cursor/Grok models as cursor backend", () => {
    expect(
      inferDesignAiBackend({ model: "cursor-claude", provider: "anthropic" }),
    ).toBe("cursor");
    expect(inferDesignAiBackend({ model: "cursor-agent" })).toBe("cursor");
    expect(
      inferDesignAiBackend({ aiBackend: "cursor", model: "gpt-4.1" }),
    ).toBe("cursor");
  });
});
