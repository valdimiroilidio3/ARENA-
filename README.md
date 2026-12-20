# ARENA

ARENA prototype built with React, TypeScript and Vite. **App:** [https://arena-platform-beryl.vercel.app/app](https://arena-platform-beryl.vercel.app/app). Current competition and team records are browser-local; this repository does not yet include authentication or a database.

## Offline and mobile behavior

- The initial HTML shows an ARENA-branded startup screen; React render failures show a retry screen rather than a blank root.
- Production registers `public/sw.js`: it caches the app shell/assets and serves the cached shell/offline page for navigations when the network is unavailable. API requests are intentionally not cached by the service worker.
- Live scores, calendar dates and sports-data queries keep the last successful browser-local response when storage permits. Cached sports data is marked as potentially stale; it is not an authoritative live update.
- The app listens for browser history `popstate` and the Android/Cordova `backbutton` event to close overlays and return to the previous in-app route. Physical-device behavior still needs validation in the actual APK/WebView container.

## Android / small-screen behavior

- The PWA remains orientation-flexible and uses viewport safe-area insets for system bars and gesture areas.
- Touch controls use larger target sizes on coarse pointers; small-screen cards wrap long team names, and forms use mobile-friendly input sizing/keyboard scrolling. The competition modal no longer opens the keyboard automatically.
- External streaming links keep explicit external destinations and safe new-tab attributes in the browser.
- This repository has no native Android wrapper/APK project and no login/authentication screen or auth provider. Native WebView external-intent behavior and account authentication cannot be corrected or certified here; they require the corresponding Android container/auth implementation.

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
