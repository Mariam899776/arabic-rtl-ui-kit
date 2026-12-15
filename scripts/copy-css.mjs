// tsc only handles TypeScript, so the stylesheet is copied into dist by hand.
// Kept as a script instead of a bundler because the library has no build step
// worth a bundler: one entry file, no JSX runtime tricks, no minifier.
import { copyFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const from = resolve(root, 'src/styles/arabic-rtl-ui.css');
const to = resolve(root, 'dist/arabic-rtl-ui.css');
mkdirSync(dirname(to), { recursive: true });
copyFileSync(from, to);
console.log('copied stylesheet -> dist/arabic-rtl-ui.css');
