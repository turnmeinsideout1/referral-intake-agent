# Referral Intake Agent

## Purpose
AI-powered referral intake tool for mobile veterinary surgeons.
Processes messy referral packets and returns structured clinical intake reports.

## Commands
- `npm run dev` — start dev server on port 3000
- `npm run build` — production build
- `npm run lint` — ESLint

## Architecture
Three-pass pipeline in `/src/app/api/analyse/route.ts`:
- Pass 1 → LLM extraction to JSON
- Pass 2 → Deterministic rules engine (no LLM)
- Pass 3 → LLM output generation from JSON

## Key files
- `src/types/referral.ts` — all interfaces, import from here
- `src/lib/rulesEngine.ts` — rules logic, no LLM calls
- `src/lib/prompts/` — extraction and output prompts
- `src/components/` — one component per results panel

## Conventions
- TypeScript strict mode, no `any`
- No database, no auth for v1
- API key server-side only, never client
- Hedge all clinical language in outputs
