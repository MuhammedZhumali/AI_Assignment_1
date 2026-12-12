import { readFile } from 'node:fs/promises';

export function validateTimes(times) {
  if (!Array.isArray(times) || !times.every(Number.isSafeInteger)
      || new Set(times).size !== times.length) {
    throw new RangeError('Expected distinct integer timestamps.');
  }
}

export async function readContact(path) {
  const data = JSON.parse(await readFile(path, 'utf8'));
  validateTimes(data.times);
  if (!Number.isSafeInteger(data.off)) throw new RangeError('Invalid OFF timestamp.');
  return data;
}
