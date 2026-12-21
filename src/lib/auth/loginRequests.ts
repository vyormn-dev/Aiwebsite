import "server-only";

import { randomBytes } from "node:crypto";
import { AppError } from "@/lib/errors";
import {
  createInvitation,
  hashInviteToken,
} from "@/lib/auth/invitations";
import { clearAccessProfileCache } from "@/lib/auth/accessProfile";
import { getSupabaseServiceClient } from "@/lib/supabase/server";
import type { AppRole, Database } from "@/types/database";

export type LoginRequestAccountType = "client" | "staff";
export type LoginRequestRow =
  Database["public"]["Tables"]["invitations"]["Row"];

function normalizeEmail(email: string): string {
  return email.trim().toLowerCase();
}

function appBaseUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000").replace(
    /\/$/,
    "",
  );
}

export function loginRequestLoginUrl(token?: string): string {
  const url = new URL(`${appBaseUrl()}/login`);
  url.searchParams.set("setup", "1");
  if (token) {
    url.searchParams.set("token", token);
  }
  return url.toString();
}

function temporaryPassword(): string {
  return `${randomBytes(24).toString("base64url")}Aa1!`;
}

export function roleForAccountType(
  accountType: LoginRequestAccountType,
): Extract<AppRole, "agency_staff" | "client"> {
  return accountType === "staff" ? "agency_staff" : "client";
}

async function resolveClientId(input: {
  email: string;
  fullName: string | null;
}): Promise<string> {
  const supabase = getSupabaseServiceClient();
  const normalized = normalizeEmail(input.email);

  const { data: existingClient } = await supabase
    .from("clients")
    .select("id")
    .eq("email_normalized", normalized)
    .maybeSingle();

  if (existingClient?.id) {
    return existingClient.id as string;
  }

  const displayName =
    input.fullName?.trim() || input.email.split("@")[0] || "Client";

  const { data: client, error } = await supabase
    .from("clients")
    .insert({
      email: input.email.trim(),
      display_name: displayName,
      status: "active",
      provisioning_status: "not_configured",
    })
    .select("id")
    .single();

  if (error || !client) {
    throw new AppError("INTERNAL", "Failed to create client for login request.", {
      cause: error,
    });
  }

  return client.id as string;
}

async function findProfileByEmail(email: string) {
  const supabase = getSupabaseServiceClient();
  const { data } = await supabase
    .from("profiles")
    .select("user_id,email,role,is_active")
    .eq("email", email.trim())
    .maybeSingle();

  if (data) return data;

  const { data: byNormalized } = await supabase
    .from("profiles")
    .select("user_id,email,role,is_active")
    .eq("email", normalizeEmail(email))
    .maybeSingle();

  return byNormalized;
}

async function revokeOpenInvitations(email: string) {
  const supabase = getSupabaseServiceClient();
  await supabase
    .from("invitations")
    .update({ revoked_at: new Date().toISOString() })
    .eq("email_normalized", normalizeEmail(email))
    .is("accepted_at", null)
    .is("revoked_at", null);
}

async function createInvitedAuthUser(input: {
  email: string;
  fullName: string | null;
}) {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase.auth.admin.createUser({
    email: input.email.trim(),
    password: temporaryPassword(),
    email_confirm: true,
    user_metadata: { full_name: input.fullName },
  });

  if (error || !data.user) {
    const message = error?.message ?? "Could not create the invited account.";
    const alreadyRegistered = /already|registered|exists/i.test(message);
    throw new AppError(
      alreadyRegistered ? "CONFLICT" : "BAD_REQUEST",
      alreadyRegistered
        ? "An account with this email already exists."
        : message,
      { cause: error },
    );
  }

  return data.user;
}

export async function sendLoginRequest(input: {
  email: string;
  fullName?: string | null;
  accountType: LoginRequestAccountType;
  invitedBy: string;
}): Promise<{
  invitationId: string;
  userId: string;
  clientId: string | null;
  role: Extract<AppRole, "agency_staff" | "client">;
  loginUrl: string;
  emailStatus: "not_sent";
}> {
  const email = input.email.trim();
  const fullName = input.fullName?.trim() || null;
  const role = roleForAccountType(input.accountType);

  if (!email) {
    throw new AppError("BAD_REQUEST", "Email is required.");
  }

  const supabase = getSupabaseServiceClient();
  const normalized = normalizeEmail(email);

  const { data: pendingSignup } = await supabase
    .from("signup_requests")
    .select("id")
    .eq("email_normalized", normalized)
    .eq("status", "pending")
    .maybeSingle();

  if (pendingSignup) {
    throw new AppError(
      "CONFLICT",
      "A signup request for this email is already pending review.",
    );
  }

  const existingProfile = await findProfileByEmail(email);
  if (existingProfile?.is_active) {
    throw new AppError("CONFLICT", "An account with this email already exists.");
  }

  let userId = existingProfile?.user_id as string | undefined;
  let createdUser = false;
  if (!(userId && existingProfile && !existingProfile.is_active)) {
    const invited = await createInvitedAuthUser({ email, fullName });
    userId = invited.id;
    createdUser = true;
  }

  if (!userId) {
    throw new AppError("INTERNAL", "Invited account was not created.");
  }

  const clientId =
    role === "client" ? await resolveClientId({ email, fullName }) : null;

  const { error: profileError } = await supabase.from("profiles").upsert({
    user_id: userId,
    email,
    full_name: fullName,
    role,
    is_active: false,
  });

  if (profileError) {
    if (createdUser) {
      await supabase.auth.admin.deleteUser(userId);
    }
    throw new AppError("INTERNAL", "Failed to create invited profile.", {
      cause: profileError,
    });
  }

  if (role === "client" && clientId) {
    const { error: membershipError } = await supabase
      .from("client_memberships")
      .upsert({
        client_id: clientId,
        user_id: userId,
        membership_role: "owner",
      });

    if (membershipError) {
      if (createdUser) {
        await supabase.auth.admin.deleteUser(userId);
      }
      throw new AppError("INTERNAL", "Failed to create client membership.", {
        cause: membershipError,
      });
    }
  }

  await revokeOpenInvitations(email);

  let invitationId: string;
  let loginToken: string;
  try {
    const invitation = await createInvitation({
      email,
      role,
      clientId,
      invitedBy: input.invitedBy,
    });
    invitationId = invitation.invitation.id;
    loginToken = invitation.token;
  } catch (cause) {
    if (createdUser) {
      await supabase.auth.admin.deleteUser(userId);
    }
    throw cause;
  }

  await supabase.from("audit_logs").insert({
    actor_user_id: input.invitedBy,
    client_id: clientId,
    action: "auth.login_request_sent",
    resource_type: "invitations",
    resource_id: invitationId,
    metadata: {
      email,
      role,
      email_status: "not_sent",
    },
  });

  return {
    invitationId,
    userId,
    clientId,
    role,
    loginUrl: loginRequestLoginUrl(loginToken),
    emailStatus: "not_sent",
  };
}

export async function listLoginRequests() {
  const supabase = getSupabaseServiceClient();
  const { data, error } = await supabase
    .from("invitations")
    .select("*")
    .is("revoked_at", null)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    throw new AppError("INTERNAL", "Failed to list login requests.", {
      cause: error,
    });
  }

  return (data ?? []) as LoginRequestRow[];
}

export async function findOpenLoginInviteByAuthUserId(userId: string) {
  const supabase = getSupabaseServiceClient();
  const { data: profile } = await supabase
    .from("profiles")
    .select("email,is_active")
    .eq("user_id", userId)
    .maybeSingle();

  if (!profile?.email || profile.is_active) {
    return null;
  }

  const { data: invitation } = await supabase
    .from("invitations")
    .select("id,email,role,accepted_at,revoked_at,expires_at")
    .eq("email_normalized", normalizeEmail(profile.email as string))
    .is("accepted_at", null)
    .is("revoked_at", null)
    .maybeSingle();

  return invitation;
}

export async function completeInvitedPasswordSetup(userId: string) {
  const supabase = getSupabaseServiceClient();
  const invite = await findOpenLoginInviteByAuthUserId(userId);
  if (!invite) {
    return { activated: false as const };
  }

  if (new Date(invite.expires_at as string).getTime() < Date.now()) {
    throw new AppError("BAD_REQUEST", "This login request has expired.");
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ is_active: true })
    .eq("user_id", userId);

  if (profileError) {
    throw new AppError("INTERNAL", "Failed to activate invited account.", {
      cause: profileError,
    });
  }

  await supabase
    .from("invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invite.id);

  clearAccessProfileCache(userId);
  return { activated: true as const };
}

export async function setInvitedPasswordWithToken(input: {
  token: string;
  password: string;
}) {
  const token = input.token.trim();
  if (!token) {
    throw new AppError("BAD_REQUEST", "Login request token is required.");
  }
  if (input.password.length < 8) {
    throw new AppError("BAD_REQUEST", "Use at least 8 characters for the password.");
  }

  const supabase = getSupabaseServiceClient();
  const { data: invitation, error } = await supabase
    .from("invitations")
    .select("*")
    .eq("token_hash", hashInviteToken(token))
    .is("accepted_at", null)
    .is("revoked_at", null)
    .maybeSingle();

  if (error || !invitation) {
    throw new AppError("NOT_FOUND", "Login request not found or already used.");
  }
  if (new Date(invitation.expires_at as string).getTime() < Date.now()) {
    throw new AppError("BAD_REQUEST", "This login request has expired.");
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("user_id,is_active")
    .eq("email", invitation.email as string)
    .maybeSingle();

  if (!profile?.user_id) {
    throw new AppError("NOT_FOUND", "Invited account was not found.");
  }

  const { error: passwordError } = await supabase.auth.admin.updateUserById(
    profile.user_id as string,
    { password: input.password },
  );
  if (passwordError) {
    throw new AppError("BAD_REQUEST", passwordError.message, {
      cause: passwordError,
    });
  }

  const { error: profileError } = await supabase
    .from("profiles")
    .update({ is_active: true })
    .eq("user_id", profile.user_id);

  if (profileError) {
    throw new AppError("INTERNAL", "Failed to activate invited account.", {
      cause: profileError,
    });
  }

  await supabase
    .from("invitations")
    .update({ accepted_at: new Date().toISOString() })
    .eq("id", invitation.id);

  clearAccessProfileCache(profile.user_id as string);
  return { userId: profile.user_id as string };
}
