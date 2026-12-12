export function latest(candidates, budget) {
  const indices = [];
  for (const r of [...candidates].sort((a,b) => b.timestamp-a.timestamp || a.index-b.index)) {
    if (r.bytes <= budget) {
      indices.push(r.index);
      budget -= r.bytes;
    }
  }
  return {indices, flags:[]};
}
