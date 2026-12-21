export const DESIGN_REVIEW_PAGE_COPY =
  "Review, compare, and approve your website designs. Preview each concept on desktop or mobile, download your preferred design, or export it to Figma.";

export function designReviewTokens(mode: "light" | "dark") {
  if (mode === "dark") {
    return {
      pageBg: "#0B1120",
      card: "#151D2E",
      accent: "#3B82F6",
      text: "#F8FAFC",
      muted: "#94A3B8",
      border: "#263247",
      headerFrom: "rgba(59, 130, 246, 0.18)",
      headerTo: "rgba(15, 23, 42, 0)",
      aiBg: "rgba(59, 130, 246, 0.12)",
      previewBg: "#0F172A",
      shadow: "0 10px 30px rgba(0, 0, 0, 0.28)",
    };
  }
  return {
    pageBg: "#F5F7FB",
    card: "#FFFFFF",
    accent: "#2563EB",
    text: "#0F172A",
    muted: "#64748B",
    border: "#E2E8F0",
    headerFrom: "rgba(37, 99, 235, 0.10)",
    headerTo: "rgba(245, 247, 251, 0)",
    aiBg: "rgba(37, 99, 235, 0.06)",
    previewBg: "#F8FAFC",
    shadow: "0 10px 28px rgba(15, 23, 42, 0.06)",
  };
}

export function approvalStatusLabel(status: string | null | undefined) {
  const value = String(status || "pending").trim();
  if (!value) return "Pending";
  return value.charAt(0).toUpperCase() + value.slice(1).replaceAll("_", " ");
}

export function approvalChipColor(
  status: string | null | undefined,
): "success" | "error" | "warning" {
  const value = String(status || "pending").trim().toLowerCase();
  if (value === "approved") return "success";
  if (value === "rejected") return "error";
  return "warning";
}
