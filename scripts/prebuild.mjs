import { cpSync, existsSync, mkdirSync, copyFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = process.cwd();
const staticDir = resolve(root, 'static');
const staticDataDir = resolve(staticDir, 'data');

mkdirSync(staticDataDir, { recursive: true });
cpSync(resolve(root, 'data'), staticDataDir, { recursive: true });

for (const file of ['favicon.ico', '_headers', '_redirects']) {
  const src = resolve(root, file);
  if (existsSync(src)) {
    copyFileSync(src, resolve(staticDir, file));
  }
}

console.log('prebuild: synced data/, favicon.ico, _headers, _redirects into static/');
