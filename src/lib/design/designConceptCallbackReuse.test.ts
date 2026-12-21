import { describe, expect, it } from "vitest";
import {
  canReuseDesignConceptForCallback,
  pickDesignConceptForCallback,
  shouldIgnoreRunningDesignCallback,
} from "./designConceptCallbackReuse";

describe("design concept callback reuse", () => {
  it("lets a start signal reuse a generating concept", () => {
    expect(canReuseDesignConceptForCallback("generating", "running")).toBe(true);
  });

  it("does not let a start signal reuse a finished design", () => {
    expect(canReuseDesignConceptForCallback("ready", "running")).toBe(false);
    expect(canReuseDesignConceptForCallback("awaiting_approval", "running")).toBe(
      false,
    );
    expect(shouldIgnoreRunningDesignCallback("ready")).toBe(true);
  });

  it("still lets a finished callback update a ready design", () => {
    expect(canReuseDesignConceptForCallback("ready", "succeeded")).toBe(true);
    expect(canReuseDesignConceptForCallback("approved", "succeeded")).toBe(false);
  });

  it("does not let a start signal pick a finished design", () => {
    expect(
      pickDesignConceptForCallback({
        callbackStatus: "running",
        rows: [
          {
            id: "ready-old",
            status: "ready",
            created_at: "2026-12-20T10:00:00.000Z",
          },
        ],
      }),
    ).toBeNull();
  });

  it("lets a finished callback complete the generating start placeholder", () => {
    expect(
      pickDesignConceptForCallback({
        callbackStatus: "succeeded",
        forceNewVersion: true,
        contentHash: "transcript:V002:openai:cursor:1200",
        rows: [
          {
            id: "ready-old",
            status: "ready",
            content_hash: "transcript:V002:openai:cursor:1200",
            created_at: "2026-12-20T10:00:00.000Z",
          },
          {
            id: "placeholder",
            status: "generating",
            content_hash: "start-hash",
            created_at: "2026-12-21T15:00:00.000Z",
          },
        ],
      })?.id,
    ).toBe("placeholder");
  });
});
