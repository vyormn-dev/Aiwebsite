# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-18

---

## Current phase

**ADR-046 — Design Review ingest from Grok callbacks** — Signed design callbacks verify the shared HMAC secret without requiring `N8N_BASE_URL`. The 18 Dec departmental-store designs were recovered onto Design Review after production callbacks were rejected.

---

## Completed features (this slice)

- `POST /api/webhooks/n8n/callback` accepts Grok design callbacks when HMAC is configured
- Outbound n8n triggers still require `N8N_BASE_URL` + HMAC
- Recovered six Drive designs for `Meeting_2026-12-18_1429` into `design_concepts`

## Files modified (AIwebsite)

- `src/lib/n8n/config.ts`
- `src/lib/n8n/config.test.ts`
- `src/services/n8n/n8nIntegrationService.ts`
- `docs/{PROGRESS,DECISIONS,API_CONTRACTS}.md`

## Tests executed

- `npx vitest run src/lib/n8n/config.test.ts src/lib/n8n/signing.test.ts src/services/n8n/n8nIntegrationService.test.ts`

## Remaining issues

- Production Vercel is missing `N8N_WEBHOOK_HMAC_SECRET`, so the next meeting callback will still be rejected until that secret is restored
- Refresh Design Review to see the departmental-store batch

## Next

Restore `N8N_WEBHOOK_HMAC_SECRET` on the Vercel production project, then run one new transcript and confirm Design Review updates automatically.
