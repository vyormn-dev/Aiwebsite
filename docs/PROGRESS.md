# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-19

---

## Current phase

**Sidebar navigation speed** — Agency and portal menu changes stay on the same screens and actions, with less waiting between routes.

---

## Completed features (this slice)

- Sidebar route changes show the existing loading skeleton immediately
- Agency and portal menu links prefetch in production
- Request gating verifies the session JWT and reuses a short-lived role lookup
- Design Review lists concept metadata first, then loads preview HTML for the visible boxes
- Existing review, approve, reject, download, and isolation behaviour is unchanged

## Files modified (AIwebsite)

- `src/middleware.ts`
- `src/lib/auth/{accessProfile,session}.ts`
- `src/components/shell/{SideNav,AppShell.test}.tsx`
- `src/app/(agency)/loading.tsx`
- `src/app/portal/loading.tsx`
- `src/app/api/v1/design-concepts/route.ts`
- `src/services/design/designConceptService.ts`
- `src/features/design/DesignReviewView.tsx`
- `src/lib/design/designConceptSummary.ts`
- `src/lib/auth/accessProfile.cache.test.ts`
- `src/lib/design/designConceptSummary.test.ts`
- `docs/{PROGRESS,DECISIONS,API_CONTRACTS}.md`

## Tests executed

- `npx vitest run src/components/shell/AppShell.test.tsx src/lib/auth/accessProfile.cache.test.ts src/lib/design/designConceptSummary.test.ts`
- `npx tsc --noEmit`
- Signed-in local check: Dashboard, Clients, Signup requests, and Design Review (Grok Designs and Dedicated Design) still open from the sidebar. After the first visit, route changes were about 50–170 ms.

## Remaining issues

- Production will pick this up after the next deploy
- Confirm signed-in sidebar clicks on the live admin console after deploy

## Next

Verify signed-in Dashboard, Clients, Signup requests, and Design Review navigation after deploy.
