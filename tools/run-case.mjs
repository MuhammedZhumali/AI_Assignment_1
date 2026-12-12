import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import schema from '../examples/schema.json' with {type:'json'};
import satellites from '../examples/satellites.json' with {type:'json'};
import {processContact} from '../src/pipeline.mjs';
try {
  const [path, encoded] = process.argv.slice(2);
  const {records,budget,expected:e} = JSON.parse(encoded);
  const {selectRecords} = await import(pathToFileURL(path));
  const report = processContact({records,budget,schema,satellites}, (c,b) => {
    const selection = selectRecords(c,b);
    assert.deepEqual(selection.indices,e.selected);
    return selection;
  });
  assert.deepEqual(report.selected.map(r => r.index), e.selected);
  assert.deepEqual(report.nonSelected.map(r => r.reason), e.reasons);
  assert.deepEqual(report.flags,e.flags);
  assert.equal(report.bytesUsed,e.bytesUsed);
  assert.ok(Math.abs(report.totalScore-e.totalScore)<=0.001);
  assert.equal(report.selectedCount+report.droppedCount+report.rejectedCount,records.length);
} catch(error) {
  console.error(error.message);
  process.exitCode=1;
}
