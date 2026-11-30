# Hero, palette and accessibility review

| Width | Light | Dark |
| ---: | --- | --- |
| 390 px | [Hero](hero-390-light.webp) | [Hero](hero-390-dark.webp) |
| 768 px | [Hero](hero-768-light.webp) | [Hero](hero-768-dark.webp) |
| 1024 px | [Hero](hero-1024-light.webp) | [Hero](hero-1024-dark.webp) |
| 1280 px | [Hero](hero-1280-light.webp) | [Hero](hero-1280-dark.webp) |
| 1440 px | [Hero](hero-1440-light.webp) | [Hero](hero-1440-dark.webp) |

[Hero beside the Maya Nigrin reference](hero-comparison.webp) · [Fixed desktop photo during scroll](hero-mid-scroll.webp)

| Full page | Light | Dark |
| ---: | --- | --- |
| 390 px | [Full page](page-390-light.webp) | [Full page](page-390-dark.webp) |
| 1440 px | [Full page](page-1440-light.webp) | [Full page](page-1440-dark.webp) |

The 390 and 768 px captures use the stacked hero. At 1024 px and wider the unshaded photo is behind the copy, with `--hero-ink: #111111`. The copy and top bar sit on the plain page surface below 1024 px. The photo area is 62svh in the stacked layout.

## Screenshot contrast

The gate sampled every pixel in each rendered line rectangle with the glyphs temporarily transparent. The limiting pixel is the darkest one for dark text and the lightest one for white text. Values are WCAG contrast ratios. A slash separates wrapped lines. The gate JSON includes individual top-bar links, foreground colors and the darkest and lightest pixels.

| Width | Theme | Text size | Greeting | Sentence | Button | Hover button | Top bar minimum |
| ---: | --- | --- | ---: | ---: | ---: | ---: | ---: |
| 390 | light | default | 14.16 | 14.16 / 14.16 | 14.16 | 10.05 | 14.16 |
| 390 | light | large | 14.16 | 14.16 / 14.16 | 14.16 | 10.05 | 14.16 |
| 390 | light | larger | 14.16 / 14.16 | 14.16 / 14.16 | 14.16 | 10.05 | 14.16 |
| 390 | dark | default | 15.57 | 15.57 / 15.57 | 14.16 | 10.05 | 14.16 |
| 390 | dark | large | 15.57 | 15.57 / 15.57 | 14.16 | 10.05 | 14.16 |
| 390 | dark | larger | 15.57 / 15.57 | 15.57 / 15.57 | 14.16 | 10.05 | 14.16 |
| 768 | light | default | 14.16 | 14.16 | 14.16 | 10.05 | 14.16 |
| 768 | light | large | 14.16 | 14.16 | 14.16 | 10.05 | 14.16 |
| 768 | light | larger | 14.16 | 14.16 | 14.16 | 10.05 | 14.16 |
| 768 | dark | default | 15.57 | 15.57 | 14.16 | 10.05 | 14.16 |
| 768 | dark | large | 15.57 | 15.57 | 14.16 | 10.05 | 14.16 |
| 768 | dark | larger | 15.57 | 15.57 | 14.16 | 10.05 | 14.16 |
| 1024 | light | default | 5.16 | 5.33 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1024 | light | large | 5.16 | 4.99 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1024 | light | larger | 5.16 | 4.99 / 5.94 | 14.16 | 10.05 | 7.32 |
| 1024 | dark | default | 5.16 | 5.33 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1024 | dark | large | 5.16 | 4.99 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1024 | dark | larger | 5.16 | 4.99 / 5.94 | 14.16 | 10.05 | 7.32 |
| 1280 | light | default | 4.94 | 5.32 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1280 | light | large | 4.94 | 4.97 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1280 | light | larger | 4.94 | 4.97 / 5.94 | 14.16 | 10.05 | 7.10 |
| 1280 | dark | default | 4.94 | 5.32 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1280 | dark | large | 4.94 | 4.97 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1280 | dark | larger | 4.94 | 4.97 / 5.94 | 14.16 | 10.05 | 7.10 |
| 1440 | light | default | 5.43 | 6.09 / 6.16 | 14.16 | 10.05 | 7.17 |
| 1440 | light | large | 5.40 | 6.15 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1440 | light | larger | 5.40 | 6.33 / 5.37 | 14.16 | 10.05 | 7.32 |
| 1440 | dark | default | 5.43 | 6.09 / 6.16 | 14.16 | 10.05 | 7.17 |
| 1440 | dark | large | 5.40 | 6.15 / 6.04 | 14.16 | 10.05 | 7.32 |
| 1440 | dark | larger | 5.40 | 6.33 / 5.37 | 14.16 | 10.05 | 7.32 |

## Buttons and palette

[Light button states](buttons-light.webp) · [Dark button states](buttons-dark.webp) · [Button measurements](button-states.json)

The sheets use the site’s styles for normal, hover, focus and disabled elements. The test sheet uses native disabled buttons and aria-disabled links. Visible hover and focus use the same tint. Active controls keep the visible normal or hover colors, and visited links retain the link color. The public contact area shows links while the form endpoint is empty.

The palette table covers the flat colors used by text, icons, borders, and focus indicators. Photo-backed lettering uses the separate pixel measurements above. The white stroke beneath the blue focus outline backs the ring over the photo.

[Palette ratios](palette.md) · [Approved wording before and after](wording.md)

## Validation

[Static checker output](validators.txt) · [Browser gate output](gate.json) · [GitHub Actions](https://github.com/anirudh763/portfolio/actions/workflows/portfolio-gate.yml)

HTML-Validate and Nu HTML Checker include the checked-in template, published HTML and local form fixture. The presets are standard, accessibility and full document. All rules in those presets are enabled. The browser gate also checks heading order, skip-link focus, landmarks, native modal names, form-error icons, photo layout and the palette.

The screenshots and pixel measurements use Chromium. Manual testing with a screen reader and other browser engines remains pending.
