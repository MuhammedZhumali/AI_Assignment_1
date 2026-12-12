import test from 'node:test';
import assert from 'node:assert/strict';
import { recordBudget } from '../src/budget.mjs';
import { latestTimes } from '../src/latest.mjs';
import { readContact, validateTimes } from '../src/input.mjs';

test('contact to baseline summary', async () => {
  const contact = await readContact(new URL('../examples/contact.json', import.meta.url));
  assert.deepEqual(latestTimes(contact.times, recordBudget(contact.bytes, contact.recordBytes)), [11, 16]);
});
test('zero and invalid inputs', () => {
  assert.deepEqual(latestTimes([3], 0), []);
  assert.throws(() => recordBudget(1, 0), RangeError);
  assert.throws(() => validateTimes([1, 1]), RangeError);
});
