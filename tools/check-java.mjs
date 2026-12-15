import {spawnSync} from 'node:child_process';
import {existsSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

import assert from 'node:assert/strict';
import {classify} from '../src/input.mjs';
import {selectRecords} from '../src/select.mjs';
import schema from '../examples/schema.json' with {type:'json'};
import satellites from '../examples/satellites.json' with {type:'json'};

const paths = ['tests/dev/cases.json', ...process.argv.slice(2)];
const checks = [];
for (const path of paths) {
  const suite = JSON.parse(readFileSync(path, 'utf8').replace(/^\uFEFF/, ''));
  for (const item of suite.tests ?? suite) {
    const {candidates} = classify(item.records, suite.satellites ?? satellites, suite.schema ?? schema);
    const expected = selectRecords(candidates, item.budget);
    assert.deepEqual(expected.indices, item.expected.selected, item.id);
    assert.deepEqual(expected.flags, item.expected.flags, item.id);
    const rows = candidates.map(r => [
      r.index, r.timestamp, r.parameter, r.bytes, r.score,
      r.critical && r.classification === 'ANOMALY'
    ].join(' '));
    checks.push({id:item.id, input:[item.budget, rows.length, ...rows].join(' '), expected});
  }
}
const windowsJdk = join(process.env.ProgramFiles ?? '', 'Java', 'latest', 'jdk-21', 'bin', 'java.exe');
const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', 'java')
  : existsSync(windowsJdk) ? windowsJdk : 'java';
const run = spawnSync(java, ['-Dfile.encoding=UTF-8', 'java/TelemetryDemo.java', '--batch'], {
  input: checks.map(c => c.input).join('\n'), encoding: 'utf8', timeout: 30000
});
if (run.error) throw run.error;
if (run.status !== 0) throw new Error(run.stderr);
const lines = run.stdout.trim().split(/\r?\n/);
assert.equal(lines.length, checks.length);
for (const [i, check] of checks.entries()) {
  const [indices, overflow] = JSON.parse(lines[i]);
  assert.deepEqual(indices, check.expected.indices, check.id);
  assert.equal(overflow, check.expected.flags.includes('BUDGET_EXCEEDED_BY_CRITICAL'), check.id);
  console.log(check.id, 'PASS');
}
