# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-21

---

## Current phase

**Design Review live update** — When a client design job is queued, Design Review shows a loading bar for that client mail and refreshes until the new designs are ready. Existing review actions stay the same.

---

## Completed features (this slice)

- Queued Grok design jobs notify the dashboard with a signed `running` callback before generation starts
- Design Review shows a loading bar while any client mail still has designs in progress
- The page keeps refreshing until those designs are ready, then they appear under the matching client mail
- A start signal does not reuse or downgrade a finished design
- Client mail dropdown, latest-client default, Dedicated Design, Grok Designs, approve/reject, previews, PNG, PDF, Figma, and Grid/List are unchanged

## Files modified

- `src/features/design/DesignReviewView.tsx`
- `src/lib/design/designPreviewGroups.ts`
- `src/lib/design/designPreviewGroups.test.ts`
- `src/lib/design/designConceptCallbackReuse.ts`
- `src/lib/design/designConceptCallbackReuse.test.ts`
- `src/services/design/designConceptService.ts`
- `docs/{PROGRESS,DECISIONS,API_CONTRACTS}.md`
- Meeting-transcript `grok/aiwp-design.mjs` (outside this repo)

## Tests executed

- `npx vitest run src/lib/design/designConceptCallbackReuse.test.ts src/lib/design/designPreviewGroups.test.ts`
- `npx eslint` on the Design Review loading-bar files (pre-existing `prefer-const` remains in `designConceptService.ts`)
- `npm run typecheck`
- `npm test` — 210 passed; 1 pre-existing failure in `functionalChecklist.test.ts` (`expected 55 to be 49` n8n workflows)
- `npm run build`
- Local Design Review: latest client, client switching, both tabs, approve dialog, Grid/List, light/dark mode, and portal Design Review
- Loading bar stayed hidden because no design was currently generating

## Remaining issues

- Live loading depends on the updated meeting-transcript queue script and a reachable `APP_BASE_URL`
- Local dashboard will not show production callbacks until that script posts to the same app URL
- Project-wide `npm run lint` still fails on a pre-existing `prefer-const` error in `src/services/design/designConceptService.ts`
- Pre-existing SideNav/ColorModeToggle hydration overlay remains
- A design job that never finishes can leave a generating row and keep the loading bar visible

## Next

Queue a new client design run, keep Design Review open, and confirm the loading bar names that mail until the new designs appear under it.
