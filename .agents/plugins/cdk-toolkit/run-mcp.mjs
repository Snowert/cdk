#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const workspaceRoot = path.resolve(__dirname, '../../..');

const entry = process.argv[2];
if (!entry || !['index.js', 'lint-server.js', 'audit-server.js'].includes(entry)) {
  console.error(`[cdk-toolkit] Entrée MCP invalide : ${entry ?? '<vide>'}`);
  console.error('[cdk-toolkit] Valeurs attendues : index.js | lint-server.js | audit-server.js');
  process.exit(1);
}

const scriptPath = path.join(workspaceRoot, 'mcp-server', 'dist', entry);
if (!existsSync(scriptPath)) {
  console.error(`[cdk-toolkit] Serveur non compilé : ${scriptPath}`);
  console.error('[cdk-toolkit] Exécutez "npm run build:mcp" à la racine du dépôt.');
  process.exit(1);
}

const child = spawn(
  process.execPath,
  [scriptPath, '--cdk-root', workspaceRoot, ...process.argv.slice(3)],
  {
    cwd: workspaceRoot,
    stdio: 'inherit',
  },
);

child.on('error', (error) => {
  console.error('[cdk-toolkit] Échec du lancement :', error);
  process.exit(1);
});

child.on('exit', (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }
  process.exit(code ?? 0);
});
