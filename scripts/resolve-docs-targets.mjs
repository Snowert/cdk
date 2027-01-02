#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { appendFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const TAG_RE = /^v?(\d+\.\d+\.\d+)$/;
const DEFAULT_DEV_LABEL = 'unstable (dev)';

function compareSemver(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i += 1) {
    const diff = pa[i] - pb[i];
    if (diff !== 0) return diff;
  }
  return 0;
}

function git(args) {
  return execFileSync('git', args, {
    cwd: ROOT_DIR,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  }).trim();
}

function normalizeVersion(raw) {
  const trimmed = (raw || '').trim();
  if (!trimmed) return '';
  return trimmed === DEFAULT_DEV_LABEL ? DEFAULT_DEV_LABEL : trimmed.replace(/^v(?=\d)/, '');
}

function findLatestSemverTag() {
  const raw = git(['tag', '-l']);
  if (!raw) return null;
  const entries = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .map((tag) => {
      const match = TAG_RE.exec(tag);
      return match ? { tag, version: match[1] } : null;
    })
    .filter(Boolean)
    .sort((a, b) => compareSemver(a.version, b.version));
  return entries.length > 0 ? entries[entries.length - 1] : null;
}

function resolveCommitSha(ref) {
  return git(['rev-parse', `${ref}^{commit}`]);
}

function main() {
  const dryRun = process.argv.includes('--dry-run');
  const inputStableRef = (process.env['INPUT_STABLE_REF'] || '').trim();
  const inputStableVersion = normalizeVersion(process.env['INPUT_STABLE_VERSION'] || '');
  const inputIncludeNext = (process.env['INPUT_INCLUDE_NEXT'] || 'auto').trim().toLowerCase();
  const defaultBranch = (process.env['DEFAULT_BRANCH'] || 'master').trim();

  const latestTag = findLatestSemverTag();

  let stableRef;
  let stableVersion;
  let hasExplicitOrTagStable = true;

  if (inputStableRef) {
    stableRef = inputStableRef;
    const refTagMatch = TAG_RE.exec(inputStableRef.replace(/^refs\/tags\//, ''));
    stableVersion = inputStableVersion || (refTagMatch ? refTagMatch[1] : DEFAULT_DEV_LABEL);
  } else if (latestTag) {
    stableRef = `refs/tags/${latestTag.tag}`;
    stableVersion = inputStableVersion || latestTag.version;
  } else {
    stableRef = 'HEAD';
    stableVersion = inputStableVersion || DEFAULT_DEV_LABEL;
    hasExplicitOrTagStable = false;
  }

  const stableSha = resolveCommitSha(stableRef);
  const nextSha = resolveCommitSha('HEAD');
  const nextRef = nextSha;

  let hasNext;
  if (!hasExplicitOrTagStable) {
    hasNext = false;
  } else if (inputIncludeNext === 'true') {
    hasNext = true;
  } else if (inputIncludeNext === 'false') {
    hasNext = false;
  } else {
    hasNext = nextSha !== stableSha;
  }

  const outputs = {
    stable_ref: stableRef,
    stable_version: stableVersion,
    stable_sha: stableSha,
    has_next: hasNext ? 'true' : 'false',
    next_ref: nextRef,
    next_sha: nextSha,
  };

  const outputPath = process.env['GITHUB_OUTPUT'];
  if (outputPath && !dryRun) {
    const lines = Object.entries(outputs)
      .map(([key, value]) => `${key}=${value}`)
      .join('\n');
    appendFileSync(outputPath, `${lines}\n`, 'utf8');
  }

  process.stdout.write(
    `[resolve-docs-targets] default_branch=${defaultBranch} stable_ref=${stableRef} stable_version="${stableVersion}" stable_sha=${stableSha.slice(0, 7)} next_sha=${nextSha.slice(0, 7)} has_next=${outputs.has_next}${dryRun ? ' (dry-run)' : ''}\n`,
  );
}

main();
