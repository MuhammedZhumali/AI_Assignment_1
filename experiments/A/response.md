```javascript
/**
 * Select classified records within a byte budget.
 *
 * The ordinary pool uses exact 0/1 knapsack dynamic programming over
 * reachable byte counts. A membership bit mask implements the specified
 * tie-break, with earlier candidates assigned more significant bits.
 */
export function selectRecords(candidates, budget) {
  const chronological = (a, b) => {
    if (a.timestamp < b.timestamp) return -1;
    if (a.timestamp > b.timestamp) return 1;
    if (a.parameter < b.parameter) return -1;
    if (a.parameter > b.parameter) return 1;
    return a.index - b.index;
  };

  const critical = [];
  const ordinary = [];
  for (const candidate of candidates) {
    if (candidate.critical && candidate.classification === "ANOMALY") {
      critical.push(candidate);
    } else {
      ordinary.push(candidate);
    }
  }

  critical.sort((a, b) => {
    if (a.score > b.score) return -1;
    if (a.score < b.score) return 1;
    return chronological(a, b);
  });

  let criticalBytes = 0;
  let remaining = budget;
  const indices = [];
  for (const candidate of critical) {
    criticalBytes += candidate.bytes;
    if (candidate.bytes <= remaining) {
      indices.push(candidate.index);
      remaining -= candidate.bytes;
    }
  }

  const flags = criticalBytes > budget
    ? ["BUDGET_EXCEEDED_BY_CRITICAL"]
    : [];

  // An oversized record cannot participate in any feasible ordinary subset.
  const pool = ordinary
    .filter(candidate => candidate.bytes <= remaining)
    .sort(chronological);

  const better = (a, b) =>
    a.score > b.score || (a.score === b.score && a.mask > b.mask);

  const states = new Map([[0, { score: 0, mask: 0n }]]);
  for (let i = 0; i < pool.length; i += 1) {
    const candidate = pool[i];
    const bit = 1n << BigInt(pool.length - 1 - i);
    // Snapshot the previous layer so a record is considered only once.
    const previous = Array.from(states.entries());
    for (const [used, state] of previous) {
      const nextUsed = used + candidate.bytes;
      if (nextUsed > remaining) continue;

      const next = {
        score: state.score + candidate.score,
        mask: state.mask | bit,
      };
      const incumbent = states.get(nextUsed);
      if (incumbent === undefined || better(next, incumbent)) {
        states.set(nextUsed, next);
      }
    }
  }

  let best = { score: 0, mask: 0n };
  for (const state of states.values()) {
    if (better(state, best)) best = state;
  }

  for (let i = 0; i < pool.length; i += 1) {
    const bit = 1n << BigInt(pool.length - 1 - i);
    if ((best.mask & bit) !== 0n) indices.push(pool[i].index);
  }

  indices.sort((a, b) => a - b);
  return { indices, flags };
}
```
