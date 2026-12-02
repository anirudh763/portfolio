# Anirudh Yadav Boosa · Portfolio

[Live portfolio](https://anirudh763.github.io/portfolio/)

Start with [LeaseQ’s PostgreSQL claim logic](https://github.com/anirudh763/leaseq/blob/fa6d9515f3e803ee6d5f00e32cb3ebd3da9018c5/leaseq/queue.py#L82) and [stale-worker test](https://github.com/anirudh763/leaseq/blob/fa6d9515f3e803ee6d5f00e32cb3ebd3da9018c5/tests/test_api.py#L147), [FlightSeal’s verifier](https://github.com/anirudh763/flightseal/blob/9edb8a4d5e797d7c0dc2837645aec5764b130ad0/src/main.cpp#L190), and the [merged Apple pkl-swift fix](https://github.com/apple/pkl-swift/pull/138/files).

A static portfolio about systems software, accessibility tools, and research. The page uses HTML, CSS, embedded fonts, and one inline script. System color and motion settings apply by default. Without JavaScript, the navigation and expandable case studies still work.

| Path | Purpose |
| --- | --- |
| `index.html` | Generated page served by GitHub Pages. Edit the template and rebuild. |
| `site-src/index.template.html`, `site-src/content.md` | Markup, styles, enhancements, hero copy, and URLs. |
| `site-src/photo-wide.webp`, `site-src/photo-wide-mobile.webp` | Outdoor hero photo and its mobile crop. |
| `Anirudh_Yadav_Boosa_Resume.pdf`, `Anirudh_Yadav_Boosa_CV.pdf` | Public résumé and CV, copied into the preview build. |
| `site-src/check.js`, `site-src/check-breaks.js` | Browser accessibility gate and deliberate regressions. |
| `site-src/LUCIDE-LICENSE.txt` | Lucide and Feather license notices, included in the generated page. |
| `My_Claude_Code_/` | Older prototype, outside the portfolio build. |

## Rebuild and check

Run these commands from the repository root with Node.js 24, npm, and Java 17 or newer installed. Use a Python 3 environment with `pypdf==7.2.0` for the document audit.

```sh
cd site-src
npm ci
npx playwright install chromium
python3 build.py https://anirudh763.github.io/portfolio/ --publish
python3 build.py --form-preview
npm run check:html
npm run check:nu
node check.js
python3 build.py https://anirudh763.github.io/portfolio/ --publish
node check.js
node check-breaks.js
```

The first check measures the page and writes `audit.json`. It can exit with `"ok": false` while the displayed audit is missing or stale. The second check must print `"ok": true`. The publish command generates the root `index.html`.

GitHub Actions runs HTML-Validate and the Nu Html Checker on the source template, published HTML, and form fixture. The browser gate measures both themes, the display preferences, keyboard focus, dialogs, the mobile menu, reduced motion, and layout at narrow widths and enlarged text. It also checks the committed evidence URLs and exercises the contact form with a fixture. Manual testing with TalkBack, VoiceOver, and NVDA is pending.

## Activity photos

Place JPEGs in `site-src/activities/` and rebuild. The page automatically uses photos named `accesscomputing.jpg`, `buffalo.jpg`, and `capstone.jpg` in the corresponding activity rows. `stars.jpg` and `ur2phd.jpg` appear with their award entries. The remaining entries use inline icons. To describe the image itself, you can add an override such as `- ACCESSCOMPUTING photo alt: [description]` to `content.md`.

## Deployment and data

GitHub Pages serves the root HTML and public assets. The page stores display preferences in the browser under `portfolio-display` and has no sign-in or application database. Email, LinkedIn, and GitHub are external contact links. Keep local configuration and credentials outside the generated HTML and public source.

## Contact form

Leave `FORM_ENDPOINT` empty to show the email, LinkedIn, and GitHub links. To enable the form, enter a direct HTTPS form-service URL and rebuild. The service must accept a cross-origin form POST for in-page submission and accept a native HTML POST for visitors with JavaScript off. Configure the service to reject a filled `_gotcha` field and enforce its own abuse controls. The page's three-second check runs in JavaScript. A plain static HTML form has no client-side timer with JavaScript disabled.

`python3 build.py --form-preview` produces an unpublished fixture with a reserved test address. The gate intercepts that address locally and never sends a real message.

The site and its build scripts were written with AI assistance.
