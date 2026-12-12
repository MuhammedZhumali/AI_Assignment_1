import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import schema from '../examples/schema.json' with {type:'json'};
import satellites from '../examples/satellites.json' with {type:'json'};
import {processContact} from '../src/pipeline.mjs';
try {
  const [path, encoded, mode] = process.argv.slice(2);
    const fixture = JSON.parse(encoded);
  const {records,budget,expected:e} = fixture;
  let config = fixture.schema ?? schema;
  let inputs = records;
  if (mode === 'selector') {
    // Adapt the evaluation suite's numeric type names to the prototype classifier.
    inputs = records.map(r => config[r.parameter]?.type === 'int' && !Number.isInteger(r.value)
      ? {...r, value:NaN} : r);
    config = Object.fromEntries(Object.entries(config).map(([k,p]) =>
      [k, {...p, type:['float','int'].includes(p.type) ? 'number' : p.type}]));
  }
  const {selectRecords} = await import(pathToFileURL(path));
  const report = processContact({records:inputs,budget,schema:config,satellites:fixture.satellites ?? satellites}, (c,b) => {
    const selection = selectRecords(c,b);
    assert.deepEqual(selection.indices,e.selected);
    return selection;
  });
  assert.deepEqual(report.selected.map(r => r.index), e.selected);
  if (mode !== 'selector') {
    if (Array.isArray(e.reasons)) assert.deepEqual(report.nonSelected.map(r => r.reason), e.reasons);
    else assert.deepEqual(Object.fromEntries(report.nonSelected.map(r => [r.index,r.reason])), e.reasons);
  }
  assert.deepEqual(report.flags,e.flags);
  assert.equal(report.bytesUsed,e.bytesUsed);
  assert.ok(Math.abs(report.totalScore-e.totalScore)<=(fixture.tolerance ?? 0.001));
  assert.equal(report.selectedCount+report.droppedCount+report.rejectedCount,records.length);
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
