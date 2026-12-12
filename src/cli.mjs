import { readContact } from './input.mjs';
import { recordBudget } from './budget.mjs';
import { latestTimes } from './latest.mjs';

try {
  const [path, mode = 'latest'] = process.argv.slice(2);
  if (!path || !['latest', 'off'].includes(mode)) throw new Error('Usage: node src/cli.mjs contact.json [latest|off]');
  const { times, off, bytes, recordBytes } = await readContact(path);
  const k = recordBudget(bytes, recordBytes);
  const result = mode === 'latest' ? latestTimes(times, k)
    : (await import('./select.mjs')).selectTimes(times, off, k);
  console.log(JSON.stringify(result));
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
