import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { build } from 'esbuild';

const tempOut = path.join(os.tmpdir(), `fk-eval-${Date.now()}.mjs`);

try {
  await build({
    entryPoints: [path.resolve(process.cwd(), 'evaluation', 'evaluate.ts')],
    bundle: true,
    platform: 'node',
    format: 'esm',
    target: 'node20',
    outfile: tempOut,
  });

  execFileSync(process.execPath, [tempOut], { stdio: 'inherit' });
} finally {
  try {
    fs.rmSync(tempOut, { force: true });
  } catch {
    // ignore
  }
}
