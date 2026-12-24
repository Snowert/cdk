import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { z } from 'zod';
import { MtimeCache } from '../core/cache.js';
import { collectFiles, relUnixPath } from '../core/paths.js';

export const SeveritySchema: z.ZodEnum<['info', 'warning', 'error']> = z.enum([
  'info',
  'warning',
  'error',
]);
export type Severity = z.infer<typeof SeveritySchema>;

export const RuleKindSchema: z.ZodEnum<
  [
    'css_hardcoded_color',
    'css_hardcoded_px',
    'css_unknown_cdk_token',
    'ts_component_meta',
    'ts_component_files',
    'ts_import_forbid',
    'ts_decorator_forbid',
    'ts_call_forbid',
    'ts_jsdoc_require',
    'ts_no_any',
    'ts_explicit_types',
    'ts_member_visibility',
    'ts_prefer_indexed_access',
    'ts_prefer_readonly',
    'ts_forbid_legacy_forms',
    'ts_forbid_direct_angular_pipes',
    'ts_prefer_signals',
    'ts_no_effect_for_derived_state',
    'ts_prefer_switch',
    'fs_barrel_index',
    'html_a11y',
    'text_match',
    'regex_match',
  ]
> = z.enum([
  'css_hardcoded_color',
  'css_hardcoded_px',
  'css_unknown_cdk_token',
  'ts_component_meta',
  'ts_component_files',
  'ts_import_forbid',
  'ts_decorator_forbid',
  'ts_call_forbid',
  'ts_jsdoc_require',
  'ts_no_any',
  'ts_explicit_types',
  'ts_member_visibility',
  'ts_prefer_indexed_access',
  'ts_prefer_readonly',
  'ts_forbid_legacy_forms',
  'ts_forbid_direct_angular_pipes',
  'ts_prefer_signals',
  'ts_no_effect_for_derived_state',
  'ts_prefer_switch',
  'fs_barrel_index',
  'html_a11y',
  'text_match',
  'regex_match',
]);
export type RuleKind = z.infer<typeof RuleKindSchema>;

export const TargetScopeSchema: z.ZodEnum<['all', 'library', 'consumer']> = z.enum([
  'all',
  'library',
  'consumer',
]);
export type TargetScope = z.infer<typeof TargetScopeSchema>;

// lint:allow(require-explicit-types) -- schéma Zod récursif inferré pour conserver la signature stricte
export const LintRuleSchema = z
  .object({
    id: z
      .string()
      .min(1)
      .regex(/^[a-z0-9][a-z0-9-_]*$/, 'id must be lowercase kebab/snake-case'),
    severity: SeveritySchema,
    kind: RuleKindSchema,
    message: z.string().min(1),
    target_scope: TargetScopeSchema.optional().default('all'),
    skip_tests: z.boolean().optional().default(true),
    file_extensions: z.array(z.string()).optional().default([]),
    include_paths: z.array(z.string()).optional().default([]),
    exclude_paths: z.array(z.string()).optional().default([]),
    allow_files: z.array(z.string()).optional().default([]),
    patterns: z.array(z.string()).optional().default([]),
    allow_patterns: z.array(z.string()).optional().default([]),
    imports: z.array(z.string()).optional().default([]),
    decorators: z.array(z.string()).optional().default([]),
    calls: z.array(z.string()).optional().default([]),
    require_props: z.array(z.string()).optional().default([]),
    selector_prefix: z.string().optional(),
    check: z.enum(['button_type', 'dialog_aria_modal']).optional(),
    flags: z.string().optional(),
  })
  .strict();

export type LintRule = z.infer<typeof LintRuleSchema>;

// lint:allow(require-explicit-types) -- schéma Zod inféré
export const RuleOverrideSchema = z
  .object({
    enabled: z.boolean().optional(),
    severity: SeveritySchema.optional(),
  })
  .strict();
export type RuleOverride = z.infer<typeof RuleOverrideSchema>;

// lint:allow(require-explicit-types) -- schéma Zod inféré
export const RulesFileSchema = z
  .object({
    $schema: z.string().optional(),
    rules: z.array(LintRuleSchema).optional().default([]),
    overrides: z.record(z.string(), RuleOverrideSchema).optional().default({}),
  })
  .strict();

export type RulesFile = z.infer<typeof RulesFileSchema>;

export interface LoadedRule {
  readonly id: LintRule['id'];
  readonly severity: LintRule['severity'];
  readonly kind: LintRule['kind'];
  readonly message: LintRule['message'];
  readonly target_scope: LintRule['target_scope'];
  readonly skip_tests: LintRule['skip_tests'];
  readonly file_extensions: readonly string[];
  readonly include_paths: readonly string[];
  readonly exclude_paths: readonly string[];
  readonly allow_files: readonly string[];
  readonly patterns: readonly string[];
  readonly allow_patterns: readonly string[];
  readonly imports: readonly string[];
  readonly decorators: readonly string[];
  readonly calls: readonly string[];
  readonly require_props: readonly string[];
  readonly selector_prefix?: LintRule['selector_prefix'];
  readonly check?: LintRule['check'];
  readonly flags?: LintRule['flags'];
  readonly enabled: boolean;
  readonly origin: string;
}

export interface Ruleset {
  readonly source: string;
  readonly rules: readonly LoadedRule[];
  readonly overrides: Readonly<Record<string, RuleOverride>>;
}

export interface ScopedOverride {
  readonly prefix: string;
  readonly overrides: Readonly<Record<string, RuleOverride>>;
  readonly extraRules: readonly LintRule[];
}

export function severityRank(sev: Severity): number {
  switch (sev) {
    case 'info':
      return 0;
    case 'warning':
      return 1;
    case 'error':
    default:
      return 2;
  }
}

export function severityTag(sev: Severity): string {
  switch (sev) {
    case 'info':
      return 'info';
    case 'warning':
      return 'warn';
    case 'error':
    default:
      return 'error';
  }
}

export function parseRulesJson(raw: string, source: string): RulesFile {
  // lint:allow(prefer-readonly) -- affecté dans le bloc try
  let json: unknown;
  try {
    json = JSON.parse(raw);
  } catch (error) {
    throw new Error(`Invalid JSON in ${source}: ${error instanceof Error ? error.message : String(error)}`);
  }
  const result: z.SafeParseReturnType<unknown, RulesFile> = RulesFileSchema.safeParse(json);
  if (!result.success) {
    const details: string = result.error.issues
      .map((i) => `${i.path.join('.') || '<root>'}: ${i.message}`)
      .join('; ');
    throw new Error(`Invalid rules schema in ${source}: ${details}`);
  }
  return result.data;
}

function toLoadedRule(
  rule: LintRule,
  origin: string,
  override?: RuleOverride,
): LoadedRule {
  return {
    ...rule,
    enabled: override?.enabled ?? true,
    severity: override?.severity ?? rule.severity,
    origin,
  };
}

/**
 * Fusionne un jeu de règles de base avec un overlay (`.cdk-lint.json`).
 */
export function mergeRulesets(
  base: Ruleset,
  overlay: RulesFile,
  overlaySource: string,
): Ruleset {
  const overridden: readonly LoadedRule[] = base.rules.map((r): LoadedRule => {
    const ov: RuleOverride | undefined = overlay.overrides[r.id];
    if (!ov) {
      return r;
    }
    return {
      ...r,
      enabled: ov.enabled ?? r.enabled,
      severity: ov.severity ?? r.severity,
    };
  });

  const extraById: ReadonlyMap<string, LoadedRule> = new Map<string, LoadedRule>(
    overlay.rules.map((extra): readonly [string, LoadedRule] => [
      extra.id,
      toLoadedRule(extra, overlaySource, overlay.overrides[extra.id]),
    ]),
  );

  const replacedIds: ReadonlySet<string> = new Set<string>(overridden.map((r): string => r.id));
  const mergedRules: readonly LoadedRule[] = [
    ...overridden.map((r): LoadedRule => extraById.get(r.id) ?? r),
    ...overlay.rules
      .filter((extra): boolean => !replacedIds.has(extra.id))
      .map((extra): LoadedRule => toLoadedRule(extra, overlaySource, overlay.overrides[extra.id])),
  ];

  return {
    source: `${base.source} + ${overlaySource}`,
    rules: mergedRules,
    overrides: { ...base.overrides, ...overlay.overrides },
  };
}

/**
 * Store dynamique rechargé automatiquement via empreinte `(size, mtimeMs)`.
 */
export class RuleStore {
  private readonly cache: MtimeCache<Ruleset> = new MtimeCache<Ruleset>();
  private readonly cdkRoot: string;

  public constructor(cdkRoot: string) {
    this.cdkRoot = cdkRoot;
  }

  public getBaseRulesPath(): string {
    return path.join(this.cdkRoot, 'mcp-server', 'cdk-lint-rules.json');
  }

  public getProjectRulesPath(projectRoot: string): string {
    return path.join(projectRoot, '.cdk-lint.json');
  }

  public loadFor(projectRoot: string, explicitRulesPath?: string): Ruleset {
    const basePath: string = this.getBaseRulesPath();
    const projectPath: string = this.getProjectRulesPath(projectRoot);
    const tracked: readonly string[] = explicitRulesPath
      ? [path.resolve(explicitRulesPath)]
      : [
          ...(existsSync(basePath) ? [basePath] : []),
          ...(existsSync(projectPath) ? [projectPath] : []),
        ];

    return this.cache.get(tracked, (): Ruleset => {
      if (explicitRulesPath) {
        const resolved: string = path.resolve(explicitRulesPath);
        const file: RulesFile = parseRulesJson(readFileSync(resolved, 'utf8'), resolved);
        const label: string = relUnixPath(this.cdkRoot, resolved);
        return {
          source: label,
          rules: file.rules.map((r): LoadedRule => toLoadedRule(r, label, file.overrides[r.id])),
          overrides: file.overrides,
        };
      }

      if (!existsSync(basePath)) {
        throw new Error(`Base rules file not found: ${basePath}`);
      }

      const baseFile: RulesFile = parseRulesJson(readFileSync(basePath, 'utf8'), basePath);
      const baseLabel: string = relUnixPath(this.cdkRoot, basePath);
      const initialRuleset: Ruleset = {
        source: baseLabel,
        rules: baseFile.rules.map((r): LoadedRule => toLoadedRule(r, baseLabel, baseFile.overrides[r.id])),
        overrides: baseFile.overrides,
      };

      if (existsSync(projectPath)) {
        const projFile: RulesFile = parseRulesJson(readFileSync(projectPath, 'utf8'), projectPath);
        const projLabel: string = relUnixPath(projectRoot, projectPath) || '.cdk-lint.json';
        return mergeRulesets(initialRuleset, projFile, projLabel);
      }

      return initialRuleset;
    });
  }

  public invalidate(): void {
    this.cache.invalidate();
  }
}

/**
 * Découvre les fichiers `.cdk-lint.json` dans les sous-dossiers d'un projet.
 */
export function collectScopedOverrides(projectRoot: string): readonly ScopedOverride[] {
  const files: readonly string[] = collectFiles(
    projectRoot,
    (fullPath) => path.basename(fullPath) === '.cdk-lint.json',
  );
  const resolvedRoot: string = path.resolve(projectRoot);
  return files
    .filter((fullPath): boolean => path.resolve(path.dirname(fullPath)) !== resolvedRoot)
    .map((fullPath): ScopedOverride => {
      const prefix: string = `${relUnixPath(projectRoot, path.dirname(fullPath))}/`;
      const parsed: RulesFile = parseRulesJson(readFileSync(fullPath, 'utf8'), fullPath);
      return {
        prefix,
        overrides: parsed.overrides,
        extraRules: parsed.rules,
      };
    });
}

function readOrInitRulesFile(filePath: string, cdkRoot: string): RulesFile {
  if (!existsSync(filePath)) {
    const relSchema: string = path
      .relative(
        path.dirname(filePath),
        path.join(cdkRoot, 'mcp-server', 'cdk-lint-rules.schema.json'),
      )
      .replace(/\\/g, '/');
    return {
      $schema: relSchema.startsWith('.') ? relSchema : `./${relSchema}`,
      rules: [],
      overrides: {},
    };
  }
  return parseRulesJson(readFileSync(filePath, 'utf8'), filePath);
}

function saveRulesFile(filePath: string, data: RulesFile): void {
  mkdirSync(path.dirname(filePath), { recursive: true });
  writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, 'utf8');
}

function compactRule(parsed: LintRule): LintRule {
  return {
    id: parsed.id,
    severity: parsed.severity,
    kind: parsed.kind,
    message: parsed.message,
    ...(parsed.target_scope !== 'all' ? { target_scope: parsed.target_scope } : {}),
    ...(parsed.skip_tests === false ? { skip_tests: false } : {}),
    ...(parsed.file_extensions.length > 0 ? { file_extensions: parsed.file_extensions } : {}),
    ...(parsed.include_paths.length > 0 ? { include_paths: parsed.include_paths } : {}),
    ...(parsed.exclude_paths.length > 0 ? { exclude_paths: parsed.exclude_paths } : {}),
    ...(parsed.allow_files.length > 0 ? { allow_files: parsed.allow_files } : {}),
    ...(parsed.patterns.length > 0 ? { patterns: parsed.patterns } : {}),
    ...(parsed.allow_patterns.length > 0 ? { allow_patterns: parsed.allow_patterns } : {}),
    ...(parsed.imports.length > 0 ? { imports: parsed.imports } : {}),
    ...(parsed.decorators.length > 0 ? { decorators: parsed.decorators } : {}),
    ...(parsed.calls.length > 0 ? { calls: parsed.calls } : {}),
    ...(parsed.require_props.length > 0 ? { require_props: parsed.require_props } : {}),
    ...(parsed.selector_prefix ? { selector_prefix: parsed.selector_prefix } : {}),
    ...(parsed.check ? { check: parsed.check } : {}),
    ...(parsed.flags ? { flags: parsed.flags } : {}),
  } as LintRule;
}

/**
 * Ajoute ou met à jour une règle custom JSON validée dans `.cdk-lint.json` ou `cdk-lint-rules.json`.
 */
export function upsertRuleInFile(
  filePath: string,
  cdkRoot: string,
  ruleInput: unknown,
): { readonly rule: LintRule; readonly action: 'created' | 'updated' } {
  const parsed: LintRule = LintRuleSchema.parse(ruleInput);
  const file: RulesFile = readOrInitRulesFile(filePath, cdkRoot);
  const exists: boolean = file.rules.some((r): boolean => r.id === parsed.id);
  const cleaned: LintRule = compactRule(parsed);
  const nextRules: readonly LintRule[] = exists
    ? file.rules.map((r): LintRule => (r.id === parsed.id ? cleaned : r))
    : [...file.rules, cleaned];

  saveRulesFile(filePath, {
    ...file,
    rules: [...nextRules],
  });
  return { rule: parsed, action: exists ? 'updated' : 'created' };
}

/**
 * Active/désactive une règle ou surcharge sa sévérité dans `.cdk-lint.json`.
 */
export function setRuleOverrideInFile(
  filePath: string,
  cdkRoot: string,
  ruleId: LintRule['id'],
  override: RuleOverride,
): void {
  const valid: RuleOverride = RuleOverrideSchema.parse(override);
  const file: RulesFile = readOrInitRulesFile(filePath, cdkRoot);
  saveRulesFile(filePath, {
    ...file,
    overrides: {
      ...file.overrides,
      [ruleId]: {
        ...(file.overrides[ruleId] ?? {}),
        ...valid,
      },
    },
  });
}
