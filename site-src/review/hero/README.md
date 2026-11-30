# Photo hero and public documents

The hero uses the same wide photograph and gradient in both themes. The copy sits on the photo without a panel. The documents, sub-line, and social links are in About, and the CV email is also in Get in touch.

| CSS viewport | Light | Dark |
| --- | --- | --- |
| 390 × 844 | [Hero](hero-390-light.webp) | [Hero](hero-390-dark.webp) |
| 768 × 900 | [Hero](hero-768-light.webp) | [Hero](hero-768-dark.webp) |
| 1024 × 900 | [Hero](hero-1024-light.webp) | [Hero](hero-1024-dark.webp) |
| 1440 × 900 | [Hero](hero-1440-light.webp) | [Hero](hero-1440-dark.webp) |

[Desktop mid-scroll](mid-scroll-1440.webp) at 470 px. The photo's viewport top remains 0 px while About moves up to 430 px. The header becomes solid when About reaches the top.

| About | Light | Dark |
| --- | --- | --- |
| 390 px | [About](about-390-light.webp) | [About](about-390-dark.webp) |
| 1440 px | [About](about-1440-light.webp) | [About](about-1440-dark.webp) |

Chromium confirmed that the photo moves with the document on phones and when reduced motion is enabled. The hero text remains visible with JavaScript disabled. The entrance timings are 0.4, 0.6 and 1.0 seconds, each with a duration of 0.8 seconds.

## Rendered contrast

Each test hides the glyphs and text shadows for the capture while keeping their original rectangles, the photo gradient, and the button fill. The table gives the lowest WCAG ratio within each line rectangle. For white text, the limiting background is the lightest sampled pixel. The gate also measures the on-photo header and the inverted pill. Full precision and sampled RGB values are in the gate JSON.

| Width | Theme | Text size | Greeting by line | Sentence by line | Button | Hover button | Header minimum |
| ---: | --- | --- | --- | --- | ---: | ---: | ---: |
| 390 | light | default | 10.94 | 12.54 / 13.89 | 21.00 | 21.00 | 10.95 |
| 390 | light | large | 7.41 | 12.17 / 12.71 | 21.00 | 21.00 | 10.82 |
| 390 | light | larger | 5.05 | 11.49 / 12.34 | 21.00 | 21.00 | 11.15 |
| 390 | dark | default | 10.94 | 12.54 / 13.89 | 21.00 | 21.00 | 10.95 |
| 390 | dark | large | 7.41 | 12.17 / 12.71 | 21.00 | 21.00 | 10.82 |
| 390 | dark | larger | 5.05 | 11.49 / 12.34 | 21.00 | 21.00 | 11.15 |
| 768 | light | default | 11.63 / 11.63 | 11.30 / 9.37 | 21.00 | 21.00 | 11.34 |
| 768 | light | large | 11.28 / 11.28 | 12.72 / 11.30 / 12.92 | 21.00 | 21.00 | 11.50 |
| 768 | light | larger | 11.34 / 11.28 / 14.11 | 9.70 / 12.95 / 11.85 | 21.00 | 21.00 | 10.82 |
| 768 | dark | default | 11.63 / 11.63 | 11.30 / 9.37 | 21.00 | 21.00 | 11.34 |
| 768 | dark | large | 11.28 / 11.28 | 12.72 / 11.30 / 12.92 | 21.00 | 21.00 | 11.50 |
| 768 | dark | larger | 11.34 / 11.28 / 14.11 | 9.70 / 12.95 / 11.85 | 21.00 | 21.00 | 10.82 |
| 1024 | light | default | 12.35 / 12.22 | 10.82 / 13.60 | 21.00 | 21.00 | 11.34 |
| 1024 | light | large | 12.00 / 12.22 | 9.97 / 12.80 | 21.00 | 21.00 | 11.53 |
| 1024 | light | larger | 11.63 / 11.63 | 9.55 / 12.19 | 21.00 | 21.00 | 11.17 |
| 1024 | dark | default | 12.35 / 12.22 | 10.82 / 13.60 | 21.00 | 21.00 | 11.34 |
| 1024 | dark | large | 12.00 / 12.22 | 9.97 / 12.80 | 21.00 | 21.00 | 11.53 |
| 1024 | dark | larger | 11.63 / 11.63 | 9.55 / 12.19 | 21.00 | 21.00 | 11.17 |
| 1440 | light | default | 11.99 / 11.81 | 12.35 / 13.19 | 21.00 | 21.00 | 11.17 |
| 1440 | light | large | 12.17 / 11.63 | 12.04 / 13.19 | 21.00 | 21.00 | 10.63 |
| 1440 | light | larger | 12.35 / 11.63 | 11.47 / 13.19 | 21.00 | 21.00 | 10.47 |
| 1440 | dark | default | 11.99 / 11.81 | 12.35 / 13.19 | 21.00 | 21.00 | 11.17 |
| 1440 | dark | large | 12.17 / 11.63 | 12.04 / 13.19 | 21.00 | 21.00 | 10.63 |
| 1440 | dark | larger | 12.35 / 11.63 | 11.47 / 13.19 | 21.00 | 21.00 | 10.47 |

The lowest hero-text result is **5.05:1**. All 24 combinations meet **4.5:1**. axe-core reported no violations and left the photo-backed text for contrast review. The rendered-pixel check covers those elements.

## Public documents

| Document | Header | Verification |
| --- | --- | --- |
| Two-page CV | [Screenshot](cv-header.png) | The phone number and its separator were deleted from the PDF text operators. The email and its mailto link were recentered in the same font. Both pages, the PDF metadata and the link targets pass the phone-pattern scan. The rest of the PDF rendered pixel-for-pixel identically. |
| One-page résumé | [Screenshot](resume-header.png) | The original public file passes the phone-pattern scan and is byte-for-byte unchanged. |

The phone check also scans the built HTML, including attributes and comments. The contact form remains hidden while `FORM_ENDPOINT` is empty.

## Gate

[Gate output](gate.json) · [GitHub Actions runs](https://github.com/anirudh763/portfolio/actions/workflows/portfolio-gate.yml)

The deliberate-break suite covers a missing gradient, a phone pattern in an HTML comment, a phone pattern in CV metadata, and a phone pattern in résumé page text. The old solid-panel opacity case was replaced by the removed-gradient test. Both hero mutations run the full screenshot matrix; unrelated fixture failures need only a representative diagnostic capture.

The browser results cover Chromium at the listed sizes. Filling a tall mobile viewport uses a closer crop of the wide image. Manual screen-reader and additional browser-engine testing were outside this check.
