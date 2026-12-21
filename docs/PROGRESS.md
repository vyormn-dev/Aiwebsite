# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-21

---

## Current phase

**Design Review visual redesign** — Design Review uses a clearer header, client selector, tabs, and concept cards. Existing review actions and data loading stay the same.

---

## Completed features (this slice)

- Redesigned Design Review presentation around the reference dashboard layout
- Kept the existing Client mail dropdown, latest-client default, Dedicated Design, and Grok Designs tabs
- Restyled the three concept cards with status, model, preview, approve/reject, PNG, PDF, and Figma controls
- Added a frontend-only Grid / List switch
- Scoped light and dark colors to Design Review

## Files modified

- `src/features/design/DesignReviewView.tsx`
- `src/features/design/DesignReviewChrome.tsx`
- `src/features/design/designReviewAppearance.ts`
- `src/features/design/designReviewAppearance.test.ts`
- `src/features/design/FigmaExportButton.tsx`
- `docs/{PROGRESS,DECISIONS}.md`

## Tests executed

- `npx eslint` on the Design Review redesign files
- `npm run typecheck`
- `npm test` — 206 passed; 1 pre-existing failure in `functionalChecklist.test.ts` (`expected 55 to be 49` n8n workflows)
- `npm run build`
- Local Design Review: client selection, both tabs, desktop/mobile preview, full screen, approve/reject dialogs, PNG, PDF, Figma export, Grid/List, notifications, and light/dark mode

## Remaining issues

- Shared sidebar and global theme were left unchanged because they are used on every page
- Project-wide `npm run lint` still fails on a pre-existing `prefer-const` error in `src/services/design/designConceptService.ts`
- Pre-existing SideNav/ColorModeToggle hydration overlay remains

## Next

Open Design Review, confirm the latest client is selected, then review Dedicated Design and Grok Designs.
