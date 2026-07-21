# WestSUS Web App — Session Handoff

Last updated: end of the build session that added Feasts, Search, priest anniversary/notes/edit,
location filtering, and liturgy region/reorder.

## What this is
A Progressive Web App (PWA) that replaces the WestSUS iOS app, so there are no more weekly Xcode
reinstalls. It lives in `/Users/bishopg/Downloads/WestSUS/web/` and is deployed as a **public GitHub
Pages site** at:

**https://bishopgregory.github.io/WestSUS/**  (repo: `BishopGregory/WestSUS`, public)

Add it to the Home Screen in Safari (Share → Add to Home Screen) for a full-screen app icon.

## Backend (unchanged Google infrastructure)
- Same Google Sheet + Apps Script as the iOS app.
- Web App URL (in `data.js` as `WEBAPP_URL`):
  `https://script.google.com/macros/s/AKfycbyWTynARLwVIokDNXeJhDikB2BTynGQm57XrxmluEt733oVEKJdCSZDNDBcZEgmPjUp/exec`
- Sheet tabs used: **Visit Schedule** (the rotation), **Churches Reference**, **Priests** (added this
  project — holds the roster incl. phones), **Visit History**.
- Writes from the app POST with `Content-Type: text/plain` to avoid a CORS preflight Apps Script
  can't answer.
- **Golden rule when changing the Apps Script:** always redeploy via **Deploy → Manage deployments →
  edit the existing one → New version → Deploy** (keeps the same URL). NEVER "New deployment"
  (mints a new URL and breaks the app).

## Files in web/ (this is the deploy folder — drag its CONTENTS to the repo root)
- `index.html` — the entire app (vanilla JS, no build step). 6 tabs.
- `data.js` — non-sensitive data: PDF_RANK (seniority), Florida/Central visiting clergy,
  LOCATIONS_BY_REGION (schedule picker), LOCATIONS_FULL (churches directory), MAJOR_FEASTS +
  DEFAULT_FEAST_VISITS. **No priest roster / no phone numbers here** (privacy).
- `sw.js` — service worker (offline shell cache, network-first w/ 3s timeout).
- `manifest.json`, `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `icon.png` — PWA icons.
- `DEPLOY.md` — full deploy + Priests-tab setup instructions.
- NOT in this folder (kept out on purpose — contains phone numbers): the Apps Script snippet is at
  `../APPS_SCRIPT_priests.gs.txt` (parent WestSUS folder). Never upload that to the public repo.

## Tabs & features (parity with the iOS app)
1. **Schedule** — live from the sheet. Add/edit/delete visits, month sections, area color badges,
   done rows greyed, today highlighted, previous-visit gap (red >400d), offline cache + "not saved"
   retry banner, calendar `.ics` export (📆), unscheduled list (☰).
2. **Priests** — roster fetched live from the sheet's Priests tab (cached offline). Search, seniority
   order, Hegumen tags, anniversary countdown badges. Tap a priest for detail: next-anniversary
   (priesthood + hegumen), **Copy anniversary message** (exact iOS wording), **private notes**
   (device-local), and **Edit** (writes back to the sheet — needs the endpoint below).
3. **Locations** — full church/community directory. Filter chips (All/Churches/Communities + state),
   search, red-dot = not-yet-scheduled, **Add location** (＋, saved device-local).
4. **Liturgy** — device-local distributions. Create (date, commemoration 1–3, water litany 1–4 with
   season-aware naming). Add clergy: **region quick-add** (All WestSUS / by state / Florida / Central),
   full searchable diocese pool, manual outside-diocese add. Senior hierarchs (HE Met. Youssef, HG
   Bishop Basil, HG Bishop Gregory) pinned to top. **Reorder** with ↑/↓. Auto-assign by seniority,
   copy per-priest message ("Beloved Abouna…") or full distribution text.
5. **Feasts** — seeded from 2017–2026 records. Toggle **By year / By feast**, monk-priest badge on
   2017–2018, add/edit/delete records (device-local, key `westsus_feasts_v1`).
6. **Search** — across priests, churches, and liturgy distributions (matches iOS scope).

## ⚠️ OUTSTANDING — do this to finish priest editing
The **Edit priest** button writes to the sheet via a new `updatePriest` endpoint that is **not yet
deployed**. To enable it (one-time):
1. Open `APPS_SCRIPT_priests.gs.txt` (in the parent WestSUS folder). It now contains an updated
   `getPriestsData` (returns each priest's sheet row) plus a new `updatePriestInSheet`.
2. In the Apps Script editor, replace the old `getPriestsData` with the new one, and paste
   `updatePriestInSheet` at the bottom.
3. In `doPost(e)`, add: `if (action === "updatePriest") return updatePriestInSheet(data);`
4. Redeploy (Manage deployments → New version).
Until then, editing a priest updates the app locally but the save will fail on sync — edit priests in
the Google Sheet's Priests tab instead (works fine).

## Data that is device-local (not synced across devices)
Liturgy distributions, priest private notes, added locations, and feast records live in the browser's
localStorage per device. Schedule + priest roster + churches are live/shared. Moving the device-local
items into the sheet is a possible future step.

## Known deferred (iOS features not yet ported)
- Church detail view with per-church visit history/logs and "log a past visit" (the sheet's Visit
  History tab holds this data; the Locations tab currently shows directory + scheduled status only).
- Priest note *categories* (iOS had categories; web uses simple dated free-text notes).
- Anniversary push notifications (a daily Apps Script email trigger is the easy web equivalent).
- In-app "add new priest" (add rows in the sheet's Priests tab instead).

## How to resume
The repo is public at `BishopGregory/WestSUS`. To change the app: edit files in `web/`, then either
drag the changed files into the repo on github.com (Add file → Upload files → Commit), or push via git
(a local git repo is already initialized in `web/`). Changes go live within ~1 minute; reopening the
app picks them up. Test locally by serving the folder (e.g. `python3 -m http.server` in `web/`).
