// Prints a Markdown coverage table from each app's `coverage-summary.json`.
// CI appends it to the run's summary page (`$GITHUB_STEP_SUMMARY`); locally,
// run `pnpm test:coverage && pnpm coverage:summary` to see the same table.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';

interface Metric {
  pct: number;
  covered: number;
  total: number;
}
type Summary = Record<
  'lines' | 'statements' | 'functions' | 'branches',
  Metric
>;

const APPS = [
  { name: 'Backend (API)', file: 'apps/api/coverage/coverage-summary.json' },
  { name: 'Frontend (web)', file: 'apps/web/coverage/coverage-summary.json' },
];
const METRICS = ['lines', 'statements', 'functions', 'branches'] as const;

const cell = ({ pct, covered, total }: Metric) =>
  `${pct.toFixed(1)}% (${covered}/${total})`;

const rows = APPS.map(({ name, file }) => {
  if (!existsSync(file))
    return `| ${name} | ${METRICS.map(() => 'not run').join(' | ')} |`;
  const { total } = JSON.parse(readFileSync(file, 'utf8')) as {
    total: Summary;
  };
  return `| ${name} | ${METRICS.map((metric) => cell(total[metric])).join(' | ')} |`;
});

const table = [
  '## Test coverage',
  '',
  '| App | Lines | Statements | Functions | Branches |',
  '| --- | --- | --- | --- | --- |',
  ...rows,
  '',
  'Detailed HTML reports are attached to this run as the `coverage-report` artifact.',
  '',
].join('\n');

console.info(table);
const summaryFile = process.env.GITHUB_STEP_SUMMARY;
if (summaryFile) appendFileSync(summaryFile, table);
