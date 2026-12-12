export function latestTimes(times, k) {
  const ordered = [...times].sort((a, b) => a - b);
  return ordered.slice(Math.max(0, ordered.length - k));
}
