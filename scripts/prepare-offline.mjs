import { createHash } from 'node:crypto';
import { readFile, readdir, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';

const root = 'dist';
const worker = join(root, 'sw.js');
const source = await readFile(worker, 'utf8');
const candidates = (await readdir(root, { recursive: true, withFileTypes: true }))
  .filter((entry) => entry.isFile())
  .map((entry) => join(entry.parentPath, entry.name))
  .filter((file) => file !== worker && !file.endsWith('.map'))
  .sort();
const hash = createHash('sha256').update(source);
const paths = [];
for (const file of candidates) {
  const path = relative(root, file).split(sep).map(encodeURIComponent).join('/');
  paths.push(path);
  hash.update(path + '\0').update(await readFile(file)).update('\0');
}
if (!paths.includes('index.html')) throw new Error('Build output is missing index.html');
const output = source
  .replace("/* @BUILD_VERSION@ */ 'development'", JSON.stringify(hash.digest('hex').slice(0, 16)))
  .replace('/* @PRECACHE@ */ []', JSON.stringify(paths));
if (output.includes('@BUILD_VERSION@') || output.includes('@PRECACHE@')) {
  throw new Error('Missing or duplicate offline build markers');
}
await writeFile(worker, output);
