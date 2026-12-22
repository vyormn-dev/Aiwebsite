import { describe, expect, it } from "vitest";
import {
  dedicatedRevisionAgentLabel,
  revisionBackendForConcept,
} from "./revisionAgent";

describe("revisionBackendForConcept", () => {
  it("keeps Dedicated ChatGPT / Claude / Gemini on the personal-key agent", () => {
    expect(
      revisionBackendForConcept({
        aiBackend: "api",
        model: "gpt-4.1",
        provider: "openai",
      }),
    ).toBe("api");
    expect(
      revisionBackendForConcept({
        model: "claude-sonnet-5-5",
        provider: "anthropic",
      }),
    ).toBe("api");
    expect(
      revisionBackendForConcept({
        model: "gemini-3.5-flash",
        provider: "gemini",
      }),
    ).toBe("api");
  });

  it("keeps Grok Designs on the Cursor agent", () => {
    expect(
      revisionBackendForConcept({
        aiBackend: "cursor",
        model: "cursor-gpt",
        provider: "openai",
      }),
    ).toBe("cursor");
    expect(
      revisionBackendForConcept({
        model: "cursor-claude",
        provider: "anthropic",
      }),
    ).toBe("cursor");
  });

  it("labels the Dedicated agent that should apply the chat change", () => {
    expect(dedicatedRevisionAgentLabel("openai")).toBe("Dedicated ChatGPT");
    expect(dedicatedRevisionAgentLabel("anthropic")).toBe("Dedicated Claude");
    expect(dedicatedRevisionAgentLabel("gemini")).toBe("Dedicated Gemini");
  });
});
