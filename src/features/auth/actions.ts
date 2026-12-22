"use server";

import { redirect } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase/server";
import { loadAccessProfile } from "@/lib/auth/accessProfile";
import { postLoginPath } from "@/lib/auth/roles";
import {
  findPendingSignupByAuthUserId,
  submitSignupRequest,
} from "@/lib/auth/signupRequests";
import {
  completeInvitedPasswordSetup,
  findOpenLoginInviteByAuthUserId,
  setInvitedPasswordWithToken,
} from "@/lib/auth/loginRequests";
import { isSupabaseConfigured } from "@/config/env";
import { AppError } from "@/lib/errors";

export type AuthActionState = {
  error?: string;
  success?: string;
};

export async function loginAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not_configured." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const next = String(formData.get("next") ?? "/dashboard");

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase is not_configured." };
  }

  const signIn = await Promise.race([
    supabase.auth.signInWithPassword({ email, password }),
    new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), 20000);
    }),
  ]);
  if (!signIn) {
    return { error: "Sign-in timed out. Please try again." };
  }
  const { data, error } = signIn;
  if (error || !data.user) {
    return { error: error?.message ?? "Sign-in failed." };
  }

  const access = await Promise.race([
    loadAccessProfile(data.user.id),
    new Promise<null>((resolve) => {
      setTimeout(() => resolve(null), 20000);
    }),
  ]);
  if (!access || access.status === "unavailable") {
    return { error: "Signed in, but the account profile could not be loaded." };
  }
  if (access.status !== "ready") {
    const pending = await findPendingSignupByAuthUserId(data.user.id);
    if (pending) {
      await supabase.auth.signOut();
      return {
        error:
          "Your signup is waiting for agency verification. You can sign in after an admin or staff member approves it.",
      };
    }
    const invited = await findOpenLoginInviteByAuthUserId(data.user.id);
    if (invited) {
      await supabase.auth.signOut();
      return {
        error: "Please reset your password to log in.",
      };
    }
    return {
      error:
        "This account has no active role, so the dashboard cannot open yet.",
    };
  }

  redirect(postLoginPath(access.role, next));
}

export async function logoutAction(): Promise<void> {
  const supabase = await getSupabaseServerClient();
  if (supabase) {
    await supabase.auth.signOut();
  }
  redirect("/login");
}

export async function forgotPasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not_configured." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase is not_configured." };
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: `${appUrl}/auth/callback?next=/reset-password`,
  });

  if (error) {
    return { error: error.message };
  }

  return {
    success: "If an account exists, a recovery email has been sent.",
  };
}

export async function resetPasswordAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not_configured." };
  }

  const password = String(formData.get("password") ?? "");
  const confirm = String(formData.get("confirmPassword") ?? "");
  const token = String(formData.get("token") ?? "").trim();

  if (password.length < 8) {
    return { error: "Use at least 8 characters for the password." };
  }
  if (password !== confirm) {
    return { error: "Passwords do not match." };
  }

  if (token) {
    try {
      await setInvitedPasswordWithToken({ token, password });
    } catch (cause) {
      const message =
        cause instanceof AppError
          ? cause.message
          : "Could not save the new password.";
      return { error: message };
    }
    redirect("/login?reset=1");
  }

  const supabase = await getSupabaseServerClient();
  if (!supabase) {
    return { error: "Supabase is not_configured." };
  }

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return {
      error:
        "Open the password recovery link from your email, then set a new password.",
    };
  }

  const { error } = await supabase.auth.updateUser({ password });
  if (error) {
    return { error: error.message };
  }

  try {
    await completeInvitedPasswordSetup(user.id);
  } catch (cause) {
    const message =
      cause instanceof AppError
        ? cause.message
        : "Password saved, but the account could not be activated.";
    return { error: message };
  }

  await supabase.auth.signOut();
  redirect("/login?reset=1");
}

export async function registerSignupRequestAction(
  _prev: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  if (!isSupabaseConfigured()) {
    return { error: "Supabase is not_configured." };
  }

  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");
  const fullName = String(formData.get("fullName") ?? "").trim();

  try {
    await submitSignupRequest({ email, password, fullName });
  } catch (cause) {
    const message =
      cause instanceof AppError
        ? cause.message
        : "Signup request failed. Please try again.";
    return { error: message };
  }

  return {
    success:
      "Signup submitted. An agency admin or staff member will verify your request before the account is activated.",
  };
}
