#!/usr/bin/env node
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  MtimeCache,
  ResponseBudget,
  clampMaxChars,
  collectFiles,
  getCliFlagValue,
  okText,
  relUnixPath,
  resolveCdkRoot,
  toolErr,
} from './core/index.js';

type CdkTheme = 'technique' | 'organique';
type CdkMode = 'light' | 'dark';
type ManifestEntryKind = 'component' | 'service' | 'pipe' | 'directive';

interface ManifestInput {
  readonly name: string;
  readonly type: string;
  readonly required: boolean;
  readonly defaultValue?: string;
  readonly description: string;
  readonly isSignal?: boolean;
}

interface ManifestOutput {
  readonly name: string;
  readonly type: string;
  readonly description: string;
  readonly isSignal?: boolean;
}

interface ManifestMethodArg {
  readonly name: string;
  readonly type: string;
  readonly optional: boolean;
}

interface ManifestMethod {
  readonly name: string;
  readonly signature: string;
  readonly returnType: string;
  readonly args: readonly ManifestMethodArg[];
  readonly description: string;
}

interface ManifestEntry {
  readonly kind: ManifestEntryKind;
  readonly name: string;
  readonly selector: string;
  readonly sourceDir?: string;
  readonly summary: string;
  readonly description: string;
  readonly pure?: boolean;
  readonly inputs: readonly ManifestInput[];
  readonly outputs: readonly ManifestOutput[];
  readonly methods: readonly ManifestMethod[];
  readonly example: string;
}

interface CdkManifest {
  readonly name: string;
  readonly version: string;
  readonly generatedAt: string;
  readonly entries: readonly ManifestEntry[];
  readonly tokens: {
    readonly primitives: Readonly<Record<string, string>>;
    readonly themes: Readonly<Record<CdkTheme, Readonly<Record<CdkMode, Readonly<Record<string, string>>>>>>;
  };
}

interface CompactEntry {
  readonly kind: ManifestEntry['kind'];
  readonly name: ManifestEntry['name'];
  readonly selector: ManifestEntry['selector'];
  readonly summary: ManifestEntry['summary'];
}

interface SearchHit {
  readonly score: number;
  readonly ref: string;
  readonly snippet: string;
}

const cdkRoot: string = resolveCdkRoot(getCliFlagValue(process.argv.slice(2), '--cdk-root'), import.meta.url);
const manifestCache: MtimeCache<CdkManifest> = new MtimeCache<CdkManifest>();
const designDocCache: MtimeCache<string> = new MtimeCache<string>();

function loadDesignGuidelines(): string {
  const designPath: string = path.join(cdkRoot, 'DESIGN.md');
  return designDocCache.get([designPath], (): string => {
    if (!existsSync(designPath)) {
      throw new Error(`DESIGN.md introuvable (${designPath}).`);
    }
    return readFileSync(designPath, 'utf8');
  });
}

function extractMarkdownSection(markdown: string, sectionQuery: string): string | null {
  const needle: string = sectionQuery.trim().toLowerCase();
  const lines: readonly string[] = markdown.split(/\r?\n/);
  let capturing: boolean = false;
  let capturedLevel: number = 0;
  // lint:allow(prefer-readonly) -- collecteur local des lignes de section
  const out: string[] = [];

  for (const line of lines) {
    const headingMatch: RegExpMatchArray | null = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const level: number = headingMatch[1].length;
      const title: string = headingMatch[2].trim().toLowerCase();
      if (capturing && level <= capturedLevel) {
        break;
      }
      if (!capturing && title.includes(needle)) {
        capturing = true;
        capturedLevel = level;
      }
    }
    if (capturing) {
      out.push(line);
    }
  }
  return out.length > 0 ? out.join('\n').trim() : null;
}

function getManifestPath(): string {
  const envPath: string | undefined = process.env['CDK_MANIFEST_PATH'];
  return envPath ? path.resolve(envPath) : path.join(cdkRoot, 'cdk-manifest.json');
}

function loadManifest(): CdkManifest {
  const manifestPath: string = getManifestPath();
  return manifestCache.get([manifestPath], (): CdkManifest => {
    if (!existsSync(manifestPath)) {
      throw new Error(`Manifeste introuvable (${manifestPath}). Exécutez "npm run docs:sync".`);
    }
    const parsed: Partial<CdkManifest> = JSON.parse(readFileSync(manifestPath, 'utf8')) as Partial<CdkManifest>;
    if (!Array.isArray(parsed.entries) || !parsed.tokens?.themes) {
      throw new Error(`Manifeste invalide (${manifestPath}). Exécutez "npm run docs:sync".`);
    }
    return parsed as CdkManifest;
  });
}

function normalizeKey(value: string): string {
  return value.trim().toLowerCase().replace(/^[<]|>$/g, '').replace(/[-_\s]/g, '');
}

function extractSnippet(text: string, terms: readonly string[], maxLen: number = 140): string {
  const lower: string = text.toLowerCase();
  let bestIdx: number = -1;
  for (const term of terms) {
    const idx: number = lower.indexOf(term);
    if (idx >= 0 && (bestIdx === -1 || idx < bestIdx)) {
      bestIdx = idx;
    }
  }
  if (bestIdx === -1) {
    return text.slice(0, maxLen).replace(/\s+/g, ' ').trim();
  }
  const start: number = Math.max(0, bestIdx - 45);
  const end: number = Math.min(text.length, start + maxLen);
  const slice: string = text.slice(start, end).replace(/\s+/g, ' ').trim();
  return `${start > 0 ? '...' : ''}${slice}${end < text.length ? '...' : ''}`;
}

function auditDocsDrift(manifest: CdkManifest): readonly string[] {
  // lint:allow(prefer-readonly) -- accumulateur local d'écarts
  const drifts: string[] = [];

  // 1. Cohérence public-api.ts vs manifeste
  const publicApiPath: string = path.join(cdkRoot, 'projects', 'core', 'src', 'public-api.ts');
  if (existsSync(publicApiPath)) {
    const publicApi: string = readFileSync(publicApiPath, 'utf8');
    const exportedClasses: readonly string[] = [...publicApi.matchAll(/export\s+\{\s*([^}]+)\s*\}/g)]
      .flatMap((m) => m[1].split(',').map((s) => s.trim()))
      .filter((name) => /^[A-Z].*(?:Component|Service|Pipe|Directive)$/.test(name));
    const manifestNames: ReadonlySet<string> = new Set<string>(manifest.entries.map((e) => e.name));
    for (const cls of exportedClasses) {
      if (!manifestNames.has(cls)) {
        drifts.push(`public-api.ts exporte "${cls}" absent de cdk-manifest.json (relancez docs:sync)`);
      }
    }
  } else {
    drifts.push('projects/core/src/public-api.ts introuvable');
  }

  // 2. Cohérence des pages NgDoc (ng-doc.page.ts + index.md)
  const docsBase: string = path.join(cdkRoot, 'projects', 'docs', 'src', 'app', 'docs');
  const apiConfigPath: string = path.join(docsBase, 'ng-doc.api.ts');
  if (!existsSync(apiConfigPath)) {
    drifts.push('Configuration API NgDoc manquante : projects/docs/src/app/docs/ng-doc.api.ts');
  }

  for (const entry of manifest.entries) {
    if (entry.kind === 'directive' && (entry.sourceDir === 'forms' || entry.sourceDir?.startsWith('forms/'))) {
      continue;
    }
    const cleanSelector: string = entry.selector
      .replace(/^\[|\]$/g, '')
      .replace(/^cdk-/, '')
      .replace(/^cdk([A-Z])/, (_match: string, letter: string): string => letter.toLowerCase())
      .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
      .toLowerCase();

    const slug: string =
      entry.kind === 'component'
        ? cleanSelector
        : entry.kind === 'service'
          ? entry.selector
          : entry.kind === 'directive'
            ? cleanSelector
            : entry.name
              .replace(/Pipe$/, '')
              .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
              .toLowerCase();

    const sourceParts: readonly string[] =
      entry.sourceDir && entry.sourceDir.startsWith('components/')
        ? entry.sourceDir.split('/')
        : [];
    const parentSlug: string | undefined =
      sourceParts[1] === 'forms' ? sourceParts[3] : sourceParts[1];
    const formDocGroups: readonly string[] = [
      'champ',
      'date-et-heure',
      'numerique',
      'selection',
      'specialises',
      'texte',
    ];
    const formCandidateDirs: readonly string[] = [
      path.join(docsBase, 'formulaires', slug),
      ...formDocGroups.map((group: string): string => path.join(docsBase, 'formulaires', group, slug)),
      ...(parentSlug
        ? formDocGroups.map((group: string): string => path.join(docsBase, 'formulaires', group, parentSlug))
        : []),
    ];

    const candidateDirs: readonly string[] =
      entry.kind === 'component'
        ? [
          path.join(docsBase, 'cdk', 'composants', slug),
          path.join(docsBase, 'cdk', 'composants', `cdk-${slug}`),
          ...(parentSlug ? [path.join(docsBase, 'cdk', 'composants', parentSlug)] : []),
          ...formCandidateDirs,
        ]
        : entry.kind === 'service'
          ? [
            path.join(docsBase, 'cdk', 'services', slug),
            path.join(docsBase, 'cdk', 'services', `cdk-${slug}`),
            path.join(docsBase, 'cdk', 'composants', slug),
          ]
          : entry.kind === 'directive'
            ? [
              path.join(docsBase, 'cdk', 'directives', slug),
              path.join(docsBase, 'cdk', 'composants', slug),
              ...(parentSlug ? [path.join(docsBase, 'cdk', 'composants', parentSlug)] : []),
            ]
            : [
              path.join(docsBase, 'cdk', 'pipes', slug),
              path.join(docsBase, 'cdk', 'pipes', `cdk-${slug}`),
              ...(entry.sourceDir === 'pipes/angular-pipes'
                ? [path.join(docsBase, 'cdk', 'pipes', 'angular-pipes')]
                : []),
            ];

    const matchedDir: string | undefined = candidateDirs.find((dir: string): boolean =>
      existsSync(path.join(dir, 'ng-doc.page.ts')) && existsSync(path.join(dir, 'index.md')),
    );
    if (!matchedDir) {
      const folder: string =
        entry.kind === 'component'
          ? 'composants'
          : entry.kind === 'service'
            ? 'services'
            : entry.kind === 'directive'
              ? 'directives'
              : 'pipes';
      const relDir: string = `projects/docs/src/app/docs/cdk/${folder}/${slug}`;
      drifts.push(`Page NgDoc manquante : ${relDir}/ng-doc.page.ts (et index.md)`);
    }
  }

  return drifts;
}

const server: McpServer = new McpServer({
  name: 'cdk-docs',
  version: '1.1.0',
});

server.registerTool(
  'list_components',
  {
    description:
      'Liste compacte (kind, name, selector, summary) de tous les composants, services et pipes du CDK.',
  },
  async () => {
    try {
      const manifest: CdkManifest = loadManifest();
      const compact: readonly CompactEntry[] = manifest.entries.map((entry): CompactEntry => ({
        kind: entry.kind,
        name: entry.name,
        selector: entry.selector,
        summary: entry.summary,
      }));
      return okText(
        JSON.stringify(
          {
            package: manifest.name,
            version: manifest.version,
            count: compact.length,
            entries: compact,
          },
          null,
          2,
        ),
      );
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

server.registerTool(
  'get_component_api',
  {
    description:
      "Renvoie les inputs, outputs, méthodes publiques, description et exemple minimaliste d'un composant, service ou pipe.",
    inputSchema: {
      name: z
        .string()
        .min(1)
        .describe('Nom de classe (ex. ButtonComponent) ou sélecteur (ex. cdk-button, cdkSafeHtml).'),
    },
  },
  async ({ name }) => {
    try {
      const manifest: CdkManifest = loadManifest();
      const needle: string = normalizeKey(name);
      const match: ManifestEntry | undefined = manifest.entries.find(
        (entry) =>
          normalizeKey(entry.name) === needle ||
          normalizeKey(entry.selector) === needle ||
          normalizeKey(entry.name.replace(/(Component|Service|Pipe)$/, '')) === needle,
      );

      if (!match) {
        const available: string = manifest.entries.map((e) => `${e.selector} (${e.name})`).join(', ');
        return toolErr(`Élément "${name}" introuvable. Disponibles : ${available}`);
      }

      return okText(
        JSON.stringify(
          {
            kind: match.kind,
            name: match.name,
            selector: match.selector,
            ...(match.kind === 'pipe' ? { pure: match.pure ?? true } : {}),
            description: match.description,
            inputs: match.inputs,
            outputs: match.outputs,
            methods: match.methods,
            example: match.example,
          },
          null,
          2,
        ),
      );
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

server.registerTool(
  'get_theme_tokens',
  {
    description:
      'Renvoie les variables CSS --cdk-* résolues pour un thème (technique | organique) et un mode (light | dark).',
    inputSchema: {
      theme: z.enum(['technique', 'organique']).describe('Thème visuel demandé.'),
      mode: z.enum(['light', 'dark']).describe('Mode colorimétrique demandé.'),
    },
  },
  async ({ theme, mode }) => {
    try {
      const manifest: CdkManifest = loadManifest();
      const tokens: Readonly<Record<string, string>> = manifest.tokens.themes[theme][mode];
      return okText(
        JSON.stringify(
          {
            theme,
            mode,
            count: Object.keys(tokens).length,
            tokens,
          },
          null,
          2,
        ),
      );
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

server.registerTool(
  'search_docs',
  {
    description:
      'Recherche compacte par mots-clés dans les pages NgDoc (projects/docs/src/app/docs/**/*.md) et cdk-manifest.json sous budget.',
    inputSchema: {
      query: z.string().min(1).describe('Mots-clés de recherche.'),
      scope: z.enum(['all', 'docs', 'api']).optional().describe('Périmètre: all (défaut), docs, api.'),
      limit: z.number().int().min(1).max(20).optional().describe('Nombre max de résultats (défaut 6).'),
      max_chars: z.number().int().optional().describe('Budget de caractères (défaut 1600).'),
    },
  },
  async ({ query, scope = 'all', limit = 6, max_chars }) => {
    try {
      const terms: readonly string[] = query
        .toLowerCase()
        .split(/\s+/)
        .map((t) => t.trim())
        .filter((t) => t.length >= 2);
      if (terms.length === 0) {
        return toolErr('Requête trop courte (minimum 2 caractères).');
      }

      // lint:allow(prefer-readonly) -- accumulateur local de résultats de recherche
      const hits: SearchHit[] = [];

      if (scope === 'all' || scope === 'api') {
        const manifest: CdkManifest = loadManifest();
        for (const entry of manifest.entries) {
          const haystack: string = [
            entry.name,
            entry.selector,
            entry.summary,
            entry.description,
            ...entry.inputs.map((i) => `${i.name} ${i.description}`),
            ...entry.outputs.map((o) => `${o.name} ${o.description}`),
            ...entry.methods.map((m) => `${m.signature} ${m.description}`),
          ].join(' ');
          const lower: string = haystack.toLowerCase();
          let score: number = 0;
          for (const term of terms) {
            if (lower.includes(term)) score += 2;
            if (entry.selector.toLowerCase().includes(term) || entry.name.toLowerCase().includes(term)) {
              score += 3;
            }
          }
          if (score > 0) {
            hits.push({
              score,
              ref: `api:${entry.selector}`,
              snippet: extractSnippet(haystack, terms),
            });
          }
        }
      }

      if (scope === 'all' || scope === 'docs') {
        const mdFiles: readonly string[] = collectFiles(
          cdkRoot,
          (_full, rel) => rel.endsWith('.md'),
          'projects/docs/src/app/docs',
        );
        for (const fullPath of mdFiles) {
          const rel: string = relUnixPath(cdkRoot, fullPath);
          const content: string = readFileSync(fullPath, 'utf8');
          const lower: string = content.toLowerCase();
          let score: number = 0;
          for (const term of terms) {
            if (lower.includes(term)) score += 1;
            if (rel.toLowerCase().includes(term)) score += 2;
          }
          if (score > 0) {
            hits.push({
              score,
              ref: rel,
              snippet: extractSnippet(content, terms),
            });
          }
        }
      }

      const sorted: readonly SearchHit[] = [...hits].sort(
        (a, b) => b.score - a.score || a.ref.localeCompare(b.ref),
      );
      const top: readonly SearchHit[] = sorted.slice(0, limit);

      if (top.length === 0) {
        return okText(`0 résultat pour "${query}" (scope=${scope})`);
      }

      const budget: ResponseBudget = new ResponseBudget(clampMaxChars(max_chars));
      budget.pushLine(`search "${query}" (${top.length}/${sorted.length} résultat(s)):`);
      for (const h of top) {
        if (!budget.pushLine(`- ${h.ref} [s=${h.score}]: ${h.snippet}`)) {
          break;
        }
      }
      return okText(budget.finish(sorted.length > top.length ? 'affinez query ou augmentez limit' : undefined));
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

server.registerTool(
  'get_design_guidelines',
  {
    description:
      'Lit le contrat DESIGN.md partagé par @snowert/cdk, Hallmark et Impeccable (hiérarchie de vérité, thèmes technique/organique, accessibilité, anti-slop).',
    inputSchema: {
      section: z.string().optional().describe('Filtre de titre de section (ex. "technique", "organique", "anti-ai-slop").'),
      max_chars: z.number().int().optional().describe('Budget de caractères (défaut 2400).'),
    },
  },
  async ({ section, max_chars }) => {
    try {
      const content: string = loadDesignGuidelines();
      const target: string = section?.trim()
        ? (extractMarkdownSection(content, section) ?? '')
        : content;
      if (!target) {
        return okText(`Section "${section}" introuvable dans DESIGN.md.`);
      }
      const budget: ResponseBudget = new ResponseBudget(clampMaxChars(max_chars ?? 2400));
      for (const line of target.split(/\r?\n/)) {
        if (!budget.pushLine(line)) break;
      }
      return okText(budget.finish(section?.trim() ? undefined : 'passez section="..." pour cibler une partie'));
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

server.registerTool(
  'check_docs_drift',
  {
    description:
      'Vérifie la cohérence entre public-api.ts, cdk-manifest.json, les pages NgDoc et ng-doc.api.ts.',
    inputSchema: {
      max_chars: z.number().int().optional().describe('Budget de caractères (défaut 1600).'),
    },
  },
  async ({ max_chars }) => {
    try {
      const manifest: CdkManifest = loadManifest();
      const drifts: readonly string[] = auditDocsDrift(manifest);
      if (drifts.length === 0) {
        return okText('OK: no drift');
      }
      const budget: ResponseBudget = new ResponseBudget(clampMaxChars(max_chars));
      budget.pushLine(`drift: ${drifts.length} écart(s) détecté(s):`);
      for (const d of drifts) {
        if (!budget.pushLine(`- ${d}`)) break;
      }
      return okText(budget.finish());
    } catch (error) {
      return toolErr(error instanceof Error ? error.message : String(error));
    }
  },
);

async function main(): Promise<void> {
  const transport: StdioServerTransport = new StdioServerTransport();
  await server.connect(transport);
  console.error(`[cdk-docs] Serveur MCP prêt sur stdio (root=${cdkRoot}).`);
}

main().catch((error: unknown) => {
  console.error('[cdk-docs] Erreur fatale :', error);
  process.exit(1);
});
