/**
 * Exact 0/1 selection. Priority (lexicographic): critical anomaly score,
 * critical anomaly count, total score, then fewer bytes.
 * Input records follow src/input.mjs; inputs are never modified.
 */
export function selectRecords(candidates, budget) {
  if (!Array.isArray(candidates)) throw new TypeError('candidates must be an array');
  if (!Number.isSafeInteger(budget) || budget < 0) throw new RangeError('Invalid budget');
  const seen = new Set();
  let scoreBound = 0;
  for (const r of candidates) {
    if (!r || !Number.isSafeInteger(r.index) || r.index < 0 || seen.has(r.index) ||
        !Number.isSafeInteger(r.bytes) || r.bytes <= 0 ||
        !Number.isFinite(r.score) || r.score < 0 || typeof r.critical !== 'boolean' ||
        !['ANOMALY', 'NOMINAL'].includes(r.classification)) {
      throw new TypeError('Invalid candidate or duplicate index');
    }
    seen.add(r.index);
    scoreBound += r.score;
    if (!Number.isFinite(scoreBound)) throw new RangeError('Total score is not finite');
  }

  const isCritical = r => r.critical && r.classification === 'ANOMALY';
  // Subtraction avoids overflowing the sum of critical record sizes.
  let criticalRoom = budget;
  let criticalOverflow = false;
  for (const r of candidates) {
    if (!isCritical(r)) continue;
    if (r.bytes > criticalRoom) { criticalOverflow = true; break; }
    criticalRoom -= r.bytes;
  }

  const compare = (a, b) => {
    if (a.criticalScore !== b.criticalScore) return a.criticalScore > b.criticalScore ? 1 : -1;
    if (a.criticalCount !== b.criticalCount) return a.criticalCount > b.criticalCount ? 1 : -1;
    if (a.score !== b.score) return a.score > b.score ? 1 : -1;
    return 0;
  };
  let frontier = [{ bytes: 0, criticalScore: 0, criticalCount: 0, score: 0, path: null }];
  for (const r of [...candidates].sort((a, b) => a.index - b.index)) {
    if (r.bytes > budget) continue;
    const critical = isCritical(r);
    const byBytes = new Map(frontier.map(s => [s.bytes, s]));
    // Read only the previous frontier: a record cannot be selected twice.
    for (const s of frontier) {
      if (r.bytes > budget - s.bytes) continue;
      const next = {
        bytes: s.bytes + r.bytes,
        criticalScore: s.criticalScore + (critical ? r.score : 0),
        criticalCount: s.criticalCount + (critical ? 1 : 0),
        score: s.score + r.score,
        path: { index: r.index, previous: s.path },
      };
      const old = byBytes.get(next.bytes);
      if (!old || compare(next, old) > 0) byBytes.set(next.bytes, next);
    }
    // A cheaper state with an equal or better objective dominates this state.
    const ordered = [...byBytes.values()].sort((a, b) => a.bytes - b.bytes);
    frontier = [];
    for (const s of ordered) {
      if (!frontier.length || compare(s, frontier[frontier.length - 1]) > 0) frontier.push(s);
    }
  }
  const best = frontier[frontier.length - 1];
  const indices = [];
  for (let p = best.path; p; p = p.previous) indices.push(p.index);
  indices.sort((a, b) => a - b);
  return { indices, flags: criticalOverflow ? ['BUDGET_EXCEEDED_BY_CRITICAL'] : [] };
}
