# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-22

---

## Current phase

**Supabase Disk IO from Design Review polling** — Production now uses the lighter Design Review summary query. Login, signup, and review actions stay the same.

---

## Completed features (this slice)

- Design Review `summary=1` polls select list metadata and `design_spec` only
- Preview HTML and desktop/mobile image payloads load only for visible concept ids
- Stuck generating recovery still reads the full row for those generating ids
- Approve/reject, client mail selection, Dedicated Design, Grok Designs, previews, PNG, PDF, Figma, Grid/List, and polling stay the same
- Production deploy `dpl_GmiKnzsru14GDouqb7FtnvypAdeU` is live at `https://aiwebsite-five.vercel.app`

## Files modified

- `src/lib/design/designConceptSummary.ts`
- `src/lib/design/designConceptSummary.test.ts`
- `src/services/design/designConceptService.ts`
- `docs/{PROGRESS,DECISIONS}.md`

## Tests executed

- `npx vitest run src/lib/design/designConceptSummary.test.ts`
- `npx eslint` on the changed Design Review files; only the pre-existing `prefer-const` in `designConceptService.ts` remains
- `npm run typecheck`
- Production `/login` returned 200; `/dashboard` still redirects unauthenticated users to `/login?next=%2Fdashboard`
- Production `/register` still opens the signup form
- Dummy production sign-in still returns `Invalid login credentials`
- Live summary `design_concepts` select returned 2 rows and no `prototype_html`
- Design Review click-through still needs a signed-in session

## Remaining issues

- Close any open Design Review tabs and hard-refresh them so they load the new production poll
- Supabase is recovering: a dummy Auth check took about 3.8s and a one-row `profiles` read took about 14.9s after deploy
- Dedicated Design Gemini for `muhammadtaha3626@gmail.com` and `designer.abstech@gmail.com` previously showed failed because the personal-API Gemini calls failed (`503` / `fetch failed`)
- Automatic invite email still needs custom SMTP or another mailer; until then the admin copies the login link
- Project-wide `npm run lint` still fails on a pre-existing `prefer-const` error in `src/services/design/designConceptService.ts`
- Pre-existing SideNav/ColorModeToggle hydration overlay remains
- Pre-existing `functionalChecklist.test.ts` n8n workflow count mismatch remains

## Next

Sign in, confirm Design Review still lists and opens previews, and keep old Design Review tabs closed until Supabase latency returns to normal.
