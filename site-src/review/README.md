# Initial portfolio restructure review

The [current visual and accessibility report](visual/README.md) covers the later design and CV-backed revision. This report records the earlier screenshots and measurements.

The before captures use `main` at `f180d8a`. The after captures use the generated root page on `site/restructure`. Captures use Chromium at 1× scale, with JavaScript disabled and the audit panel collapsed. The browser emulates the system color scheme.

## Screenshots

| Viewport | Before | After | New hero |
| --- | --- | --- | --- |
| 390 × 844 | [Light](before-390-light.webp) · [Dark](before-390-dark.webp) | [Light](after-390-light.webp) · [Dark](after-390-dark.webp) | [Light](hero-390-light.webp) · [Dark](hero-390-dark.webp) |
| 900 × 900 | | | [Light](hero-900-light.webp) · [Dark](hero-900-dark.webp) |
| 1440 × 900 | [Light](before-1440-light.webp) · [Dark](before-1440-dark.webp) | [Light](after-1440-light.webp) · [Dark](after-1440-dark.webp) | [Light](hero-1440-light.webp) · [Dark](hero-1440-dark.webp) |

| Measurement | Before | After |
| --- | ---: | ---: |
| Visible words, audit collapsed | 1,797 | 546 |
| Visible words, audit expanded | 1,919 | 668 |
| Full page height at 390 px, both themes | 13,526 px | 5,114 px |
| Full page height at 1440 px, both themes | 8,626 px | 4,605 px |

Word counts use rendered text, including navigation and contact links. Page height comes from `document.documentElement.scrollHeight` with the audit collapsed. The split hero is 720 px tall at both 900 and 1440 px in a 900 px-tall viewport. The greeting is 55.84 px at 1440 px. Below 900 px, the browser loads the mobile crop of the same wide photo.

| Hero asset | Dimensions | Size |
| --- | --- | ---: |
| [Wide](../photo-wide.webp) | 1440 × 1028 | 165,520 bytes |
| [Mobile crop](../photo-wide-mobile.webp) | 480 × 554 | 44,864 bytes |

The WebP files contain only pixel data. The mobile crop frames the whole head and shoulders. The desktop layout crops the wide photo around the subject.

## Accessibility gate

The [gate output](gate.json) reports `"ok": true`, and the [deliberate-break log](deliberate-breaks.txt) records 19 of 19 cases rejected for the expected reason. The old PR recorded its 19-case result without the harness. This branch provides a repeatable replacement in [check-breaks.js](../check-breaks.js).

| Check | Light | Dark |
| --- | ---: | ---: |
| axe-core 4.14.1 violations | 0 | 0 |
| Lowest text contrast | 6.55:1 | 9.17:1 |
| Keyboard stops with a visible focus ring | 24/24 | 24/24 |
| Lowest focus-ring contrast | 5.98:1 | 10.10:1 |

The smallest target is 40 px tall at each tested width. No horizontal overflow appeared at 320 px, 200% zoom, or 200% text size. With JavaScript disabled, the gate found all 21 expected headings and 23 expected links in order. The two hero photo variants are checked against the exact requested alt text, with the previous minimum alt length still used for other images. Manual screen-reader testing is pending.

## App homepages

These are the exact `homepageUrl` values returned by `gh repo view`. Each returned HTTP 200 after redirects.

| Project | GitHub homepage |
| --- | --- |
| HashWing | [https://flightseal.vercel.app](https://flightseal.vercel.app) |
| CueReport | [https://talkback-triage-pilot.vercel.app/](https://talkback-triage-pilot.vercel.app/) |
| LeaseQ | [https://leaseq.vercel.app/](https://leaseq.vercel.app/) |
| Mavframe | [https://mavframe.vercel.app](https://mavframe.vercel.app) |
| Issue Warehouse | [https://a11y-issue-warehouse.vercel.app/](https://a11y-issue-warehouse.vercel.app/) |

The Apple contribution links to the merged pull request and upstream repository. The project evidence comes from committed or upstream records. [HashWing benchmark](https://github.com/anirudh763/flightseal/blob/main/docs/bench/2026-11-28-linux-ci-80ab5ff/summary.md) · [CueReport README](https://github.com/anirudh763/talkback-triage-pilot#the-study) · [Apple PR #138](https://github.com/apple/pkl-swift/pull/138) · [LeaseQ README](https://github.com/anirudh763/leaseq#evidence) · [Mavframe benchmark](https://github.com/anirudh763/mavframe/blob/main/handbook/bench/2026-11-29-linux-9b7f155.md) · [Issue Warehouse results](https://github.com/anirudh763/a11y-issue-warehouse/blob/main/results/summary.md)

## Link audit

The [HTTP log](link-status.tsv) covers all 21 distinct page anchor destinations plus the canonical URL and both hero assets. Local fragments also exist as page IDs, and both PDFs return 200 on the current Pages site. LinkedIn is the sole HTTP exception. Its profile is indexed at the requested address, but its server returned 999 to direct GET requests from curl and Chromium. [LinkedIn profile](https://www.linkedin.com/in/anirudhyadavboosa)

| Change | Old link or label | New link or label |
| --- | --- | --- |
| Remove brand link | `#top` | |
| Remove Featured work navigation | `#work` | Projects uses existing `#projects` |
| Remove Papers navigation | `#papers` | The section ID remains `#papers` |
| Replace Background navigation | `#background` | Timeline → `#timeline` |
| Rename résumé link | Resume (PDF, 1 page) | Résumé → `Anirudh_Yadav_Boosa_Resume.pdf` |
| Rename CV link | CV (PDF, 2 pages) | CV → `Anirudh_Yadav_Boosa_CV.pdf` |
| Add HashWing demo | | `https://flightseal.vercel.app` |
| Rename HashWing code link | flightseal on GitHub | HashWing repository, same URL |
| Replace CueReport demo | `https://anirudh763.github.io/talkback-triage-pilot/` | `https://talkback-triage-pilot.vercel.app/` |
| Rename CueReport code link | Pilot code and data on GitHub | CueReport repository, same URL |
| Remove CueReport protocol link | `https://github.com/anirudh763/talkback-triage-pilot/blob/main/LABELING.md` | |
| Rename Apple contribution link | Pull request #138 on GitHub | Merged pull request, same URL |
| Add Apple repository link | | `https://github.com/apple/pkl-swift` |
| Add LeaseQ demo | | `https://leaseq.vercel.app/` |
| Rename LeaseQ code link | leaseq on GitHub | LeaseQ repository, same URL |
| Add Mavframe demo | | `https://mavframe.vercel.app` |
| Rename Mavframe code link | mavframe on GitHub | Mavframe repository, same URL |
| Add Issue Warehouse demo | | `https://a11y-issue-warehouse.vercel.app/` |
| Rename Issue Warehouse code link | Dataset and code on GitHub | Issue Warehouse repository, same URL |
| Remove research suite link | `https://github.com/anirudh763/portfolio/tree/main/My_Claude_Code_` | |
| Remove Kitchen Ledger demo | `https://anirudh763.github.io/mealplanner/` | |
| Remove Kitchen Ledger code link | `https://github.com/anirudh763/mealplanner` | |
| Remove Amazon clone link | `https://github.com/anirudh763/Amazon-Clone` | |
| Rename GitHub contact link | GitHub profile | Find me on GitHub, same URL |

## Files awaiting a decision

- `My_Claude_Code_/` holds the older prototype.
- `Anirudh_Yadav_Boosa_Resume.pdf` and `Anirudh_Yadav_Boosa_CV.pdf` are byte-for-byte the copies from `main` and may be out of date. The CV still contains the former CueReport URL and project wording. Replace the PDFs when ready.
- `talkback-results.webp` and `site-src/shots/talkback-results.webp` are the old CueReport screenshot copies. The new page no longer references them.
