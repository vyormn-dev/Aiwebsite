export const DESIGN_PREVIEW_UNASSIGNED_KEY = "__unassigned__";

export type DesignPreviewConcept = {
  id: string;
  client_email?: string | null;
  created_at: string;
  updated_at?: string | null;
  drive_transcript_file_id?: string | null;
  drive_transcript_file_name?: string | null;
  meeting_id?: string | null;
  status?: string | null;
  provider?: string | null;
  design_provider?: string | null;
  model?: string | null;
  ai_backend?: string | null;
  summary?: string | null;
  title?: string | null;
};

export type DesignPreviewAccount = {
  key: string;
  email: string;
  latestAt: string;
  designCount: number;
  batchCount: number;
};

function transcriptKey(item: DesignPreviewConcept): string {
  return (
    item.drive_transcript_file_id ||
    item.meeting_id ||
    item.drive_transcript_file_name ||
    `solo:${item.id}`
  );
}

export function designPreviewAccountKey(
  email: string | null | undefined,
): string {
  const normalized = String(email || "")
    .trim()
    .toLowerCase();
  return normalized || DESIGN_PREVIEW_UNASSIGNED_KEY;
}

export function designPreviewAccountLabel(key: string): string {
  return key === DESIGN_PREVIEW_UNASSIGNED_KEY ? "Unassigned" : key;
}

export function conceptsForDesignPreviewAccount<T extends DesignPreviewConcept>(
  items: T[],
  accountKey: string,
): T[] {
  if (!accountKey) return items;
  return items.filter(
    (item) => designPreviewAccountKey(item.client_email) === accountKey,
  );
}

export function listDesignPreviewAccounts(
  items: DesignPreviewConcept[],
): DesignPreviewAccount[] {
  const groups = new Map<string, DesignPreviewConcept[]>();
  for (const item of items) {
    const key = designPreviewAccountKey(item.client_email);
    const list = groups.get(key) ?? [];
    list.push(item);
    groups.set(key, list);
  }

  return [...groups.entries()]
    .map(([key, groupItems]) => {
      const latestAt = groupItems
        .map((item) => item.created_at)
        .sort((a, b) => (Date.parse(b) || 0) - (Date.parse(a) || 0))[0];
      const batchKeys = new Set(groupItems.map((item) => transcriptKey(item)));
      return {
        key,
        email: designPreviewAccountLabel(key),
        latestAt: latestAt || "",
        designCount: groupItems.length,
        batchCount: batchKeys.size,
      };
    })
    .sort(
      (a, b) => (Date.parse(b.latestAt) || 0) - (Date.parse(a.latestAt) || 0),
    );
}

export function isPendingDesignStatus(status: string | null | undefined) {
  const value = String(status || "")
    .trim()
    .toLowerCase();
  return value === "queued" || value === "generating" || value === "rendering";
}

export function isFinishedDesignStatus(status: string | null | undefined) {
  const value = String(status || "")
    .trim()
    .toLowerCase();
  return (
    value === "ready" || value === "awaiting_approval" || value === "approved"
  );
}

function designPreviewTime(value: string | null | undefined) {
  return Date.parse(String(value || "")) || 0;
}

function designPreviewSlotKey(item: DesignPreviewConcept): string {
  const email = designPreviewAccountKey(item.client_email);
  const transcript = transcriptKey(item);
  const provider = String(item.design_provider || item.provider || "")
    .trim()
    .toLowerCase();
  const backendRaw = String(item.ai_backend || "")
    .trim()
    .toLowerCase();
  const model = String(item.model || "")
    .trim()
    .toLowerCase();
  const backend =
    backendRaw === "cursor" || backendRaw === "api"
      ? backendRaw
      : model.startsWith("cursor-") || model === "cursor-agent"
        ? "cursor"
        : "api";
  return `${email}|${transcript}|${provider}|${backend}`;
}

function finishedDesignTime(item: DesignPreviewConcept) {
  return Math.max(
    designPreviewTime(item.created_at),
    designPreviewTime(item.updated_at),
  );
}

const STALE_START_PLACEHOLDER_MS = 15 * 60 * 1000;

export function isDesignStartPlaceholder(item: DesignPreviewConcept) {
  const text = `${item.summary || ""} ${item.title || ""}`.toLowerCase();
  return text.includes("design generation started");
}

function transcriptHasFinishedDesign(
  item: DesignPreviewConcept,
  items: DesignPreviewConcept[],
) {
  const email = designPreviewAccountKey(item.client_email);
  const transcript = transcriptKey(item);
  return items.some(
    (other) =>
      other.id !== item.id &&
      isFinishedDesignStatus(other.status) &&
      designPreviewAccountKey(other.client_email) === email &&
      transcriptKey(other) === transcript,
  );
}

/** A generating row is stale once a finished design for the same slot is newer. */
export function isActivePendingDesign(
  item: DesignPreviewConcept,
  items: DesignPreviewConcept[],
) {
  if (!isPendingDesignStatus(item.status)) return false;
  const slot = designPreviewSlotKey(item);
  const startedAt = designPreviewTime(item.created_at);
  const replaced = items.some(
    (other) =>
      other.id !== item.id &&
      isFinishedDesignStatus(other.status) &&
      designPreviewSlotKey(other) === slot &&
      finishedDesignTime(other) >= startedAt,
  );
  if (replaced) return false;
  const ageMs = Date.now() - Math.max(startedAt, designPreviewTime(item.updated_at));
  if (
    isDesignStartPlaceholder(item) &&
    transcriptHasFinishedDesign(item, items) &&
    ageMs >= STALE_START_PLACEHOLDER_MS
  ) {
    return false;
  }
  return true;
}

export function pendingDesignAccountEmails(
  items: DesignPreviewConcept[],
): string[] {
  const emails = new Set<string>();
  for (const item of items) {
    if (!isActivePendingDesign(item, items)) continue;
    emails.add(designPreviewAccountLabel(designPreviewAccountKey(item.client_email)));
  }
  return [...emails];
}

export function resolveDesignPreviewAccount(
  items: DesignPreviewConcept[],
  currentKey: string,
): string {
  const accounts = listDesignPreviewAccounts(items);
  if (currentKey && accounts.some((account) => account.key === currentKey)) {
    return currentKey;
  }
  return accounts[0]?.key ?? "";
}
