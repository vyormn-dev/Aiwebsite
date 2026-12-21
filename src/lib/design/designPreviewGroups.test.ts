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

  it("hides the loading mail after a newer finished design replaces a leftover generating row", () => {
    expect(
      pendingDesignAccountEmails([
        concept({
          id: "placeholder",
          client_email: "muhammadtaha3626@gmail.com",
          status: "generating",
          created_at: "2026-12-21T15:00:00.000Z",
          provider: "openai",
          model: "cursor-gpt",
          ai_backend: "cursor",
          drive_transcript_file_id: "transcript-live",
        }),
        concept({
          id: "ready-v2",
          client_email: "muhammadtaha3626@gmail.com",
          status: "ready",
          created_at: "2026-12-21T15:01:02.000Z",
          updated_at: "2026-12-21T15:01:02.000Z",
          provider: "openai",
          model: "cursor-gpt",
          ai_backend: "cursor",
          drive_transcript_file_id: "transcript-live",
        }),
      ]),
    ).toEqual([]);
  });

  it("hides the loading mail when a start placeholder stays generating after the rest of the run is ready", () => {
    const started = new Date(Date.now() - 20 * 60 * 1000).toISOString();
    expect(
      pendingDesignAccountEmails([
        concept({
          id: "gemini-api-placeholder",
          client_email: "muhammadtaha3626@gmail.com",
          status: "generating",
          created_at: started,
          updated_at: started,
          provider: "gemini",
          model: "gemini-3.5-flash",
          ai_backend: "api",
          summary: "Design generation started for this client mail.",
          drive_transcript_file_id: "transcript-live",
        }),
        concept({
          id: "chatgpt-ready",
          client_email: "muhammadtaha3626@gmail.com",
          status: "ready",
          created_at: new Date(Date.now() - 19 * 60 * 1000).toISOString(),
          updated_at: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
          provider: "openai",
          model: "cursor-gpt",
          ai_backend: "cursor",
          drive_transcript_file_id: "transcript-live",
        }),
      ]),
    ).toEqual([]);
  });

  it("keeps the loading mail while a new run is still generating over an older ready design", () => {
    expect(
      pendingDesignAccountEmails([
        concept({
          id: "old-ready",
          client_email: "designer.abetech@gmail.com",
          status: "ready",
          created_at: "2026-12-20T10:00:00.000Z",
          updated_at: "2026-12-20T10:00:00.000Z",
          provider: "anthropic",
          model: "cursor-claude",
          ai_backend: "cursor",
        }),
        concept({
          id: "new-run",
          client_email: "designer.abetech@gmail.com",
          status: "generating",
          created_at: "2026-12-21T15:00:00.000Z",
          provider: "anthropic",
          model: "cursor-claude",
          ai_backend: "cursor",
        }),
      ]),
    ).toEqual(["designer.abetech@gmail.com"]);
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
