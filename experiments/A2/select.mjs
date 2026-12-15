/**
 * Exact 0/1 selection using a Pareto frontier.
 * Record: {size: nonnegative safe integer, value: finite nonnegative number,
 *          critical?: boolean}.
 * Objective: maximize critical record count, then total value, then minimize size.
 * indices are zero-based and sorted. Inputs are never mutated.
 */
export function selectRecords(candidates, budget) {
  if (!Array.isArray(candidates)) throw new TypeError('candidates must be an array');
  if (!Number.isSafeInteger(budget) || budget < 0) {
    throw new RangeError('budget must be a nonnegative safe integer');
  }

  let criticalTotal = 0;
  let totalSize = 0n;
  let totalValue = 0;
  // Validate everything, including records that cannot fit.
  for (let i = 0; i < candidates.length; i++) {
    const record = candidates[i];
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      throw new TypeError(`candidates[${i}] must be an object`);
    }
    if (!Number.isSafeInteger(record.size) || record.size < 0) {
      throw new RangeError(`candidates[${i}].size must be a nonnegative safe integer`);
    }
    if (typeof record.value !== 'number' || !Number.isFinite(record.value) || record.value < 0) {
      throw new RangeError(`candidates[${i}].value must be finite and nonnegative`);
    }
    if (record.critical !== undefined && typeof record.critical !== 'boolean') {
      throw new TypeError(`candidates[${i}].critical must be a boolean`);
    }
    criticalTotal += Number(record.critical === true);
    totalSize += BigInt(record.size);
    totalValue += record.value;
    if (!Number.isFinite(totalValue)) throw new RangeError('total value must be finite');
  }

  const compare = (a, b) => a.criticalCount - b.criticalCount || a.value - b.value;
  let frontier = [{size: 0, criticalCount: 0, value: 0, node: null}];

  for (let index = 0; index < candidates.length; index++) {
    const record = candidates[index];
    const bySize = new Map(frontier.map(state => [state.size, state]));
    // Read only the previous frontier: even size-zero records are used once.
    for (const state of frontier) {
      if (record.size > budget - state.size) continue;
      const next = {
        size: state.size + record.size,
        criticalCount: state.criticalCount + Number(record.critical === true),
        value: state.value + record.value,
        node: {index, previous: state.node},
      };
      const existing = bySize.get(next.size);
      if (!existing || compare(next, existing) > 0) bySize.set(next.size, next);
    }

    // A cheaper state with an equal or better objective dominates this state.
    const ordered = [...bySize.values()].sort((a, b) => a.size - b.size);
    frontier = [];
    let best = null;
    for (const state of ordered) {
      if (best === null || compare(state, best) > 0) {
        frontier.push(state);
        best = state;
      }
    }
  }

  const selected = frontier[frontier.length - 1];
  const indices = [];
  for (let node = selected.node; node; node = node.previous) indices.push(node.index);
  indices.reverse();
  return {
    indices,
    flags: {
      criticalOmitted: selected.criticalCount < criticalTotal,
      budgetLimited: totalSize > BigInt(budget),
    },
  };
}

export default selectRecords;
