# Portfolio visual, accessibility, and content review

Chromium at 1× scale, with local images and embedded fonts. The visual pass inspected 390, 768, 1024, and 1440 px in both themes. The full-page captures show the shipped configuration with the contact form absent.

| Width | Light | Dark |
| --- | --- | --- |
| 390 px | [Full page](page-390-light.webp) · [Hero](hero-390-light.webp) | [Full page](page-390-dark.webp) · [Hero](hero-390-dark.webp) |
| 768 px | [Full page](page-768-light.webp) · [Hero](hero-768-light.webp) | [Full page](page-768-dark.webp) · [Hero](hero-768-dark.webp) |
| 1024 px | [Full page](page-1024-light.webp) · [Hero](hero-1024-light.webp) | [Full page](page-1024-dark.webp) · [Hero](hero-1024-dark.webp) |
| 1440 px | [Full page](page-1440-light.webp) · [Hero](hero-1440-light.webp) | [Full page](page-1440-dark.webp) · [Hero](hero-1440-dark.webp) |

## Sections and states

| Section | 390 light | 390 dark | 1440 light | 1440 dark |
| --- | --- | --- | --- | --- |
| Sticky top bar | [390 light](top-bar-390-light.webp) | [390 dark](top-bar-390-dark.webp) | [1440 light](top-bar-1440-light.webp) | [1440 dark](top-bar-1440-dark.webp) |
| Hero | [390 light](hero-390-light.webp) | [390 dark](hero-390-dark.webp) | [1440 light](hero-1440-light.webp) | [1440 dark](hero-1440-dark.webp) |
| About | [390 light](about-390-light.webp) | [390 dark](about-390-dark.webp) | [1440 light](about-1440-light.webp) | [1440 dark](about-1440-dark.webp) |
| Technical skills | [390 light](skills-390-light.webp) | [390 dark](skills-390-dark.webp) | [1440 light](skills-1440-light.webp) | [1440 dark](skills-1440-dark.webp) |
| Education | [390 light](education-390-light.webp) | [390 dark](education-390-dark.webp) | [1440 light](education-1440-light.webp) | [1440 dark](education-1440-dark.webp) |
| Experience | [390 light](experience-390-light.webp) | [390 dark](experience-390-dark.webp) | [1440 light](experience-1440-light.webp) | [1440 dark](experience-1440-dark.webp) |
| Projects | [390 light](projects-390-light.webp) | [390 dark](projects-390-dark.webp) | [1440 light](projects-1440-light.webp) | [1440 dark](projects-1440-dark.webp) |
| Research | [390 light](research-390-light.webp) | [390 dark](research-390-dark.webp) | [1440 light](research-1440-light.webp) | [1440 dark](research-1440-dark.webp) |
| Awards | [390 light](awards-390-light.webp) | [390 dark](awards-390-dark.webp) | [1440 light](awards-1440-light.webp) | [1440 dark](awards-1440-dark.webp) |
| Activities | [390 light](activities-390-light.webp) | [390 dark](activities-390-dark.webp) | [1440 light](activities-1440-light.webp) | [1440 dark](activities-1440-dark.webp) |
| Publications | [390 light](publications-390-light.webp) | [390 dark](publications-390-dark.webp) | [1440 light](publications-1440-light.webp) | [1440 dark](publications-1440-dark.webp) |
| Contact | [390 light](contact-390-light.webp) | [390 dark](contact-390-dark.webp) | [1440 light](contact-1440-light.webp) | [1440 dark](contact-1440-dark.webp) |
| Footer and accessibility audit | [390 light](footer-390-light.webp) | [390 dark](footer-390-dark.webp) | [1440 light](footer-1440-light.webp) | [1440 dark](footer-1440-dark.webp) |
| Open Display panel | [390 light](display-390-light.webp) | [390 dark](display-390-dark.webp) | [1440 light](display-1440-light.webp) | [1440 dark](display-1440-dark.webp) |
| Open HashWing dialog | [390 light](dialog-390-light.webp) | [390 dark](dialog-390-dark.webp) | [1440 light](dialog-1440-light.webp) | [1440 dark](dialog-1440-dark.webp) |

- [Hovered project card](card-hover-1440-light.webp) · [Keyboard-focused project card](card-focus-1440-light.webp)
- [Open mobile navigation](menu-390-light.webp)
- [JavaScript disabled, case study expanded](no-js-390-light.webp) · [Reduced motion](reduced-motion-1440-dark.webp)
- Largest text size at 320 px in [light](larger-320-light.png) and [dark](larger-320-dark.png).

### Contact form fixture

`FORM_ENDPOINT` is empty in the public build. These screenshots use the exact form template with a locally intercepted test service. The success state sent no real message.

| State | 390 light | 390 dark | 1440 light | 1440 dark |
| --- | --- | --- | --- | --- |
| Empty | [390 light](form-empty-390-light.webp) | [390 dark](form-empty-390-dark.webp) | [1440 light](form-empty-1440-light.webp) | [1440 dark](form-empty-1440-dark.webp) |
| Inline errors | [390 light](form-errors-390-light.webp) | [390 dark](form-errors-390-dark.webp) | [1440 light](form-errors-1440-light.webp) | [1440 dark](form-errors-1440-dark.webp) |
| After success | [390 light](form-success-390-light.webp) | [390 dark](form-success-390-dark.webp) | [1440 light](form-success-1440-light.webp) | [1440 dark](form-success-1440-dark.webp) |

## Measurements and verification

| Measurement | Result |
| --- | --- |
| Uncompressed page weight at 390 px | 196,740 bytes (151,876 HTML, 44,864 photo) |
| Uncompressed page weight at 1440 px | 317,396 bytes (151,876 HTML, 165,520 photo) |
| Page height at 390 px | 12,192 px |
| Page height at 1440 px | 7,732 px |
| Script | One inline script, 198 lines |
| Accessibility gate | `ok: true`; 0 axe violations in both themes |
| Lowest base text contrast | 6.55:1 light; 9.17:1 dark |
| Desktop keyboard stops | 53/53 in both themes |
| Deliberate breaks | 50/50 deliberate breaks rejected for the expected reason. |
| Evidence URLs | 29 linked occurrences |

Page weight includes the inlined fonts, icons, and script. It excludes HTTP headers and files visitors open separately.

[Gate JSON](gate.json) · [Deliberate-break log](deliberate-breaks.txt) · [GitHub Actions runs](https://github.com/anirudh763/portfolio/actions/workflows/portfolio-gate.yml)

## CV fact changes

| Page area | Previous version | Current page from the CV |
| --- | --- | --- |
| UNT education | B.S. with May 2027 expected | Spells out UNT and retains B.S. in Computer Science and expected May 2027. |
| Buffalo education | 2023 to 2024 and a mixed education and campus-work entry | Jan 2023 to Dec 2024, Computer Science coursework, transferred to UNT. The mentoring role is now in Activities. |
| Senior thesis | Dates, advisor, and general development description | Aug 2026 to present. Adds CSCE 4999, solo authorship, AI/ML work in ArduPilot, and the PX4/Gazebo Classic test environment and ULog comparison. |
| DiscoverABILITY Lab | Dates, lab name, and a short general description | May 2025 to present. Names PI Dr. Stephanie Ludi and records the study, scanner evaluation, and review-classification work. The lab counts appear in Experience. |
| UR2PhD Scholar | Jun to Jul 2025, CRA and UNT | Keeps those dates and adds Dr. Stephanie Ludi as mentor, the funded project, and the research training. |
| Front Desk Assistant | May 2025 to present, UNT Housing and Residence Life | Keeps the dates and adds Area 3, four residence halls, and the duties stated in the CV. |
| Journal manuscript and poster | Short paper and poster entries | Full [J1] and [P1] citations. A. Y. Boosa is bold in [J1]. [P1] has no Boosa author text in the CV citation. |
| Awards | Mixed list of programs and service | CRA summer award and amount, research training course certificate, and the 2026–27 STARS selection. AREP is absent from the current CV list. |
| AccessComputing | Member since 2025 | Member from 2026 to present with the DO-IT Center affiliation. |
| Buffalo service | Peer mentoring mentioned in education | Student Leader and Peer Mentor from Jan to Dec 2024, with duties in Activities. |
| Senior capstone | Absent | Network IoT Detection, a team of four, with the accessible alerts and requirements described in the CV. |
| Skills | Absent | Five compact rows for Languages, Data & ML, Accessibility, Systems, and Research. |
| Downloads | Short labels in the hero and a single About download | Both places show the requested résumé and CV labels. The existing public PDF files remain in use. |

Neither the private CV nor its contact information is part of the branch. The CV attached for this revision contains a phone number and email address. A matching editable or public copy was unavailable, so the earlier public two-page CV remains the download.

## Numeric evidence

| Claim or identifier shown | Committed source | Occurrences |
| --- | --- | ---: |
| 363,732 records/s | [flightseal/summary.md](https://github.com/anirudh763/flightseal/blob/09d67669bde56e26cb6692ac2dec89e4d1d8144b/docs/bench/2026-11-28-linux-ci-80ab5ff/summary.md#L6) | 1 |
| C++17 | [flightseal/CMakeLists.txt](https://github.com/anirudh763/flightseal/blob/09d67669bde56e26cb6692ac2dec89e4d1d8144b/CMakeLists.txt#L5-L6) | 1 |
| SHA-256 | [flightseal/ARCHITECTURE.md](https://github.com/anirudh763/flightseal/blob/09d67669bde56e26cb6692ac2dec89e4d1d8144b/handbook/ARCHITECTURE.md#L47) | 1 |
| 64,542 records | [flightseal/summary.md](https://github.com/anirudh763/flightseal/blob/09d67669bde56e26cb6692ac2dec89e4d1d8144b/docs/bench/2026-11-28-linux-ci-80ab5ff/summary.md#L5-L7) | 1 |
| 2,000 records | [flightseal/demo.sh](https://github.com/anirudh763/flightseal/blob/09d67669bde56e26cb6692ac2dec89e4d1d8144b/tools/demo.sh#L36-L37) | 1 |
| 12 of 32 | [talkback-triage-pilot/pilot_run2_summary.txt](https://github.com/anirudh763/talkback-triage-pilot/blob/8c1dc75f5e71485af5216031d3508f4495add312/results/pilot_run2_summary.txt#L9-L12) | 2 |
| 1 | [talkback-triage-pilot/pilot_run2_summary.txt](https://github.com/anirudh763/talkback-triage-pilot/blob/8c1dc75f5e71485af5216031d3508f4495add312/results/pilot_run2_summary.txt#L9-L12) | 2 |
| 0.0034 | [talkback-triage-pilot/README.md](https://github.com/anirudh763/talkback-triage-pilot/blob/8c1dc75f5e71485af5216031d3508f4495add312/README.md#L66) | 2 |
| 75 real accessibility issues | [talkback-triage-pilot/REFERENCE.md](https://github.com/anirudh763/talkback-triage-pilot/blob/8c1dc75f5e71485af5216031d3508f4495add312/handbook/REFERENCE.md#L168) | 1 |
| 32 reports | [talkback-triage-pilot/pilot_run2_summary.txt](https://github.com/anirudh763/talkback-triage-pilot/blob/8c1dc75f5e71485af5216031d3508f4495add312/results/pilot_run2_summary.txt#L7) | 1 |
| 251.60 committed claims/s | [leaseq/README.md](https://github.com/anirudh763/leaseq/blob/a1ae6490dfb0636ba4785b46bcbbcc2bcaec0817/docs/bench/README.md#L7-L12) | 2 |
| 163,851 frames | [mavframe/2026-11-29-linux-9b7f155.md](https://github.com/anirudh763/mavframe/blob/83bab8d12108a79c1f09e3e58eb0d7ace2adb544/handbook/bench/2026-11-29-linux-9b7f155.md#L113-L114) | 2 |
| C99 | [mavframe/CMakeLists.txt](https://github.com/anirudh763/mavframe/blob/83bab8d12108a79c1f09e3e58eb0d7ace2adb544/CMakeLists.txt#L4-L5) | 1 |
| 1,187 accessibility-sample issues | [a11y-issue-warehouse/summary.md](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/results/summary.md#L6-L8) | 2 |
| 1,290 comparison issues | [a11y-issue-warehouse/summary.md](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/results/summary.md#L6-L8) | 2 |
| 15 Android apps | [a11y-issue-warehouse/summary.md](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/results/summary.md#L6-L8) | 1 |
| 2,643 issues | [a11y-issue-warehouse/summary.md](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/results/summary.md#L6-L8) | 1 |
| 15 open-source Android apps | [a11y-issue-warehouse/summary.md](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/results/summary.md#L6-L8) | 1 |
| 19 data-quality checks | [a11y-issue-warehouse/BASELINE.md](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/handbook/BASELINE.md#L9) | 1 |
| 180 results | [a11y-issue-warehouse/BASELINE.md](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/handbook/BASELINE.md#L16) | 1 |
| F1 0.756 | [a11y-issue-warehouse/classifier_overall.csv](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/results/classifier_overall.csv#L1-L5) | 1 |
| 95% bootstrap interval 0.736 to 0.776 | [a11y-issue-warehouse/classifier_overall.csv](https://github.com/anirudh763/a11y-issue-warehouse/blob/5946e95e83f0a79fbc84bf2b04c0cc5fe2eeff49/results/classifier_overall.csv#L1-L5) | 1 |

The CueReport exact p-value links to the repository’s precise published result. Its committed output prints the same result rounded to 0.003.

| Numeric item removed or omitted | Reason |
| --- | --- |
| Apple PR number 138 in the copy | It is an identifier from Apple’s upstream pull request. The upstream PR remains the action link. |
| Lab case-study counts 26, 8,286, 1,810, and 12 | The CV confirms them, but no committed project file was available. These counts remain in the CV-backed Experience entry. |
| Other 14 apps in the Issue Warehouse dialog | The verified result file supports per-app holdout. The dialog describes the procedure without a separate inferred count. |
| LeaseQ CV fault-injection counts 2,000, 50, and 4 | The current README does not report that fault-injection combination. The verified claims-per-second benchmark remains. |
| Mavframe protocol version labels v1/v2 from the CV | The current README confirms the capture count, C99 and CRC behavior. The evidence copy uses those verified facts. |

All 16 unique pinned evidence destinations were checked against their committed files. Some GitHub viewer requests returned HTTP 503 in this environment. The corresponding pinned file contents were still verified through GitHub’s raw file endpoint.

## Verification limits

- The production form is absent until a service URL is configured. Live delivery, the provider’s no-JavaScript confirmation, and server-side enforcement of the three-second rule are pending. The fixture verifies the page-side behavior and native HTML POST separately.
- Activity photos are optional and were not supplied. The build uses the inline icon fallbacks.
- The older public CV remains in place pending a public copy or editable source.
- Keyboard and axe checks ran in Chromium. Manual testing with TalkBack, VoiceOver, and NVDA is pending.
