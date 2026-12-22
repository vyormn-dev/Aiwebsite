# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-22

---

## Current phase

**Login hang on Supabase Auth timeouts** — Session checks verify JWT claims with cached JWKS instead of calling Auth `getUser()` on every request. Sign-in, roles, and Design Review actions stay the same.

---

## Completed features (this slice)

- Session and API auth read the signed-in user from JWT claims
- Auth JWKS is cached so Design Review polls do not fetch Auth keys every time
- Middleware waits longer for a slow `profiles` read after sign-in
- `/login?next=/design-review` can return to Design Review after a successful agency sign-in
- Sign-in and profile lookup stop after 20 seconds instead of waiting more than 2 minutes
- Login form, signup, forgot password, roles, and Design Review review actions stay the same

## Files modified

- `src/lib/auth/jwks.ts`
- `src/lib/auth/jwks.test.ts`
- `src/lib/auth/session.ts`
- `src/lib/auth/roles.ts`
- `src/lib/auth/roles.test.ts`
- `src/middleware.ts`
- `src/features/auth/actions.ts`
- `docs/{PROGRESS,DECISIONS}.md`

## Tests executed

- `npx vitest run src/lib/auth/jwks.test.ts src/lib/auth/roles.test.ts src/lib/auth/accessProfile.cache.test.ts`
- `npx eslint` on the changed auth files
- `npm run typecheck`
- Production dummy sign-in before the fix stayed on **Please wait…** for about 2 minutes and then showed `HTTP 504`
- Production deploy `dpl_FK5KUGiY9K6MYafVozzuK2u8DkRL` is live at `https://aiwebsite-five.vercel.app`
- After deploy, a hung Auth check stopped at 20 seconds with `Sign-in timed out. Please try again.`
- A later dummy Auth check returned `Invalid login credentials` in about 13 seconds
- Signed-in `/dashboard` and `/design-review` still opened for the existing agency session

## Remaining issues

- Supabase Postgres can still stall; Design Review list loads may stay slow until that recovers
- Dedicated Design Gemini for `muhammadtaha3626@gmail.com` and `designer.abstech@gmail.com` previously showed failed because the personal-API Gemini calls failed (`503` / `fetch failed`)
- Automatic invite email still needs custom SMTP or another mailer; until then the admin copies the login link
- Project-wide `npm run lint` still fails on a pre-existing `prefer-const` error in `src/services/design/designConceptService.ts`
- Pre-existing SideNav/ColorModeToggle hydration overlay remains
- Pre-existing `functionalChecklist.test.ts` n8n workflow count mismatch remains

## Next

Deploy, then sign in from `/login?next=/design-review` and confirm the dashboard/Design Review session still opens with the same role checks.
