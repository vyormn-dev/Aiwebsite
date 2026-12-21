import { SignupRequestsView } from "@/features/auth/SignupRequestsView";
import { getSessionUser } from "@/lib/auth/session";
import { isAgencyAdmin } from "@/lib/auth/roles";

export const dynamic = "force-dynamic";

export default async function SignupRequestsPage() {
  const session = await getSessionUser();

  return (
    <SignupRequestsView canSendLoginRequest={isAgencyAdmin(session?.role)} />
  );
}
