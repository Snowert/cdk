import { ChildProcessByStdio, spawn } from 'node:child_process';
import { existsSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import type { Readable } from 'node:stream';
import { relUnixPath } from '../core/paths.js';

export type DiagnosticLevel = 'error' | 'warning';

export interface TypecheckDiagnostic {
  readonly level: DiagnosticLevel;
  readonly code: string;
  readonly file: string;
  readonly line: number;
  readonly message: string;
}

export type TypecheckScope = 'all' | 'lib' | 'docs' | 'mcp';

interface ScopeTarget {
  readonly key: TypecheckScope;
  readonly rel: string;
}

const TSC_DIAG_REGEX: RegExp = /^(.+?)\((\d+),(\d+)\):\s+(error|warning)\s+(TS\d+):\s+(.+)$/;

function resolveTscBin(projectRoot: string): string | null {
  const candidates: readonly string[] = [
    path.join(projectRoot, 'node_modules', 'typescript', 'bin', 'tsc'),
    path.join(projectRoot, 'mcp-server', 'node_modules', 'typescript', 'bin', 'tsc'),
  ];
  for (const c of candidates) {
    if (existsSync(c)) {
      return c;
    }
  }
  try {
    const req: NodeRequire = createRequire(import.meta.url);
    return req.resolve('typescript/bin/tsc');
  } catch {
    return null;
  }
}

function getTsconfigs(
  projectRoot: string,
  isLibraryRepo: boolean,
  scope: TypecheckScope,
): readonly string[] {
  if (!isLibraryRepo) {
    const consumer: string = path.join(projectRoot, 'tsconfig.json');
    return existsSync(consumer) ? [consumer] : [];
  }

  const targets: readonly ScopeTarget[] = [
    { key: 'lib', rel: 'projects/core/tsconfig.lib.json' },
    { key: 'docs', rel: 'projects/docs/tsconfig.app.json' },
    { key: 'mcp', rel: 'mcp-server/tsconfig.json' },
  ];

  return targets
    .filter((t): boolean => scope === 'all' || scope === t.key)
    .map((t): string => path.join(projectRoot, t.rel))
    .filter((full): boolean => existsSync(full));
}

function runTscOnce(
  tscBin: string,
  tsconfigPath: string,
  projectRoot: string,
): Promise<readonly TypecheckDiagnostic[]> {
  return new Promise<readonly TypecheckDiagnostic[]>(
    (
      resolve: (value: readonly TypecheckDiagnostic[]) => void,
      reject: (reason?: unknown) => void,
    ): void => {
      const child: ChildProcessByStdio<null, Readable, Readable> = spawn(
        process.execPath,
        [tscBin, '-p', tsconfigPath, '--noEmit', '--pretty', 'false'],
        {
          cwd: projectRoot,
          stdio: ['ignore', 'pipe', 'pipe'],
          shell: false,
        },
      );

      let stdout: string = '';
      let stderr: string = '';
      child.stdout.on('data', (chunk) => {
        stdout += String(chunk);
      });
      child.stderr.on('data', (chunk) => {
        stderr += String(chunk);
      });
      child.on('error', reject);
      child.on('close', (code) => {
        const diagnostics: readonly TypecheckDiagnostic[] = parseTscOutput(
          `${stdout}\n${stderr}`,
          projectRoot,
        );
        if (code !== 0 && diagnostics.length === 0 && stderr.trim()) {
          reject(
            new Error(
              `tsc failed (${relUnixPath(projectRoot, tsconfigPath)}): ${stderr.trim().slice(0, 300)}`,
            ),
          );
          return;
        }
        resolve(diagnostics);
      });
    });
}

export function parseTscOutput(output: string, projectRoot: string): readonly TypecheckDiagnostic[] {
  // lint:allow(prefer-readonly) -- déduplication locale
  const seen: Set<string> = new Set<string>();
  // lint:allow(prefer-readonly) -- accumulateur local de parsing
  const diags: TypecheckDiagnostic[] = [];

  for (const rawLine of output.split(/\r?\n/)) {
    const match: RegExpMatchArray | null = rawLine.trim().match(TSC_DIAG_REGEX);
    if (!match) continue;
    const rawFile: string = match[1];
    const absFile: string = path.isAbsolute(rawFile) ? rawFile : path.resolve(projectRoot, rawFile);
    const file: string = relUnixPath(projectRoot, absFile);
    const line: number = Number.parseInt(match[2], 10);
    const level: DiagnosticLevel = match[4] as DiagnosticLevel;
    const code: string = match[5];
    const message: string = match[6].trim();
    const key: string = `${file}|${line}|${code}|${message}`;
    if (seen.has(key)) continue;
    seen.add(key);
    diags.push({ level, code, file, line, message });
  }

  return diags;
}

/**
 * Exécute `tsc --noEmit` en mode compact et dédupliqué sur le périmètre demandé.
 */
export async function runTypecheck(
  projectRoot: string,
  isLibraryRepo: boolean,
  scope: TypecheckScope = 'all',
): Promise<readonly TypecheckDiagnostic[]> {
  const tscBin: string | null = resolveTscBin(projectRoot);
  if (!tscBin) {
    throw new Error(`TypeScript compiler (tsc) introuvable depuis ${projectRoot}.`);
  }

  const tsconfigs: readonly string[] = getTsconfigs(projectRoot, isLibraryRepo, scope);
  if (tsconfigs.length === 0) {
    return [];
  }

  // lint:allow(prefer-readonly) -- accumulateur local asynchrone
  const all: TypecheckDiagnostic[] = [];
  // lint:allow(prefer-readonly) -- déduplication locale
  const seen: Set<string> = new Set<string>();
  for (const cfg of tsconfigs) {
    const batch: readonly TypecheckDiagnostic[] = await runTscOnce(tscBin, cfg, projectRoot);
    for (const d of batch) {
      const key: string = `${d.file}|${d.line}|${d.code}|${d.message}`;
      if (!seen.has(key)) {
        seen.add(key);
        all.push(d);
      }
    }
  }
  return all;
}
