/**
 * Decide whether a Drive-transcript callback may update an existing concept.
 * A "running" start signal must not reuse a finished design, or the current
 * review cards would flip back to generating.
 */
export function canReuseDesignConceptForCallback(
  status: string | null | undefined,
  callbackStatus: "succeeded" | "failed" | "running",
): boolean {
  const value = String(status || "")
    .trim()
    .toLowerCase();
  if (!value) return false;
  if (["rejected", "failed", "approved"].includes(value)) return false;
  if (
    callbackStatus === "running" &&
    ["ready", "awaiting_approval"].includes(value)
  ) {
    return false;
  }
  return true;
}

export function shouldIgnoreRunningDesignCallback(
  status: string | null | undefined,
): boolean {
  const value = String(status || "")
    .trim()
    .toLowerCase();
  return ["ready", "awaiting_approval", "approved"].includes(value);
}
