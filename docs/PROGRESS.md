# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-21

---

## Current phase

**Admin login request** — Agency admin can send a login request from Signup requests and must choose Client or Staff. The recipient opens the email, lands on the login page, and resets the password before signing in. Existing self-signup approval stays the same.

---

## Completed features (this slice)

- Signup requests now includes an admin-only **Send login request** form with a required Client or Staff account type
- Sending a client request creates or reuses the client record for that email, then shows a one-time login link
- Sending a staff request creates an inactive staff profile and the same login link
- Login requests no longer use Supabase Auth invite mail, which is limited to 2 emails per hour
- Opening `/login?setup=1` shows “Please reset your password to log in.”
- The invited person sets a password on `/reset-password` with the login-link token, then signs in
- Public `/register`, pending signup Approve/Reject, and normal email/password login are unchanged

## Files modified

- `src/lib/auth/loginRequests.ts`
- `src/lib/auth/loginRequests.test.ts`
- `src/app/api/v1/login-requests/route.ts`
- `src/app/(agency)/signup-requests/page.tsx`
- `src/features/auth/SignupRequestsView.tsx`
- `src/features/auth/actions.ts`
- `src/features/auth/SlidingAuthScreen.tsx`
- `src/features/auth/SlidingAuthScreen.test.tsx`
- `src/app/reset-password/page.tsx`
- `docs/{PROGRESS,DECISIONS,API_CONTRACTS,AGENCY_ADMIN_GUIDE,DATABASE_SCHEMA}.md`

## Tests executed

- `npx vitest run src/lib/auth/loginRequests.test.ts src/features/auth/SlidingAuthScreen.test.tsx src/lib/auth/signupRequests.test.ts`
- `npx eslint` on the login-request files
- `npm run typecheck`
- `npm test` — 215 passed; 1 pre-existing failure in `functionalChecklist.test.ts` (`expected 55 to be 49` n8n workflows)
- `npm run build`
- Local Signup requests: admin send form, Client/Staff account type, pending verification empty state
- Local `/login?setup=1` shows the reset-password message; `/login` and `/register` stay unchanged
- Local `/reset-password` form renders
- Live invite send first failed with Supabase `email rate limit exceeded`
- After the mailer change, local `/login?setup=1&token=...` shows the reset message and Set your password link
- Local `/reset-password?token=...` keeps the one-time token on the form

## Remaining issues

- Automatic invite email still needs custom SMTP or another mailer; until then the admin copies the login link
- A failed send earlier created a client row for the invited Gmail; retrying will reuse that client
- Admin must be signed in locally to send the login request again
- Project-wide `npm run lint` still fails on a pre-existing `prefer-const` error in `src/services/design/designConceptService.ts`
- Pre-existing SideNav/ColorModeToggle hydration overlay remains
- Pre-existing `functionalChecklist.test.ts` n8n workflow count mismatch remains

## Next

Send a client and a staff login request, open the email login link, reset the password, and confirm each account reaches the correct dashboard.
