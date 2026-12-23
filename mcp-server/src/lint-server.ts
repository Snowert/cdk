#!/usr/bin/env node
import { existsSync } from 'node:fs';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  ResponseBudget,
  clampMaxChars,
  formatGroupedLine,
  getCliFlagValue,
  okText,
  resolveCdkRoot,
  toolErr,
} from './core/index.js';
import {
  LintRuleSchema,
  RuleKindSchema,
  RuleStore,
  SeveritySchema,
  TargetScopeSchema,
  collectScopedOverrides,
  runRules,
  runTypecheck,
  setRuleOverrideInFile,
  severityRank,
  severityTag,
  upsertRuleInFile,
  type LintFinding,
  type LintRule,
  type LoadedRule,
  type Ruleset,
  type ScopedOverride,
  type Severity,
  type TypecheckDiagnostic,
  type TypecheckScope,
} from './lint/index.js';

interface ProjectContext {
  readonly root: string;
  readonly isLibrary: boolean;
}

interface FindingGroup {
  readonly file: LintFinding['file'];
  readonly ruleId: LintFinding['ruleId'];
  readonly sev: Severity;
  readonly message: LintFinding['message'];
  // lint:allow(prefer-readonly) -- agrégateur local de numéros de ligne
  readonly lines: number[];
}

interface TypecheckGroup {
  readonly file: TypecheckDiagnostic['file'];
  readonly code: TypecheckDiagnostic['code'];
  readonly level: TypecheckDiagnostic['level'];
  readonly message: TypecheckDiagnostic['message'];
  // lint:allow(prefer-readonly) -- agrégateur local de numéros de ligne
  readonly lines: number[];
}

const cliArgs: readonly string[] = process.argv.slice(2);
const cdkRoot: string = resolveCdkRoot(getCliFlagValue(cliArgs, '--cdk-root'), import.meta.url);
const ruleStore: RuleStore = new RuleStore(cdkRoot);

function resolveProject(projectPath?: string): ProjectContext {
  const root: string = projectPath?.trim() ? path.resolve(projectPath.trim()) : cdkRoot;
  if (!existsSync(path.join(root, 'package.json'))) {
    throw new Error(`package.json introuvable dans ${root}`);
  }
  const isLibrary: boolean =
    path.resolve(root) === path.resolve(cdkRoot) ||
    existsSync(path.join(root, 'projects', 'core', 'src', 'public-api.ts'));
  return { root, isLibrary };
}

function groupFindings(findings: readonly LintFinding[]): readonly string[] {
  // lint:allow(prefer-readonly) -- agrégateur local par clé
  const groups: Map<string, FindingGroup> = new Map<string, FindingGroup>();
  for (const f of findings) {
    const key: string = `${f.file}|${f.ruleId}|${f.severity}|${f.message}`;
    const existing: FindingGroup | undefined = groups.get(key);
    if (existing) {
      existing.lines.push(f.line);
    } else {
      groups.set(key, {
        file: f.file,
        ruleId: f.ruleId,
        sev: f.severity,
        message: f.message,
        lines: [f.line],
      });
    }
  }

  return Array.from(groups.values())
    .sort((a, b) => severityRank(b.sev) - severityRank(a.sev) || a.file.localeCompare(b.file) || a.ruleId.localeCompare(b.ruleId))
    .map((g): string => formatGroupedLine(g.file, severityTag(g.sev), g.ruleId, g.lines, g.message));
}

function groupTypecheck(diags: readonly TypecheckDiagnostic[]): readonly string[] {
  // lint:allow(prefer-readonly) -- agrégateur local par clé
  const groups: Map<string, TypecheckGroup> = new Map<string, TypecheckGroup>();
  for (const d of diags) {
    const key: string = `${d.file}|${d.code}|${d.level}|${d.message}`;
    const existing: TypecheckGroup | undefined = groups.get(key);
    if (existing) {
      existing.lines.push(d.line);
    } else {
      groups.set(key, {
        file: d.file,
        code: d.code,
        level: d.level,
        message: d.message,
        lines: [d.line],
      });
    }
  }

  return Array.from(groups.values())
    .sort((a, b) => a.file.localeCompare(b.file) || a.code.localeCompare(b.code))
    .map((g): string => formatGroupedLine(g.file, g.level, g.code, g.lines, g.message));
}

async function runCheckCli(): Promise<void> {
  const withTypecheck: boolean = cliArgs.includes('--typecheck');
  const subPath: string | undefined = getCliFlagValue(cliArgs, '--path');
  const rulesRaw: string | undefined = getCliFlagValue(cliArgs, '--rules');
  const minSevRaw: string = (getCliFlagValue(cliArgs, '--min-severity') ?? 'info').toLowerCase();
  const minSev: Severity =
    minSevRaw === 'error' ? 'error' : minSevRaw === 'warning' || minSevRaw === 'warn' ? 'warning' : 'info';

  const { root, isLibrary }: ProjectContext = resolveProject(getCliFlagValue(cliArgs, '--project-path'));
  const ruleset: Ruleset = ruleStore.loadFor(root, getCliFlagValue(cliArgs, '--rules-path'));
  const scoped: readonly ScopedOverride[] = collectScopedOverrides(root);
  const onlyIds: readonly string[] | undefined = rulesRaw
    ? rulesRaw.split(',').map((s) => s.trim()).filter(Boolean)
    : undefined;

  const findings: readonly LintFinding[] = runRules(root, isLibrary, ruleset, scoped, onlyIds, subPath).filter(
    (f) => severityRank(f.severity) >= severityRank(minSev),
  );
  const tcDiags: readonly TypecheckDiagnostic[] = withTypecheck ? await runTypecheck(root, isLibrary, 'all') : [];

  if (findings.length === 0 && tcDiags.length === 0) {
    process.stdout.write(
      withTypecheck
        ? `OK: 0 findings, 0 typecheck diagnostics (rules: ${ruleset.source})\n`
        : `OK: 0 findings (rules: ${ruleset.source})\n`,
    );
    return;
  }

  const lines: readonly string[] = [...groupFindings(findings), ...groupTypecheck(tcDiags)];
  process.stdout.write(
    `lint: ${findings.length} finding(s)${withTypecheck ? `, typecheck: ${tcDiags.length} diagnostic(s)` : ''} from ${ruleset.source}\n`,
  );
  for (const l of lines) {
    process.stdout.write(`${l}\n`);
  }

  const hasError: boolean = findings.some((f) => f.severity === 'error') || tcDiags.some((d) => d.level === 'error');
  if (hasError) {
    process.exitCode = 1;
  }
}

function createServer(): McpServer {
  const server: McpServer = new McpServer({
    name: 'cdk-lint',
    version: '1.1.0',
  });

  server.registerTool(
    'cdk_lint',
    {
      description:
        'Exécute les règles JSON dynamiques (cdk-lint-rules.json + .cdk-lint.json) et tsc --noEmit (with_typecheck=true par défaut) avec sortie compacte groupée.',
      inputSchema: {
        project_path: z.string().optional().describe('Répertoire projet optionnel (défaut: racine du CDK).'),
        path: z.string().optional().describe('Filtre fichier ou sous-dossier (ex. "projects/core/src/lib/components").'),
        rules: z.string().optional().describe('IDs de règles séparés par des virgules.'),
        rules_path: z.string().optional().describe('Chemin vers un fichier de règles JSON alternatif.'),
        min_severity: SeveritySchema.optional().describe('Sévérité min: info (défaut), warning, error.'),
        with_typecheck: z.boolean().optional().describe('Exécuter aussi tsc --noEmit (défaut true).'),
        offset: z.number().int().min(0).optional().describe('Décalage de pagination (défaut 0).'),
        max_chars: z.number().int().optional().describe('Budget de caractères (défaut 1600, max 12000).'),
      },
    },
    async (params) => {
      try {
        const { root, isLibrary }: ProjectContext = resolveProject(params.project_path);
        const ruleset: Ruleset = ruleStore.loadFor(root, params.rules_path);
        const scoped: readonly ScopedOverride[] = collectScopedOverrides(root);
        const minSev: Severity = params.min_severity ?? 'info';
        const onlyIds: readonly string[] | undefined = params.rules
          ? params.rules.split(',').map((s) => s.trim()).filter(Boolean)
          : undefined;

        const filtered: readonly LintFinding[] = runRules(root, isLibrary, ruleset, scoped, onlyIds, params.path).filter(
          (f) => severityRank(f.severity) >= severityRank(minSev),
        );
        const withTc: boolean = params.with_typecheck ?? true;
        const tcDiags: readonly TypecheckDiagnostic[] = withTc ? await runTypecheck(root, isLibrary, 'all') : [];

        if (filtered.length === 0 && tcDiags.length === 0) {
          return okText(
            withTc
              ? `OK: 0 findings, 0 typecheck diagnostics (rules: ${ruleset.source})`
              : `OK: 0 findings (rules: ${ruleset.source})`,
          );
        }

        const items: readonly string[] = [...groupFindings(filtered), ...(withTc ? groupTypecheck(tcDiags) : [])];
        const total: number = items.length;
        const offset: number = params.offset ?? 0;
        if (offset >= total) {
          return toolErr(`offset ${offset} >= total groups (${total})`);
        }

        const budget: ResponseBudget = new ResponseBudget(clampMaxChars(params.max_chars));
        const header: string = withTc
          ? `lint: ${filtered.length} finding(s), typecheck: ${tcDiags.length} diagnostic(s) in ${total} group(s) from ${ruleset.source} [offset=${offset}]`
          : `lint: ${filtered.length} finding(s) in ${total} group(s) from ${ruleset.source} [offset=${offset}]`;
        budget.pushLine(header);

        let shown: number = 0;
        for (const line of items.slice(offset)) {
          if (!budget.pushLine(line)) break;
          shown++;
        }
        const next: number = offset + shown;
        const hint: string | undefined = next < total ? `pass offset=${next} for remaining (${total - next}/${total})` : undefined;
        return okText(budget.finish(hint));
      } catch (error) {
        return toolErr(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    'cdk_typecheck',
    {
      description: 'Wrapper compact et dédupliqué de tsc --noEmit (lib, docs, mcp ou all).',
      inputSchema: {
        project_path: z.string().optional().describe('Répertoire projet optionnel.'),
        scope: z.enum(['all', 'lib', 'docs', 'mcp']).optional().describe('Périmètre: all (défaut), lib, docs, mcp.'),
        offset: z.number().int().min(0).optional().describe('Décalage de pagination (défaut 0).'),
        max_chars: z.number().int().optional().describe('Budget de caractères (défaut 1600, max 12000).'),
      },
    },
    async (params) => {
      try {
        const { root, isLibrary }: ProjectContext = resolveProject(params.project_path);
        const scope: TypecheckScope = params.scope ?? 'all';
        const diags: readonly TypecheckDiagnostic[] = await runTypecheck(root, isLibrary, scope);
        if (diags.length === 0) {
          return okText(`OK: 0 typecheck diagnostics (scope=${scope})`);
        }
        const grouped: readonly string[] = groupTypecheck(diags);
        const total: number = grouped.length;
        const offset: number = params.offset ?? 0;
        if (offset >= total) {
          return toolErr(`offset ${offset} >= total groups (${total})`);
        }
        const budget: ResponseBudget = new ResponseBudget(clampMaxChars(params.max_chars));
        budget.pushLine(`typecheck (${scope}): ${diags.length} diagnostic(s) in ${total} group(s) [offset=${offset}]`);
        let shown: number = 0;
        for (const line of grouped.slice(offset)) {
          if (!budget.pushLine(line)) break;
          shown++;
        }
        const next: number = offset + shown;
        const hint: string | undefined = next < total ? `pass offset=${next} for remaining (${total - next}/${total})` : undefined;
        return okText(budget.finish(hint));
      } catch (error) {
        return toolErr(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    'cdk_list_rules',
    {
      description: 'Liste les règles dynamiques JSON actives (rechargées à chaud via mtime).',
      inputSchema: {
        project_path: z.string().optional().describe('Répertoire projet optionnel.'),
        rules_path: z.string().optional().describe('Fichier de règles JSON alternatif.'),
        include_disabled: z.boolean().optional().describe('Inclure les règles désactivées (défaut false).'),
      },
    },
    async (params) => {
      try {
        const { root }: ProjectContext = resolveProject(params.project_path);
        const ruleset: Ruleset = ruleStore.loadFor(root, params.rules_path);
        const list: readonly LoadedRule[] = params.include_disabled
          ? ruleset.rules
          : ruleset.rules.filter((r) => r.enabled);
        const lines: readonly string[] = [
          `source: ${ruleset.source} (${list.length}/${ruleset.rules.length} règles)`,
          ...list.map((r): string => {
            const state: string = r.enabled ? severityTag(r.severity) : 'off';
            return `- ${r.id} [${state}] (${r.kind}): ${r.message}`;
          }),
        ];
        return okText(lines.join('\n'));
      } catch (error) {
        return toolErr(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    'cdk_add_rule',
    {
      description:
        'Ajoute ou met à jour une règle custom JSON validée dans .cdk-lint.json (ou cdk-lint-rules.json). Rechargée immédiatement.',
      inputSchema: {
        target: z.enum(['project', 'base']).optional().describe('Cible: project (.cdk-lint.json, défaut) ou base (cdk-lint-rules.json).'),
        project_path: z.string().optional().describe('Répertoire projet optionnel.'),
        rule: z.object({
          id: z.string().min(1),
          severity: SeveritySchema,
          kind: RuleKindSchema,
          message: z.string().min(1),
          target_scope: TargetScopeSchema.optional(),
          skip_tests: z.boolean().optional(),
          file_extensions: z.array(z.string()).optional(),
          include_paths: z.array(z.string()).optional(),
          exclude_paths: z.array(z.string()).optional(),
          allow_files: z.array(z.string()).optional(),
          patterns: z.array(z.string()).optional(),
          allow_patterns: z.array(z.string()).optional(),
          imports: z.array(z.string()).optional(),
          decorators: z.array(z.string()).optional(),
          calls: z.array(z.string()).optional(),
          require_props: z.array(z.string()).optional(),
          selector_prefix: z.string().optional(),
          check: z.enum(['button_type', 'dialog_aria_modal']).optional(),
          flags: z.string().optional(),
        }),
      },
    },
    async (params) => {
      try {
        const { root }: ProjectContext = resolveProject(params.project_path);
        const validRule: LintRule = LintRuleSchema.parse(params.rule);
        const targetPath: string =
          params.target === 'base'
            ? ruleStore.getBaseRulesPath()
            : ruleStore.getProjectRulesPath(root);
        const { action }: { readonly rule: LintRule; readonly action: 'created' | 'updated' } =
          upsertRuleInFile(targetPath, cdkRoot, validRule);
        ruleStore.invalidate();
        return okText(
          `OK: règle "${validRule.id}" ${action === 'created' ? 'ajoutée' : 'mise à jour'} dans ${path.relative(cdkRoot, targetPath).replace(/\\/g, '/')}`,
        );
      } catch (error) {
        return toolErr(error instanceof Error ? error.message : String(error));
      }
    },
  );

  server.registerTool(
    'cdk_toggle_rule',
    {
      description: 'Active/désactive une règle ou surcharge sa sévérité dans .cdk-lint.json.',
      inputSchema: {
        id: z.string().min(1).describe('ID de la règle à surcharger.'),
        enabled: z.boolean().optional().describe('true pour activer, false pour désactiver.'),
        severity: SeveritySchema.optional().describe('Nouvelle sévérité: info, warning, error.'),
        project_path: z.string().optional().describe('Répertoire projet optionnel.'),
      },
    },
    async (params) => {
      try {
        if (params.enabled === undefined && params.severity === undefined) {
          return toolErr('Spécifiez au moins enabled ou severity.');
        }
        const { root }: ProjectContext = resolveProject(params.project_path);
        const targetPath: string = ruleStore.getProjectRulesPath(root);
        setRuleOverrideInFile(targetPath, cdkRoot, params.id, {
          ...(params.enabled !== undefined ? { enabled: params.enabled } : {}),
          ...(params.severity !== undefined ? { severity: params.severity } : {}),
        });
        ruleStore.invalidate();
        return okText(
          `OK: surcharge enregistrée pour "${params.id}" dans ${path.relative(cdkRoot, targetPath).replace(/\\/g, '/')}`,
        );
      } catch (error) {
        return toolErr(error instanceof Error ? error.message : String(error));
      }
    },
  );

  return server;
}

async function main(): Promise<void> {
  if (cliArgs.includes('--check')) {
    await runCheckCli();
    return;
  }
  const server: McpServer = createServer();
  const transport: StdioServerTransport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`[cdk-lint] Serveur MCP prêt sur stdio (root=${cdkRoot}).`);
}

main().catch((error: unknown) => {
  console.error('[cdk-lint] Erreur fatale :', error);
  process.exit(1);
});
