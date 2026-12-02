// Run after build.py and a passing check.js. Each copy changes one thing.
const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');

const exec = promisify(execFile);
const resume = 'Anirudh_Yadav_Boosa_Resume.pdf';
const cv = 'Anirudh_Yadav_Boosa_CV.pdf';
const fixturePhone = ['202', '555', '0143'].join('-');
const dist = path.join(__dirname, 'dist');
const addCss = css => html => html.replace('</style>', css + '\n</style>');
const replace = (from, to) => html => {
  if (!html.includes(from)) throw new Error(`Missing mutation target: ${from}`);
  return html.replace(from, to);
};
const minHeight = (key, widthQuery) => [
  `target below 24 px at ${key}`,
  addCss(`@media (${widthQuery}) { .hero-discover { min-height: 20px; height: 20px; font-size: 12px; padding: 0; } }`),
  out => out.targets[key].minH.h < 24,
];
const overflow = (key, widthQuery, rule) => [
  `horizontal overflow at ${key}`,
  addCss(`@media (${widthQuery}) { main { ${rule} } }`),
  out => out.sideways[key].sw > out.sideways[key].cw,
];

const cases = [
  ['axe violation', replace('<html lang="en">', '<html>'),
    out => out.axe.light.violations.some(issue => issue.startsWith('html-has-lang '))],
  ['low light text contrast', addCss('@media (prefers-color-scheme: light) { .section-head p { color: #aab9c9; } }'),
    out => out.contrast.light.r < 4.5],
  ['low dark text contrast', addCss('@media (prefers-color-scheme: dark) { .section-head p { color: #435160; } }'),
    out => out.contrast.dark.r < 4.5],
  minHeight('w1280', 'min-width: 1000px'),
  minHeight('w320', 'max-width: 320px'),
  minHeight('zoom200', 'width: 640px'),
  overflow('w320', 'max-width: 320px', 'width: 350px;'),
  overflow('zoom200', 'width: 640px', 'width: 680px;'),
  overflow('text200at1280', 'min-width: 1000px', 'min-width: 42rem;'),
  ['link removed from Tab order', replace('href="https://github.com/apple/pkl-swift/pull/138/files"', 'tabindex="-1" href="https://github.com/apple/pkl-swift/pull/138/files"'),
    out => out.keyboard.light.stops < out.targets.w1280.n],
  ['light focus ring removed', addCss('@media (prefers-color-scheme: light) { :focus-visible { outline: none; } }'),
    out => out.keyboard.light.problems.some(problem => problem.includes('weak or no ring'))],
  ['dark focus ring below 3:1', addCss('@media (prefers-color-scheme: dark) { :focus-visible { outline-color: var(--paper); } }'),
    out => out.keyboard.dark.minRingContrast < 3],
  ['script inserted', replace('</body>', '<script>void 0</script></body>'),
    out => out.scripts.count > 1],
  ['heading removed', replace('<h3>Mavframe</h3>', '<p>Mavframe</p>'),
    out => !out.noJs.headingsMatch],
  ['link destination changed', replace('href="https://mavframe.vercel.app"', 'href="https://mavframe.vercel.app/missing"'),
    out => !out.noJs.linksMatch],
  ['hero alt removed', replace(' alt="Anirudh Yadav Boosa"', ''),
    out => out.images.w1280[0].alt === ''],
  ['desktop photo fails to load', replace('src="site-src/photo-wide.webp"', 'src="site-src/missing.webp"'),
    out => !out.images.w1280[0].ok],
  ['mobile photo fails to load', replace("const hero = document.querySelector('.hero');", "const hero = document.querySelector('.hero'); if (innerWidth < 1024) hero.querySelector('img').src = 'site-src/missing.webp';"),
    out => !out.images.w320[0].ok],
  ['audit panel contradicts the gate', replace('axe-core found no violations. Manual screen-reader testing is still pending.', 'Passed every screen reader test.'),
    out => out.measured && !out.pageSaysWhatWasMeasured],
  ['paragraph hidden only with JavaScript disabled',
    replace('</head>', '<noscript><style>.bio p:first-child { display: none; }</style></noscript></head>'),
    out => out.noJs.hidden.length > 0 && out.noJsMobile.hidden.length > 0],
  ['foreign resource request',
    replace('</head>', '<link rel="stylesheet" href="https://outside.invalid/check.css"></head>'),
    out => out.network.external.includes('https://outside.invalid/check.css')],
  ['animation plays in reduced-motion mode',
    addCss('@keyframes broken { from { opacity: .99; } to { opacity: 1; } } @media (prefers-reduced-motion: reduce) { .hero-copy { animation: broken 1s infinite; } }'),
    out => out.reducedMotion.light.before.active.length > 0],
  ['transform remains in reduced-motion mode',
    addCss('@media (prefers-reduced-motion: reduce) { .hero-copy { transform: translateY(1px); } }'),
    out => out.reducedMotion.light.before.transformed.length > 0],
  ['smooth scrolling remains in reduced-motion mode',
    addCss('@media (prefers-reduced-motion: reduce) { html { scroll-behavior: smooth; } }'),
    out => out.reducedMotion.light.before.smooth],
  ['live project card removed from Tab order',
    replace('class="project-link" href="https://flightseal.vercel.app"', 'class="project-link" tabindex="-1" href="https://flightseal.vercel.app"'),
    out => out.keyboard.light.stops < out.targets.w1280.n],
  ['mobile menu refuses to open',
    replace("setMenu(!top.hasAttribute('data-menu-open'));", 'setMenu(false);'),
    out => !out.menu.light.opens],
  ['mobile menu fails to close on Escape',
    replace("event.key === 'Escape' && top.hasAttribute('data-menu-open')", "event.key === 'F2' && top.hasAttribute('data-menu-open')"),
    out => out.menu.light.opens && !out.menu.light.closesOnEscape],
  ['mobile menu traps Tab',
    replace("    if (event.key === 'Escape' && !panel.hidden)", "    if (event.key === 'Tab' && !event.shiftKey && event.target === links.at(-1) && top.hasAttribute('data-menu-open')) { event.preventDefault(); button.focus(); }\n    if (event.key === 'Escape' && !panel.hidden)"),
    out => out.menu.light.opens && out.menu.light.navStops === 4 && !out.menu.light.leavesMenu],
  ['project hover text falls below 4.5:1',
    addCss('.project:hover .limits { color: #d5dce6; }'),
    out => out.states.light.hover.some(r => r < 4.5)],
  ['project focus text falls below 4.5:1',
    addCss('.project:focus-within .limits { color: #d5dce6; }'),
    out => out.states.light.focus.some(r => r < 4.5)],
  ['hero text falls below 4.5:1',
    addCss('.hero .lead { color: #777; }'),
    out => out.heroPixels.some(row => row.lines.some(line => line.label === 'sentence' && line.r < 4.5)), 'hero'],
  ['dark gradient is restored over the hero photo',
    addCss('.hero-photo::before { content: ""; position: absolute; inset: 0; z-index: 1; pointer-events: none; background-image: linear-gradient(black, transparent); }'),
    out => out.heroPixels.some(row => row.shaded), 'hero'],
  ['hero greeting is changed to white',
    addCss('@media (min-width: 1024px) { .hero h1 { color: white; } }'),
    out => out.heroPixels.some(row => row.width === 1024 && row.lines.some(line => line.label === 'greeting' && line.r < 4.5)), 'hero'],
  ['hero greeting wraps at 1024 px',
    addCss('@media (width: 1024px) { .hero h1 { white-space: normal; width: 200px; } }'),
    out => out.heroPixels.some(row => row.width === 1024 && row.headingLines > 1 && !row.layout), 'hero'],
  ['hero copy overlaps the photo at 768 px',
    addCss('@media (width: 768px) { .hero-copy { position: absolute; top: 200px; } }'),
    out => out.heroPixels.some(row => row.width === 768 && !row.layout), 'hero'],
  ['a color bypasses the palette',
    addCss('.bio { color: #254456; }'),
    out => out.palette.some(issue => issue.selector === '.bio' && issue.property === 'color')],
  ['a heading level is skipped',
    replace('<h3>HashWing</h3>', '<h4>HashWing</h4>'),
    out => !out.structure.order],
  ['a dialog loses its accessible name',
    replace("dialog.setAttribute('aria-labelledby', body.querySelector('h4').id);", 'void dialog;'),
    out => out.dialogs.light.some(dialog => dialog.opened && !dialog.named)],
  ['display button removed from Tab order',
    replace('class="display-toggle" type="button"', 'class="display-toggle" type="button" tabindex="-1"'),
    out => !out.display.reachable],
  ['display changes no longer announced',
    replace('id="display-status" class="sr-only" role="status" aria-live="polite"', 'id="display-status" class="sr-only"'),
    out => !out.display.announced],
  ['display does not return focus on Escape',
    replace("      display.focus();", "      button.focus();"),
    out => !out.display.escapeReturns],
  ['display preferences do not persist',
    replace("localStorage.setItem('portfolio-display', JSON.stringify(stored))", 'void stored'),
    out => !out.display.persisted],
  ['contrast fails at the largest text setting',
    addCss(':root[data-theme="light"][data-text="larger"] .section-head p { color: #d5dce6; }'),
    out => out.display.contrasts.some(c => c.text === 'larger' && c.r < 4.5)],
  ['largest text overflows at 320 px',
    addCss('@media (max-width: 320px) { :root[data-text="larger"] main { width: 350px; } }'),
    out => out.sideways.largest320.sw > out.sideways.largest320.cw],
  ['case-study button removed from Tab order',
    replace("trigger.className = 'case-trigger';", "trigger.className = 'case-trigger'; trigger.tabIndex = -1;"),
    out => out.keyboard.light.stops < out.targets.w1280.n],
  ['dialog does not return focus after close',
    replace("const dismiss = () => { dialog.close(); trigger.focus(); };", "const dismiss = () => { dialog.close(); display.focus(); };"),
    out => out.dialogs.light.some(dialog => !dialog.closeReturns)],
  ['dialog ignores the backdrop',
    replace("if (event.target !== dialog) return;", "if (event.target !== dialog || event.target === dialog) return;"),
    out => out.dialogs.light.some(dialog => !dialog.backdropReturns)],
  ['case-study content missing with JavaScript disabled',
    replace('</head>', '<noscript><style>.case-study .case-body { display: none; }</style></noscript></head>'),
    out => out.noJs.cases.some(item => !item.hasContent)],
  ['contact field has no associated label',
    replace('for="contact-email"', 'for="missing-email"'),
    out => !out.form.labels.includes('Email'), 'form'],
  ['form errors are not announced',
    replace('class="form-feedback" role="status" aria-live="polite"', 'class="form-feedback"'),
    out => !out.form.errorsAnnounced, 'form'],
  ['honeypot enters the Tab order and accessibility tree',
    replace('name="_gotcha" tabindex="-1" autocomplete="off" aria-hidden="true" hidden', 'name="_gotcha" tabindex="0" autocomplete="off"'),
    out => !out.form.honeypot && !out.form.honeypotOutsideTree && !out.form.keyboard, 'form'],
  ['form rendered with an empty endpoint',
    replace('<div class="contact-layout">', '<div class="contact-layout"><form class="contact-form" action=""></form>'),
    out => !out.formConfig.matches && out.formConfig.count > 0],
  ['early valid submission is not rejected',
    replace("performance.now() - loaded < 3000 || form.elements._gotcha.value", "form.elements._gotcha.value"),
    out => !out.form.timeRejected, 'form'],
  ['contact endpoint contacted before submitting',
    replace("    form.noValidate = true;", "    form.noValidate = true; fetch(form.action).catch(() => {});"),
    out => out.network.external.includes('https://portfolio-form.invalid/submit'), 'form'],
  ['evidence link points outside the portfolio owner’s projects',
    replace('class="evidence-link" href="https://github.com/anirudh763/flightseal/blob/', 'class="evidence-link" href="https://github.com/example/flightseal/blob/'),
    out => out.evidence.invalid.some(link => link.includes('/example/'))],
  ['project number loses its evidence link',
    html => html.replace(/<a class="evidence-link"[^>]*>363,732 records\/s<\/a>/, '363,732 records/s'),
    out => out.evidence.missing.some(text => text.includes('363,732'))],
  ['phone patterns in source comments are rejected',
    replace('</head>', `<!-- ${fixturePhone} --></head>`),
    out => !out.documents.htmlClean],
  ['phone pattern in CV document metadata is rejected',
    null, out => !out.documents.cv.metadataClean, 'cv-metadata'],
  ['phone pattern in résumé page text is rejected',
    null, out => !out.documents.resume.textClean, 'resume-text'],
];

async function addFixturePhone(filename, scope) {
  const script = String.raw`
import io
from pathlib import Path
import sys
from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

file, scope, phone = sys.argv[1:]
writer = PdfWriter(clone_from=io.BytesIO(Path(file).read_bytes()))
if scope == 'cv-metadata':
    writer.add_metadata({'/Subject': phone})
else:
    page = writer.pages[0]
    fonts = page['/Resources']['/Font'].get_object()
    fonts[NameObject('/AuditFixture')] = DictionaryObject({
        NameObject('/Type'): NameObject('/Font'),
        NameObject('/Subtype'): NameObject('/Type1'),
        NameObject('/BaseFont'): NameObject('/Helvetica'),
    })
    stream = DecodedStreamObject()
    stream.set_data(page.get_contents().get_data() + f"\nBT /AuditFixture 10 Tf 20 18 Td ({phone}) Tj ET\n".encode())
    page.replace_contents(stream)
writer.write(file)
`;
  await exec('python3', ['-c', script, filename, scope, fixturePhone]);
}

async function runCase(root, base, fixture, test, index) {
  const [description, mutate, diagnosed, scope] = test;
  const folder = path.join(root, String(index + 1));
  await fs.mkdir(folder);
  const file = path.join(folder, 'index.html');
  const source = scope === 'form' ? fixture : base;
  const changed = mutate ? mutate(source) : source;
  if (mutate && changed === source) throw new Error(`Mutation had no effect: ${description}`);
  const formFile = path.join(folder, 'form-preview.html');
  await fs.writeFile(file, scope === 'form' ? base : changed);
  await fs.writeFile(formFile, scope === 'form' ? changed : fixture);
  await fs.symlink(path.join(dist, 'site-src'), path.join(folder, 'site-src'), 'dir');
  await Promise.all([resume, cv].map(name => fs.copyFile(path.join(dist, name), path.join(folder, name))));
  if (scope === 'cv-metadata') await addFixturePhone(path.join(folder, cv), scope);
  if (scope === 'resume-text') await addFixturePhone(path.join(folder, resume), scope);
  let stdout, code = 0;
  try {
    ({ stdout } = await exec(process.execPath, [path.join(__dirname, 'check.js')], {
      env: { ...process.env, DIST: file, DIST_FORM: formFile, HERO_AUDIT_SCOPE: scope === 'hero' ? 'full' : 'diagnostic' },
    }));
  } catch (error) {
    ({ stdout, code } = error);
    if (code !== 1 || !stdout) throw error;
  }
  const out = JSON.parse(stdout);
  const rejected = code === 1 && out.ok === false && diagnosed(out);
  return { rejected, index, description };
}

async function main() {
  const base = await fs.readFile(path.join(dist, 'index.html'), 'utf8');
  const fixture = await fs.readFile(path.join(dist, 'form-preview.html'), 'utf8');
  const root = await fs.mkdtemp(path.join(tmpdir(), 'portfolio-breaks-'));
  try {
    let passed = 0;
    const batchSize = 5;
    for (let i = 0; i < cases.length; i += batchSize) {
      const results = await Promise.allSettled(cases.slice(i, i + batchSize).map(
        (test, offset) => runCase(root, base, fixture, test, i + offset),
      ));
      for (const result of results) {
        if (result.status === 'rejected') {
          console.error(result.reason);
          continue;
        }
        const { rejected, index, description } = result.value;
        console.log(`${rejected ? 'Rejected' : 'MISSED'} ${index + 1}: ${description}`);
        if (rejected) passed++;
      }
    }
    console.log(`${passed}/${cases.length} deliberate breaks rejected for the expected reason.`);
    if (passed !== cases.length) process.exitCode = 1;
  } finally {
    await fs.rm(root, { recursive: true, force: true });
  }
}

main().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
