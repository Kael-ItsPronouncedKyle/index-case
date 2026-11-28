# Index Case

Outbreak investigation cases for epidemiology students. The live site is built from `main`.

## Layout
- `src/` holds every part of every page. Edit here, never the built pages.
- `sh build.sh` rebuilds `index.html` (case picker), `banquet/`, `hotel/`, `mainstreet/` and `instructor/` from `src/`.
  Commit the source and the rebuilt pages together.
- `tests/` plays each case at every level through its own buttons, in jsdom, on fresh random datasets,
  and checks the CSV export, the link settings, the picker and the instructor page.
  Run: `npm install --no-save jsdom@24.1.3 && node tests/run.js 2` (the number is runs per case, level and profile).
- `middleware.js` is the password lock (Vercel Routing Middleware). It does nothing until `SITE_PASSWORD` is set in
  the Vercel project's environment variables and the site is redeployed. Check it with `node tests/middleware-test.js`.
- Every page loads Vercel Web Analytics (`/_vercel/insights/script.js`); it reports only once Analytics is enabled
  for the project in the Vercel dashboard.
- `.github/workflows/check.yml` runs the same checks on every push.

## Link settings (any case, or the picker, which passes them on)
- `?level=ug|mph|mha|epi` fixes the level; the other levels are hidden.
- `?data=class` gives everyone the standard dataset; `?data=<word>` gives everyone on that link one shared dataset.
  With no `data`, each student draws their own dataset when they start.
- `?tries=<n>` limits finished runs at a level in one browser.

## Results files
One CSV layout for all cases (`src/shared/export.js`, COLUMNS). Columns are append-only.
v4 (Nov 27) added minutes per app, active minutes, the link level, the dataset mode and three exit-survey answers.
The instructor page (`/instructor/`) loads these files in the browser; nothing is uploaded.
