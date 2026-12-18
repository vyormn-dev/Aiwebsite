type SummaryRow = {
  design_spec: unknown;
  prototype_html?: string | null;
  desktop_preview_data_url?: string | null;
  mobile_preview_data_url?: string | null;
} & Record<string, unknown>;

const HEAVY_PHASE1_KEYS = [
  "production_html",
  "production_css",
  "production_javascript",
  "wordpress_custom_html",
  "wordpress_package",
] as const;

/** Drop preview HTML/images so Design Review can list and poll without freezing navigation. */
export function stripDesignConceptSummary<T extends SummaryRow>(
  row: T,
): T & Record<string, unknown> {
  const spec =
    row.design_spec && typeof row.design_spec === "object"
      ? { ...(row.design_spec as Record<string, unknown>) }
      : {};
  const phase1 =
    spec.phase1 && typeof spec.phase1 === "object"
      ? { ...(spec.phase1 as Record<string, unknown>) }
      : null;
  if (phase1) {
    for (const key of HEAVY_PHASE1_KEYS) {
      delete phase1[key];
    }
    spec.phase1 = phase1;
  }

  return {
    ...row,
    design_spec: spec,
    prototype_html: null,
    desktop_preview_data_url: null,
    mobile_preview_data_url: null,
    production_html: null,
    production_css: null,
    production_javascript: null,
    wordpress_custom_html: null,
    wordpress_package: null,
  };
}
