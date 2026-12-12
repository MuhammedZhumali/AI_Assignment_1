import {readFile} from 'node:fs/promises';
import {resolve, dirname} from 'node:path';
import {processContact} from './pipeline.mjs';
import {latest} from './latest.mjs';

async function readJson(path) {
  return JSON.parse((await readFile(path,'utf8')).replace(/^\uFEFF/, ''));
}
try {
  const [path, mode='latest'] = process.argv.slice(2);
  if (!path || !['latest','priority'].includes(mode)) throw new Error('Usage: node src/cli.mjs contact.json [latest|priority]');
  const data = await readJson(path);
  for (const key of ['schema','satellites']) data[key] = await readJson(resolve(dirname(path),data[key]));
  const selector = mode === 'latest' ? latest : (await import('./select.mjs')).selectRecords;
  console.log(JSON.stringify(processContact(data,selector),null,2));
} catch (error) {
  console.error(error.message);
  process.exitCode=1;
}
