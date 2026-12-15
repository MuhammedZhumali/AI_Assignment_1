import test from 'node:test';
import assert from 'node:assert/strict';
import {selectRecords} from '../src/select.mjs';

const candidate = {parameter:'voltage', classification:'ANOMALY', critical:false, bytes:9, score:3};

test('AC7 chooses earlier timestamp even if input order is reversed', () => {
  const rows = [2,1].map((timestamp,index) => ({...candidate,timestamp,index}));
  assert.deepEqual(selectRecords(rows,9).indices,[1]);
});

test('AC6 takes the highest scoring critical anomaly before combining smaller ones', () => {
  const rows = [[12,7],[6,4],[6,4]].map(([bytes,score],index) =>
    ({...candidate, critical:true, timestamp:index, index, bytes, score}));
  assert.deepEqual(selectRecords(rows,12),{indices:[0], flags:['BUDGET_EXCEEDED_BY_CRITICAL']});
});
