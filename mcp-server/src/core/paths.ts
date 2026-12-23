import { Dirent, Stats, existsSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const EXCLUDED_DIRS: ReadonlySet<string> = new Set<string>([
  'node_modules',
  'dist',
  'dist-docs',
  'ng-doc',
  '.angular',
  '.git',
  'out-tsc',
]);

/**
 * Extrait la valeur d'une option CLI du type `--flag value` ou `--flag=value`.
 */
export function getCliFlagValue(argv: readonly string[], flag: string): string | undefined {
  for (let i: number = 0; i < argv.length; i++) {
    const arg: string = argv[i];
    if (arg === flag && i + 1 < argv.length) {
      return argv[i + 1];
    }
    if (arg.startsWith(`${flag}=`)) {
      return arg.slice(flag.length + 1);
    }
  }
  return undefined;
}

/**
 * Résout la racine du dépôt `cdk` :
 * 1. Argument `--cdk-root` explicite
 * 2. Variable d'environnement `CDK_ROOT`
 * 3. Remontée depuis `import.meta.url` jusqu'à `angular.json`
 * 4. `process.cwd()` en repli
 */
export function resolveCdkRoot(explicitRoot?: string, moduleUrl?: string): string {
  const envRoot: string | undefined = process.env['CDK_ROOT'];
  const candidates: readonly string[] = [
    ...(explicitRoot?.trim() ? [path.resolve(explicitRoot.trim())] : []),
    ...(envRoot?.trim() ? [path.resolve(envRoot.trim())] : []),
  ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  if (moduleUrl) {
    let current: string = path.dirname(fileURLToPath(moduleUrl));
    for (let depth: number = 0; depth < 6; depth++) {
      if (existsSync(path.join(current, 'angular.json'))) {
        return current;
      }
      const parent: string = path.dirname(current);
      if (parent === current) {
        break;
      }
      current = parent;
    }
  }

  return path.resolve(process.cwd());
}

/**
 * Chemin relatif normalisé en séparateurs POSIX (`/`).
 */
export function relUnixPath(root: string, fullPath: string): string {
  return path.relative(root, fullPath).replace(/\\/g, '/');
}

/**
 * Parcours récursif filtrant les répertoires de build/cache bruyants.
 */
export function collectFiles(
  root: string,
  predicate: (fullPath: string, relPath: string) => boolean,
  subPath?: string,
): readonly string[] {
  const startDir: string = subPath ? path.resolve(root, subPath) : root;
  if (!existsSync(startDir)) {
    return [];
  }

  const stat: Stats = statSync(startDir);
  if (stat.isFile()) {
    const rel: string = relUnixPath(root, startDir);
    return predicate(startDir, rel) ? [startDir] : [];
  }

  // lint:allow(prefer-readonly) -- accumulateur local de parcours récursif
  const results: string[] = [];
  const walk: (dir: string) => void = (dir: string): void => {
    const entries: readonly Dirent[] = readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath: string = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (EXCLUDED_DIRS.has(entry.name)) {
          continue;
        }
        // Exclure mcp-server/dist spécifiquement
        if (entry.name === 'dist' && path.basename(dir) === 'mcp-server') {
          continue;
        }
        walk(fullPath);
      } else if (entry.isFile()) {
        const rel: string = relUnixPath(root, fullPath);
        if (predicate(fullPath, rel)) {
          results.push(fullPath);
        }
      }
    }
  };

  walk(startDir);
  return [...results].sort();
}

/**
 * Détermine si un chemin relatif correspond à un fichier de test.
 */
export function isTestFile(relPath: string): boolean {
  return /\.(spec|test)\.[tj]sx?$/.test(relPath) || relPath.includes('/__tests__/');
}

/**
 * Convertit un motif glob simple (`**`, `*`) ou préfixe de chemin en test booléen.
 */
export function matchesPathPattern(relPath: string, pattern: string): boolean {
  const normRel: string = relPath.replace(/\\/g, '/');
  const normPat: string = pattern.replace(/\\/g, '/').trim();
  if (!normPat) {
    return false;
  }
  if (!normPat.includes('*')) {
    if (normPat.endsWith('/')) {
      return normRel.startsWith(normPat) || `${normRel}/` === normPat;
    }
    return normRel === normPat || normRel.startsWith(`${normPat}/`);
  }
  const escaped: string = normPat
    .replace(/[.+^${}()|[\]\\]/g, '\\$&')
    .replace(/\*\*/g, '::DOUBLE_STAR::')
    .replace(/\*/g, '[^/]*')
    .replace(/::DOUBLE_STAR::/g, '.*');
  return new RegExp(`^${escaped}$`).test(normRel);
}
