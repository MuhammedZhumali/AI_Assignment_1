import { classify } from './input.mjs';
import { downlinkReport } from './budget.mjs';
export function processContact({records, satellites, schema, budget}, selector) {
  if (!Number.isSafeInteger(budget) || budget < 0) throw new RangeError('Invalid budget');
  const {candidates, rejected} = classify(records, satellites, schema);
  return downlinkReport(candidates, rejected, selector(candidates, budget), budget);
}
