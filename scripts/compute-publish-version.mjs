#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { appendFileSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const SRC_PKG_PATH = path.join(ROOT_DIR, 'projects', 'core', 'package.json');
const DIST_PKG_PATH = path.join(ROOT_DIR, 'dist', 'core', 'package.json');
const DEFAULT_REGISTRY = 'https://npm.pkg.github.com';

const STABLE_RE = /^(\d+)\.(\d+)\.(\d+)$/;
const TAG_RE = /^v?(\d+\.\d+\.\d+)$/;
const SEMVER_RE = /^(\d+)\.(\d+)\.(\d+)(?:-([0-9A-Za-z.-]+))?$/;

function parseArgs(argv) {
  const applyDist = argv.includes('--apply-dist');
  const dryRun = argv.includes('--dry-run');
  const mockFlag = argv.find((arg) => arg.startsWith('--mock-versions='));
  const mockVersions = mockFlag
    ? mockFlag
        .slice('--mock-versions='.length)
        .split(',')
        .map((v) => v.trim())
        .filter(Boolean)
    : null;
  return { applyDist, dryRun, mockVersions };
}

function compareStable(a, b) {
  const ma = STABLE_RE.exec(a);
  const mb = STABLE_RE.exec(b);
  if (!ma || !mb) return 0;
  for (let i = 1; i <= 3; i += 1) {
    const diff = Number(ma[i]) - Number(mb[i]);
    if (diff !== 0) return diff;
  }
  return 0;
}

function bumpPatch(version) {
  const m = STABLE_RE.exec(version);
  if (!m) {
    throw new Error(`Invalid base semver version: "${version}"`);
  }
  return `${m[1]}.${m[2]}.${Number(m[3]) + 1}`;
}

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function fetchVersionsFromNpm(packageName, registry) {
  const npmCmd = process.platform === 'win32' ? 'npm.cmd' : 'npm';
  try {
    const raw = execFileSync(
      npmCmd,
      ['view', packageName, 'versions', '--json', `--registry=${registry}`],
      {
        encoding: 'utf8',
        stdio: ['ignore', 'pipe', 'pipe'],
      },
    ).trim();
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      return parsed.filter((v) => typeof v === 'string');
    }
    if (typeof parsed === 'string') {
      return [parsed];
    }
    return [];
  } catch (error) {
    const stderr = error && typeof error === 'object' && 'stderr' in error ? String(error.stderr ?? '') : '';
    const stdout = error && typeof error === 'object' && 'stdout' in error ? String(error.stdout ?? '') : '';
    const combined = `${stderr}\n${stdout}`;
    if (/E404|404 Not Found|is not in this registry|No match found/i.test(combined)) {
      return [];
    }
    throw new Error(`Failed to query registry ${registry} for ${packageName}: ${combined.trim() || error.message}`);
  }
}

async function fetchVersionsFromGitHubApi(packageName) {
  const token = (process.env['NODE_AUTH_TOKEN'] || process.env['GITHUB_TOKEN'] || '').trim();
  const match = /^@([^/]+)\/(.+)$/.exec(packageName);
  if (!token || !match) {
    return [];
  }
  const owner = encodeURIComponent(match[1]);
  const shortName = encodeURIComponent(match[2]);
  const apiBase = (process.env['GITHUB_API_URL'] || 'https://api.github.com').replace(/\/$/, '');
  const collected = [];

  try {
    for (let page = 1; page <= 10; page += 1) {
      const url = `${apiBase}/users/${owner}/packages/npm/${shortName}/versions?per_page=100&page=${page}`;
      const res = await fetch(url, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'X-GitHub-Api-Version': '2022-11-28',
        },
      });
      if (res.status === 404) {
        return collected;
      }
      if (!res.ok) {
        process.stderr.write(
          `[compute-publish-version] Avertissement : API GitHub Packages HTTP ${res.status}, repli sur npm view.\n`,
        );
        return collected;
      }
      const items = await res.json();
      if (!Array.isArray(items) || items.length === 0) {
        break;
      }
      for (const item of items) {
        if (item && typeof item.name === 'string') {
          collected.push(item.name);
        }
      }
      if (items.length < 100) {
        break;
      }
    }
  } catch (error) {
    process.stderr.write(
      `[compute-publish-version] Avertissement : API GitHub Packages inaccessible (${error instanceof Error ? error.message : String(error)}), repli sur npm view.\n`,
    );
  }

  return collected;
}

function computeNextVersion({ baseVersion, publishedVersions, refType, refName, inputChannel, inputVersion }) {
  if (!STABLE_RE.test(baseVersion)) {
    throw new Error(`projects/core/package.json version must be X.Y.Z, got "${baseVersion}"`);
  }

  // 1. Tag push (X.Y.Z or vX.Y.Z) -> pinned stable release
  if (refType === 'tag' && refName) {
    const tagMatch = TAG_RE.exec(refName);
    if (!tagMatch) {
      throw new Error(`Tag "${refName}" does not match X.Y.Z or vX.Y.Z`);
    }
    const version = tagMatch[1];
    if (publishedVersions.includes(version)) {
      throw new Error(`Version "${version}" is already published.`);
    }
    return { version, distTag: 'latest' };
  }

  // 2. Manual workflow_dispatch with explicit version
  const trimmedInputVersion = (inputVersion ?? '').trim();
  if (trimmedInputVersion.length > 0) {
    const normalized = trimmedInputVersion.replace(/^v/, '');
    const semverMatch = SEMVER_RE.exec(normalized);
    if (!semverMatch) {
      throw new Error(`Explicit version "${trimmedInputVersion}" is not valid semver (X.Y.Z or X.Y.Z-prerelease).`);
    }
    if (publishedVersions.includes(normalized)) {
      throw new Error(`Version "${normalized}" is already published.`);
    }
    const distTag = semverMatch[4] ? 'unstable' : 'latest';
    return { version: normalized, distTag };
  }

  // 3. Auto-bump calculation from highest published stable version
  const stableVersions = publishedVersions.filter((v) => STABLE_RE.test(v)).sort(compareStable);
  const maxStable = stableVersions.length > 0 ? stableVersions[stableVersions.length - 1] : null;
  const targetBase = maxStable && compareStable(maxStable, baseVersion) >= 0 ? bumpPatch(maxStable) : baseVersion;

  if ((inputChannel ?? '').trim() === 'stable') {
    if (publishedVersions.includes(targetBase)) {
      throw new Error(`Stable version "${targetBase}" is already published.`);
    }
    return { version: targetBase, distTag: 'latest' };
  }

  // Default: master push / manual unstable -> X.Y.Z-unstable.<n>
  const unstableRe = new RegExp(`^${escapeRegExp(targetBase)}-unstable\\.(\\d+)$`);
  let maxN = 0;
  for (const v of publishedVersions) {
    const m = unstableRe.exec(v);
    if (m) {
      const n = Number(m[1]);
      if (n > maxN) maxN = n;
    }
  }
  return { version: `${targetBase}-unstable.${maxN + 1}`, distTag: 'unstable' };
}

async function main() {
  const { applyDist, dryRun, mockVersions } = parseArgs(process.argv.slice(2));
  const srcPkg = JSON.parse(readFileSync(SRC_PKG_PATH, 'utf8'));
  const packageName = srcPkg.name;
  const baseVersion = srcPkg.version;
  const registry = srcPkg.publishConfig?.registry ?? DEFAULT_REGISTRY;

  let publishedVersions;
  if (mockVersions) {
    publishedVersions = mockVersions;
  } else {
    const [npmVersions, apiVersions] = await Promise.all([
      Promise.resolve().then(() => fetchVersionsFromNpm(packageName, registry)),
      fetchVersionsFromGitHubApi(packageName),
    ]);
    publishedVersions = Array.from(new Set([...npmVersions, ...apiVersions]));
  }

  const { version, distTag } = computeNextVersion({
    baseVersion,
    publishedVersions,
    refType: process.env['GITHUB_REF_TYPE'] ?? '',
    refName: process.env['GITHUB_REF_NAME'] ?? '',
    inputChannel: process.env['INPUT_CHANNEL'] ?? '',
    inputVersion: process.env['INPUT_VERSION'] ?? '',
  });

  if (applyDist && !dryRun) {
    const distPkg = JSON.parse(readFileSync(DIST_PKG_PATH, 'utf8'));
    distPkg.version = version;
    writeFileSync(DIST_PKG_PATH, `${JSON.stringify(distPkg, null, 2)}\n`, 'utf8');
  }

  const outputPath = process.env['GITHUB_OUTPUT'];
  if (outputPath && !dryRun) {
    appendFileSync(
      outputPath,
      `package_name=${packageName}\nversion=${version}\ndist_tag=${distTag}\n`,
      'utf8',
    );
  }

  process.stdout.write(
    `[compute-publish-version] package=${packageName} version=${version} dist-tag=${distTag} (base=${baseVersion}, published=${publishedVersions.length}${applyDist && !dryRun ? ', applied to dist/core/package.json' : ''}${dryRun ? ', dry-run' : ''})\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`[compute-publish-version] Erreur : ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
