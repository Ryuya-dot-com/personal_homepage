# Ryuya Komuro / 小室竜也 — Personal Website

Static bilingual academic website organized into dedicated pages:

- `index.html` — profile and site overview
- `publications.html` — complete papers, bilingual summaries, and keyword filters
- `talks.html` — complete conference-presentation list
- `cv.html` — education, appointments, awards, and grants
- `projects.html` — CRAN software, live GitHub Pages applications, teaching materials, and grouped research resources; work in progress is collected in a collapsed section

The site is designed for GitHub Pages and has no build step.

The [design specification and comparison of six design systems](DESIGN.md) covers the shared layout, typography, spacing, and accessibility rules. All five pages use the same stylesheet and interaction script.

For an optional local regression check with Playwright and Chromium already available, run `node _checks/site.cjs`. Set `CHROMIUM_PATH` to use a specific local Chromium executable.
