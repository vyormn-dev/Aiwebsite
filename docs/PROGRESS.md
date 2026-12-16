# Progress

**Project:** AI-Powered Website Production Platform  
**Last updated:** 2026-12-16

---

## Current phase

**ADR-046 — Claude Design tab personal keys via Grok automation** — Claude Design shows ChatGPT / Claude / Gemini from personal API keys (`--personal-api` in meeting-transcript Grok automation). Grok Designs stays Cursor-only. n8n is not used for this design path.

---

## Completed features (this slice)

- AIwebsite Design Review: Claude Design tab three-box layout for `ai_backend=api`
- Grok Designs filtering excludes personal-key concepts
- Shared `inferDesignAiBackend` for create/hydrate/callback paths
- Meeting-transcript Grok: `--personal-api` runs Anthropic + OpenAI + Gemini (skip missing keys)
- Job/wake flags `runPersonalApi` + `personalApiProviders`
- Automation docs (`AIWP-53-webhook.md`, README, instructions) updated for `--personal-api`
- ADR-046 corrected to Grok automation (not n8n)

## Files modified (AIwebsite)

- `src/lib/design/providerRotation.ts`
- `src/lib/design/providerRotation.test.ts`
- `src/services/design/designConceptService.ts`
- `src/features/design/DesignReviewView.tsx`
- `docs/{PROGRESS,DECISIONS,N8N_WORKFLOWS,API_CONTRACTS}.md`

## Files modified (meeting transcript — design runtime)

- `grok/aiwp-design.mjs`
- `grok/lib/config.mjs`
- `grok/lib/env.mjs`
- `grok/lib/jobs.mjs`
- `grok/aiwp-accept-webhook-job.mjs`
- `grok/verify-cutover.mjs`
- `grok/automations/*`
- `grok/jobs/_automation_instructions.txt`
- `grok/scripts/push-vercel-env.mjs`

## Tests executed

- `npx vitest run src/lib/design/providerRotation.test.ts src/services/design/designConceptService.test.ts`
- `node --check` on modified meeting-transcript grok scripts

## Remaining issues

- Paste updated instructions into live Grok Automation (AIWP-53 webhook)
- Ensure Cloud Agent secrets include `ANTHROPIC_API_KEY`, `OPENAI_API_KEY`, `GEMINI_API_KEY`
- Run one transcript → confirm Claude Design three personal-key boxes + Grok Designs unchanged

## Next

Update live automation prompt; wake one job; verify Design Review tabs.
