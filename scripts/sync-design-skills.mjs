#!/usr/bin/env node
/**
 * Materializes the external Impeccable and Hallmark design skills into
 * `.agents/plugins/cdk-toolkit/skills/` (or `--dest <dir>`).
 *
 * - Impeccable is sourced from the pinned npm dependency under
 *   `mcp-server/node_modules/impeccable`.
 * - Hallmark (`Nutlope/hallmark`, MIT) is sparse-cloned at the commit pinned
 *   in `mcp-server/vendor/hallmark/UPSTREAM.json` (skipping heavy preview JPEGs
 *   unless `--with-theme-images` is passed).
 *
 * Pass `--update-vendor` to also refresh `mcp-server/vendor/hallmark/sloplint.mjs`
 * and `LICENSE` from the sparse checkout.
 */
import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const repoRoot = path.resolve(__dirname, '..');

function parseArgValue(argv, flag) {
  const eq = argv.find((a) => a.startsWith(`${flag}=`));
  if (eq) return eq.slice(flag.length + 1);
  const idx = argv.indexOf(flag);
  if (idx >= 0 && idx + 1 < argv.length) return argv[idx + 1];
  return undefined;
}

function runChecked(command, args, cwd, label) {
  const res = spawnSync(command, args, {
    cwd,
    stdio: 'pipe',
    encoding: 'utf8',
    timeout: 120_000,
  });
  if (res.error) {
    throw new Error(`${label} failed to spawn: ${res.error.message}`);
  }
  if (res.status !== 0) {
    const detail = `${res.stderr ?? ''}\n${res.stdout ?? ''}`.trim().slice(0, 600);
    throw new Error(`${label} exited with ${res.status}: ${detail}`);
  }
}

function syncImpeccable(destRoot) {
  const cliPath = path.join(
    repoRoot,
    'mcp-server',
    'node_modules',
    'impeccable',
    'cli',
    'bin',
    'cli.js',
  );
  if (!existsSync(cliPath)) {
    throw new Error(
      `Impeccable CLI not found at ${cliPath}. Run "npm --prefix mcp-server ci" first.`,
    );
  }
  const stage = mkdtempSync(path.join(os.tmpdir(), 'cdk-impeccable-'));
  try {
    runChecked(
      process.execPath,
      [cliPath, 'install', '-y', '--providers=gemini', '--scope=project', '--no-hooks', '--force'],
      stage,
      'impeccable install',
    );
    const srcSkill = path.join(stage, '.gemini', 'skills', 'impeccable');
    if (!existsSync(srcSkill)) {
      throw new Error(`Expected Impeccable skill at ${srcSkill}, but it was not generated.`);
    }
    const targetDir = path.join(destRoot, 'impeccable');
    rmSync(targetDir, { recursive: true, force: true });
    mkdirSync(destRoot, { recursive: true });
    cpSync(srcSkill, targetDir, { recursive: true });
    process.stdout.write(`[sync-design-skills] Impeccable synced -> ${targetDir}\n`);
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function syncHallmark(destRoot, updateVendor, withThemeImages) {
  const vendorDir = path.join(repoRoot, 'mcp-server', 'vendor', 'hallmark');
  const upstreamPath = path.join(vendorDir, 'UPSTREAM.json');
  if (!existsSync(upstreamPath)) {
    throw new Error(`Missing Hallmark upstream manifest: ${upstreamPath}`);
  }
  const upstream = JSON.parse(readFileSync(upstreamPath, 'utf8').replace(/^\uFEFF/, ''));
  const commit = String(upstream.commit ?? '').trim();
  const repository = String(upstream.repository ?? 'Nutlope/hallmark').trim();
  if (!commit) {
    throw new Error(`Invalid empty commit in ${upstreamPath}`);
  }

  const stage = mkdtempSync(path.join(os.tmpdir(), 'cdk-hallmark-'));
  try {
    const repoUrl = `https://github.com/${repository}.git`;
    runChecked(
      'git',
      ['clone', '--filter=blob:none', '--no-checkout', '--depth', '1', repoUrl, stage],
      repoRoot,
      'hallmark sparse clone',
    );
    runChecked(
      'git',
      ['sparse-checkout', 'set', 'skills/hallmark'],
      stage,
      'hallmark sparse-checkout',
    );
    runChecked(
      'git',
      ['fetch', '--depth', '1', 'origin', commit],
      stage,
      'hallmark fetch pinned commit',
    );
    runChecked('git', ['checkout', commit], stage, 'hallmark checkout pinned commit');

    const srcSkill = path.join(stage, 'skills', 'hallmark');
    if (!existsSync(srcSkill)) {
      throw new Error(`Expected Hallmark skill at ${srcSkill}.`);
    }

    const targetDir = path.join(destRoot, 'hallmark');
    rmSync(targetDir, { recursive: true, force: true });
    mkdirSync(destRoot, { recursive: true });
    cpSync(srcSkill, targetDir, {
      recursive: true,
      filter: (source) => {
        if (withThemeImages) return true;
        const normalized = source.replace(/\\/g, '/');
        if (normalized.includes('/references/themes/') && /\.(jpg|jpeg|png|webp)$/i.test(normalized)) {
          return false;
        }
        return true;
      },
    });
    process.stdout.write(
      `[sync-design-skills] Hallmark (${commit.slice(0, 8)}) synced -> ${targetDir}\n`,
    );

    if (updateVendor) {
      mkdirSync(vendorDir, { recursive: true });
      cpSync(path.join(srcSkill, 'scripts', 'sloplint.mjs'), path.join(vendorDir, 'sloplint.mjs'));
      cpSync(path.join(srcSkill, 'LICENSE'), path.join(vendorDir, 'LICENSE'));
      writeFileSync(
        upstreamPath,
        `${JSON.stringify(
          {
            repository,
            commit,
            license: upstream.license ?? 'MIT',
            files: ['skills/hallmark/scripts/sloplint.mjs', 'skills/hallmark/LICENSE'],
          },
          null,
          2,
        )}\n`,
        'utf8',
      );
      process.stdout.write(`[sync-design-skills] Hallmark vendor refreshed -> ${vendorDir}\n`);
    }
  } finally {
    rmSync(stage, { recursive: true, force: true });
  }
}

function main() {
  const argv = process.argv.slice(2);
  const rawDest = parseArgValue(argv, '--dest');
  const destRoot = rawDest
    ? path.resolve(rawDest)
    : path.join(repoRoot, '.agents', 'plugins', 'cdk-toolkit', 'skills');
  const updateVendor = argv.includes('--update-vendor');
  const withThemeImages = argv.includes('--with-theme-images');
  const skipHallmark = argv.includes('--skip-hallmark');
  const skipImpeccable = argv.includes('--skip-impeccable');

  if (!skipImpeccable) {
    syncImpeccable(destRoot);
  }
  if (!skipHallmark) {
    syncHallmark(destRoot, updateVendor, withThemeImages);
  }
}

main();
