import { AuthFooterLink, AuthForm } from "@/features/auth/AuthForm";
import { AuthPageShell } from "@/features/auth/AuthPageShell";
import { resetPasswordAction } from "@/features/auth/actions";
import { isSupabaseConfigured } from "@/config/env";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string }>;
}) {
  const configured = isSupabaseConfigured();
  const { token } = await searchParams;

  return (
    <AuthPageShell
      configured={configured}
      notConfiguredMessage={
        <>
          Supabase is <strong>not_configured</strong>.
        </>
      }
    >
      <AuthForm
        title="Reset password"
        subtitle="Set a new password, then sign in on the login page."
        action={resetPasswordAction}
        submitLabel="Save password"
        hiddenFields={token ? { token } : undefined}
        fields={[
          {
            name: "password",
            label: "New password",
            type: "password",
            placeholder: "At least 8 characters",
            autoComplete: "new-password",
          },
          {
            name: "confirmPassword",
            label: "Confirm password",
            type: "password",
            placeholder: "Re-enter password",
            autoComplete: "new-password",
          },
        ]}
        footer={
          <AuthFooterLink href="/login">Back to sign in</AuthFooterLink>
        }
      />
    </AuthPageShell>
  );
}
