import { describe, expect, it } from "vitest";
import {
  canReuseDesignConceptForCallback,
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
});
