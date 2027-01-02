import { spawnSync } from 'node:child_process';
import type { SpawnSyncReturns } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { ResponseBudget, relUnixPath } from './core/index.js';

export type DesignAuditEngine = 'all' | 'impeccable' | 'hallmark';
export type DesignAuditScope = 'app' | 'page' | 'component';
export type DesignAuditSeverity = 'error' | 'warning' | 'info';

export interface DesignAuditOptions {
  readonly cdkRoot: string;
  readonly projectRoot: string;
  readonly subPath?: string;
  readonly engine: DesignAuditEngine;
  readonly scope: DesignAuditScope;
}

export interface DesignAuditFinding {
  readonly engine: 'impeccable' | 'hallmark';
  readonly severity: DesignAuditSeverity;
  readonly rule: string;
  readonly file: string;
  readonly line: number;
  readonly message: string;
}

export interface DesignAuditResult {
  readonly targets: readonly string[];
  readonly findings: readonly DesignAuditFinding[];
  readonly notices: readonly string[];
  readonly errorCount: number;
  readonly warningCount: number;
  readonly infoCount: number;
}

interface RawImpeccableFinding {
  readonly rule?: string;
  readonly id?: string;
  readonly severity?: string;
  readonly level?: string;
  readonly file?: string;
  readonly path?: string;
  readonly line?: number;
  readonly message?: string;
  readonly description?: string;
  readonly fix?: string;
}

interface RawHallmarkFinding {
  readonly gate?: string | number;
  readonly grade?: string;
  readonly tier?: string;
  readonly file?: string;
  readonly line?: number;
  readonly evidence?: string;
  readonly message?: string;
  readonly fix?: string;
}

interface RawHallmarkOutput {
  readonly findings?: readonly RawHallmarkFinding[];
}

const TOOL_TIMEOUT_MS: number = 30_000;
const TOOL_MAX_BUFFER: number = 10 * 1024 * 1024;
const INLINE_ALLOW_PATTERN: RegExp = /design-audit:allow\(\s*([^)]+?)\s*\)/gi;
const ANGULAR_COMPONENT_FILE_PATTERN: RegExp = /\.component\.(?:css|scss|sass|less|html)$/i;
const ANGULAR_TEMPLATE_SYNTAX_PATTERN: RegExp =
  /@(?:if|else|for|switch|case|default|empty|defer|placeholder|loading|error)\b|\{\{[\s\S]*?\}\}/;
const ANGULAR_IMG_SRC_BINDING_PATTERN: RegExp =
  /\[(?:attr\.)?src(?:set)?\]\s*=|(?:\[)?ngSrc(?:\])?\s*=/i;
const NATIVE_DISABLED_TAG_PATTERN: RegExp =
  /<(?:button|input|select|textarea)\b[^>]*?(?:\bdisabled\b|\[disabled\]|\[attr\.disabled\]|\[attr\.aria-disabled\])[^>]*>/i;
const CSS_DISABLED_STYLE_PATTERN: RegExp =
  /--disabled\b|\.is-disabled\b|:disabled|\[disabled\]|aria-disabled/i;
const COMMENT_ONLY_LINE_PATTERN: RegExp =
  /^(?:<!--[\s\S]*?-->|\/\*[\s\S]*?\*\/|\/\/.*|<!--.*|-->|\/\*.*|\*\/|\*.*)$/;

interface FileLineCache {
  readonly read: (relFile: string) => readonly string[] | null;
}

function createFileLineCache(projectRoot: string): FileLineCache {
  // lint:allow(prefer-readonly) -- cache local interne encapsulé dans l'interface readonly
  const entries: Map<string, readonly string[] | null> = new Map<
    string,
    readonly string[] | null
  >();
  return {
    read: (relFile: string): readonly string[] | null => {
      if (entries.has(relFile)) {
        return entries.get(relFile) ?? null;
      }
      const absPath: string = path.isAbsolute(relFile)
        ? relFile
        : path.resolve(projectRoot, relFile);
      if (!existsSync(absPath)) {
        entries.set(relFile, null);
        return null;
      }
      try {
        const content: string = readFileSync(absPath, 'utf8');
        const lines: readonly string[] = content.split(/\r?\n/);
        entries.set(relFile, lines);
        return lines;
      } catch {
        entries.set(relFile, null);
        return null;
      }
    },
  };
}

function lineAllowsRule(line: string, rule: string): boolean {
  if (!line.includes('design-audit:allow(')) {
    return false;
  }
  const normalizedRule: string = rule.trim().toLowerCase();
  INLINE_ALLOW_PATTERN.lastIndex = 0;
  let match: RegExpExecArray | null = INLINE_ALLOW_PATTERN.exec(line);
  while (match !== null) {
    const tokens: readonly string[] = match[1]
      .split(',')
      .map((item: string): string => item.trim().toLowerCase())
      .filter((item: string): boolean => item.length > 0);
    if (tokens.includes('*') || tokens.includes(normalizedRule)) {
      return true;
    }
    match = INLINE_ALLOW_PATTERN.exec(line);
  }
  return false;
}

function isSuppressedInline(
  fileCache: FileLineCache,
  finding: DesignAuditFinding,
): boolean {
  const lines: readonly string[] | null = fileCache.read(finding.file);
  if (lines === null || lines.length === 0) {
    return false;
  }
  const lineIdx: number = Math.max(0, Math.min(lines.length - 1, finding.line - 1));
  if (lineAllowsRule(lines[lineIdx], finding.rule)) {
    return true;
  }

  let checkedCommentLines: number = 0;
  for (let idx: number = lineIdx - 1; idx >= 0 && checkedCommentLines < 6; idx -= 1) {
    const trimmed: string = lines[idx].trim();
    if (trimmed.length === 0) {
      continue;
    }
    if (!COMMENT_ONLY_LINE_PATTERN.test(trimmed)) {
      break;
    }
    if (lineAllowsRule(trimmed, finding.rule)) {
      return true;
    }
    checkedCommentLines += 1;
  }

  if (finding.line === 1) {
    const upperBound: number = Math.min(lines.length, 6);
    for (let idx: number = 0; idx < upperBound; idx += 1) {
      if (lineAllowsRule(lines[idx], finding.rule)) {
        return true;
      }
    }
  }
  return false;
}

function isAngularComponentFile(relPath: string): boolean {
  return ANGULAR_COMPONENT_FILE_PATTERN.test(relPath);
}

function extractOpeningImgTag(lines: readonly string[], startLine: number): string {
  const startIdx: number = Math.max(0, startLine - 1);
  // lint:allow(prefer-readonly) -- assemblage local d'une balise multi-lignes
  const chunks: string[] = [];
  let inImg: boolean = false;
  const maxIdx: number = Math.min(lines.length, startIdx + 16);
  for (let idx: number = startIdx; idx < maxIdx; idx += 1) {
    const line: string = lines[idx];
    if (!inImg) {
      const imgStart: number = line.toLowerCase().indexOf('<img');
      if (imgStart >= 0) {
        inImg = true;
        const tail: string = line.slice(imgStart);
        chunks.push(tail);
        if (tail.includes('>')) {
          break;
        }
      }
    } else {
      chunks.push(line);
      if (line.includes('>')) {
        break;
      }
    }
  }
  return chunks.join(' ');
}

function extractClickableBlock(lines: readonly string[], startLine: number): string | null {
  const startIdx: number = Math.max(0, startLine - 1);
  const maxIdx: number = Math.min(lines.length, startIdx + 40);
  const joined: string = lines.slice(startIdx, maxIdx).join('\n');
  const openMatch: RegExpMatchArray | null = joined.match(/<(button|a)\b/i);
  if (openMatch === null || openMatch.index === undefined) {
    return null;
  }
  const tagName: string = openMatch[1].toLowerCase();
  const fragment: string = joined.slice(openMatch.index);
  const closePattern: RegExp = new RegExp(`</${tagName}\\s*>`, 'i');
  const closeMatch: RegExpMatchArray | null = fragment.match(closePattern);
  if (closeMatch === null || closeMatch.index === undefined) {
    return fragment;
  }
  return fragment.slice(0, closeMatch.index + closeMatch[0].length);
}

function stripAngularControlHeaders(input: string): string {
  const headerPattern: RegExp =
    /@(?:if|else\s+if|for|switch|case|defer|placeholder|loading|error)\s*\(/g;
  // lint:allow(prefer-readonly) -- assemblage local sans contrôle imbriqué
  const out: string[] = [];
  let cursor: number = 0;
  let match: RegExpExecArray | null = headerPattern.exec(input);
  while (match !== null) {
    out.push(input.slice(cursor, match.index));
    let depth: number = 1;
    let idx: number = headerPattern.lastIndex;
    while (idx < input.length && depth > 0) {
      const ch: string = input[idx];
      switch (ch) {
        case '(':
          depth += 1;
          break;
        case ')':
          depth -= 1;
          break;
        default:
          break;
      }
      idx += 1;
    }
    while (idx < input.length && /\s/.test(input[idx])) idx += 1;
    if (input[idx] === '{') idx += 1;
    out.push(' ');
    cursor = idx;
    headerPattern.lastIndex = idx;
    match = headerPattern.exec(input);
  }
  out.push(input.slice(cursor));
  return out.join('');
}

function stripAngularAndHtmlForStaticLength(block: string): string {
  const withoutTags: string = block
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/<[^>]+>/g, ' ');
  return stripAngularControlHeaders(withoutTags)
    .replace(/@(?:else|default|empty)\s*\{/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, ' ')
    .replace(/[{}]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function resolveSiblingStylesheet(absComponentHtml: string): string | null {
  const base: string = absComponentHtml.replace(/\.component\.html$/i, '.component');
  const candidates: readonly string[] = [
    `${base}.css`,
    `${base}.scss`,
    `${base}.sass`,
    `${base}.less`,
  ];
  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }
  return null;
}

function isAngularFalsePositive(
  projectRoot: string,
  fileCache: FileLineCache,
  finding: DesignAuditFinding,
  isAngularWorkspace: boolean,
): boolean {
  if (finding.engine !== 'hallmark') {
    return false;
  }

  switch (finding.rule) {
    case 'gate-20':
      return isAngularComponentFile(finding.file) || isAngularWorkspace;

    case 'gate-34':
      return (
        isAngularComponentFile(finding.file) &&
        /no overflow-x: clip on html and body|overflow-x: clip on (?:html|body) only/i.test(
          finding.message,
        )
      );

    case 'gate-76': {
      if (!finding.message.includes('an <img> with no source')) {
        return false;
      }
      const lines: readonly string[] | null = fileCache.read(finding.file);
      if (lines === null) {
        return false;
      }
      const imgTag: string = extractOpeningImgTag(lines, finding.line);
      return imgTag.length > 0 && ANGULAR_IMG_SRC_BINDING_PATTERN.test(imgTag);
    }

    case 'gate-49': {
      if (!finding.message.includes('long clickable label')) {
        return false;
      }
      const lines: readonly string[] | null = fileCache.read(finding.file);
      if (lines === null) {
        return false;
      }
      const block: string | null = extractClickableBlock(lines, finding.line);
      if (block === null || !ANGULAR_TEMPLATE_SYNTAX_PATTERN.test(block)) {
        return false;
      }
      const staticText: string = stripAngularAndHtmlForStaticLength(block);
      return staticText.length < 28;
    }

    case 'gate-26b': {
      if (
        !finding.message.includes('no :disabled styling anywhere') ||
        !isAngularComponentFile(finding.file)
      ) {
        return false;
      }
      const absFile: string = path.isAbsolute(finding.file)
        ? finding.file
        : path.resolve(projectRoot, finding.file);
      const htmlPath: string = absFile.replace(
        /\.component\.(?:css|scss|sass|less)$/i,
        '.component.html',
      );
      const cssPath: string | null = /\.component\.html$/i.test(absFile)
        ? resolveSiblingStylesheet(absFile)
        : existsSync(absFile)
          ? absFile
          : null;
      if (!existsSync(htmlPath)) {
        return false;
      }
      const htmlLines: readonly string[] | null = fileCache.read(
        relUnixPath(projectRoot, htmlPath),
      );
      if (htmlLines === null) {
        return false;
      }
      const htmlContent: string = htmlLines.join('\n');
      if (!NATIVE_DISABLED_TAG_PATTERN.test(htmlContent)) {
        return true;
      }
      if (cssPath !== null) {
        const cssLines: readonly string[] | null = fileCache.read(
          relUnixPath(projectRoot, cssPath),
        );
        if (cssLines !== null && CSS_DISABLED_STYLE_PATTERN.test(cssLines.join('\n'))) {
          return true;
        }
      }
      return false;
    }

    default:
      return false;
  }
}

function resolveTargets(
  cdkRoot: string,
  projectRoot: string,
  subPath?: string,
): readonly string[] {
  if (subPath?.trim()) {
    return [path.resolve(projectRoot, subPath.trim())];
  }
  const coreComponents: string = path.join(
    projectRoot,
    'projects',
    'core',
    'src',
    'lib',
    'components',
  );
  const docsApp: string = path.join(projectRoot, 'projects', 'docs', 'src', 'app');
  if (projectRoot === cdkRoot || (existsSync(coreComponents) && existsSync(docsApp))) {
    // lint:allow(prefer-readonly) -- assemblage local retourné en ReadonlyArray
    const cdkTargets: string[] = [];
    if (existsSync(coreComponents)) cdkTargets.push(coreComponents);
    if (existsSync(docsApp)) cdkTargets.push(docsApp);
    if (cdkTargets.length > 0) return cdkTargets;
  }
  const srcDir: string = path.join(projectRoot, 'src');
  if (existsSync(srcDir)) {
    return [srcDir];
  }
  return [projectRoot];
}

function normalizeSeverity(raw: string | undefined): DesignAuditSeverity {
  const val: string = (raw ?? '').trim().toLowerCase();
  if (val === 'fail' || val === 'error' || val === 'critical' || val === 'high') {
    return 'error';
  }
  if (val === 'note' || val === 'info' || val === 'advisory' || val === 'dismissed' || val === 'waived') {
    return 'info';
  }
  return 'warning';
}

function normalizeFile(projectRoot: string, filePath: string | undefined): string {
  if (!filePath?.trim()) return '<unknown>';
  if (path.isAbsolute(filePath)) {
    return relUnixPath(projectRoot, filePath);
  }
  return filePath.replace(/\\/g, '/');
}

function parseJsonSafe<T>(raw: string): T | null {
  const trimmed: string = raw.trim();
  if (!trimmed) return null;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return null;
  }
}

function runImpeccableDetect(
  cdkRoot: string,
  projectRoot: string,
  targets: readonly string[],
): { readonly findings: readonly DesignAuditFinding[]; readonly notices: readonly string[] } {
  const cliPath: string = path.join(
    cdkRoot,
    'mcp-server',
    'node_modules',
    'impeccable',
    'cli',
    'bin',
    'cli.js',
  );
  if (!existsSync(cliPath)) {
    return {
      findings: [],
      notices: [
        `impeccable non installé (${relUnixPath(cdkRoot, cliPath)}) — exécutez "npm --prefix mcp-server ci".`,
      ],
    };
  }

  const res: SpawnSyncReturns<string> = spawnSync(
    process.execPath,
    [cliPath, 'detect', '--json', ...targets],
    {
      cwd: projectRoot,
      encoding: 'utf8',
      timeout: TOOL_TIMEOUT_MS,
      maxBuffer: TOOL_MAX_BUFFER,
    },
  );
  if (res.error) {
    return {
      findings: [],
      notices: [`impeccable detect erreur: ${res.error.message}`],
    };
  }
  const status: number = res.status ?? 0;
  if (status !== 0 && status !== 2) {
    const stderr: string = (res.stderr ?? '').trim().slice(0, 240);
    return {
      findings: [],
      notices: [`impeccable detect exit=${status}${stderr ? `: ${stderr}` : ''}`],
    };
  }

  const parsed: readonly RawImpeccableFinding[] | null =
    parseJsonSafe<readonly RawImpeccableFinding[]>(res.stdout ?? '');
  if (!parsed || !Array.isArray(parsed)) {
    return {
      findings: [],
      notices: ['impeccable detect: sortie JSON invalide ou vide.'],
    };
  }

  const findings: readonly DesignAuditFinding[] = parsed.map(
    (item: RawImpeccableFinding): DesignAuditFinding => {
      const msg: string = (item.message ?? item.description ?? 'anti-pattern détecté').trim();
      const fixSuffix: string = item.fix ? ` — ${item.fix.trim()}` : '';
      return {
        engine: 'impeccable',
        severity: normalizeSeverity(item.severity ?? item.level),
        rule: String(item.rule ?? item.id ?? 'unknown'),
        file: normalizeFile(projectRoot, item.file ?? item.path),
        line: typeof item.line === 'number' && item.line > 0 ? item.line : 1,
        message: `${msg}${fixSuffix}`,
      };
    },
  );
  return { findings, notices: [] };
}

function runHallmarkSloplint(
  cdkRoot: string,
  projectRoot: string,
  targets: readonly string[],
  scope: DesignAuditScope,
): { readonly findings: readonly DesignAuditFinding[]; readonly notices: readonly string[] } {
  const scriptPath: string = path.join(
    cdkRoot,
    'mcp-server',
    'vendor',
    'hallmark',
    'sloplint.mjs',
  );
  if (!existsSync(scriptPath)) {
    return {
      findings: [],
      notices: [
        `hallmark sloplint introuvable (${relUnixPath(cdkRoot, scriptPath)}).`,
      ],
    };
  }

  const res: SpawnSyncReturns<string> = spawnSync(
    process.execPath,
    [scriptPath, ...targets, '--scope', scope, '--json'],
    {
      cwd: projectRoot,
      encoding: 'utf8',
      timeout: TOOL_TIMEOUT_MS,
      maxBuffer: TOOL_MAX_BUFFER,
    },
  );
  if (res.error) {
    return {
      findings: [],
      notices: [`hallmark sloplint erreur: ${res.error.message}`],
    };
  }

  const parsed: RawHallmarkOutput | null = parseJsonSafe<RawHallmarkOutput>(res.stdout ?? '');
  if (!parsed || !Array.isArray(parsed.findings)) {
    const stderr: string = (res.stderr ?? '').trim().slice(0, 240);
    return {
      findings: [],
      notices: [
        `hallmark sloplint exit=${res.status ?? 0}${stderr ? `: ${stderr}` : ' (JSON invalide)'}`,
      ],
    };
  }

  const findings: readonly DesignAuditFinding[] = parsed.findings.map(
    (item: RawHallmarkFinding): DesignAuditFinding => {
      const msg: string = (item.evidence ?? item.message ?? 'alerte design').trim();
      const tierTag: string = item.tier ? `[${item.tier}] ` : '';
      const fixSuffix: string = item.fix ? ` — ${item.fix.trim()}` : '';
      return {
        engine: 'hallmark',
        severity: normalizeSeverity(item.grade),
        rule: `gate-${String(item.gate ?? '?')}`,
        file: normalizeFile(projectRoot, item.file),
        line: typeof item.line === 'number' && item.line > 0 ? item.line : 1,
        message: `${tierTag}${msg}${fixSuffix}`,
      };
    },
  );
  return { findings, notices: [] };
}

function severityRank(sev: DesignAuditSeverity): number {
  switch (sev) {
    case 'error':
      return 0;
    case 'warning':
      return 1;
    case 'info':
      return 2;
    default: {
      const exhaustive: never = sev;
      return exhaustive;
    }
  }
}

export function runDesignAudit(options: DesignAuditOptions): DesignAuditResult {
  const targets: readonly string[] = resolveTargets(
    options.cdkRoot,
    options.projectRoot,
    options.subPath,
  );
  // lint:allow(prefer-readonly) -- collecteurs locaux retournés en ReadonlyArray
  const combined: DesignAuditFinding[] = [];
  // lint:allow(prefer-readonly) -- collecteur local retourné en ReadonlyArray
  const notices: string[] = [];

  if (options.engine === 'all' || options.engine === 'impeccable') {
    const imp: {
      readonly findings: readonly DesignAuditFinding[];
      readonly notices: readonly string[];
    } = runImpeccableDetect(options.cdkRoot, options.projectRoot, targets);
    combined.push(...imp.findings);
    notices.push(...imp.notices);
  }

  if (options.engine === 'all' || options.engine === 'hallmark') {
    const hal: {
      readonly findings: readonly DesignAuditFinding[];
      readonly notices: readonly string[];
    } = runHallmarkSloplint(options.cdkRoot, options.projectRoot, targets, options.scope);
    combined.push(...hal.findings);
    notices.push(...hal.notices);
  }

  const isAngularWorkspace: boolean = existsSync(path.join(options.projectRoot, 'angular.json'));
  const fileCache: FileLineCache = createFileLineCache(options.projectRoot);

  // lint:allow(prefer-readonly) -- déduplication locale des résultats
  const seen: Set<string> = new Set<string>();
  const deduped: readonly DesignAuditFinding[] = combined
    .filter((f: DesignAuditFinding): boolean => {
      if (isAngularFalsePositive(options.projectRoot, fileCache, f, isAngularWorkspace)) {
        return false;
      }
      if (isSuppressedInline(fileCache, f)) {
        return false;
      }
      const key: string = `${f.engine}|${f.rule}|${f.file}|${f.line}|${f.message}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort(
      (a: DesignAuditFinding, b: DesignAuditFinding): number =>
        severityRank(a.severity) - severityRank(b.severity) ||
        a.engine.localeCompare(b.engine) ||
        a.file.localeCompare(b.file) ||
        a.line - b.line,
    );

  const errorCount: number = deduped.filter(
    (f: DesignAuditFinding): boolean => f.severity === 'error',
  ).length;
  const warningCount: number = deduped.filter(
    (f: DesignAuditFinding): boolean => f.severity === 'warning',
  ).length;
  const infoCount: number = deduped.length - errorCount - warningCount;

  return {
    targets: targets.map((t: string): string => relUnixPath(options.projectRoot, t)),
    findings: deduped,
    notices,
    errorCount,
    warningCount,
    infoCount,
  };
}

export function formatDesignAuditReport(
  result: DesignAuditResult,
  maxChars: number,
  offset: number = 0,
): string {
  const budget: ResponseBudget = new ResponseBudget(maxChars);
  budget.pushLine(
    `design-audit: ${result.findings.length} finding(s) (errors=${result.errorCount}, warnings=${result.warningCount}, info=${result.infoCount}) [targets=${result.targets.join(', ')}]`,
  );
  for (const notice of result.notices) {
    if (!budget.pushLine(`! ${notice}`)) break;
  }
  if (result.findings.length === 0) {
    if (result.notices.length === 0) {
      budget.pushLine('OK: no design findings');
    }
    return budget.finish();
  }

  const safeOffset: number = Math.max(0, offset);
  const slice: readonly DesignAuditFinding[] = result.findings.slice(safeOffset);
  let shown: number = 0;
  for (const f of slice) {
    const line: string = `- [${f.engine}/${f.severity}] ${f.file}:${f.line} (${f.rule}): ${f.message}`;
    if (!budget.pushLine(line)) break;
    shown += 1;
  }
  const remaining: number = slice.length - shown;
  const hint: string | undefined =
    remaining > 0
      ? `${remaining} résultat(s) omis — relancez avec offset=${safeOffset + shown} ou augmentez max_chars`
      : undefined;
  return budget.finish(hint);
}
