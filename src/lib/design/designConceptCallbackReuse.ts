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

export function isGeneratingDesignConceptStatus(
  status: string | null | undefined,
): boolean {
  const value = String(status || "")
    .trim()
    .toLowerCase();
  return value === "queued" || value === "generating" || value === "rendering";
}

export type DesignConceptCallbackMatchRow = {
  id: string;
  status?: string | null;
  content_hash?: string | null;
  created_at?: string | null;
};

/**
 * Pick the concept a Drive-transcript callback should update.
 * Finished callbacks complete a generating placeholder from the start signal
 * so Design Review can stop the loading bar after the page shows the new designs.
 */
export function pickDesignConceptForCallback<
  T extends DesignConceptCallbackMatchRow,
>(input: {
  rows: T[];
  callbackStatus: "succeeded" | "failed" | "running";
  contentHash?: string | null;
  forceNewVersion?: boolean;
}): T | null {
  const rows = [...input.rows].sort(
    (a, b) =>
      (Date.parse(String(b.created_at || "")) || 0) -
      (Date.parse(String(a.created_at || "")) || 0),
  );
  const generating = rows.find(
    (row) =>
      isGeneratingDesignConceptStatus(row.status) &&
      canReuseDesignConceptForCallback(row.status, input.callbackStatus),
  );
  if (generating) return generating;

  if (input.forceNewVersion) return null;

  const hash = String(input.contentHash || "").trim();
  if (hash) {
    const byHash = rows.find(
      (row) =>
        String(row.content_hash || "") === hash &&
        canReuseDesignConceptForCallback(row.status, input.callbackStatus),
    );
    if (byHash) return byHash;
  }

  return (
    rows.find((row) =>
      canReuseDesignConceptForCallback(row.status, input.callbackStatus),
    ) ?? null
  );
}
