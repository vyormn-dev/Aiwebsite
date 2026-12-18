import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/response";
import { requireAgencySession } from "@/lib/api/agencyGuard";
import { requirePortalSession } from "@/lib/api/portalGuard";
import { getSessionUser } from "@/lib/auth/session";
import { isAgencyRole, isClientRole } from "@/lib/auth/roles";
import { listDesignConcepts } from "@/services/design/designConceptService";
import { AppError } from "@/lib/errors";

const querySchema = z.object({
  clientId: z.string().uuid().optional(),
  limit: z.coerce.number().int().min(1).max(100).optional(),
  summary: z
    .enum(["1", "true", "0", "false"])
    .optional()
    .transform((value) => value === "1" || value === "true"),
  ids: z
    .string()
    .optional()
    .transform((value) =>
      value
        ? value
            .split(",")
            .map((id) => id.trim())
            .filter(Boolean)
        : undefined,
    )
    .pipe(z.array(z.string().uuid()).max(20).optional()),
});

export async function GET(request: Request) {
  try {
    const session = await getSessionUser();
    if (!session) {
      throw new AppError("UNAUTHORIZED", "Authentication required.");
    }

    const url = new URL(request.url);
    const query = querySchema.parse({
      clientId: url.searchParams.get("clientId") ?? undefined,
      limit: url.searchParams.get("limit") ?? undefined,
      summary: url.searchParams.get("summary") ?? undefined,
      ids: url.searchParams.get("ids") ?? undefined,
    });

    const listInput = {
      clientId: query.clientId,
      limit: query.limit,
      summary: query.summary,
      ids: query.ids,
    };

    if (isAgencyRole(session.role)) {
      await requireAgencySession();
      return jsonOk({
        items: await listDesignConcepts(listInput),
      });
    }

    if (isClientRole(session.role)) {
      const portal = await requirePortalSession();
      return jsonOk({
        items: await listDesignConcepts({
          ...listInput,
          clientId: portal.clientId,
        }),
      });
    }

    throw new AppError("FORBIDDEN", "Design concepts access denied.");
  } catch (error) {
    return jsonError(error);
  }
}
