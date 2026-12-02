// Measure the preview and write audit.json. Rebuild, then run again to verify the page's panel.
// DIST=path/to/index.html checks a different build without replacing audit.json.
const { chromium } = require('playwright');
const fs = require('node:fs');
const http = require('node:http');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { auditHero } = require('./check-hero.js');
const { paletteErrors } = require('./check-palette.js');

const distPath = path.resolve(process.env.DIST || path.join(__dirname, 'dist/index.html'));
const distHtml = fs.readFileSync(distPath, 'utf8');
const formPreview = path.resolve(process.env.DIST_FORM || path.join(__dirname, 'dist/form-preview.html'));
const contactConfig = fs.readFileSync(path.join(__dirname, 'content.md'), 'utf8');
const formEndpoint = contactConfig.match(/^- FORM_ENDPOINT:[ \t]*(.*)$/m)?.[1]?.trim() || '';
const PREVIEW_ENDPOINT = 'https://portfolio-form.invalid/submit';
const axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];
const EXPECTED_HEADINGS = [
  "Hi, I'm Anirudh.", 'About', 'Skills', 'Education', 'University of North Texas (UNT)', 'State University of New York at Buffalo',
  'Experience', 'Senior Thesis Researcher · CSCE 4999', 'Undergraduate Research Assistant, DiscoverABILITY Lab',
  'UR2PhD Research Scholar', 'Front Desk Assistant', 'Projects', 'LeaseQ', 'HashWing', 'Apple pkl-swift fix', 'Mavframe',
  'Issue Warehouse', 'CueReport', 'Research', 'DiscoverABILITY Lab study', 'Senior thesis',
  'Awards', 'Activities', 'AccessComputing member', 'Dining Student Leader', 'Network IoT Detection', 'Publications', 'Get in touch',
];
const GITHUB = 'https://github.com/anirudh763';
const LINKEDIN = 'https://www.linkedin.com/in/anirudhyadavboosa';
const RESUME = 'Anirudh_Yadav_Boosa_Resume.pdf';
const CV = 'Anirudh_Yadav_Boosa_CV.pdf';
const EMAIL = 'mailto:' + contactConfig.match(/^- Email:[ \t]*(.+)$/m)?.[1]?.trim();
const WORKFLOW = 'https://github.com/anirudh763/portfolio/actions/workflows/portfolio-gate.yml';
const LEASEQ_SOURCE = GITHUB + '/leaseq/blob/fa6d9515f3e803ee6d5f00e32cb3ebd3da9018c5';
const CLAIM = LEASEQ_SOURCE + '/leaseq/queue.py#L82';
const FLIGHTSEAL_SOURCE = GITHUB + '/flightseal/blob/9edb8a4d5e797d7c0dc2837645aec5764b130ad0';
const VERIFIER = FLIGHTSEAL_SOURCE + '/src/main.cpp#L190';
const APPLE_PR = 'https://github.com/apple/pkl-swift/pull/138';
const EXPECTED_LINKS = [
  '#main', '#projects', '#timeline', '#activities', '#contact', '#about',
  GITHUB, LINKEDIN, EMAIL, RESUME, CV, '#research',
  'https://leaseq.vercel.app/', CLAIM, GITHUB + '/leaseq/blob/main/handbook/DEMO_WALKTHROUGH.md', CLAIM, LEASEQ_SOURCE + '/tests/test_api.py#L147',
  'https://flightseal.vercel.app', VERIFIER, GITHUB + '/flightseal/blob/main/handbook/operator-guide.md', VERIFIER, FLIGHTSEAL_SOURCE + '/tests/test_fseal.cpp',
  APPLE_PR, APPLE_PR + '/files', APPLE_PR, APPLE_PR + '/files',
  'https://mavframe.vercel.app', GITHUB + '/mavframe', 'https://mavframe.vercel.app', GITHUB + '/mavframe',
  'https://a11y-issue-warehouse.vercel.app/', GITHUB + '/a11y-issue-warehouse', 'https://a11y-issue-warehouse.vercel.app/', GITHUB + '/a11y-issue-warehouse',
  'https://talkback-triage-pilot.vercel.app/', GITHUB + '/talkback-triage-pilot', 'https://talkback-triage-pilot.vercel.app/', GITHUB + '/talkback-triage-pilot',
  LINKEDIN, GITHUB, EMAIL, GITHUB, LINKEDIN, RESUME, WORKFLOW,
];
const EXPECTED_PARAGRAPHS = 46;
const PUBLIC_PARAGRAPHS = 'p:not(.contact-form p)';
const THEMES = ['light', 'dark'];
const CONTROLS = 'a, summary, button, input, select, textarea';
const WIDTHS = { w320: { width: 320, height: 640 }, zoom200: { width: 640, height: 450 } };
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const mime = { '.html': 'text/html; charset=utf-8', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.pdf': 'application/pdf' };

function serve(request, response) {
  const root = path.dirname(distPath);
  const pathname = decodeURIComponent(new URL(request.url, 'http://127.0.0.1').pathname);
  const filename = pathname === '/' ? distPath : pathname === '/__form-test' ? formPreview : path.resolve(root, '.' + pathname);
  const type = mime[path.extname(filename)];
  if ((pathname !== '/__form-test' && !filename.startsWith(root + path.sep)) || !type || !fs.existsSync(filename) || !fs.statSync(filename).isFile()) {
    response.writeHead(404).end();
    return;
  }
  response.writeHead(200, { 'Content-Type': type });
  fs.createReadStream(filename).pipe(response);
}

const inspectImages = page => page.evaluate(async () => {
  const images = [...document.images];
  await Promise.all(images.map(image => image.decode().catch(() => {})));
  return images.map(image => {
    const source = image.closest('picture')?.querySelector('source');
    return {
      src: new URL(image.currentSrc || image.src).pathname,
      ok: image.complete && image.naturalWidth > 0,
      alt: image.getAttribute('alt') || '',
      hero: !!image.closest('.hero-photo'),
      dimensionsSet: Number(image.getAttribute('width')) > 0 && Number(image.getAttribute('height')) > 0 &&
        (!source || (Number(source.getAttribute('width')) > 0 && Number(source.getAttribute('height')) > 0)),
    };
  });
});
const imagesPass = (images, photo) =>
  images.filter(image => image.hero).length === 1 &&
  images.every(image => image.ok && image.dimensionsSet && (image.hero
    ? image.alt === 'Anirudh Yadav Boosa' && image.src === '/site-src/' + photo
    : image.alt.length > 20));

// Helpers injected by the test only.
const inPage = () => {
  const lin = c => { c /= 255; return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  const rgb = s => s.match(/[\d.]+/g).map(Number);
  const luminance = ([r, g, b]) => .2126 * lin(r) + .7152 * lin(g) + .0722 * lin(b);
  const alpha = values => values[3] ?? 1;
  const composite = (front, behind) => behind.map((value, i) => front[i] * alpha(front) + value * (1 - alpha(front)));
  const bg = el => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) {
      // The screenshot audit measures the real photo behind header controls.
      // This conservative backdrop also covers the keyboard traversal.
      if (innerWidth >= 1024 && e.matches('.top[data-over-hero]')) {
        layers.unshift([175, 175, 175]);
        break;
      }
      const background = rgb(getComputedStyle(e).backgroundColor);
      layers.unshift(background);
      if (alpha(background) === 1) break;
    }
    return layers.reduce((behind, front) => composite(front, behind), [255, 255, 255]);
  };
  const ratio = (a, b) => {
    const first = luminance(a), second = luminance(b);
    return (Math.max(first, second) + .05) / (Math.min(first, second) + .05);
  };
  const visible = el => el.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && el.getBoundingClientRect().width > 0;
  const label = el => (el.getAttribute('aria-label') || el.textContent).trim().slice(0, 55);
  const controls = 'a, summary, button, input, select, textarea';
  window.__m = {
    contrast(selector) {
      let min = { r: 99 };
      const w = document.createTreeWalker(selector ? document.querySelector(selector) : document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        const el = n.parentElement;
        if (!n.textContent.trim() || !visible(el) || el.closest('script, style, .sr-only')) continue;
        if (innerWidth >= 1024 && el.closest('.hero h1, .hero .lead, .top[data-over-hero] .brand, .top[data-over-hero] nav')) continue;
        const background = bg(el);
        const r = ratio(composite(rgb(getComputedStyle(el).color), background), background);
        if (r < min.r) min = { r, text: n.textContent.trim().slice(0, 55) };
      }
      return min;
    },
    targets() {
      const rects = [...document.querySelectorAll(controls)].filter(visible).map(a => {
        const { height, width } = a.getBoundingClientRect();
        return { h: Math.round(height), w: Math.round(width), t: label(a) };
      });
      return {
        n: rects.length,
        minH: rects.reduce((a, b) => b.h < a.h ? b : a),
        minW: rects.reduce((a, b) => b.w < a.w ? b : a),
      };
    },
    sideways() {
      const d = document.documentElement;
      const wide = [...document.querySelectorAll('body *')].filter(e => !e.closest('.skip') &&
        (e.getBoundingClientRect().right > innerWidth + .5 ||
          (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX !== 'visible' && !e.matches('.sr-only'))))
        .map(e => e.tagName + '.' + (e.getAttribute('class') || '')).slice(0, 5);
      return { sw: d.scrollWidth, cw: d.clientWidth, wide };
    },
    focus() {
      const e = document.activeElement;
      if (!e || e === document.body) return null;
      const cs = getComputedStyle(e), b = e.getBoundingClientRect();
      const color = rgb(cs.outlineColor);
      const ringOn = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 2 && alpha(color) === 1;
      const backed = innerWidth >= 1024 && e.matches('.hero-discover, .top[data-over-hero] :is(a, button)') &&
        cs.boxShadow !== 'none';
      const surface = backed ? rgb(cs.boxShadow) : bg(e.parentElement);
      const ringContrast = ringOn ? ratio(color, surface) : 0;
      const insideSticky = e.closest('.top, .skip, dialog');
      const top = insideSticky ? 0 : document.querySelector('.top').getBoundingClientRect().bottom;
      return { t: label(e), ring: ringOn && ringContrast >= 3, ringContrast, vis: b.top >= top - 1 && b.bottom <= innerHeight + 1 && b.width > 0 };
    },
    motion() {
      const active = document.getAnimations().map(anim => anim.effect?.target?.tagName || 'animation');
      const transformed = [...document.querySelectorAll('body *')].filter(el => {
        if (!visible(el)) return false;
        const css = getComputedStyle(el);
        return [css.transform, css.translate, css.rotate, css.scale].some(value => value !== 'none');
      }).map(el => el.tagName + '.' + (el.getAttribute('class') || '')).slice(0, 8);
      return { active, transformed, smooth: getComputedStyle(document.documentElement).scrollBehavior === 'smooth' };
    },
  };
};

function openPage(browser, url, external) {
  return async (options, { form } = {}) => {
    const page = await browser.newPage(options);
    if (form && options.javaScriptEnabled !== false) {
      await page.addInitScript(() => {
        let elapsed = 0;
        Object.defineProperty(performance, 'now', { value: () => elapsed });
        window.__advanceFormClock = () => { elapsed += 3100; };
      });
    }
    await page.route('**/*', route => {
      const request = new URL(route.request().url());
      if (form?.armed && request.href === PREVIEW_ENDPOINT && route.request().method() === 'POST') {
        form.posts.push(route.request().postData());
        const failed = form.mode === 'failure';
        const native = form.mode === 'native';
        return route.fulfill({ status: failed ? 422 : 200, headers: { 'access-control-allow-origin': '*' },
          contentType: native ? 'text/html' : 'application/json',
          body: native ? '<!doctype html><title>Message received</title><h1>Message received</h1>' : JSON.stringify({ ok: !failed }) });
      }
      if (request.origin === new URL(url).origin || ['data:', 'blob:'].includes(request.protocol)) return route.continue();
      external.add(request.href);
      return route.abort();
    });
    await page.goto(form ? new URL('/__form-test', url).href : url, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);
    await page.evaluate(inPage);
    return page;
  };
}

async function keyboardAudit(page, count) {
  const seen = [], problems = [];
  let minRing = 99;
  for (let i = 0; i < count; i++) {
    await page.keyboard.press('Tab');
    await page.waitForFunction(() => !__m.focus() || __m.focus().vis, null, { timeout: 650 }).catch(() => {});
    const focus = await page.evaluate(() => __m.focus());
    if (!focus) break;
    const repeats = await page.evaluate(index => {
      const active = document.activeElement;
      if (active.hasAttribute('data-audit-visited')) return true;
      active.setAttribute('data-audit-visited', String(index));
      return false;
    }, i);
    if (repeats) break;
    seen.push(focus.t);
    minRing = Math.min(minRing, focus.ringContrast);
    if (!focus.ring || !focus.vis) problems.push((focus.ring ? '' : 'weak or no ring: ') + (focus.vis ? '' : 'off screen: ') + focus.t);
  }
  return { stops: seen.length, problems, minRingContrast: +minRing.toFixed(2) };
}

async function stateContrast(page) {
  const hover = [], focus = [];
  const cards = page.locator('.project');
  for (let i = 0; i < await cards.count(); i++) {
    const card = cards.nth(i);
    await card.hover({ position: { x: 14, y: 14 } });
    await page.waitForTimeout(205);
    const selector = `.project:nth-child(${i + 1})`;
    hover.push((await page.evaluate(sel => __m.contrast(sel), selector)).r);
    await page.mouse.move(2, 2);
    await card.locator('.project-link').focus();
    await page.waitForTimeout(205);
    focus.push((await page.evaluate(sel => __m.contrast(sel), selector)).r);
    await card.locator('.code-link').focus();
    focus.push((await page.evaluate(sel => __m.contrast(sel), selector)).r);
  }
  return { hover, focus };
}

async function mobileMenu(page) {
  const button = page.locator('.menu-toggle');
  const nav = page.locator('.top nav');
  const startsClosed = await button.getAttribute('aria-expanded') === 'false' && !(await nav.isVisible());
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const buttonFocused = await button.evaluate(e => e === document.activeElement);
  const ring = !!(await page.evaluate(() => __m.focus()))?.ring;
  if (!buttonFocused) return { startsClosed, buttonFocused, ring, opens: false, closesOnEscape: false, navStops: 0, leavesMenu: false };
  await page.keyboard.press('Enter');
  const opens = await button.getAttribute('aria-expanded') === 'true' && await nav.isVisible();
  if (!opens) return { startsClosed, buttonFocused, ring, opens, closesOnEscape: false, navStops: 0, leavesMenu: false };
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  const closesOnEscape = await button.getAttribute('aria-expanded') === 'false' && !(await nav.isVisible()) &&
    await button.evaluate(e => e === document.activeElement);
  // Recover for the independent Tab test even if the Escape test failed.
  if (await nav.isVisible()) await button.click();
  await button.focus();
  await page.keyboard.press('Space');
  const seen = new Set();
  let navRing = true;
  for (let i = 0; i < await nav.locator('a').count(); i++) {
    await page.keyboard.press('Tab');
    const link = await page.evaluate(() => document.activeElement.closest('.top nav') ? document.activeElement.hash : '');
    if (link) seen.add(link);
    navRing &&= !!(await page.evaluate(() => __m.focus()))?.ring;
  }
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const leavesMenu = await page.locator('.hero-discover').evaluate(e => e === document.activeElement) &&
    !(await nav.isVisible());
  return { startsClosed, buttonFocused, ring: ring && navRing, opens, closesOnEscape, navStops: seen.size, leavesMenu };
}

async function dialogsAudit(page) {
  const triggers = page.locator('.case-trigger');
  const out = [];
  for (let i = 0; i < await triggers.count(); i++) {
    const trigger = triggers.nth(i);
    const label = await trigger.getAttribute('aria-label');
    const row = { label, opened: false, traps: false, escapeReturns: false, backdropReturns: false, closeReturns: false, contrast: 99 };
    out.push(row);
    await trigger.focus();
    await page.keyboard.press('Enter');
    const dialog = page.locator('dialog[open]');
    row.opened = await dialog.count() === 1;
    if (!row.opened) continue;
    const title = await dialog.locator('h4').innerText();
    row.named = await page.getByRole('dialog', { name: title, exact: true }).count() === 1;
    row.ring = !!(await page.evaluate(() => __m.focus()))?.ring;
    row.contrast = (await page.evaluate(() => __m.contrast('dialog[open]'))).r;
    await page.keyboard.press('Shift+Tab');
    const backwards = await dialog.evaluate(node => document.activeElement === [...node.querySelectorAll('a, button')].at(-1));
    await page.keyboard.press('Tab');
    row.traps = backwards && await dialog.locator('.case-close').evaluate(el => el === document.activeElement);
    const returned = async () => {
      await page.waitForFunction(label => !document.querySelector('dialog[open]') &&
        document.activeElement.getAttribute('aria-label') === label, label, { timeout: 500 }).catch(() => {});
      return await dialog.count() === 0 && await trigger.evaluate(el => el === document.activeElement);
    };
    await page.keyboard.press('Escape');
    row.escapeReturns = await returned();
    if (await dialog.count()) await dialog.evaluate(el => el.close());
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.mouse.click(2, 2);
    row.backdropReturns = await returned();
    if (await dialog.count()) await dialog.evaluate(el => el.close());
    await trigger.focus();
    await page.keyboard.press('Enter');
    await page.keyboard.press('Enter');
    row.closeReturns = await returned();
    if (await dialog.count()) await dialog.evaluate(el => el.close());
  }
  return out;
}

async function displayAudit(open) {
  const page = await open({ viewport: WIDTHS.w320, colorScheme: 'dark', reducedMotion: 'reduce' });
  const button = page.locator('.display-toggle');
  const panel = page.locator('.display-panel');
  const attrs = () => page.evaluate(() => {
    const { theme, text, motion } = document.documentElement.dataset;
    return { theme, text, motion };
  });
  const initial = same(await attrs(), { theme: 'system', text: 'default', motion: 'on' });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  const reachable = await button.evaluate(el => el === document.activeElement) && !!(await page.evaluate(() => __m.focus()))?.ring;
  await page.keyboard.press('Enter');
  const opened = await panel.isVisible() && await page.locator('#pref-theme').evaluate(el => el === document.activeElement);
  if (!opened) {
    await page.close();
    return { initial, reachable, opened, contrasts: [], sideways: { sw: 320, cw: 320, wide: [] } };
  }
  await page.keyboard.press('l');
  await page.keyboard.press('Tab');
  await page.keyboard.press('l');
  await page.keyboard.press('l');
  await page.keyboard.press('Tab');
  await page.keyboard.press('o');
  const changes = same(await attrs(), { theme: 'light', text: 'larger', motion: 'off' });
  const announced = await page.locator('#display-status[role=status]').count() === 1 &&
    await page.locator('#display-status').textContent() === 'Reduce motion is off';
  await page.keyboard.press('Escape');
  const escapeReturns = !(await panel.isVisible()) && await button.evaluate(el => el === document.activeElement);
  await page.reload();
  await page.evaluate(inPage);
  const persisted = same(await attrs(), { theme: 'light', text: 'larger', motion: 'off' });
  await button.click();
  // Turn off page motion for stable color measurements; the preference above was exercised by keyboard.
  await page.locator('#pref-motion').selectOption('on');
  const contrasts = [];
  for (const theme of ['system', 'light', 'dark']) {
    await page.locator('#pref-theme').selectOption(theme);
    for (const text of ['default', 'large', 'larger']) {
      await page.locator('#pref-text').selectOption(text);
      contrasts.push({ theme, text, r: (await page.evaluate(() => __m.contrast())).r });
    }
  }
  const sideways = await page.evaluate(() => __m.sideways());
  await page.close();
  return { initial, reachable, opened, changes, announced, escapeReturns, persisted, contrasts, sideways };
}


async function readWithoutJS(open, mobile, expectedParagraphs) {
  const page = await open({ javaScriptEnabled: false, viewport: mobile ? { width: 390, height: 844 } : { width: 1280, height: 900 } });
  // Playwright's test code can inspect the rendered DOM without executing the site's script.
  await page.locator('.case-study').evaluateAll(elements => elements.forEach(detail => { detail.open = true; }));
  const headings = (await page.locator('h1, h2, h3').allTextContents()).map(t => t.trim());
  const links = await page.locator('a:not(.evidence-link)').evaluateAll(anchors => anchors.map(a => a.getAttribute('href')));
  const paragraphs = (await page.locator(PUBLIC_PARAGRAPHS).allTextContents()).map(t => t.trim());
  const hidden = await page.locator('h1, h2, h3, h4, a, p:not(.contact-form p), .case-body dt, .case-body dd').evaluateAll(elements =>
    elements.filter(e => !e.checkVisibility({ opacityProperty: true, visibilityProperty: true }) || !e.getBoundingClientRect().height || !e.textContent.trim() && e.closest('.case-body'))
      .map(e => e.textContent.trim().slice(0, 45)));
  const scripts = await page.locator('script').evaluateAll(elements => elements.map(e => ({
    src: e.hasAttribute('src'),
    lines: e.textContent.trim().split('\n').length,
  })));
  const cases = await page.locator('.case-study').evaluateAll(details => details.map(detail => ({
    heading: detail.querySelector('h4')?.textContent,
    terms: [...detail.querySelectorAll('dt')].map(el => el.textContent),
    hasContent: [...detail.querySelectorAll('dd')].length === 4 &&
      [...detail.querySelectorAll('dd')].every(el => el.textContent.trim() && el.checkVisibility()),
  })));
  const displayHidden = !(await page.locator('.display-toggle').isVisible());
  await page.close();
  return { cases, displayHidden, headings: headings.length, links: links.length, paragraphs: paragraphs.length, headingsMatch: same(headings, EXPECTED_HEADINGS),
    linksMatch: same(links, EXPECTED_LINKS), paragraphsMatch: paragraphs.length === EXPECTED_PARAGRAPHS && same(paragraphs, expectedParagraphs),
    hidden, scripts };
}

async function formAudit(open) {
  const response = { armed: false, mode: 'success', posts: [] };
  const page = await open({ viewport: { width: 390, height: 844 }, reducedMotion: 'reduce' }, { form: response });
  const form = page.locator('.contact-form');
  const fields = form.locator('[required]');
  const config = await form.evaluate(el => el.action === 'https://portfolio-form.invalid/submit' && el.method === 'post');
  const labels = await fields.evaluateAll(elements => elements.map(field => [...field.labels].map(label => label.textContent.trim()).join(' ')));
  const honeypot = await form.locator('[name="_gotcha"]').evaluate(el =>
    el.hidden && el.getAttribute('aria-hidden') === 'true' && el.tabIndex === -1 && !el.checkVisibility());
  const formAX = await form.ariaSnapshot();
  const honeypotOutsideTree = (formAX.match(/textbox/g) || []).length === 4 && !formAX.includes('_gotcha');
  const submit = form.locator('[type=submit]');
  const feedback = form.locator('.form-feedback');
  const post = async () => {
    await submit.focus();
    await page.keyboard.press('Enter');
  };
  await post();
  const linksToErrors = await fields.evaluateAll(elements => elements.every(field => {
    const error = document.getElementById(field.getAttribute('aria-describedby'));
    return field.getAttribute('aria-invalid') === 'true' && error?.checkVisibility() && error.textContent.trim() && error.querySelector('svg[aria-hidden=true]');
  }));
  const errorsAnnounced = await feedback.getAttribute('role') === 'status' &&
    await feedback.getAttribute('aria-live') === 'polite' &&
    await feedback.textContent() === 'Check the fields with errors.' &&
    await fields.first().evaluate(el => el === document.activeElement);
  const seen = [];
  if (await fields.count() === 4) {
    await fields.first().focus();
    for (let i = 0; i < 5; i++) {
      seen.push(await page.evaluate(() => document.activeElement.name || document.activeElement.textContent.trim()));
      if (i < 4) await page.keyboard.press('Tab');
    }
  }
  const keyboard = same(seen, ['name', 'email', 'subject', 'message', 'Send message']);
  await fields.nth(0).fill('Test Visitor');
  await fields.nth(1).fill('test@example.invalid');
  await fields.nth(2).fill('Portfolio fixture');
  await fields.nth(3).fill('Test data for an intercepted request.');
  await post();
  const timeRejected = await feedback.textContent() === 'Wait a moment, then try again.' && response.posts.length === 0;
  await page.evaluate(() => window.__advanceFormClock());
  await form.locator('[name="_gotcha"]').evaluate(el => { el.value = 'bot'; });
  await post();
  const trapRejected = await feedback.textContent() === 'Wait a moment, then try again.' && response.posts.length === 0;
  await form.locator('[name="_gotcha"]').evaluate(el => { el.value = ''; });
  response.armed = true;
  response.mode = 'failure';
  await post();
  await page.waitForFunction(() => document.querySelector('.form-feedback').textContent.startsWith('Your message didn’t send'), null, { timeout: 2000 }).catch(() => {});
  const failureReported = (await feedback.textContent()).startsWith('Your message didn’t send') && await fields.nth(3).inputValue() !== '';
  response.mode = 'success';
  await post();
  await page.waitForFunction(() => document.querySelector('.form-feedback').textContent.startsWith('Message sent'), null, { timeout: 2000 }).catch(() => {});
  const successAnnounced = await feedback.textContent() === 'Message sent. Thanks.' &&
    await feedback.getAttribute('role') === 'status' && await fields.nth(3).inputValue() === '' &&
    response.posts.length === 2 && response.posts.every(data => new URLSearchParams(data).get('email') === 'test@example.invalid');
  const stayedOnPage = page.url().endsWith('/__form-test');
  await page.close();

  const nativeResponse = { armed: false, mode: 'native', posts: [] };
  const native = await open({ javaScriptEnabled: false }, { form: nativeResponse });
  const nativeForm = native.locator('.contact-form');
  let nativeWorks = false;
  if ((await nativeForm.count()) === 1 && await nativeForm.locator('[type=submit]').count() === 1) {
    for (const [key, value] of Object.entries({ name: 'Test Visitor', email: 'test@example.invalid', subject: 'Fixture', message: 'A text-only submission.' })) {
      await nativeForm.locator(`[name=${key}]`).fill(value);
    }
    nativeResponse.armed = true;
    await Promise.all([native.waitForURL('https://portfolio-form.invalid/submit', { timeout: 2000 }).catch(() => {}),
      nativeForm.locator('[type=submit]').click()]);
    nativeWorks = nativeResponse.posts.length === 1 && await native.getByRole('heading', { name: 'Message received' }).count() === 1;
  }
  await native.close();
  return { config, labels, honeypot, honeypotOutsideTree, keyboard, linksToErrors, errorsAnnounced,
    timeRejected, trapRejected, failureReported, successAnnounced, stayedOnPage, nativeWorks };
}

const checkEvidence = page => page.evaluate(() => {
  const areas = [...document.querySelectorAll('.project, .research-card .case-body')];
  const missing = [];
  for (const area of areas) {
    const nodes = document.createTreeWalker(area, NodeFilter.SHOW_TEXT);
    for (let node; (node = nodes.nextNode());) {
      // Technology names such as PX4 are not measured quantities.
      if (/(?<![A-Za-z])\d/.test(node.textContent) && !node.parentElement.closest('a.evidence-link')) {
        missing.push(node.textContent.trim());
      }
    }
  }
  const pattern = /^https:\/\/github\.com\/anirudh763\/(flightseal|talkback-triage-pilot|leaseq|mavframe|a11y-issue-warehouse)\/blob\/[a-f0-9]{40}\/.+/;
  const evidence = [...document.querySelectorAll('.evidence-link')];
  return { links: evidence.length, missing, invalid: evidence.map(link => link.href).filter(link => !pattern.test(link)) };
});

const finishHeroEntrance = page => page.evaluate(() => {
  document.querySelectorAll('.hero-copy > *').forEach(element =>
    element.getAnimations().forEach(animation => animation.finish()));
});

async function run(browser, url) {
  const requests = new Set();
  const open = openPage(browser, url, requests);
  const out = { axe: {}, contrast: {}, states: {}, keyboard: {}, targets: {}, sideways: {}, images: {}, menu: {}, reducedMotion: {}, dialogs: {} };
  let paragraphs, auditPanel;
  for (const scheme of THEMES) {
    const page = await open({ viewport: { width: 1280, height: 900 }, colorScheme: scheme });
    if (scheme === 'light') {
      paragraphs = (await page.locator(PUBLIC_PARAGRAPHS).allTextContents()).map(t => t.trim());
      out.evidence = await checkEvidence(page);
      const renderedForms = await page.locator('.contact-form').evaluateAll(forms => forms.map(form => form.getAttribute('action')));
      out.formConfig = { configured: !!formEndpoint, count: renderedForms.length,
        matches: same(renderedForms, formEndpoint ? [formEndpoint] : []) };
      auditPanel = {
        items: (await page.locator('.checked details li').allTextContents()).map(t => t.trim()),
        summary: (await page.locator('.checked summary').innerText()).trim(),
        how: (await page.locator('.checked .how').innerText()).trim(),
      };
      out.fontsLoaded = await page.evaluate(() => [...document.fonts].filter(f => f.status === 'loaded').length);
      out.images.w1280 = await inspectImages(page);
    }
    // Check focus targets in the fully visible state after the entrance.
    await finishHeroEntrance(page);
    await page.waitForTimeout(500);
    await page.addScriptTag({ content: axeSrc });
    const res = await page.evaluate(tags => axe.run(document, { runOnly: { type: 'tag', values: tags } }), TAGS);
    out.axeVersion = res.testEngine.version;
    out.axe[scheme] = { violations: res.violations.map(v => v.id + ' x' + v.nodes.length + ': ' + v.nodes[0].html.slice(0, 90)), incomplete: res.incomplete.map(v => ({ rule: v.id, targets: v.nodes.map(n => n.target.join(' ')) })), passes: res.passes.length };
    out.contrast[scheme] = await page.evaluate(() => __m.contrast());
    const count = await page.evaluate(() => __m.targets());
    if (scheme === 'light') out.targets.w1280 = count;
    out.keyboard[scheme] = await keyboardAudit(page, count.n);
    out.states[scheme] = await stateContrast(page);
    out.dialogs[scheme] = await dialogsAudit(page);
    if (scheme === 'light') {
      await page.evaluate(() => { document.documentElement.style.fontSize = '200%'; });
      out.sideways.text200at1280 = await page.evaluate(() => __m.sideways());
    }
    await page.close();
    const m = await open({ viewport: WIDTHS.w320, colorScheme: scheme });
    out.menu[scheme] = await mobileMenu(m);
    await m.close();
    const reduced = await open({ viewport: { width: 1280, height: 900 }, colorScheme: scheme, reducedMotion: 'reduce' });
    const before = await reduced.evaluate(() => __m.motion());
    await reduced.locator('.project').first().hover({ position: { x: 14, y: 14 } });
    await reduced.locator('.project-link').first().focus();
    out.reducedMotion[scheme] = { before, interactive: await reduced.evaluate(() => __m.motion()) };
    await reduced.close();
  }
  for (const [key, viewport] of Object.entries(WIDTHS)) {
    const page = await open({ viewport });
    await finishHeroEntrance(page);
    out.sideways[key] = await page.evaluate(() => __m.sideways());
    out.targets[key] = await page.evaluate(() => __m.targets());
    await page.locator('.menu-toggle').click();
    out.targets[key + 'MenuOpen'] = await page.evaluate(() => __m.targets());
    out.sideways[key + 'MenuOpen'] = await page.evaluate(() => __m.sideways());
    if (key === 'w320') out.images.w320 = await inspectImages(page);
    await page.close();
  }
  out.display = await displayAudit(open);
  out.sideways.largest320 = out.display.sideways;
  out.noJs = await readWithoutJS(open, false, paragraphs);
  out.noJsMobile = await readWithoutJS(open, true, paragraphs);
  out.form = await formAudit(open);
  const fullHeroMatrix = !process.env.DIST || process.env.HERO_AUDIT_SCOPE !== 'diagnostic';
  out.heroPixels = await auditHero(open, THEMES, fullHeroMatrix);
  out.palette = await paletteErrors(await open());
  const structure = await open();
  out.structure = await structure.evaluate(() => {
    const headings = [...document.querySelectorAll('main h1, main h2, main h3, main h4')];
    const levels = headings.map(el => Number(el.tagName.at(-1)));
    return {
      lang: document.documentElement.lang,
      landmarks: ['body > header', 'nav', 'main', 'body > footer'].every(selector => document.querySelectorAll(selector).length === 1),
      order: levels[0] === 1 && levels.filter(level => level === 1).length === 1 &&
        levels.slice(1).every((level, index) => level <= levels[index] + 1),
    };
  });
  await structure.locator('.skip').focus();
  await structure.keyboard.press('Enter');
  out.structure.skip = await structure.locator('main').evaluate(el => document.activeElement === el);
  await structure.close();
  const publicDir = path.dirname(distPath);
  out.documents = JSON.parse(execFileSync('python3', [
    path.join(__dirname, 'check-documents.py'), distPath, path.join(publicDir, RESUME), path.join(publicDir, CV),
  ], { encoding: 'utf8' }));
  out.network = { external: [...requests].sort() };
  out.scripts = {
    count: out.noJs.scripts.length,
    lines: out.noJs.scripts[0]?.lines || 0,
    inline: out.noJs.scripts.every(script => !script.src),
    handlers: (distHtml.match(/\son[a-z]+\s*=\s*["']|javascript:/gi) || []).length,
  };
  const minC = Math.min(...THEMES.flatMap(s => [out.contrast[s].r, ...out.states[s].hover, ...out.states[s].focus, ...out.dialogs[s].map(d => d.contrast)]),
    ...out.display.contrasts.map(c => c.r), ...out.heroPixels.flatMap(row => row.lines.map(line => line.r)));
  const minH = Math.min(...Object.values(out.targets).map(t => t.minH.h));
  const noSide = Object.values(out.sideways).every(s => s.sw <= s.cw && s.wide.length === 0);
  const kb = THEMES.every(s => out.keyboard[s].problems.length === 0 && out.keyboard[s].stops === out.targets.w1280.n);
  const menu = Object.values(out.menu).every(m => m.startsClosed && m.buttonFocused && m.ring && m.opens &&
    m.closesOnEscape && m.navStops === 4 && m.leavesMenu);
  const noMotion = Object.values(out.reducedMotion).flatMap(Object.values)
    .every(m => m.active.length === 0 && m.transformed.length === 0 && !m.smooth);
  const noJs = [out.noJs, out.noJsMobile].every(r => r.headings > 10 && r.headingsMatch && r.linksMatch &&
    r.paragraphsMatch && r.hidden.length === 0 && r.displayHidden &&
    r.cases.length === 8 && r.cases.every(c => c.heading && c.hasContent && same(c.terms, ['Question', 'What I did', 'Result', 'Limits'])));
  const scripts = out.scripts.count === 1 && out.scripts.inline && out.scripts.lines <= 200 && out.scripts.handlers === 0;
  const dialogs = Object.values(out.dialogs).every(rows => rows.length === 8 && rows.every(row =>
    row.opened && row.named && row.traps && row.escapeReturns && row.backdropReturns && row.closeReturns && row.ring));
  const display = out.display.reachable && out.display.opened && out.display.changes && out.display.announced &&
    out.display.escapeReturns && out.display.persisted && out.display.initial && out.display.contrasts.length === 9;
  const form = out.form;
  const formPass = out.formConfig.matches && form.config && same(form.labels, ['Name', 'Email', 'Subject', 'Message']) &&
    form.honeypot && form.honeypotOutsideTree && form.keyboard && form.linksToErrors && form.errorsAnnounced &&
    form.timeRejected && form.trapRejected && form.failureReported && form.successAnnounced && form.stayedOnPage && form.nativeWorks;
  const evidence = out.evidence.links > 0 && out.evidence.invalid.length === 0 && out.evidence.missing.length === 0;
  const hero = out.heroPixels.length === (fullHeroMatrix ? 30 : 1) &&
    out.heroPixels.every(row => row.layout && !row.shaded && ['greeting', 'sentence', 'button', 'button hover'].every(label =>
      row.lines.some(line => line.label === label)) &&
      row.lines.some(line => line.label.startsWith('header ')) &&
      row.lines.every(line => line.unclipped && line.r >= 4.5));
  const documents = out.documents.htmlClean && ['resume', 'cv'].every(key => {
    const pdf = out.documents[key];
    return pdf.textClean && pdf.metadataClean && pdf.linksClean && pdf.pages === (key === 'resume' ? 1 : 2);
  });
  const markup = out.structure.lang === 'en' && out.structure.landmarks && out.structure.order && out.structure.skip;
  out.measured = formPass && evidence && hero && documents && markup && out.palette.length === 0 && THEMES.every(s => out.axe[s].violations.length === 0) &&
    minC >= 4.5 && minH >= 24 && Object.values(out.targets).every(t => t.minW.w >= 24) && noSide && kb && menu && dialogs && display && noMotion && noJs && scripts && out.network.external.length === 0 &&
    imagesPass(out.images.w1280, 'photo-wide.webp') && imagesPass(out.images.w320, 'photo-wide.webp');
  const date = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'America/Chicago' });
  const audit = {
    items: [
      `axe-core ${out.axeVersion} found no violations in either theme.`,
      `The lowest text contrast was ${(Math.floor(minC * 10) / 10).toFixed(1)}:1 across the page, including the hero and project interactions. WCAG AA asks for 4.5:1.`,
      `Links and controls are at least ${minH} px tall. WCAG AA asks for 24 px.`,
      'No sideways scrolling at 320 px, 200% zoom, or double text size.',
      `On desktop, all ${out.keyboard.light.stops} links and controls show keyboard focus in both themes. On phones, Escape closes the menu and Tab moves on to the page.`,
      'The page and case studies work with JavaScript off. Reduced motion turns off animation.',
      'Display and case studies work by keyboard. Closing either returns focus to its button. The page loads its own files until you submit the form.',
    ],
    summary: 'axe-core found no violations. Manual screen-reader testing is still pending.',
    how: `I check the HTML before it runs and the page in a browser. I ran axe-core and Playwright on ${date}. These checks can’t replace testing by a person with a screen reader. I haven’t tested the page with TalkBack, VoiceOver, or NVDA yet.`,
  };
  if (out.measured && !process.env.DIST) fs.writeFileSync(path.join(__dirname, 'audit.json'), JSON.stringify(audit, null, 1));
  out.pageSaysWhatWasMeasured = same(auditPanel.items, audit.items) && auditPanel.summary === 'This page, checked ' + audit.summary && auditPanel.how === audit.how;
  out.ok = out.measured && out.pageSaysWhatWasMeasured;
  return out;
}

async function main() {
  if (!process.env.DIST_FORM && (!process.env.DIST || !fs.existsSync(formPreview))) {
    execFileSync('python3', [path.join(__dirname, 'build.py'), '--form-preview'], { stdio: ['ignore', 'ignore', 'inherit'] });
  }
  const server = http.createServer(serve);
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const browser = await chromium.launch();
  try {
    const out = await run(browser, 'http://127.0.0.1:' + server.address().port + '/');
    console.log(JSON.stringify(out, null, 1));
    process.exitCode = out.ok ? 0 : 1;
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
