export function downlinkReport(candidates, rejected, selection, budget) {
  const ids = selection.indices;
  const chosen = new Set(ids);
  const selected = candidates.filter(r => chosen.has(r.index));
  const bytesUsed = selected.reduce((sum, r) => sum + r.bytes, 0);
  if (selected.length !== ids.length || bytesUsed > budget) throw new Error('Invalid selection');
  const dropped = candidates.filter(r => !chosen.has(r.index)).map(r => ({index:r.index, reason:'BUDGET'}));
  return {selected, selectedCount:selected.length, droppedCount:dropped.length, rejectedCount:rejected.length,
    bytesUsed, budget, totalScore:selected.reduce((sum,r) => sum+r.score,0), flags:selection.flags,
    nonSelected:[...rejected,...dropped].sort((a,b) => a.index-b.index)};
}
