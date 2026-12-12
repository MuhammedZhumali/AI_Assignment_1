export function recordBudget(bytes, recordBytes) {
  if (!Number.isSafeInteger(bytes) || bytes < 0 ||
      !Number.isSafeInteger(recordBytes) || recordBytes <= 0) {
    throw new RangeError('Expected a nonnegative byte budget and a positive record size.');
  }
  return Math.floor(bytes / recordBytes);
}
