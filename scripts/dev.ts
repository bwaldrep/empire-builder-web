// Dev loop: initial build, tsc --watch for src, static server on dist/.
// Reload the browser to see changes (service worker is skipped on localhost by the app).
import { spawn } from 'node:child_process';
import { join } from 'node:path';
import { compile, copyStatic } from './build.ts';
import { serve } from './serve.ts';

compile();
await copyStatic();
spawn(join('node_modules', '.bin', 'tsc'), ['-p', 'tsconfig.json', '--watch', '--preserveWatchOutput'], { stdio: 'inherit' });
serve('dist');
