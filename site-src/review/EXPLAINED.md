# My portfolio, explained

I use this site to show my systems software, accessibility work, and research. The host serves files to the browser, so it is a static site. HTML gives the page structure, CSS sets its look, and JavaScript adds behavior.

## Files and folders

- `README.md` — Setup, build, and testing instructions.
- `site-src/review/EXPLAINED.md` — This interview guide.
- `index.html` — The generated page that visitors get.
- `.nojekyll` — Tells GitHub Pages to publish the files as they are.
- `Anirudh_Yadav_Boosa_Resume.pdf` — My public résumé.
- `Anirudh_Yadav_Boosa_CV.pdf` — My public research CV.
- `talkback-results.webp` — An older CueReport screenshot.
- `.github/` — GitHub’s repository settings.
- `.github/workflows/` — Automated task definitions.
- `.github/workflows/portfolio-gate.yml` — The commands GitHub runs on pull requests and changes to `main`.
- `My_Claude_Code_/` — An archived prototype with its own source, tests, and settings.
- `site-src/` — The files I edit to build and check the portfolio.
- `site-src/index.template.html` — Page structure, visual rules, and browser behavior in one file.
- `site-src/content.md` — Hero copy, contact links, app URLs, and the form setting.
- `site-src/build.py` — Fills in the template, embeds fonts, and copies assets into the preview.
- `site-src/photo-wide.webp` — The hero photo used at every width.
- `site-src/photo-wide-mobile.webp` — An earlier mobile crop kept in the repo.
- `site-src/package.json` — Lists tools and names the validator commands.
- `site-src/package-lock.json` — Records exact tool versions for repeatable installs.
- `site-src/.htmlvalidate.json` — Sets which HTML rules to check.
- `site-src/.gitignore` — Keeps locally generated files out of Git.
- `site-src/LUCIDE-LICENSE.txt` — License notices for the icons.
- `site-src/check.js` — Runs the browser tests and writes the audit summary.
- `site-src/check-hero.js` — Measures contrast behind actual rendered text.
- `site-src/check-palette.js` — Checks that styles use colors from the shared palette.
- `site-src/check-documents.py` — Scans the page and PDFs for phone numbers.
- `site-src/check-breaks.js` — Introduces faults in temporary copies to make sure the checks catch them.
- `site-src/review/` — Screenshots and test reports, grouped by revision.
- `site-src/shots/` — An older project screenshot.
- `site-src/activities/` — Optional activity photos, when supplied.
- `site-src/node_modules/` — Installed tools.
- `site-src/dist/` — Local build and form preview.
- `site-src/audit.json` — Current measurements for the footer.

## From template to live site

1. In `site-src`, run `npm ci` to install the recorded tools. See the README for the browser, Java, and Python setup.
2. Run `python3 build.py https://anirudh763.github.io/portfolio/ --publish`. Python inserts the text, links, and audit results, embeds fonts, and writes the preview and root `index.html`.
3. Run `python3 build.py --form-preview`, then the checks below. Run `node check.js` once to record measurements, rebuild with the same publish command, then run it again to check the page’s own summary.
4. Commit, or save to Git, the source and generated `index.html` together. GitHub Pages serves the root of `main` after the change lands.

## How the page works

**Hero.** The browser crops the same photo to fit. At 1024 px and wider, dark copy floats over bright mist in the photo. The photo stays fixed when motion is allowed. Below 1024 px, the copy sits beneath the photo so it has room and a plain background.

**Motion.** CSS fades and lifts the greeting, sentence, and button in sequence. A visibility check starts section entrances as they come into view. Reduced motion removes these effects and lets the photo scroll normally. With JavaScript off, the content and navigation are visible from the start.

**Controls.** Display saves theme, text size, and motion in this browser. Details opens a dialog, a window that keeps keyboard focus inside until it closes and returns focus to its button. With JavaScript off, Details expands in place. The form appears when `FORM_ENDPOINT` has an address. It checks fields and sends to that service. A hidden field and brief wait deter basic spam. With JavaScript off, the browser can submit directly. Today visitors have email and social links.

## Checks, in order

1. `npm run check:html` and `npm run check:nu` read the template, built page, and form preview for markup mistakes.
2. `node check.js` opens the page in a browser and checks contrast, keyboard navigation, layouts, motion, dialogs, forms, and document privacy.
3. `node check-breaks.js` introduces 59 faults and expects each to fail.
4. GitHub runs these checks automatically. That is continuous integration, or CI.

## Five interview questions

1. **Why keep it static?** The site mostly presents work. Files and browser features are enough.
2. **Why stack the hero?** The photo has too little clear space for readable text on narrower screens.
3. **What did you test for accessibility?** Keyboard use, contrast, and layouts. Manual screen-reader testing is still pending.
4. **Why intentionally break the page?** Passing alone cannot show a check catches mistakes.
5. **Where did you use AI?** AI helped write the site, build scripts, and checks. I supplied the content, design decisions, and approval.

## How I make changes

- **Text.** Edit `site-src/content.md` for the hero or links and `site-src/index.template.html` for section copy.
- **Project.** Edit the card’s description, Details, evidence, and links in the template. Change templated app URLs in `content.md` and expected links or headings in `check.js`.
- **Photo.** Replace `site-src/photo-wide.webp`. If dimensions change, update the template. Recheck the crop, contrast, and alternative text, the image description.
- **Résumé.** Replace `Anirudh_Yadav_Boosa_Resume.pdf` with the public PDF. Rebuild, run `node check.js` for the phone scan, and commit.
