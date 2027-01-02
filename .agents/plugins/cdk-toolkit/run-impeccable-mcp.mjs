#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, '../../..');

const cliPath = path.join(
  workspaceRoot,
  'mcp-server',
  'node_modules',
  'impeccable',
  'cli',
  'bin',
  'cli.js',
);
if (!existsSync(cliPath)) {
  console.error(`[cdk-toolkit] Impeccable non installé : ${cliPath}`);
  console.error('[cdk-toolkit] Exécutez "npm --prefix mcp-server ci" à la racine du dépôt.');
  process.exit(1);
}

const child = spawn(process.execPath, [cliPath, 'mcp', ...process.argv.slice(2)], {
  cwd: workspaceRoot,
  stdio: 'inherit',
});

child.on('error', (error) => {
  console.error('[cdk-toolkit] Échec du lancement impeccable mcp :', error);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
