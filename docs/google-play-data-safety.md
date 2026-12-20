# Google Play Data Safety — implementation review (draft, not submitted)

**Product checked:** ARENA web/PWA source in this repository. **Review date:** 2026-12-18.

This is a developer worksheet, not a completed Play Console declaration or legal certification. The Play Console answers must be confirmed against the exact signed APK/AAB, its Android wrapper, deployment settings, and current third-party terms before release.

## Observed behavior in this repository

- No user account creation, login, account profile, authentication SDK, analytics SDK, advertising SDK, crash-reporting SDK, or push-notification integration was found.
- Teams, competition drafts/records, schedules, results, logos uploaded through the file picker, recent live scores, calendar results, and API-Sports query responses are saved to browser `localStorage`. The app does not upload those organizer records or crest files to an ARENA application database in this prototype. Local browser storage is not encrypted or shared across devices.
- Server routes call Sportmonks and API-SPORTS. The server sends the provider credential in a request header. The client passes sports query parameters (such as competition/date/team/fixture identifiers); application code does not send organizer profiles, account details, or uploaded team crests in those API calls.
- Vercel/hosting receives normal network requests. Its access/error-log collection, retention and processing configuration are not specified in this repository and must be checked in the publisher's account and vendor documentation.
- Provider-supplied image URLs may load directly in the browser. Following a third-party “Onde ver” link navigates to that external service; those services may receive technical identifiers such as IP address and browser information and apply their own policies.
- Google Fonts has been removed from the app stylesheet to avoid a font request to a separate font host.
- The web code requests no Android native location, contacts, camera, microphone, or notification permissions. Crest upload uses the browser file picker. The native APK manifest/wrapper is not part of this repository.

## Provisional Play Console mapping

Do not answer “no data collected/shared” solely from the absence of accounts. Confirm the hosting logs, direct image requests, wrapper and all enabled provider plans first.

| Data category | Source behavior | Provisional handling |
|---|---|---|
| Account/profile/contact information | No account or profile system. Competition/team fields may contain names, cities, venues, and free text, stored only in the browser by current code. | Not transmitted by application code to an ARENA account service. Reassess if registration/contact workflows are added. |
| User files/photos | Crest image is selected and stored locally in browser storage. | Not uploaded by current application code; confirm WebView/native wrapper does not back up or transmit it. |
| Sports activity | Public fixtures, scores, league/team identifiers, and query parameters are fetched from providers via the server. | Primarily public sports data, not user activity. Review exact provider requests, hosting logs and provider terms. |
| Device/network identifiers | Network requests to the ARENA host and, for provider image URLs or user-followed external links, those third-party hosts. | Ask hosting/provider vendors what IP/user-agent/log information they collect, retain, or share and declare as required by Play's current definitions. |
| Location, contacts, health, financial data, messages | No request or collection path found in the web source. | Not observed in this repository; verify the APK permissions and all included native SDKs. |

## Before submitting the form / publishing

1. Inspect the final APK/AAB manifest and every native dependency/SDK, then compare with the “not observed” items above.
2. Review Vercel access/error logs, retention, region, processors and privacy terms; review the enabled Sportmonks/API-SPORTS contracts and image-host behavior.
3. Ensure the public policy at `/privacy.html` names the legal publisher/controller and a real privacy/support contact. That identity is not available in this repository and is deliberately called out in the policy as a release blocker.
4. Confirm the Play Data Safety answers describe data collection/sharing, security, deletion and retention for the published build. Update the public policy and this worksheet when behavior changes.
5. If account creation is introduced, add in-app account deletion and a public web deletion-request route before launch. The current prototype does not create accounts, so account deletion is not currently applicable.
6. Exercise the in-app “Apagar dados locais” control and verify it removes all ARENA-prefixed local records on the target WebView/device.
