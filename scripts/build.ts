// Zero-dependency build: tsc emits ES modules to dist/, static files are copied,
// and the service worker gets a precache list + version hash. Browsers load the
// modules natively, so no bundler is needed.
import { execFileSync } from 'node:child_process';
import { cp, mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import { join, relative } from 'node:path';

const TSC = join('node_modules', '.bin', 'tsc');

export async function copyStatic() {
  await mkdir('dist', { recursive: true });
  if (existsSync('public')) await cp('public', 'dist', { recursive: true });
  await cp('index.html', 'dist/index.html');
  if (existsSync('docs/RULES.md')) await cp('docs/RULES.md', 'dist/RULES.md');
}

async function walk(dir: string): Promise<string[]> {
  const out: string[] = [];
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) out.push(...(await walk(p)));
    else out.push(p);
  }
  return out;
}

export async function finaliseServiceWorker() {
  const swPath = 'dist/sw.js';
  if (!existsSync(swPath)) return;
  const files = (await walk('dist'))
    .filter((f) => !f.endsWith('.map') && !f.endsWith('sw.js'))
    .sort();
  const hash = createHash('sha256');
  for (const f of files) hash.update(f).update(await readFile(f));
  const urls = files.map((f) => './' + relative('dist', f).split('\\').join('/'));
  urls.push('./');
  const sw = (await readFile(swPath, 'utf8'))
    .replace('"__PRECACHE__"', JSON.stringify(urls))
    .replace('__VERSION__', hash.digest('hex').slice(0, 12))
    // Register as a classic worker for older Safari/Firefox: drop the module marker tsc emits.
    .replace(/^export \{\};?\s*$/m, '');
  await writeFile(swPath, sw);
}

export function compile(watch = false) {
  const args = ['-p', 'tsconfig.json'];
  execFileSync(TSC, args, { stdio: 'inherit' });
  if (existsSync('tsconfig.sw.json')) execFileSync(TSC, ['-p', 'tsconfig.sw.json'], { stdio: 'inherit' });
  return watch;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  await rm('dist', { recursive: true, force: true });
  compile();
  await copyStatic();
  await finaliseServiceWorker();
  console.log('built dist/');
}
