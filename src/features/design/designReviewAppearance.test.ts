import { describe, expect, it } from "vitest";
import {
  DESIGN_REVIEW_PAGE_COPY,
  approvalChipColor,
  approvalStatusLabel,
  designReviewTokens,
} from "./designReviewAppearance";

describe("designReviewAppearance", () => {
  it("keeps the Design Review page copy layman-friendly", () => {
    expect(DESIGN_REVIEW_PAGE_COPY).toContain("Review, compare, and approve");
    expect(DESIGN_REVIEW_PAGE_COPY).toContain("export it to Figma");
  });

  it("returns the light and dark Design Review tokens", () => {
    expect(designReviewTokens("light")).toMatchObject({
      pageBg: "#F5F7FB",
      card: "#FFFFFF",
      accent: "#2563EB",
      text: "#0F172A",
      muted: "#64748B",
      border: "#E2E8F0",
    });
    expect(designReviewTokens("dark")).toMatchObject({
      pageBg: "#0B1120",
      card: "#151D2E",
      accent: "#3B82F6",
      text: "#F8FAFC",
      muted: "#94A3B8",
      border: "#263247",
    });
  });

  it("formats approval labels and chip colors", () => {
    expect(approvalStatusLabel(null)).toBe("Pending");
    expect(approvalStatusLabel("awaiting_approval")).toBe("Awaiting approval");
    expect(approvalChipColor("pending")).toBe("warning");
    expect(approvalChipColor("approved")).toBe("success");
    expect(approvalChipColor("rejected")).toBe("error");
  });
});
