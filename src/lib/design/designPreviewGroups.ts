export const DESIGN_PREVIEW_UNASSIGNED_KEY = "__unassigned__";

export type DesignPreviewConcept = {
  id: string;
  client_email?: string | null;
  created_at: string;
  drive_transcript_file_id?: string | null;
  drive_transcript_file_name?: string | null;
  meeting_id?: string | null;
  status?: string | null;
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

export function pendingDesignAccountEmails(
  items: DesignPreviewConcept[],
): string[] {
  const emails = new Set<string>();
  for (const item of items) {
    if (!isPendingDesignStatus(item.status)) continue;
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
