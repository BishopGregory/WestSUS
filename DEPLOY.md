# WestSUS Web App — Deployment Guide

This folder is a complete, self-contained web app (a PWA). No build step, no server to run.
It talks to the same Google Sheet / Apps Script the iPhone app uses.

Files:
- `index.html` — the whole app (Schedule, Priests, Locations, Liturgy)
- `data.js` — priest/clergy/location data (edit here when a priest is added)
- `sw.js` — service worker (offline caching)
- `manifest.json` — app metadata for "Add to Home Screen"
- `icon-192.png`, `icon-512.png`, `apple-touch-icon.png`, `icon.png` — app icons

---

## Option A — GitHub Pages (recommended, free, permanent)

You'll do this once. After that, every update is one push and everyone gets it instantly.

### 1. Create a GitHub account (if you don't have one)
Go to https://github.com and sign up (free). Skip if you already have one.

### 2. Create a new repository
- Click the **+** (top-right) → **New repository**.
- Name it `westsus` (or anything).
- Set it to **Public** (required for free GitHub Pages).
- Do **not** add a README (this folder already has files).
- Click **Create repository**.

### 3. Upload the files
Two ways:

**Easiest (web upload):**
- On the new empty repo page, click **uploading an existing file**.
- Drag in EVERYTHING inside this `web/` folder (index.html, data.js, sw.js, manifest.json, and all the icon .png files). Do NOT drag the `web` folder itself — drag its contents so `index.html` sits at the repo root.
- Click **Commit changes**.

**Or with git (if you have it set up):**
```bash
cd /Users/bishopg/Downloads/WestSUS/web
git init
git add .
git commit -m "WestSUS web app"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/westsus.git
git push -u origin main
```

### 4. Turn on GitHub Pages
- In the repo, go to **Settings** → **Pages** (left sidebar).
- Under "Build and deployment" → **Source**, choose **Deploy from a branch**.
- Branch: **main**, folder: **/ (root)**. Click **Save**.
- Wait ~1 minute. The page will show your live URL:
  `https://YOUR_USERNAME.github.io/westsus/`

### 5. Add to your iPhone home screen
- Open that URL in **Safari** (must be Safari, not Chrome, for full PWA support on iOS).
- Tap the **Share** button → **Add to Home Screen** → **Add**.
- You now have a WestSUS icon that opens full-screen, never expires, and works offline.
- Repeat on your iPad and any other device.

### Updating later
Edit the files (or ask Claude to), re-upload/commit them, and within a minute the change is
live for everyone. On the phone, just reopen the app — the service worker fetches the new version.

---

## Option B — All-in-one on Google Apps Script (no GitHub)

The same Apps Script that serves your schedule API can also serve this web page. Slightly
clunkier URL, but nothing new to sign up for. Ask Claude to convert `index.html` into an
`HtmlService` doGet route if you'd prefer this. (Not set up yet — Option A is recommended.)

---

## One-time: move the priest roster into the sheet (keeps phones out of the public repo)

The priest list (names, churches, dates, **and phone numbers**) now lives in a
"Priests" tab in your Google Sheet, not in the code. Set it up once:

1. Open the Apps Script editor for your sheet.
2. Open `APPS_SCRIPT_priests.gs.txt` (in this folder), copy ALL of it, and paste it
   at the **bottom** of your script (below the last function). Save.
3. In your existing `doGet(e)`, add this one line next to the `getSchedule` check:
   `if (action === "getPriests") return getPriestsData();`
4. In the function dropdown, select **seedPriests** and click **Run** once. This
   creates and fills the "Priests" tab with all 37 priests.
5. **Deploy → Manage deployments → edit the current one → New version → Deploy.**

From now on, add or edit a priest by editing the "Priests" tab in Google Sheets —
no code change needed. Until this is done, the app's Priests tab shows a short
"set up the Priests tab" message instead of the list.

## Notes
- **Privacy:** the URL is unlisted but technically public, like your Apps Script URL. Phone
  numbers are NOT in the repo — they load live from the private Google Sheet. If you want
  it locked to specific Google accounts, ask Claude about adding a passcode gate or Google sign-in.
- **Liturgy distributions** are currently saved per-device (in the browser). Schedule, priests, and
  locations are shared/live. Syncing liturgy across devices is a future step (moving it into a
  Sheet tab).
- **Adding a new priest:** edit the `PRIESTS` array and `PDF_RANK` in `data.js`, then redeploy.
