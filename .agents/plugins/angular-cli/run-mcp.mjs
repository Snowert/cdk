#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, '../../..');
const ngBin = path.join(workspaceRoot, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');

if (!existsSync(ngBin)) {
  console.error(`[angular-cli-workspace] Binaire introuvable : ${ngBin}`);
  console.error('[angular-cli-workspace] Exécutez "npm install" à la racine du dépôt.');
  process.exit(1);
}

const child = spawn(process.execPath, [ngBin, 'mcp', ...process.argv.slice(2)], {
  cwd: workspaceRoot,
  stdio: 'inherit',
});

child.on('error', (error) => {
  console.error('[angular-cli-workspace] Échec du lancement :', error);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
