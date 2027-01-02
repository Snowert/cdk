#!/usr/bin/env node
import type { Dirent } from 'node:fs';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  ResponseBudget,
  clampMaxChars,
  collectFiles,
  getCliFlagValue,
  okText,
  relUnixPath,
  resolveCdkRoot,
  toolErr,
} from './core/index.js';
import { loadDefinedCdkTokens } from './lint/index.js';
import { formatDesignAuditReport, runDesignAudit } from './design-audit.js';
import type { DesignAuditEngine, DesignAuditResult, DesignAuditScope } from './design-audit.js';

interface ScaffoldFile {
  readonly rel: string;
  readonly content: string;
}

const cdkRoot: string = resolveCdkRoot(getCliFlagValue(process.argv.slice(2), '--cdk-root'), import.meta.url);

function parseTokenBlock(css: string, blockName: string): ReadonlySet<string> {
  const rx: RegExp = new RegExp(`/\\*\\s*@tokens:${blockName}\\s*\\*/([\\s\\S]*?)/\\*\\s*@end-tokens\\s*\\*/`);
  const match: RegExpMatchArray | null = css.match(rx);
  // lint:allow(prefer-readonly) -- Set local retourné en ReadonlySet
  const keys: Set<string> = new Set<string>();
  if (!match) return keys;
  for (const m of match[1].matchAll(/(--cdk-[a-z0-9-]+)\s*:/gi)) {
    keys.add(m[1]);
  }
  return keys;
}

function toKebab(raw: string): string {
  return raw
    .trim()
    .replace(/^cdk-/i, '')
    .replace(/^Cdk/, '')
    .replace(/Component$/i, '')
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9-]+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .toLowerCase();
}

function toPascal(kebab: string): string {
  return kebab
    .split('-')
    .filter(Boolean)
    .map((p) => p.charAt(0).toUpperCase() + p.slice(1))
    .join('');
}

const server: McpServer = new McpServer({
  name: 'cdk-audit',
  version: '1.1.0',
});

server.registerTool(
  'cdk_audit_tokens',
  {
    description:
      'Audite la parité des 4 matrices de tokens (technique/organique × light/dark), détecte les var(--cdk-*) inconnus et les tokens inutilisés.',
    inputSchema: {
      project_path: z.string().optional().describe('Répertoire projet optionnel.'),
      max_chars: z.number().int().optional().describe('Budget de caractères (défaut 1600).'),
    },
  },
  async ({ project_path, max_chars }) => {
    try {
      const root: string = project_path?.trim() ? path.resolve(project_path.trim()) : cdkRoot;
      const tokensPath: string = path.join(root, 'projects', 'core', 'src', 'lib', 'styles', 'tokens.css');
      if (!existsSync(tokensPath)) {
        return toolErr(`tokens.css introuvable dans ${root}`);
      }

      const css: string = readFileSync(tokensPath, 'utf8');
      const defined: ReadonlySet<string> = loadDefinedCdkTokens(root);
      const primitives: ReadonlySet<string> = parseTokenBlock(css, 'primitives');
      const techLight: ReadonlySet<string> = parseTokenBlock(css, 'technique:light');
      const techDark: ReadonlySet<string> = parseTokenBlock(css, 'technique:dark');
      const orgLight: ReadonlySet<string> = parseTokenBlock(css, 'organique:light');
      const orgDark: ReadonlySet<string> = parseTokenBlock(css, 'organique:dark');

      const issues: readonly string[] = [
        ...Array.from(techLight)
          .filter((tok) => !orgLight.has(tok))
          .map((tok): string => `Parité: ${tok} présent dans technique:light mais absent de organique:light`),
        ...Array.from(orgLight)
          .filter((tok) => !techLight.has(tok))
          .map((tok): string => `Parité: ${tok} présent dans organique:light mais absent de technique:light`),
        ...Array.from(techDark)
          .filter((tok) => !orgDark.has(tok))
          .map((tok): string => `Parité: ${tok} présent dans technique:dark mais absent de organique:dark`),
        ...Array.from(orgDark)
          .filter((tok) => !techDark.has(tok))
          .map((tok): string => `Parité: ${tok} présent dans organique:dark mais absent de technique:dark`),
      ];

      // lint:allow(prefer-readonly) -- accumulateur local des tokens utilisés
      const used: Set<string> = new Set<string>();
      // lint:allow(prefer-readonly) -- accumulateur local des tokens inconnus
      const unknowns: Map<string, string[]> = new Map<string, string[]>();
      const sourceFiles: readonly string[] = collectFiles(
        root,
        (_full, rel) =>
          /\.(css|ts|html)$/.test(rel) &&
          !rel.endsWith('styles/tokens.css') &&
          (rel.startsWith('projects/core/src/') || rel.startsWith('projects/docs/src/')),
      );

      for (const file of sourceFiles) {
        const rel: string = relUnixPath(root, file);
        const content: string = readFileSync(file, 'utf8');
        for (const m of content.matchAll(/var\(\s*(--cdk-[a-z0-9-]+)/gi)) {
          const tok: string = m[1];
          used.add(tok);
          if (!defined.has(tok)) {
            // lint:allow(prefer-readonly) -- liste locale de fichiers pour ce token
            const list: string[] = unknowns.get(tok) ?? [];
            if (!list.includes(rel)) list.push(rel);
            unknowns.set(tok, list);
          }
        }
      }

      const unused: readonly string[] = Array.from(defined).filter((tok) => !used.has(tok)).sort();
      const budget: ResponseBudget = new ResponseBudget(clampMaxChars(max_chars));
      budget.pushLine(
        `tokens: ${defined.size} définis (primitives=${primitives.size}, tech=${techLight.size}/${techDark.size}, org=${orgLight.size}/${orgDark.size}), ${used.size} utilisés, ${unknowns.size} inconnus, ${unused.length} inutilisés`,
      );
      for (const issue of issues) {
        if (!budget.pushLine(`- [error] ${issue}`)) break;
      }
      for (const [tok, files] of unknowns) {
        if (!budget.pushLine(`- [error] inconnu ${tok} (${files.join(', ')})`)) break;
      }
      if (unused.length > 0) {
        budget.pushLine(`- [info] inutilisés (${unused.length}): ${unused.join(', ')}`);
      }
      return okText(budget.finish());
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

server.registerTool(
  'cdk_check_layout',
  {
    description:
      'Vérifie la structure complète des composants core (.component.ts, .component.html, .css, index.ts, export public-api.ts, page NgDoc ng-doc.page.ts + index.md).',
    inputSchema: {
      project_path: z.string().optional().describe('Répertoire projet optionnel.'),
      max_chars: z.number().int().optional().describe('Budget de caractères (défaut 1600).'),
    },
  },
  async ({ project_path, max_chars }) => {
    try {
      const root: string = project_path?.trim() ? path.resolve(project_path.trim()) : cdkRoot;
      const compDir: string = path.join(root, 'projects', 'core', 'src', 'lib', 'components');
      // lint:allow(prefer-readonly) -- accumulateur local de problèmes
      const issues: string[] = [];

      if (!existsSync(compDir)) {
        const pkgPath: string = path.join(root, 'package.json');
        if (!existsSync(pkgPath)) issues.push('package.json manquant');
        if (!existsSync(path.join(root, 'angular.json'))) issues.push('angular.json manquant');
        return okText(issues.length === 0 ? 'OK: consumer layout valid' : issues.map((i) => `- ${i}`).join('\n'));
      }

      const publicApi: string = existsSync(path.join(root, 'projects', 'core', 'src', 'public-api.ts'))
        ? readFileSync(path.join(root, 'projects', 'core', 'src', 'public-api.ts'), 'utf8')
        : '';

      const findComponentDirs: (dirPath: string) => readonly string[] = (dirPath: string): readonly string[] => {
        const children: readonly Dirent[] = readdirSync(dirPath, { withFileTypes: true }).filter(
          (entry: Dirent): boolean => entry.isDirectory(),
        );
        return children.flatMap((child: Dirent): readonly string[] => {
          const full: string = path.join(dirPath, child.name);
          if (existsSync(path.join(full, `${child.name}.component.ts`))) {
            return [full];
          }
          return findComponentDirs(full);
        });
      };

      const findFormDocDir: (name: string) => string | undefined = (name: string): string | undefined => {
        const formsDocsRoot: string = path.join(root, 'projects', 'docs', 'src', 'app', 'docs', 'formulaires');
        if (!existsSync(formsDocsRoot)) {
          return undefined;
        }
        const groups: readonly Dirent[] = readdirSync(formsDocsRoot, { withFileTypes: true }).filter(
          (entry: Dirent): boolean => entry.isDirectory(),
        );
        for (const group of groups) {
          const candidate: string = path.join(formsDocsRoot, group.name, name);
          if (
            existsSync(path.join(candidate, 'ng-doc.page.ts')) ||
            existsSync(path.join(candidate, 'index.md'))
          ) {
            return candidate;
          }
        }
        return undefined;
      };

      const componentDirs: readonly string[] = findComponentDirs(compDir);
      for (const base of componentDirs) {
        const name: string = path.basename(base);
        const relFromComp: string = path.relative(compDir, base).replace(/\\/g, '/');
        const expected: readonly string[] = [
          `${name}.component.ts`,
          `${name}.component.html`,
          `${name}.component.css`,
          'index.ts',
        ];
        for (const file of expected) {
          if (!existsSync(path.join(base, file))) {
            issues.push(`Manquant: projects/core/src/lib/components/${relFromComp}/${file}`);
          }
        }
        if (
          publicApi &&
          !publicApi.includes(`components/${relFromComp}/${name}.component`) &&
          !publicApi.includes(`components/${relFromComp}'`) &&
          !publicApi.includes(`components/${relFromComp}"`) &&
          !publicApi.includes("'./lib'") &&
          !publicApi.includes('"./lib"')
        ) {
          issues.push(`Export absent dans public-api.ts: cdk-${name}`);
        }
        const defaultDocDir: string = path.join(root, 'projects', 'docs', 'src', 'app', 'docs', 'cdk', 'composants', name);
        const hasDefaultDoc: boolean =
          existsSync(path.join(defaultDocDir, 'ng-doc.page.ts')) ||
          existsSync(path.join(defaultDocDir, 'index.md'));
        const ngDocDir: string = hasDefaultDoc ? defaultDocDir : (findFormDocDir(name) ?? defaultDocDir);
        const relDocDir: string = relUnixPath(root, ngDocDir);
        if (!existsSync(path.join(ngDocDir, 'ng-doc.page.ts'))) {
          issues.push(`Page NgDoc manquante: ${relDocDir}/ng-doc.page.ts`);
        }
        if (!existsSync(path.join(ngDocDir, 'index.md'))) {
          issues.push(`Markdown NgDoc manquant: ${relDocDir}/index.md`);
        }
      }

      if (issues.length === 0) {
        return okText(`OK: layout valid (${componentDirs.length} composants vérifiés)`);
      }
      const budget: ResponseBudget = new ResponseBudget(clampMaxChars(max_chars));
      budget.pushLine(`layout: ${issues.length} problème(s):`);
      for (const issue of issues) {
        if (!budget.pushLine(`- ${issue}`)) break;
      }
      return okText(budget.finish());
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

server.registerTool(
  'cdk_scaffold_component',
  {
    description:
      'Génère (ou prévisualise avec dry_run=true par défaut) le squelette conforme d’un nouveau composant cdk-* (TS standalone OnPush Signals, HTML/CSS externes, index.ts, page NgDoc).',
    inputSchema: {
      name: z.string().min(1).describe('Nom du composant (ex. "tooltip" ou "cdk-tooltip").'),
      dry_run: z.boolean().optional().describe('Prévisualiser sans écrire (défaut true).'),
    },
  },
  async ({ name, dry_run = true }) => {
    try {
      const slug: string = toKebab(name);
      if (!slug) {
        return toolErr(`Nom de composant invalide : "${name}"`);
      }
      const pascal: string = toPascal(slug);
      const className: string = `${pascal}Component`;
      const selector: string = `cdk-${slug}`;
      const compDir: string = path.join(cdkRoot, 'projects', 'core', 'src', 'lib', 'components', slug);

      const files: readonly ScaffoldFile[] = [
        {
          rel: `projects/core/src/lib/components/${slug}/${slug}.component.ts`,
          content: `import { ChangeDetectionStrategy, Component, InputSignal, input } from '@angular/core';

/**
 * Composant \`${selector}\` du CDK.
 *
 * @example
 * \`\`\`html
 * <${selector} label="Exemple" />
 * \`\`\`
 */
@Component({
  selector: '${selector}',
  standalone: true,
  templateUrl: './${slug}.component.html',
  styleUrl: './${slug}.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ${className} {
  /**
   * Libellé affiché par le composant.
   */
  public readonly label: InputSignal<string> = input<string>('');
}
`,
        },
        {
          rel: `projects/core/src/lib/components/${slug}/${slug}.component.html`,
          content: `<div class="cdk-${slug}">
  @if (label()) {
    <span class="cdk-${slug}__label">{{ label() }}</span>
  }
  <ng-content />
</div>
`,
        },
        {
          rel: `projects/core/src/lib/components/${slug}/${slug}.component.css`,
          content: `:host {
  display: inline-flex;
}

.cdk-${slug} {
  display: inline-flex;
  align-items: center;
  gap: var(--cdk-space-2);
  padding: var(--cdk-space-2) var(--cdk-space-3);
  border: var(--cdk-border-width) solid var(--cdk-border-default);
  border-radius: var(--cdk-radius-md);
  background-color: var(--cdk-bg-surface);
  color: var(--cdk-text-main);
  font-family: var(--cdk-font-sans);
  font-size: var(--cdk-font-size-base);
}
`,
        },
        {
          rel: `projects/core/src/lib/components/${slug}/index.ts`,
          content: `export { ${className} } from './${slug}.component';
`,
        },
        {
          rel: `projects/docs/src/app/docs/cdk/composants/${slug}/ng-doc.page.ts`,
          content: `import { ${className} } from '@cdk/core';
import { NgDocPage } from '@ng-doc/core';
import ComposantsCategory from '../ng-doc.category';

const ${pascal}Page: NgDocPage = {
  title: '${pascal}',
  mdFile: './index.md',
  category: ComposantsCategory,
  playgrounds: {
    ${pascal}Playground: {
      target: ${className},
      template: \`<ng-doc-selector />\`,
    },
  },
};

export default ${pascal}Page;
`,
        },
        {
          rel: `projects/docs/src/app/docs/cdk/composants/${slug}/index.md`,
          content: `Description du composant \`${selector}\`.

## Playground interactif

{{ NgDocActions.playground("${pascal}Playground") }}
`,
        },
      ];

      if (!dry_run) {
        if (existsSync(compDir)) {
          return toolErr(`Le dossier ${relUnixPath(cdkRoot, compDir)} existe déjà.`);
        }
        for (const f of files) {
          const full: string = path.join(cdkRoot, f.rel);
          mkdirSync(path.dirname(full), { recursive: true });
          writeFileSync(full, f.content, 'utf8');
        }
      }

      const lines: readonly string[] = [
        `${dry_run ? 'DRY-RUN' : 'CREATED'}: ${className} (<${selector}>)`,
        ...files.map((f): string => `- ${f.rel}`),
        '',
        'À ajouter manuellement :',
        `- projects/core/src/public-api.ts: export { ${className} } from './lib/components/${slug}';`,
        '- Puis exécutez npm run docs:sync et cdk_lint.',
      ];
      return okText(lines.join('\n'));
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

server.registerTool(
  'cdk_design_audit',
  {
    description:
      'Exécute l’audit design combiné Impeccable (detect) + Hallmark (sloplint) en mode compact sous budget de caractères.',
    inputSchema: {
      project_path: z.string().optional().describe('Répertoire projet optionnel (défaut: racine du CDK).'),
      path: z.string().optional().describe('Sous-dossier ou fichier ciblé.'),
      engine: z.enum(['all', 'impeccable', 'hallmark']).optional().describe('Moteur d’audit (défaut: all).'),
      scope: z.enum(['app', 'page', 'component']).optional().describe('Portée Hallmark (défaut: app).'),
      offset: z.number().int().optional().describe('Décalage de pagination (défaut: 0).'),
      max_chars: z.number().int().optional().describe('Budget de caractères (défaut: 2400).'),
    },
  },
  async ({ project_path, path: subPath, engine, scope, offset, max_chars }) => {
    try {
      const root: string = project_path?.trim() ? path.resolve(project_path.trim()) : cdkRoot;
      const result: DesignAuditResult = runDesignAudit({
        cdkRoot,
        projectRoot: root,
        subPath,
        engine: engine ?? 'all',
        scope: scope ?? 'app',
      });
      return okText(formatDesignAuditReport(result, clampMaxChars(max_chars ?? 2400), offset ?? 0));
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

function parseEngineFlag(raw: string | undefined): DesignAuditEngine {
  if (raw === 'impeccable' || raw === 'hallmark') return raw;
  return 'all';
}

function parseScopeFlag(raw: string | undefined): DesignAuditScope {
  if (raw === 'page' || raw === 'component') return raw;
  return 'app';
}

function runCliCheckDesign(argv: readonly string[]): number {
  const rawProject: string | undefined = getCliFlagValue(argv, '--project-path');
  const root: string = rawProject?.trim() ? path.resolve(rawProject.trim()) : cdkRoot;
  const subPath: string | undefined = getCliFlagValue(argv, '--path');
  const engine: DesignAuditEngine = parseEngineFlag(getCliFlagValue(argv, '--engine'));
  const scope: DesignAuditScope = parseScopeFlag(getCliFlagValue(argv, '--scope'));
  const maxCharsRaw: string | undefined = getCliFlagValue(argv, '--max-chars');
  const maxChars: number = clampMaxChars(maxCharsRaw ? Number(maxCharsRaw) : 4000);
  const strict: boolean = argv.includes('--strict');

  const result: DesignAuditResult = runDesignAudit({
    cdkRoot,
    projectRoot: root,
    subPath,
    engine,
    scope,
  });
  process.stdout.write(`${formatDesignAuditReport(result, maxChars, 0)}\n`);
  if (strict && result.errorCount > 0) {
    return 1;
  }
  return 0;
}

async function main(): Promise<void> {
  const argv: readonly string[] = process.argv.slice(2);
  if (argv.includes('--check-design')) {
    process.exitCode = runCliCheckDesign(argv);
    return;
  }
  const transport: StdioServerTransport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`[cdk-audit] Serveur MCP prêt sur stdio (root=${cdkRoot}).`);
}

main().catch((error: unknown) => {
  console.error('[cdk-audit] Erreur fatale :', error);
  process.exit(1);
});
