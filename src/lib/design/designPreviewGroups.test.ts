import { describe, expect, it } from "vitest";
import {
  DESIGN_PREVIEW_UNASSIGNED_KEY,
  conceptsForDesignPreviewAccount,
  designPreviewAccountKey,
  listDesignPreviewAccounts,
  pendingDesignAccountEmails,
  resolveDesignPreviewAccount,
  type DesignPreviewConcept,
} from "./designPreviewGroups";

function concept(
  partial: Partial<DesignPreviewConcept> & Pick<DesignPreviewConcept, "id">,
): DesignPreviewConcept {
  return {
    created_at: "2026-12-18T10:00:00.000Z",
    client_email: "client-a@example.com",
    drive_transcript_file_id: "transcript-a",
    ...partial,
  };
}

describe("design preview mail accounts", () => {
  it("lists client mails with the latest mail first and keeps other emails out", () => {
    const items = [
      concept({
        id: "a1",
        client_email: "tahasheikh682@gmail.com",
        created_at: "2026-12-18T08:00:00.000Z",
      }),
      concept({
        id: "b1",
        client_email: "info@proweb365.com",
        created_at: "2026-12-19T08:00:00.000Z",
        drive_transcript_file_id: "transcript-b",
      }),
      concept({
        id: "b2",
        client_email: "INFO@proweb365.com",
        created_at: "2026-12-19T09:00:00.000Z",
        drive_transcript_file_id: "transcript-b",
      }),
    ];

    const accounts = listDesignPreviewAccounts(items);
    expect(accounts.map((account) => account.email)).toEqual([
      "info@proweb365.com",
      "tahasheikh682@gmail.com",
    ]);
    expect(resolveDesignPreviewAccount(items, "")).toBe("info@proweb365.com");
    expect(
      conceptsForDesignPreviewAccount(items, "info@proweb365.com").map(
        (item) => item.id,
      ),
    ).toEqual(["b1", "b2"]);
    expect(
      conceptsForDesignPreviewAccount(items, "tahasheikh682@gmail.com").every(
        (item) => item.client_email === "tahasheikh682@gmail.com",
      ),
    ).toBe(true);
  });

  it("keeps the current mail selected when it is still in the list", () => {
    const items = [
      concept({
        id: "latest",
        client_email: "info@proweb365.com",
        created_at: "2026-12-19T08:00:00.000Z",
      }),
      concept({
        id: "older",
        client_email: "mtahasheikh750@gmail.com",
        created_at: "2026-12-18T08:00:00.000Z",
      }),
    ];

    expect(resolveDesignPreviewAccount(items, "mtahasheikh750@gmail.com")).toBe(
      "mtahasheikh750@gmail.com",
    );
  });

  it("lists client mails that still have designs in progress", () => {
    expect(
      pendingDesignAccountEmails([
        concept({
          id: "ready",
          client_email: "info@proweb365.com",
          status: "ready",
        }),
        concept({
          id: "pending",
          client_email: "new-client@example.com",
          status: "generating",
        }),
      ]),
    ).toEqual(["new-client@example.com"]);
  });

  it("keeps designs with no mail account under Unassigned", () => {
    expect(designPreviewAccountKey(null)).toBe(DESIGN_PREVIEW_UNASSIGNED_KEY);
    const accounts = listDesignPreviewAccounts([
      concept({ id: "solo", client_email: null }),
    ]);
    expect(accounts).toEqual([
      expect.objectContaining({
        key: DESIGN_PREVIEW_UNASSIGNED_KEY,
        email: "Unassigned",
        designCount: 1,
      }),
    ]);
  });
});
