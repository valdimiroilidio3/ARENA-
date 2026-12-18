# ARENA

ARENA prototype built with React, TypeScript and Vite. Current competition and team records are browser-local; this repository does not yet include authentication or a database.

## Run locally

```sh
npm install
npm run dev:api   # separate terminal; API_FOOTBALL key is optional
npm run dev       # Vite app, /api requests are proxied to the local server
npm test
npm run build
```

For API-SPORTS / API-Football, copy `.env.example` to `.env`, then set `API_SPORTS_KEY` and `SPORTS_DATA_SYNC_ENABLED=true`. For Sportmonks live scores, set `SPORTMONKS_API_TOKEN` in the same server-only `.env`. The Sportmonks token is sent in the `Authorization` header and never in a URL or browser bundle. Rotate keys that have been pasted into public or shared chat. Without credentials, `/app/live` shows an explicit unconfigured state and internal competitions continue to work.

## Current sport engine

- Deterministic pairing generation and football/futsal standings are in `src/domain/`.
- Internal schedule/results are saved per browser in `localStorage` and are not secure or shared across users.
- External API routes are in `server/index.mjs` and never return provider credentials.
- Audit, migration plan, and limits: `docs/phase-c-audit.md`.
