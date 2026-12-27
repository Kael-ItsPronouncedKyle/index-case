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
- `?tips=off` starts the first-time tips switched off (students can switch them on). `?practice=off` hides the practice-case offer.

## Practice case
`practice/` is a five-minute, unscored office-potluck outbreak that walks through every app with hints (`src/practice/practice.js`).
The start screen of each case offers it; `?back=<case>` sends the student back to that case when they finish.

## Results files
One CSV layout for all cases (`src/shared/export.js`, COLUMNS). Columns are append-only.
v4 (Nov 27) added minutes per app, active minutes, the link level, the dataset mode and three exit-survey answers.
v5 (Dec 27) added “Bottom line: read this one first” and stopped scoring writing. Limitations (of 20) is blank until an instructor marks it.

## What students write
The game does not score the bottom line, the limitations section or the defense of the call. The review shows each one next to a
model answer and a short checklist (`src/shared/written.js`), and the instructor marks the words from the results file.
A word check flags a bottom line that reads like unsafe advice or names the wrong source. It never changes a score.

The instructor page (`/instructor/`) loads these files in the browser; nothing is uploaded.
