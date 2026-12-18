# ARENA Phase C audit and implementation status

## Repository audit (2026-12-18)

- **Starting point:** Vite + React 19 + TypeScript/TSX front end; no Next.js router, server application, Supabase client, migrations, database schema, Auth provider, RLS policies, or automated tests were present when audited.
- **Routing:** lightweight browser-history routing within `src/App.tsx`; competition wizard/list/detail in `src/CompetitionModule.tsx`.
- **Existing persistence:** organizer-created team profiles, competition drafts/records, and now generated match/result records live in browser `localStorage`. This is per-browser, not shared or secure persistence.
- **Existing demo content:** dashboard cards and sample activity are hard-coded UI demonstration content. These are not fed into the internal competition engine or represented as externally sourced/live results. Club crest references are also sample examples.
- **External data:** no provider credentials or account configuration were found. No API calls were previously present.
- **Reusable components:** ARENA shell, sidebar, toast, competition wizard, team directory, Lucide icon set, dark design tokens.

## Implemented in this phase

- Server-only API-SPORTS adapter in `server/index.mjs`; API key read only from `API_SPORTS_KEY`, disabled by default, never sent to the browser. Provides provider status, competition discovery, seasons, teams, fixtures, fixture details, standings, fixture events, and fixture statistics routes.
- Vite `/api` proxy for same-origin browser requests; memory cache, request coalescing, timeout, provider rate-limit handling, stale-cache provenance, and explicit unconfigured state.
- Competition domain functions for deterministic round-robin, home/away, groups, preliminary knockout slots, schedule conflict checks, and football/futsal standings from validated final results.
- Per-competition browser-local match schedule and pending/manual result submission/validation UI, plus a calculated standings table. Generated games require choosing organization-created teams; sample reference club crests are not auto-enrolled.
- ARENA Live provider status and external competition search page; provider coverage is displayed per returned season where supplied.
- Official rules-source catalogue. Editions and effective dates are intentionally marked unverified until an organization reviews the current documents.
- Seven automated domain tests.

## Material limitations / risks

- No Supabase/database/auth/RLS/server-side user authorization exists. `localStorage` is not appropriate for production/private data. The current local result-validation action is not an authorization boundary.
- No provider key was available in the workspace. Real API-SPORTS responses, plan coverage, quota behavior, terms/licensing, image/statistics redistribution rights and actual account costs could not be verified. Provider discovery therefore remains disabled and no real external match is claimed.
- Provider endpoints are implemented against API-SPORTS API-Football v3 conventions but must be integration-tested with an authorized key and current plan. Provider coverage is read from returned metadata where available.
- The schedule generator creates fixture pairings, not a venue/time optimized calendar. Venue capacity, availability windows, team unavailability and timezone conflict solver are not implemented.
- Group qualification progression, playoff bracket advancement, match events, audit trails, concurrency control, realtime subscriptions and multiple sport-specific standings engines remain incomplete.
- Only football/futsal standings currently have a calculation engine. Basketball, volleyball and esports must remain unavailable rather than receiving fabricated standings.
- Demo dashboard content remains marked as demo-by-context but has not yet been replaced with data provenance labels on every individual card.

## Migration plan before pilot

1. Add versioned PostgreSQL/Supabase migrations for organizations/memberships, competitions, registrations, teams, venues, matches, result revisions, events, standings snapshots, provider records, sync jobs and audit log.
2. Move writes behind authenticated server endpoints/RPCs; add RLS policies, organization-role checks, idempotency keys and optimistic concurrency.
3. Import only explicitly identified organizer records; keep fixtures imported from providers in separate provider-owned tables with stable provider IDs.
4. Add scheduled sync jobs and provider quota/coverage monitoring; verify API plan terms and display required attribution.
5. Replace local-only schedule/results and standings with transactional services and broaden test coverage, including integration tests with provider fixtures and unauthorized requests.
