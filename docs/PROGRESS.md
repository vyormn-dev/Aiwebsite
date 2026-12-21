# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-21

---

## Current phase

**Design Review loading bar finish** — After automation ends and Design Review shows the updated designs, the loading bar clears. Existing review actions stay the same.

---

## Completed features (this slice)

- Design Review hides **Updating designs for …** once the matching finished designs are on the page
- A leftover generating start placeholder no longer keeps the loading bar after Ready cards appear
- A finished design callback completes the generating placeholder for that client mail, provider, and backend
- A personal-API provider failure now posts a failed callback so that slot does not stay generating
- Start placeholders that never finish are closed after 15 minutes so the loading bar can clear
- Approve/reject, client mail selection, Dedicated Design, Grok Designs, previews, PNG, PDF, Figma, Grid/List, and polling stay the same
- A new run still shows the loading bar while that mail’s designs are generating

## Files modified

- `src/lib/design/designPreviewGroups.ts`
- `src/lib/design/designPreviewGroups.test.ts`
- `src/lib/design/designConceptCallbackReuse.ts`
- `src/lib/design/designConceptCallbackReuse.test.ts`
- `src/services/design/designConceptService.ts`
- `src/features/design/DesignReviewView.tsx`
- `docs/{PROGRESS,DECISIONS}.md`
- `d:\Projects\meeting transcript\grok\aiwp-design.mjs`

## Tests executed

- `npx vitest run src/lib/design/designPreviewGroups.test.ts src/lib/design/designConceptCallbackReuse.test.ts`
- `npx eslint` on the changed Design Review files; only the pre-existing `prefer-const` in `designConceptService.ts` remains
- `npm run typecheck`
- `npm test` — 220 passed; 1 pre-existing failure in `functionalChecklist.test.ts` (`expected 55 to be 49` n8n workflows)
- `npm run build`
- Local Design Review: loading bar gone after Ready cards; client dropdown, Dedicated Design, Grok Designs, Approve/Reject, Grid/List still work
- Stuck Gemini personal-API start placeholders for `muhammadtaha3626@gmail.com` and `designer.abstech@gmail.com` closed after the failed Gemini runs
- Failed Design Review cards no longer show the old n8n stub message; they say the design did not finish

## Remaining issues

- Dedicated Design Gemini for those two mails shows failed because the personal-API Gemini calls failed (`503` / `fetch failed`)
- Live Vercel Design Review still needs a deploy before the same bar-clearing behavior appears there
- Automatic invite email still needs custom SMTP or another mailer; until then the admin copies the login link
- Project-wide `npm run lint` still fails on a pre-existing `prefer-const` error in `src/services/design/designConceptService.ts`
- Pre-existing SideNav/ColorModeToggle hydration overlay remains
- Pre-existing `functionalChecklist.test.ts` n8n workflow count mismatch remains

## Next

Open Design Review after a design update finishes and confirm the loading bar disappears while the Ready cards stay in place.
