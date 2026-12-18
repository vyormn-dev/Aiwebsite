# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-19

---

## Current phase

**Design Review layout** — The review cards are easier to read, and the same approve, reject, preview, and download actions remain in place.

---

## Completed features (this slice)

- Design Review titles and summaries are no longer cut off beside the action buttons
- Approve and Reject sit on their own row under the design details
- Preview frames are taller so more of each website is visible
- Ready designs show a loading preview until HTML arrives, instead of an empty “not ready” message
- Fast sidebar changes no longer flash a loading skeleton immediately

## Files modified (AIwebsite)

- `src/features/design/DesignReviewView.tsx`
- `src/components/ui/RouteLoading.tsx`
- `src/app/(agency)/loading.tsx`
- `src/app/portal/loading.tsx`
- `docs/{PROGRESS,DECISIONS}.md`

## Tests executed

- `npx tsc --noEmit`
- `npx eslint` on the Design Review and loading files
- Signed-in local check: Grok Designs and Dedicated Design cards, Approve dialog cancel, Desktop/Mobile preview, and sidebar navigation to Clients

## Remaining issues

- Live site still has the previous Design Review layout until this change is deployed

## Next

Deploy when you want to review the calmer Design Review layout on the live admin console.
