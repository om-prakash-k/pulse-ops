// Confirms `pnpm build` produced everything deployment needs. A build command
// can exit 0 yet miss output (for example after an output-path change), so
// this checks the files Vercel and `pnpm start` actually serve.
// Run with `pnpm verify:build`; Node runs this TypeScript file directly.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const WEB_DIST = 'apps/web/dist';

const required = [
  // API: the Vercel function imports app.js; `pnpm start` runs server.js.
  'apps/api/dist/app.js',
  'apps/api/dist/vercel.js',
  'apps/api/dist/server.js',
  // Web app shell, PWA and icons.
  `${WEB_DIST}/index.html`,
  `${WEB_DIST}/manifest.webmanifest`,
  `${WEB_DIST}/sw.js`,
  `${WEB_DIST}/favicon.svg`,
  // The dataset the API loads at startup.
  'data/service-usage.json',
];

const problems: string[] = [];
const checkFile = (path: string) => {
  if (!existsSync(path)) problems.push(`missing: ${path}`);
  else if (statSync(path).size === 0) problems.push(`empty: ${path}`);
};

required.forEach(checkFile);

// Every local script, stylesheet and icon that index.html references must exist.
if (existsSync(`${WEB_DIST}/index.html`)) {
  const html = readFileSync(`${WEB_DIST}/index.html`, 'utf8');
  const references = [...html.matchAll(/(?:src|href)="\/([^"#?]+)"/g)].map(
    ([, path]) => path,
  );
  if (!references.some((path) => path?.startsWith('assets/')))
    problems.push('index.html references no bundled assets');
  references.forEach((path) => path && checkFile(join(WEB_DIST, path)));
}

if (problems.length) {
  console.error(`Build verification failed:\n  ${problems.join('\n  ')}`);
  process.exit(1);
}
console.info(
  `Build verified: ${required.length} required files and all assets referenced by index.html.`,
);
