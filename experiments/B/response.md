```javascript
function chronological(a, b) {
  return a.timestamp - b.timestamp ||
    (a.parameter < b.parameter ? -1 : a.parameter > b.parameter ? 1 : 0) ||
    a.index - b.index;
}

function preferable(a, b) {
  return a.score > b.score || (a.score === b.score && a.mask > b.mask);
}

export function selectRecords(candidates, budget) {
  const critical = [];
  const ordinary = [];
  for (const record of candidates) {
    if (record.critical && record.classification === 'ANOMALY') {
      critical.push(record);
    } else {
      ordinary.push(record);
    }
  }

  critical.sort((a, b) => b.score - a.score || chronological(a, b));
  const selected = new Set();
  let remaining = budget;
  let criticalAllowance = budget;
  let exceeded = false;
  for (const record of critical) {
    // Track combined demand separately from the greedy selection, without
    // accumulating a potentially unsafe integer sum.
    if (!exceeded) {
      if (record.bytes > criticalAllowance) exceeded = true;
      else criticalAllowance -= record.bytes;
    }
    if (record.bytes <= remaining) {
      selected.add(record.index);
      remaining -= record.bytes;
    }
  }

  ordinary.sort(chronological);
  // Each state is the best subset using exactly its key's byte count.
  // Earlier candidates occupy higher bits, so larger masks win score ties.
  let states = new Map([[0, {score: 0, mask: 0n}]]);
  for (let i = 0; i < ordinary.length; i++) {
    const record = ordinary[i];
    if (record.bytes > remaining) continue;
    const bit = 1n << BigInt(ordinary.length - 1 - i);
    const next = new Map(states);
    for (const [used, state] of states) {
      if (record.bytes > remaining - used) continue;
      const bytes = used + record.bytes;
      const proposal = {
        score: state.score + record.score,
        mask: state.mask | bit
      };
      const incumbent = next.get(bytes);
      if (incumbent === undefined || preferable(proposal, incumbent)) {
        next.set(bytes, proposal);
      }
    }
    states = next;
  }

  let best = {score: 0, mask: 0n};
  for (const state of states.values()) {
    if (preferable(state, best)) best = state;
  }
  for (let i = 0; i < ordinary.length; i++) {
    const bit = 1n << BigInt(ordinary.length - 1 - i);
    if ((best.mask & bit) !== 0n) selected.add(ordinary[i].index);
  }

  return {
    indices: [...selected].sort((a, b) => a - b),
    flags: exceeded ? ['BUDGET_EXCEEDED_BY_CRITICAL'] : []
  };
}
```