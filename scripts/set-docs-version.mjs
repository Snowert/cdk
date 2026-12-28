#!/usr/bin/env node
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const OUT_PATH = path.join(ROOT_DIR, 'projects', 'docs', 'src', 'app', 'cdk-version.ts');

const DEFAULT_VERSION = { label: 'unstable (dev)', isDev: true };
const TAG_RE = /^v?(\d+\.\d+\.\d+)$/;

function parseArgs(argv) {
  const dryRun = argv.includes('--dry-run');
  const fromGit = argv.includes('--from-git');
  const versionFlag = argv.find((arg) => arg.startsWith('--version='));
  const cliVersion = versionFlag ? versionFlag.slice('--version='.length) : '';
  return { dryRun, fromGit, cliVersion };
}

function compareSemver(a, b) {
  const pa = a.split('.').map(Number);
  const pb = b.split('.').map(Number);
  for (let i = 0; i < 3; i += 1) {
    const diff = pa[i] - pb[i];
    if (diff !== 0) return diff;
  }
  return 0;
}

function resolveTagFromHead() {
  try {
    const raw = execFileSync('git', ['tag', '--points-at', 'HEAD'], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    if (!raw) return null;
    const versions = raw
      .split(/\r?\n/)
      .map((tag) => TAG_RE.exec(tag.trim())?.[1] ?? null)
      .filter(Boolean)
      .sort(compareSemver);
    return versions.length > 0 ? versions[versions.length - 1] : null;
  } catch {
    return null;
  }
}

function resolveVersion({ cliVersion, fromGit }) {
  const explicit = (
    cliVersion ||
    process.env['INPUT_VERSION'] ||
    process.env['CDK_DOCS_VERSION'] ||
    ''
  ).trim();
  if (explicit.length > 0) {
    if (explicit === DEFAULT_VERSION.label) {
      return DEFAULT_VERSION;
    }
    const normalized = explicit.replace(/^v(?=\d)/, '');
    return {
      label: normalized,
      isDev: normalized.includes('-') || normalized.includes('unstable'),
    };
  }

  const refType = (process.env['GITHUB_REF_TYPE'] || '').trim();
  const refName = (process.env['GITHUB_REF_NAME'] || '').trim();
  if (refType === 'tag' && refName) {
    const match = TAG_RE.exec(refName);
    if (match) {
      return { label: match[1], isDev: false };
    }
  }

  if (process.env['GITHUB_ACTIONS'] === 'true' || fromGit) {
    const headTag = resolveTagFromHead();
    if (headTag) {
      return { label: headTag, isDev: false };
    }
  }

  return DEFAULT_VERSION;
}

function formatTsString(value) {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

function renderVersionFile({ label, isDev }) {
  return `/**
 * Métadonnées de version du CDK affichées dans le portail de documentation.
 */
export interface CdkDocsVersionInfo {
  readonly label: string;
  readonly isDev: boolean;
}

/**
 * Version courante du CDK.
 * En développement local (hors publication GitHub), la valeur par défaut est \`"unstable (dev)"\`.
 * Le workflow \`deploy-docs.yml\` remplace ce fichier au build via \`scripts/set-docs-version.mjs\`.
 */
export const CDK_DOCS_VERSION: CdkDocsVersionInfo = {
  label: ${formatTsString(label)},
  isDev: ${isDev ? 'true' : 'false'},
};
`;
}

function main() {
  const { dryRun, fromGit, cliVersion } = parseArgs(process.argv.slice(2));
  const version = resolveVersion({ cliVersion, fromGit });
  if (!dryRun) {
    writeFileSync(OUT_PATH, renderVersionFile(version), 'utf8');
  }
  process.stdout.write(
    `[set-docs-version] label="${version.label}" isDev=${version.isDev}${dryRun ? ' (dry-run)' : ''}\n`,
  );
}

main();
