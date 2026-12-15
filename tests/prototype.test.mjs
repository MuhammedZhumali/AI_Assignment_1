import test from 'node:test';
import assert from 'node:assert/strict';
import schema from '../examples/schema.json' with {type:'json'};
import {classify,validateSchema} from '../src/input.mjs';
import {processContact} from '../src/pipeline.mjs';
import {latest} from '../src/latest.mjs';

for (const side of ['op_min','op_max']) test('reject nominal equal to '+side, () => {
  const p={...schema.voltage, nominal:schema.voltage[side]};
  assert.throws(()=>validateSchema({voltage:p}),/INVALID_SCHEMA/);
});
const record=value=>({satellite_id:'SAT-1',timestamp:1,parameter:'voltage',value});
test('inclusive limits, both score directions and NaN',()=>{
  const {candidates,rejected}=classify([0,20,24,32,34,40,-500,NaN,true,'28'].map(record),['SAT-1'],schema);
  assert.deepEqual(candidates.map(r=>r.score),[14,4,0,0,3,6]);
  assert.deepEqual(rejected.map(r=>r.reason),['OUT_OF_RANGE','INVALID_TYPE','INVALID_TYPE','INVALID_TYPE']);
});
test('rejection does not interrupt selection or accounting',()=>{
  const records=[record(40),{...record(20),satellite_id:'X'},{...record(20),parameter:'X'},record(30)];
  const report=processContact({records,budget:8,schema,satellites:['SAT-1']},latest);
  assert.deepEqual([report.bytesUsed,report.selectedCount,report.droppedCount,report.rejectedCount],[8,1,1,2]);
  assert.deepEqual(report.nonSelected.map(r=>r.reason),['UNKNOWN_SATELLITE','UNKNOWN_PARAMETER','NOMINAL']);
});

test('AC8 distinguishes nominal records, dropped anomalies and invalid measurements at zero budget', () => {
  const records = [record(24), record(32), record(34), record(-1)];
  const report = processContact({records, budget: 0, schema, satellites: ['SAT-1']}, latest);
  assert.deepEqual(report.nonSelected, [
    {index: 0, reason: 'NOMINAL'},
    {index: 1, reason: 'NOMINAL'},
    {index: 2, reason: 'BUDGET'},
    {index: 3, reason: 'OUT_OF_RANGE'}
  ]);
  assert.equal(report.droppedCount, 3);
  assert.equal(report.rejectedCount, 1);
});

test('mixed float/int schemas accept finite numbers and reject fractional int records', () => {
  const typed = {voltage: {...schema.voltage, type: 'float'}, current: {...schema.current, type: 'int'}};
  const rows = [record(30.5), {...record(5.5),parameter:'current'}, {...record(5),parameter:'current'}];
  const result = classify(rows,['SAT-1'],typed);
  assert.deepEqual(result.candidates.map(r => r.index),[0,2]);
  assert.deepEqual(result.rejected,[{index:1,reason:'INVALID_TYPE'}]);
});
