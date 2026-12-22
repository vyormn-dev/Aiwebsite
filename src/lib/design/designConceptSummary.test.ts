import { describe, expect, it } from "vitest";
import {
  DESIGN_CONCEPT_HEAVY_COLUMNS,
  DESIGN_CONCEPT_SUMMARY_SELECT,
  stripDesignConceptSummary,
} from "./designConceptSummary";

describe("design concept list summary", () => {
  it("keeps review metadata and drops preview payloads", () => {
    const summary = stripDesignConceptSummary({
      id: "concept-1",
      status: "ready",
      title: "Clinic site",
      provider: "anthropic",
      model: "cursor-claude",
      content_hash: "abc",
      prototype_html: "<html>full page</html>",
      desktop_preview_data_url: "data:image/png;base64,aaa",
      mobile_preview_data_url: "data:image/png;base64,bbb",
      design_spec: {
        phase1: {
          ai_backend: "cursor",
          production_html: "<html>production</html>",
          wordpress_package: { html: "<html>wp</html>" },
          wordpress_upload: { ok: true, status: "uploaded" },
        },
      },
    });

    expect(summary.title).toBe("Clinic site");
    expect(summary.model).toBe("cursor-claude");
    expect(summary.prototype_html).toBeNull();
    expect(summary.desktop_preview_data_url).toBeNull();
    expect(summary.production_html).toBeNull();
    expect(summary.wordpress_package).toBeNull();
    expect(summary.design_spec).toEqual({
      phase1: {
        ai_backend: "cursor",
        wordpress_upload: { ok: true, status: "uploaded" },
      },
    });
  });

  it("lists summary columns without preview HTML or image payloads", () => {
    const selected = DESIGN_CONCEPT_SUMMARY_SELECT.split(",");
    expect(selected).toContain("id");
    expect(selected).toContain("status");
    expect(selected).toContain("design_spec");
    for (const column of DESIGN_CONCEPT_HEAVY_COLUMNS) {
      expect(selected).not.toContain(column);
    }
  });
});
