function chronological(a, b) {
  return a.timestamp - b.timestamp ||
    (a.parameter < b.parameter ? -1 : a.parameter > b.parameter ? 1 : 0) ||
    a.index - b.index;
}

function better(a, b) {
  return a.score > b.score || (a.score === b.score && a.mask > b.mask);
}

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
  const critical = candidates.filter(r => r.critical && r.classification === 'ANOMALY');
  critical.sort((a, b) => b.score - a.score || chronological(a, b));
  const indices = [];
  let remaining = budget;
  let exceeded = false;
  for (const r of critical) {
    if (r.bytes > remaining) {
      exceeded = true;
      continue;
    }
    indices.push(r.index);
    remaining -= r.bytes;
  }

  const ordinary = candidates.filter(r => !r.critical || r.classification !== 'ANOMALY');
  ordinary.sort(chronological);
  let frontier = [{bytes: 0, score: 0, mask: 0n}];
  for (const [index, r] of ordinary.entries()) {
    if (r.bytes > remaining) continue;
    // Earlier records receive the most significant bits for AC7 ties.
    const bit = 1n << BigInt(ordinary.length - index - 1);
    const byBytes = new Map(frontier.map(s => [s.bytes, s]));
    for (const s of frontier) {
      if (r.bytes > remaining - s.bytes) continue;
      const next = {bytes: s.bytes + r.bytes, score: s.score + r.score, mask: s.mask | bit};
      const old = byBytes.get(next.bytes);
      if (!old || better(next, old)) byBytes.set(next.bytes, next);
    }
    // Discard a heavier state only if a lighter one is at least as good.
    const ordered = [...byBytes.values()].sort((a, b) => a.bytes - b.bytes);
    frontier = [];
    for (const s of ordered) {
      if (!frontier.length || better(s, frontier.at(-1))) frontier.push(s);
    }
  }
  const best = frontier.at(-1);
  for (const [index, r] of ordinary.entries()) {
    const bit = 1n << BigInt(ordinary.length - index - 1);
    if (best.mask & bit) indices.push(r.index);
  }
  indices.sort((a, b) => a - b);
  return {indices, flags: exceeded ? ['BUDGET_EXCEEDED_BY_CRITICAL'] : []};
}
