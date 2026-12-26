#!/usr/bin/env node
import { spawnSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist', 'core');
const DIST_PKG_PATH = path.join(DIST_DIR, 'package.json');

const MAX_ATTEMPTS = 5;
const RETRY_DELAY_MS = 3000;
const UNSTABLE_RE = /^(\d+\.\d+\.\d+-unstable\.)(\d+)$/;
const CONFLICT_RE = /E409|409 Conflict|Cannot publish over existing version/i;

function parseArgs(argv) {
  const tagArg = argv.find((a) => a.startsWith('--tag='));
  const logArg = argv.find((a) => a.startsWith('--log-file='));
  return {
    distTag: (tagArg ? tagArg.slice('--tag='.length) : process.env['DIST_TAG'] ?? 'unstable').trim(),
    logFile: logArg ? path.resolve(logArg.slice('--log-file='.length)) : null,
  };
}

function sleep(ms) {
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function writeLogTail(logFile, text) {
  if (!logFile) return;
  const lines = text.trim().split(/\r?\n/).slice(-40).join('\n');
  writeFileSync(logFile, `${lines}\n`, 'utf8');
}

function recordPublishedVersion(version) {
  const outputPath = process.env['GITHUB_OUTPUT'];
  if (outputPath) {
    appendFileSync(outputPath, `version=${version}\n`, 'utf8');
  }
}

async function main() {
  const { distTag, logFile } = parseArgs(process.argv.slice(2));
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  let lastOutput = '';

  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt += 1) {
    const pkg = JSON.parse(readFileSync(DIST_PKG_PATH, 'utf8'));
    const version = String(pkg.version);
    process.stdout.write(
      `[publish-package] Tentative ${attempt}/${MAX_ATTEMPTS} : ${pkg.name}@${version} (tag=${distTag})\n`,
    );

    const result = spawnSync(npmCmd, ['publish', './dist/core', '--tag', distTag], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      env: process.env,
    });

    const stdout = result.stdout ?? '';
    const stderr = result.stderr ?? '';
    if (stdout) process.stdout.write(stdout);
    if (stderr) process.stderr.write(stderr);
    lastOutput = `${stdout}\n${stderr}`.trim();

    if (result.status === 0) {
      recordPublishedVersion(version);
      process.stdout.write(`[publish-package] Succès : ${pkg.name}@${version}\n`);
      return;
    }

    const match = UNSTABLE_RE.exec(version);
    if (distTag === 'unstable' && match && CONFLICT_RE.test(lastOutput) && attempt < MAX_ATTEMPTS) {
      const nextVersion = `${match[1]}${Number(match[2]) + 1}`;
      pkg.version = nextVersion;
      writeFileSync(DIST_PKG_PATH, `${JSON.stringify(pkg, null, 2)}\n`, 'utf8');
      process.stderr.write(
        `[publish-package] Conflit E409 sur ${version}, incrément vers ${nextVersion} et nouvelle tentative dans ${RETRY_DELAY_MS}ms…\n`,
      );
      await sleep(RETRY_DELAY_MS);
      continue;
    }

    break;
  }

  writeLogTail(logFile, lastOutput || 'npm publish failed without output.');
  process.exit(1);
}

main().catch((error) => {
  process.stderr.write(
    `[publish-package] Erreur fatale : ${error instanceof Error ? error.message : String(error)}\n`,
  );
  process.exit(1);
});
