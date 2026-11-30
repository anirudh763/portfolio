// Run after build.py and a passing check.js. Each copy changes one thing.
const { execFile } = require('node:child_process');
const fs = require('node:fs/promises');
const { tmpdir } = require('node:os');
const path = require('node:path');
const { promisify } = require('node:util');

const exec = promisify(execFile);
const dist = path.join(__dirname, 'dist');
const addCss = css => html => html.replace('</style>', css + '\n</style>');
const replace = (from, to) => html => {
  if (!html.includes(from)) throw new Error(`Missing mutation target: ${from}`);
  return html.replace(from, to);
};
const minHeight = (key, widthQuery) => [
  `target below 24 px at ${key}`,
  addCss(`@media (${widthQuery}) { .nav-list a { min-height: 20px; height: 20px; font-size: 12px; } }`),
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
  ['low light text contrast', addCss('@media (prefers-color-scheme: light) { .entry .limits { color: #aab9c9; } }'),
    out => out.contrast.light.r < 4.5],
  ['low dark text contrast', addCss('@media (prefers-color-scheme: dark) { .entry .limits { color: #435160; } }'),
    out => out.contrast.dark.r < 4.5],
  minHeight('w1280', 'min-width: 1000px'),
  minHeight('w320', 'max-width: 320px'),
  minHeight('zoom200', 'width: 640px'),
  overflow('w320', 'max-width: 320px', 'width: 350px;'),
  overflow('zoom200', 'width: 640px', 'width: 680px;'),
  overflow('text200at1280', 'min-width: 1000px', 'min-width: 42rem;'),
  ['link removed from Tab order', replace('href="https://github.com/apple/pkl-swift"', 'tabindex="-1" href="https://github.com/apple/pkl-swift"'),
    out => out.keyboard.light.stops < out.targets.w1280.n],
  ['light focus ring removed', addCss('@media (prefers-color-scheme: light) { :focus-visible { outline: none; } }'),
    out => out.keyboard.light.problems.some(problem => problem.includes('weak or no ring'))],
  ['dark focus ring below 3:1', addCss('@media (prefers-color-scheme: dark) { :focus-visible { outline-color: var(--paper); } }'),
    out => out.keyboard.dark.minRingContrast < 3],
  ['script inserted', replace('</body>', '<script>void 0</script></body>'),
    out => out.scripts > 0],
  ['heading removed', replace('<h3>Mavframe</h3>', '<p>Mavframe</p>'),
    out => !out.noJs.headingsMatch],
  ['link destination changed', replace('href="https://mavframe.vercel.app"', 'href="https://mavframe.vercel.app/missing"'),
    out => !out.noJs.linksMatch],
  ['hero alt removed', replace(' alt="Anirudh Yadav Boosa"', ''),
    out => out.images.w1280[0].alt === ''],
  ['desktop photo fails to load', replace('srcset="site-src/photo-wide.webp"', 'srcset="site-src/missing.webp"'),
    out => !out.images.w1280[0].ok],
  ['mobile photo fails to load', replace('src="site-src/photo-wide-mobile.webp"', 'src="site-src/missing.webp"'),
    out => !out.images.w320[0].ok],
  ['audit panel contradicts the gate', replace('No axe-core violations. Not yet tested by hand with a screen reader.', 'Passed every screen reader test.'),
    out => out.measured && !out.pageSaysWhatWasMeasured],
];

async function runCase(root, base, test, index) {
  const [description, mutate, diagnosed] = test;
  const folder = path.join(root, String(index + 1));
  await fs.mkdir(folder);
  const file = path.join(folder, 'index.html');
  const changed = mutate(base);
  if (changed === base) throw new Error(`Mutation had no effect: ${description}`);
  await fs.writeFile(file, changed);
  await fs.symlink(path.join(dist, 'site-src'), path.join(folder, 'site-src'), 'dir');
  let stdout, code = 0;
  try {
    ({ stdout } = await exec(process.execPath, [path.join(__dirname, 'check.js')], {
      env: { ...process.env, DIST: file },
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
  const root = await fs.mkdtemp(path.join(tmpdir(), 'portfolio-breaks-'));
  try {
    let passed = 0;
    const batchSize = 5;
    for (let i = 0; i < cases.length; i += batchSize) {
      const results = await Promise.allSettled(cases.slice(i, i + batchSize).map(
        (test, offset) => runCase(root, base, test, i + offset),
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
