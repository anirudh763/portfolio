// Browser-only measurements of the screenshot pixels underneath the lettering.
const viewports = [
  { width: 390, height: 844 },
  { width: 768, height: 900 },
  { width: 1024, height: 900 },
  { width: 1280, height: 900 },
  { width: 1440, height: 900 },
];
const textSizes = ['default', 'large', 'larger'];
const photoHeader = '.top';
const topText = [`${photoHeader} .brand`, `${photoHeader} .display-toggle`,
  `${photoHeader} .menu-toggle`, `${photoHeader} .nav-list a`].join(', ');
const photoText = '.hero h1, .hero .lead, .hero-discover';

async function measurePixels(page, groups) {
  const lines = await page.evaluate(groups => {
    return groups.flatMap(({ label, selector }) => [...document.querySelectorAll(selector)].flatMap(element => {
      if (!element.checkVisibility({ visibilityProperty: true })) return [];
      const foreground = getComputedStyle(element).color.match(/[\d.]+/g).slice(0, 3).map(Number);
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
      const boxes = [];
      for (let text; (text = walker.nextNode());) {
        const ink = text.length - text.textContent.trimEnd().length;
        if (!text.textContent.trim()) continue;
        const range = document.createRange();
        range.setStart(text, text.textContent.length - text.textContent.trimStart().length);
        range.setEnd(text, text.length - ink);
        for (const rect of range.getClientRects()) {
          boxes.push({ x: rect.left, y: rect.top, right: rect.right, bottom: rect.bottom });
        }
      }
      return boxes.map((box, index) => ({
        label: label === 'header' ? 'header ' + element.textContent.trim() : label,
        line: index + 1, foreground, ...box,
      }));
    }));
  }, groups);
  if (lines.length === 0) return [];

  // Remove glyphs and shadows for this capture. Keep the photograph, gradient,
  // pill fill, and rendered text geometry exactly as they are on screen.
  const png = await page.screenshot({ scale: 'css', animations: 'disabled',
    style: `${photoText}, ${topText} { color: transparent !important; text-shadow: none !important; }` });
  return page.evaluate(async ({ png, lines }) => {
    const bytes = Uint8Array.from(atob(png), c => c.charCodeAt(0));
    const bitmap = await createImageBitmap(new Blob([bytes], { type: 'image/png' }));
    const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
    const context = canvas.getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0);
    bitmap.close();
    const { width, height } = canvas;
    const data = context.getImageData(0, 0, width, height).data;
    const srgb = Array.from({ length: 256 }, (_, value) => {
      const x = value / 255;
      return x <= .04045 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4;
    });
    const luminance = (r, g, b) => .2126 * srgb[r] + .7152 * srgb[g] + .0722 * srgb[b];
    return lines.map(box => {
      const x = Math.floor(box.x), y = Math.floor(box.y), right = Math.ceil(box.right), bottom = Math.ceil(box.bottom);
      const foreground = luminance(...box.foreground);
      if (x < 0 || y < 0 || right > width || bottom > height || right <= x || bottom <= y) {
        return { label: box.label, line: box.line, r: 0, unclipped: false };
      }
      let min = Infinity, maxL = -1, minL = Infinity, lightest, darkest, worst;
      for (let j = y; j < bottom; j++) {
        for (let i = x; i < right; i++) {
          const offset = (j * width + i) * 4;
          const rgb = [data[offset], data[offset + 1], data[offset + 2]];
          const background = luminance(...rgb);
          const ratio = (Math.max(foreground, background) + .05) / (Math.min(foreground, background) + .05);
          if (background < minL) { minL = background; darkest = rgb; }
          if (background > maxL) { maxL = background; lightest = rgb; }
          if (ratio < min) { min = ratio; worst = rgb; }
        }
      }
      return { label: box.label, line: box.line, r: min, unclipped: true, lightest, darkest, worst, foreground: box.foreground };
    });
  }, { png: png.toString('base64'), lines });
}

async function auditHero(open, themes, full) {
  const result = [];
  // The runner can select a small diagnostic scope for unrelated deliberate
  // breaks. A normal gate run always covers all 30 combinations.
  for (const viewport of full ? viewports : [viewports[0]]) {
    for (const theme of full ? themes : ['light']) {
      const page = await open({ viewport, colorScheme: theme, deviceScaleFactor: 1 });
      try {
        await page.locator('.hero img').evaluate(img => img.decode().catch(() => {}));
        await page.addStyleTag({ content: '*, *::before, *::after { animation: none !important; transition: none !important; }' });
        for (const text of full ? textSizes : ['default']) {
          await page.mouse.move(0, 0);
          await page.evaluate(size => { document.documentElement.dataset.text = size; }, text);
          const geometry = await page.evaluate(() => {
            const photo = document.querySelector('.hero-photo');
            const image = photo.querySelector('img');
            const heading = document.querySelector('.hero h1');
            const range = new Range();
            range.selectNodeContents(heading);
            const headingLines = range.getClientRects().length;
            const onPhoto = innerWidth >= 1024;
            const photoBottom = photo.getBoundingClientRect().bottom;
            const copy = document.querySelector('.hero-copy');
            const layout = onPhoto ? headingLines === 1 && copy.getBoundingClientRect().top < photoBottom :
              copy.getBoundingClientRect().top >= photoBottom - .5 &&
              document.querySelector('.top').getBoundingClientRect().bottom <= photo.getBoundingClientRect().top + .5;
            const layers = [...document.querySelectorAll('.hero, .hero *'), ...document.querySelectorAll('.top, .top .wrap')];
            const shaded = layers.filter(el => getComputedStyle(el).display !== 'none').some(el => {
              const position = el.getBoundingClientRect();
              if (position.bottom <= photo.getBoundingClientRect().top || position.top >= photoBottom) return false;
              const style = getComputedStyle(el);
              const didAlter = css => css.backgroundImage !== 'none' || css.filter !== 'none' ||
                css.backdropFilter !== 'none' || css.mixBlendMode !== 'normal' || css.opacity !== '1';
              if (didAlter(style)) return true;
              if (el !== image && !el.matches('.hero, .hero-discover') && style.backgroundColor !== 'rgba(0, 0, 0, 0)') return true;
              return ['::before', '::after'].some(pseudo => {
                const css = getComputedStyle(el, pseudo);
                return css.content !== 'none' && css.content !== 'normal' &&
                  (didAlter(css) || css.backgroundColor !== 'rgba(0, 0, 0, 0)');
              });
            });
            return { layout, shaded, headingLines };
          });
          const lines = await measurePixels(page, [
            { label: 'greeting', selector: '.hero h1' },
            { label: 'sentence', selector: '.hero .lead' },
            { label: 'button', selector: '.hero-discover' },
            { label: 'header', selector: topText },
          ]);
          await page.locator('.hero-discover').hover();
          lines.push(...await measurePixels(page, [{ label: 'button hover', selector: '.hero-discover' }]));
          result.push({ width: viewport.width, height: viewport.height, theme, text, ...geometry, lines });
        }
      } finally {
        await page.close();
      }
    }
  }
  return result;
}

module.exports = { auditHero };
