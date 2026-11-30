# Photo hero and public documents

The hero uses the same wide photograph and gradient in both themes. The copy sits on the photo without a panel. The documents, sub-line, and social links are in About, and the CV email is also in Get in touch.

| CSS viewport | Light | Dark |
| --- | --- | --- |
| 390 × 844 | [Hero](hero-390-light.webp) | [Hero](hero-390-dark.webp) |
| 768 × 900 | [Hero](hero-768-light.webp) | [Hero](hero-768-dark.webp) |
| 1024 × 900 | [Hero](hero-1024-light.webp) | [Hero](hero-1024-dark.webp) |
| 1440 × 900 | [Hero](hero-1440-light.webp) | [Hero](hero-1440-dark.webp) |

[Desktop mid-scroll](mid-scroll-1440.webp) at 235 px. The photo's viewport top remains 0 px while About moves up to 665 px. The header becomes solid when About reaches the top.

| About | Light | Dark |
| --- | --- | --- |
| 390 px | [About](about-390-light.webp) | [About](about-390-dark.webp) |
| 1440 px | [About](about-1440-light.webp) | [About](about-1440-dark.webp) |

Chromium confirmed that the photo moves with the document on phones and when reduced motion is enabled. The hero text remains visible with JavaScript disabled. The entrance timings are 0.4, 0.6 and 1.0 seconds, each with a duration of 0.8 seconds.

## Rendered contrast

Each test hides the glyphs and text shadows for the capture while keeping their original rectangles, the photo gradient, and the button fill. The table gives the lowest WCAG ratio within each line rectangle. For white text, the limiting background is the lightest sampled pixel. The gate also measures the on-photo header and the inverted pill. Full precision and sampled RGB values are in the gate JSON.

| Width | Theme | Text size | Greeting by line | Sentence by line | Button | Hover button | Header minimum |
| ---: | --- | --- | --- | --- | ---: | ---: | ---: |
| 390 | light | default | 13.27 | 14.44 / 15.29 | 21.00 | 21.00 | 10.95 |
| 390 | light | large | 12.28 | 14.09 / 14.48 | 21.00 | 21.00 | 10.82 |
| 390 | light | larger | 10.77 | 13.66 / 14.24 | 21.00 | 21.00 | 11.15 |
| 390 | dark | default | 13.27 | 14.44 / 15.29 | 21.00 | 21.00 | 10.95 |
| 390 | dark | large | 12.28 | 14.09 / 14.48 | 21.00 | 21.00 | 10.82 |
| 390 | dark | larger | 10.77 | 13.66 / 14.24 | 21.00 | 21.00 | 11.15 |
| 768 | light | default | 11.84 / 11.30 | 11.81 / 7.73 | 21.00 | 21.00 | 11.34 |
| 768 | light | large | 10.94 / 9.82 | 13.14 / 11.81 / 13.41 | 21.00 | 21.00 | 11.51 |
| 768 | light | larger | 9.96 / 10.25 / 14.50 | 8.39 / 13.52 / 12.59 | 21.00 | 21.00 | 10.82 |
| 768 | dark | default | 11.84 / 11.30 | 11.81 / 7.73 | 21.00 | 21.00 | 11.34 |
| 768 | dark | large | 10.94 / 9.82 | 13.14 / 11.81 / 13.41 | 21.00 | 21.00 | 11.51 |
| 768 | dark | larger | 9.96 / 10.25 / 14.50 | 8.39 / 13.52 / 12.59 | 21.00 | 21.00 | 10.82 |
| 1024 | light | default | 12.96 / 12.95 | 10.09 / 14.15 | 21.00 | 21.00 | 11.34 |
| 1024 | light | large | 12.77 / 12.95 | 8.52 / 13.55 | 21.00 | 21.00 | 11.53 |
| 1024 | light | larger | 12.35 / 11.63 | 7.91 / 12.95 | 21.00 | 21.00 | 11.17 |
| 1024 | dark | default | 12.96 / 12.95 | 10.09 / 14.15 | 21.00 | 21.00 | 11.34 |
| 1024 | dark | large | 12.77 / 12.95 | 8.52 / 13.55 | 21.00 | 21.00 | 11.53 |
| 1024 | dark | larger | 12.35 / 11.63 | 7.91 / 12.95 | 21.00 | 21.00 | 11.17 |
| 1440 | light | default | 12.91 / 13.34 | 9.47 | 21.00 | 21.00 | 11.17 |
| 1440 | light | large | 13.29 / 12.91 | 12.82 / 13.72 | 21.00 | 21.00 | 10.63 |
| 1440 | light | larger | 13.53 / 12.91 | 12.35 / 13.72 | 21.00 | 21.00 | 10.47 |
| 1440 | dark | default | 12.91 / 13.34 | 9.47 | 21.00 | 21.00 | 11.17 |
| 1440 | dark | large | 13.29 / 12.91 | 12.82 / 13.72 | 21.00 | 21.00 | 10.63 |
| 1440 | dark | larger | 13.53 / 12.91 | 12.35 / 13.72 | 21.00 | 21.00 | 10.47 |

The lowest hero-text result is **7.73:1**. All 24 combinations meet **4.5:1**. axe-core reported no violations and left the photo-backed text for contrast review. The rendered-pixel check covers those elements.

## Public documents

| Document | Header | Verification |
| --- | --- | --- |
| Two-page CV | [Screenshot](cv-header.png) | The phone number and its separator were deleted from the PDF text operators. The email and its mailto link were recentered in the same font. Both pages, the PDF metadata and the link targets pass the phone-pattern scan. The rest of the PDF rendered pixel-for-pixel identically. |
| One-page résumé | [Screenshot](resume-header.png) | The original public file passes the phone-pattern scan and is byte-for-byte unchanged. |

The phone check also scans the built HTML, including attributes and comments. The contact form remains hidden while `FORM_ENDPOINT` is empty.

## Gate

[Gate output](gate.json) · [53 of 53 deliberate breaks rejected](deliberate-breaks.txt) · [GitHub Actions runs](https://github.com/anirudh763/portfolio/actions/workflows/portfolio-gate.yml)

The deliberate-break suite covers a missing gradient, a phone pattern in an HTML comment, a phone pattern in CV metadata, and a phone pattern in résumé page text. The old solid-panel opacity case was replaced by the removed-gradient test. Both hero mutations run the full screenshot matrix; unrelated fixture failures need only a representative diagnostic capture.

The browser results cover Chromium at the listed sizes. Filling a tall mobile viewport uses a closer crop of the wide image. Manual screen-reader and additional browser-engine testing were outside this check.
