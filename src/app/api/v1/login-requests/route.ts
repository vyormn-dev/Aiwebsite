import { z } from "zod";
import { jsonError, jsonOk } from "@/lib/api/response";
import { AppError } from "@/lib/errors";
import { getSessionUser } from "@/lib/auth/session";
import { isAgencyAdmin } from "@/lib/auth/roles";
import {
  listLoginRequests,
  sendLoginRequest,
} from "@/lib/auth/loginRequests";
import { isSupabaseConfigured } from "@/config/env";

const bodySchema = z.object({
  email: z.string().email(),
  fullName: z.string().max(200).optional().nullable(),
  accountType: z.enum(["client", "staff"]),
});

async function requireAdmin() {
  if (!isSupabaseConfigured()) {
    throw new AppError("NOT_CONFIGURED", "Supabase is not_configured.");
  }

  const session = await getSessionUser();
  if (!session || !isAgencyAdmin(session.role)) {
    throw new AppError("FORBIDDEN", "Agency administrator required.");
  }
  return session;
}

export async function GET() {
  try {
    await requireAdmin();
    const requests = await listLoginRequests();
    return jsonOk({ requests });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const session = await requireAdmin();
    const body = bodySchema.parse(await request.json());
    const result = await sendLoginRequest({
      email: body.email,
      fullName: body.fullName,
      accountType: body.accountType,
      invitedBy: session.id,
    });
    return jsonOk(result);
  } catch (error) {
    return jsonError(error);
  }
}
