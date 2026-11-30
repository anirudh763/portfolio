# Anirudh Yadav Boosa · Portfolio

[Live portfolio](https://anirudh763.github.io/portfolio/)

A static portfolio about my systems software, accessibility tools, and research. It uses HTML and CSS, with light and dark themes and embedded fonts. The page runs no JavaScript.

| Path | Purpose |
| --- | --- |
| `index.html` | Generated page served by GitHub Pages. Edit the template and rebuild. |
| `site-src/index.template.html`, `site-src/content.md` | Page markup, styles, hero copy, and contact and demo URLs. |
| `site-src/photo-wide.webp`, `site-src/photo-wide-mobile.webp` | Wide hero photo and its mobile crop. |
| `Anirudh_Yadav_Boosa_Resume.pdf`, `Anirudh_Yadav_Boosa_CV.pdf` | Public résumé and CV, copied into the preview build. |
| `site-src/check.js`, `site-src/check-breaks.js` | Browser accessibility gate and deliberate-break checks. |
| `My_Claude_Code_/` | Older prototype, outside the portfolio build. |

## Rebuild and check

Run these commands from the repository root with Node.js, npm, and Python 3 installed.

```sh
cd site-src
npm ci
npx playwright install chromium
python3 build.py https://anirudh763.github.io/portfolio/
node check.js
python3 build.py https://anirudh763.github.io/portfolio/
node check.js
node check-breaks.js
python3 build.py https://anirudh763.github.io/portfolio/ --publish
```

The first check measures the page and writes `audit.json`. It can exit with `"ok": false` while the displayed audit is missing or stale. The second check must print `"ok": true`. The final command generates the root `index.html` for GitHub Pages. The build embeds Atkinson Hyperlegible and IBM Plex Mono from npm and uses the PDFs already at the repository root.

The gate checks both themes for axe-core violations, text contrast of at least 4.5:1, and visible keyboard focus. It also checks target heights of at least 24 px, overflow at narrow widths and with enlarged text, both hero photo variants, and the expected headings and links with JavaScript disabled. The “This page, checked” panel shows the measured results. The automated checks cover only part of accessibility, and manual testing with TalkBack, VoiceOver, and NVDA is pending.

The site and its build scripts were written with AI assistance.
