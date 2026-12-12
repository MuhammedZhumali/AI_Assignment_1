import { readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const [casesPath, pathA, pathB, output] = process.argv.slice(2);
if (!casesPath || !pathA) throw new Error('Usage: node tools/compare.mjs cases.json moduleA [moduleB [report.md]]');
const cases = JSON.parse(readFileSync(casesPath, 'utf8').replace(/^\uFEFF/, ''));
if (!Array.isArray(cases) || !cases.length || !cases.every(c => c && typeof c.id === 'string' && Array.isArray(c.records) && c.expected)) {
  throw new Error('Each case must contain id, records, budget and expected.');
}
const runner = fileURLToPath(new URL('./run-case.mjs', import.meta.url));
function evaluate(path) {
  return cases.map(c => {
    const r = spawnSync(process.execPath, [runner, resolve(path), JSON.stringify(c)], {timeout: 5000, encoding: 'utf8'});
    if (r.status !== 0) console.error(path, c.id, r.error?.message ?? r.stderr.trim());
    return r.status === 0;
  });
}
const paths = pathB ? [pathA, pathB] : [pathA];
const scores = paths.map(evaluate);
const labels = pathB ? ['A', 'B'] : ['Solution'];
const row = cells => '| ' + cells.join(' | ') + ' |';
const passed = scores.map(s => s.filter(Boolean).length);
const rates = passed.map(n => (100 * n / cases.length).toFixed(1));
const lines = [row(['Case', ...labels]), row(['---', ...labels.map(() => '---')]),
  ...cases.map(({id}, i) => row([id, ...scores.map(s => s[i] ? 'PASS' : 'FAIL')])),
  row(['Passed', ...passed]), row(['Failed', ...passed.map(n => cases.length - n)]),
  row(['TPR (%)', ...rates]), '', '### Test pass rate', '', '```text',
  ...labels.map((label, i) => label + ' |' + '#'.repeat(Math.round(Number(rates[i]) / 5)).padEnd(20) + '| ' + rates[i] + '%'), '```'];
const report = lines.join('\n') + '\n';
if (output) writeFileSync(output, report, {flag: 'wx'});
process.stdout.write(report);
if (passed.some(n => n !== cases.length)) process.exitCode = 1;
