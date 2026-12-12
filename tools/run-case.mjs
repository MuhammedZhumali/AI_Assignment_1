import { pathToFileURL } from 'node:url';
import { isDeepStrictEqual } from 'node:util';

const [modulePath, input] = process.argv.slice(2);
const [, times, off, k, expected] = JSON.parse(input);
try {
  const { selectTimes } = await import(pathToFileURL(modulePath));
  try {
    const actual = selectTimes(times, off, k);
    if (!isDeepStrictEqual(actual, expected) || expected === 'RangeError') {
      throw new Error('Unexpected return value: ' + JSON.stringify(actual));
    }
  } catch (err) {
    if (!(expected === 'RangeError' && err instanceof RangeError)) throw err;
  }
} catch (err) {
  console.error(String(err));
  process.exitCode = 1;
}
