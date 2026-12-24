#!/usr/bin/env node
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

const UI_CORE_DIR = path.join(ROOT_DIR, 'projects', 'core');
const UI_CORE_SRC_DIR = path.join(UI_CORE_DIR, 'src');
const TSCONFIG_PATH = path.join(UI_CORE_DIR, 'tsconfig.lib.json');
const TOKENS_CSS_PATH = path.join(UI_CORE_SRC_DIR, 'lib', 'styles', 'tokens.css');
const LIB_PKG_PATH = path.join(UI_CORE_DIR, 'package.json');
const MANIFEST_OUT_PATH = path.join(ROOT_DIR, 'cdk-manifest.json');

const LIFECYCLE_HOOKS = new Set([
  'ngOnInit',
  'ngOnChanges',
  'ngOnDestroy',
  'ngAfterViewInit',
  'ngAfterContentInit',
  'ngDoCheck',
  'ngAfterContentChecked',
  'ngAfterViewChecked',
]);

const KIND_ORDER = {
  component: 0,
  service: 1,
  pipe: 2,
  directive: 3,
};

const ANGULAR_PIPE_METADATA = {
  AsyncPipe: {
    selector: 'async',
    pure: false,
    summary: 'Réexport @angular/common : souscrit à un Observable ou une Promise et renvoie la dernière valeur émise.',
    description: 'Pipe impur réexporté depuis @angular/common via @cdk/core. Gère automatiquement la souscription et la désinscription.',
    example: "import { AsyncPipe } from '@cdk/core';\n// {{ stream$ | async }}",
  },
  CurrencyPipe: {
    selector: 'currency',
    pure: true,
    summary: 'Réexport @angular/common : formate un nombre en devise selon la locale.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core pour le formatage monétaire.',
    example: "import { CurrencyPipe } from '@cdk/core';\n// {{ amount | currency:'EUR' }}",
  },
  DatePipe: {
    selector: 'date',
    pure: true,
    summary: 'Réexport @angular/common : formate une date selon la locale et le fuseau horaire.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core. Compatible avec DATE_PIPE_DEFAULT_OPTIONS et DATE_PIPE_DEFAULT_TIMEZONE.',
    example: "import { DatePipe } from '@cdk/core';\n// {{ today | date:'shortDate' }}",
  },
  DecimalPipe: {
    selector: 'number',
    pure: true,
    summary: 'Réexport @angular/common : formate un nombre selon les règles de locale.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core pour le formatage numérique.',
    example: "import { DecimalPipe } from '@cdk/core';\n// {{ count | number:'1.0-2' }}",
  },
  I18nPluralPipe: {
    selector: 'i18nPlural',
    pure: true,
    summary: 'Réexport @angular/common : mappe une valeur numérique vers un libellé pluralisé.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core pour la pluralisation.',
    example: "import { I18nPluralPipe } from '@cdk/core';\n// {{ count | i18nPlural:messageMap }}",
  },
  I18nSelectPipe: {
    selector: 'i18nSelect',
    pure: true,
    summary: 'Réexport @angular/common : sélectionne une chaîne selon une clé de correspondance.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core pour le choix de libellé par clé.',
    example: "import { I18nSelectPipe } from '@cdk/core';\n// {{ role | i18nSelect:labelMap }}",
  },
  JsonPipe: {
    selector: 'json',
    pure: false,
    summary: 'Réexport @angular/common : sérialise une valeur en JSON lisible.',
    description: 'Pipe impur réexporté depuis @angular/common via @cdk/core, pratique pour le débogage ou l’inspection de données.',
    example: "import { JsonPipe } from '@cdk/core';\n// {{ payload | json }}",
  },
  KeyValuePipe: {
    selector: 'keyvalue',
    pure: false,
    summary: 'Réexport @angular/common : convertit un objet ou une Map en tableau de paires clé/valeur.',
    description: 'Pipe impur réexporté depuis @angular/common via @cdk/core, compatible avec le type KeyValue.',
    example: "import { KeyValuePipe } from '@cdk/core';\n// @for (entry of record | keyvalue; track entry.key) { ... }",
  },
  LowerCasePipe: {
    selector: 'lowercase',
    pure: true,
    summary: 'Réexport @angular/common : convertit une chaîne en minuscules.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core.',
    example: "import { LowerCasePipe } from '@cdk/core';\n// {{ label | lowercase }}",
  },
  PercentPipe: {
    selector: 'percent',
    pure: true,
    summary: 'Réexport @angular/common : formate un nombre en pourcentage.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core.',
    example: "import { PercentPipe } from '@cdk/core';\n// {{ ratio | percent:'1.0-1' }}",
  },
  SlicePipe: {
    selector: 'slice',
    pure: false,
    summary: 'Réexport @angular/common : extrait une sous-partie d’un tableau ou d’une chaîne.',
    description: 'Pipe impur réexporté depuis @angular/common via @cdk/core.',
    example: "import { SlicePipe } from '@cdk/core';\n// {{ items | slice:0:3 }}",
  },
  TitleCasePipe: {
    selector: 'titlecase',
    pure: true,
    summary: 'Réexport @angular/common : met en majuscule la première lettre de chaque mot.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core.',
    example: "import { TitleCasePipe } from '@cdk/core';\n// {{ title | titlecase }}",
  },
  UpperCasePipe: {
    selector: 'uppercase',
    pure: true,
    summary: 'Réexport @angular/common : convertit une chaîne en majuscules.',
    description: 'Pipe pur réexporté depuis @angular/common via @cdk/core.',
    example: "import { UpperCasePipe } from '@cdk/core';\n// {{ label | uppercase }}",
  },
};

function toSlug(name) {
  return name
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/([A-Z])([A-Z][a-z])/g, '$1-$2')
    .toLowerCase();
}

function cleanText(value) {
  if (!value || typeof value !== 'string') {
    return '';
  }
  return value
    .replace(/\{@link\s+([^}\s|]+)(?:\s+[^}]*)?\}/g, '$1')
    .replace(/\r?\n/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanExample(raw) {
  if (!raw || typeof raw !== 'string') {
    return '';
  }
  let text = raw.replace(/\r\n/g, '\n').trim();
  const fenced = text.match(/```[a-zA-Z0-9_-]*\n([\s\S]*?)```/);
  if (fenced) {
    text = fenced[1];
  }
  return text.replace(/```/g, '').trim();
}

function firstSentence(text) {
  if (!text) {
    return '';
  }
  const clean = text.replace(/\r?\n/g, ' ').replace(/\s+/g, ' ').trim();
  const match = clean.match(/^(.+?[.!?])(\s|$)/);
  return (match ? match[1] : clean).trim();
}

function extractJsDoc(node) {
  const commentsAndTags = ts.getJSDocCommentsAndTags(node);
  const descParts = [];
  let example = '';

  for (const item of commentsAndTags) {
    if (ts.isJSDoc(item)) {
      const comment = ts.getTextOfJSDocComment(item.comment);
      if (comment) {
        descParts.push(comment);
      }
      if (Array.isArray(item.tags)) {
        for (const tag of item.tags) {
          if (tag.tagName?.escapedText === 'example' && !example) {
            example = cleanExample(ts.getTextOfJSDocComment(tag.comment) ?? '');
          }
        }
      }
    }
  }

  const description = cleanText(descParts.join(' '));
  return {
    description,
    summary: firstSentence(description),
    example,
  };
}

function hasModifier(node, kind) {
  return Boolean(ts.canHaveModifiers(node) && ts.getModifiers(node)?.some((m) => m.kind === kind));
}

function isExported(node) {
  return hasModifier(node, ts.SyntaxKind.ExportKeyword);
}

function isNonPublic(node) {
  return (
    hasModifier(node, ts.SyntaxKind.PrivateKeyword) ||
    hasModifier(node, ts.SyntaxKind.ProtectedKeyword)
  );
}

function getDecorators(node) {
  return ts.canHaveDecorators(node) ? (ts.getDecorators(node) ?? []) : [];
}

function getDecoratorCall(node, name) {
  for (const decorator of getDecorators(node)) {
    const expr = decorator.expression;
    if (ts.isCallExpression(expr) && ts.isIdentifier(expr.expression) && expr.expression.text === name) {
      return expr;
    }
  }
  return null;
}

function getObjectLiteralProp(objLiteral, propName) {
  for (const prop of objLiteral.properties) {
    if (!ts.isPropertyAssignment(prop)) {
      continue;
    }
    const key = ts.isIdentifier(prop.name)
      ? prop.name.text
      : ts.isStringLiteral(prop.name)
        ? prop.name.text
        : null;
    if (key === propName) {
      return prop.initializer;
    }
  }
  return null;
}

function readStringLiteral(node) {
  if (!node) {
    return undefined;
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  return undefined;
}

function readBooleanLiteral(node) {
  if (!node) {
    return undefined;
  }
  if (node.kind === ts.SyntaxKind.TrueKeyword) {
    return true;
  }
  if (node.kind === ts.SyntaxKind.FalseKeyword) {
    return false;
  }
  return undefined;
}

function getMemberName(member) {
  if (!member.name) {
    return null;
  }
  if (ts.isIdentifier(member.name) || ts.isStringLiteral(member.name) || ts.isNumericLiteral(member.name)) {
    return member.name.text;
  }
  return null;
}

function inferTypeFromDefault(defaultValue) {
  if (defaultValue === 'true' || defaultValue === 'false') {
    return 'boolean';
  }
  if (/^-?\d+(\.\d+)?$/.test(defaultValue)) {
    return 'number';
  }
  if (/^['"`]/.test(defaultValue)) {
    return 'string';
  }
  return 'unknown';
}

function parseSignalCall(initializer) {
  if (!initializer || !ts.isCallExpression(initializer)) {
    return null;
  }
  const callee = initializer.expression;
  if (ts.isIdentifier(callee)) {
    if (callee.text === 'input' || callee.text === 'model') {
      return { kind: 'input', call: initializer, required: false };
    }
    if (callee.text === 'output') {
      return { kind: 'output', call: initializer, required: false };
    }
    return null;
  }
  if (ts.isPropertyAccessExpression(callee) && ts.isIdentifier(callee.expression)) {
    const base = callee.expression.text;
    const prop = callee.name.text;
    if ((base === 'input' || base === 'model') && prop === 'required') {
      return { kind: 'input', call: initializer, required: true };
    }
  }
  return null;
}

function normalizePropertyInput(member, sourceFile) {
  const name = getMemberName(member);
  if (!name) {
    return null;
  }
  const { description } = extractJsDoc(member);
  const signalInfo = parseSignalCall(member.initializer);

  if (signalInfo && signalInfo.kind === 'input') {
    const defaultValue =
      !signalInfo.required && signalInfo.call.arguments.length > 0
        ? signalInfo.call.arguments[0].getText(sourceFile).trim()
        : undefined;
    const explicitType = signalInfo.call.typeArguments?.[0]?.getText(sourceFile).trim();
    const resolvedType =
      explicitType || (defaultValue !== undefined ? inferTypeFromDefault(defaultValue) : 'unknown');

    return {
      name,
      type: resolvedType,
      required: signalInfo.required,
      ...(defaultValue !== undefined ? { defaultValue } : {}),
      description,
      isSignal: true,
    };
  }

  const inputDecorator = getDecoratorCall(member, 'Input');
  if (inputDecorator) {
    const arg0 = inputDecorator.arguments[0];
    let required = false;
    if (arg0 && ts.isObjectLiteralExpression(arg0)) {
      required = readBooleanLiteral(getObjectLiteralProp(arg0, 'required')) ?? false;
    }
    const defaultValue = member.initializer?.getText(sourceFile).trim();
    const explicitType = member.type?.getText(sourceFile).trim();
    const resolvedType =
      explicitType || (defaultValue !== undefined ? inferTypeFromDefault(defaultValue) : 'unknown');

    return {
      name,
      type: resolvedType,
      required,
      ...(defaultValue !== undefined ? { defaultValue } : {}),
      description,
      isSignal: false,
    };
  }

  return null;
}

function normalizePropertyOutput(member, sourceFile) {
  const name = getMemberName(member);
  if (!name) {
    return null;
  }
  const { description } = extractJsDoc(member);
  const signalInfo = parseSignalCall(member.initializer);

  if (signalInfo && signalInfo.kind === 'output') {
    const type = signalInfo.call.typeArguments?.[0]?.getText(sourceFile).trim() || 'void';
    return {
      name,
      type,
      description,
      isSignal: true,
    };
  }

  if (getDecoratorCall(member, 'Output')) {
    let type = 'unknown';
    if (member.type && ts.isTypeReferenceNode(member.type) && member.type.typeArguments?.[0]) {
      type = member.type.typeArguments[0].getText(sourceFile).trim();
    } else if (member.initializer && ts.isNewExpression(member.initializer) && member.initializer.typeArguments?.[0]) {
      type = member.initializer.typeArguments[0].getText(sourceFile).trim();
    } else if (member.type) {
      type = member.type.getText(sourceFile).trim();
    }
    return {
      name,
      type,
      description,
      isSignal: false,
    };
  }

  return null;
}

function normalizeMethod(member, sourceFile) {
  const name = getMemberName(member);
  if (!name || LIFECYCLE_HOOKS.has(name)) {
    return null;
  }
  const { description } = extractJsDoc(member);
  const args = member.parameters.map((param) => {
    const paramName = param.name.getText(sourceFile).trim();
    const defaultValue = param.initializer?.getText(sourceFile).trim();
    const explicitType = param.type?.getText(sourceFile).trim();
    const resolvedType =
      explicitType || (defaultValue !== undefined ? inferTypeFromDefault(defaultValue) : 'unknown');
    const optional = Boolean(param.questionToken) || defaultValue !== undefined;

    return {
      name: paramName,
      type: resolvedType,
      optional,
      ...(defaultValue !== undefined ? { defaultValue } : {}),
    };
  });

  const returnType = member.type?.getText(sourceFile).trim() || 'void';
  const signatureArgs = args
    .map((arg) =>
      arg.defaultValue !== undefined
        ? `${arg.name}: ${arg.type} = ${arg.defaultValue}`
        : `${arg.name}${arg.optional ? '?' : ''}: ${arg.type}`,
    )
    .join(', ');

  return {
    name,
    signature: `${name}(${signatureArgs}): ${returnType}`,
    returnType,
    args,
    description,
  };
}

function extractEntryFromClass(classNode, sourceFile) {
  if (!isExported(classNode) || !classNode.name) {
    return null;
  }

  const componentCall = getDecoratorCall(classNode, 'Component');
  const injectableCall = getDecoratorCall(classNode, 'Injectable');
  const pipeCall = getDecoratorCall(classNode, 'Pipe');
  const directiveCall = getDecoratorCall(classNode, 'Directive');

  let kind = null;
  let selector = '';
  let pure;

  if (componentCall) {
    kind = 'component';
    const meta = componentCall.arguments[0];
    if (meta && ts.isObjectLiteralExpression(meta)) {
      selector = readStringLiteral(getObjectLiteralProp(meta, 'selector')) ?? '';
    }
    if (!selector) {
      selector = toSlug(classNode.name.text);
    }
  } else if (injectableCall) {
    kind = 'service';
    selector = toSlug(classNode.name.text.replace(/Service$/, ''));
  } else if (pipeCall) {
    kind = 'pipe';
    const meta = pipeCall.arguments[0];
    if (meta && ts.isObjectLiteralExpression(meta)) {
      selector = readStringLiteral(getObjectLiteralProp(meta, 'name')) ?? '';
      pure = readBooleanLiteral(getObjectLiteralProp(meta, 'pure')) ?? true;
    } else {
      pure = true;
    }
    if (!selector) {
      selector = toSlug(classNode.name.text.replace(/Pipe$/, ''));
    }
  } else if (directiveCall) {
    kind = 'directive';
    const meta = directiveCall.arguments[0];
    if (meta && ts.isObjectLiteralExpression(meta)) {
      selector = readStringLiteral(getObjectLiteralProp(meta, 'selector')) ?? '';
    }
    if (!selector) {
      selector = toSlug(classNode.name.text.replace(/Directive$/, ''));
    }
  } else {
    return null;
  }

  const { description, summary, example } = extractJsDoc(classNode);
  const inputs = [];
  const outputs = [];
  const methods = [];

  for (const member of classNode.members) {
    if (isNonPublic(member)) {
      continue;
    }
    if (ts.isPropertyDeclaration(member)) {
      const inp = normalizePropertyInput(member, sourceFile);
      if (inp) {
        inputs.push(inp);
        continue;
      }
      const out = normalizePropertyOutput(member, sourceFile);
      if (out) {
        outputs.push(out);
      }
    } else if (ts.isMethodDeclaration(member)) {
      const method = normalizeMethod(member, sourceFile);
      if (method) {
        methods.push(method);
      }
    }
  }

  inputs.sort((a, b) => a.name.localeCompare(b.name));
  outputs.sort((a, b) => a.name.localeCompare(b.name));
  methods.sort((a, b) => a.name.localeCompare(b.name));

  const relativeFile = path.relative(path.join(UI_CORE_SRC_DIR, 'lib'), sourceFile.fileName).replace(/\\/g, '/');
  const sourceDir = path.posix.dirname(relativeFile);

  return {
    kind,
    name: classNode.name.text,
    selector,
    sourceDir,
    ...(kind === 'pipe' ? { pure: pure ?? true } : {}),
    summary,
    description,
    inputs,
    outputs,
    methods,
    example,
  };
}

function parseTokenBlock(cssContent, blockName) {
  const regex = new RegExp(
    `/\\*\\s*@tokens:${blockName}\\s*\\*/([\\s\\S]*?)/\\*\\s*@end-tokens\\s*\\*/`,
  );
  const match = cssContent.match(regex);
  if (!match) {
    throw new Error(`Bloc de tokens introuvable dans tokens.css : @tokens:${blockName}`);
  }
  const tokens = {};
  const varRegex = /(--cdk-[a-z0-9-]+)\s*:\s*([^;]+);/gi;
  let varMatch;
  while ((varMatch = varRegex.exec(match[1])) !== null) {
    tokens[varMatch[1].trim()] = varMatch[2].trim();
  }
  return tokens;
}

function parseCdkTokens(cssContent) {
  const primitives = parseTokenBlock(cssContent, 'primitives');
  const techniqueLight = parseTokenBlock(cssContent, 'technique:light');
  const techniqueDark = parseTokenBlock(cssContent, 'technique:dark');
  const organiqueLight = parseTokenBlock(cssContent, 'organique:light');
  const organiqueDark = parseTokenBlock(cssContent, 'organique:dark');

  return {
    primitives,
    themes: {
      technique: {
        light: { ...primitives, ...techniqueLight },
        dark: { ...primitives, ...techniqueLight, ...techniqueDark },
      },
      organique: {
        light: { ...primitives, ...organiqueLight },
        dark: { ...primitives, ...organiqueLight, ...organiqueDark },
      },
    },
  };
}

async function loadProgramEntries() {
  const configFile = ts.readConfigFile(TSCONFIG_PATH, ts.sys.readFile);
  if (configFile.error) {
    throw new Error(ts.flattenDiagnosticMessageText(configFile.error.messageText, '\n'));
  }

  const parsedConfig = ts.parseJsonConfigFileContent(configFile.config, ts.sys, UI_CORE_DIR);
  if (parsedConfig.errors.length > 0) {
    const msg = parsedConfig.errors
      .map((err) => ts.flattenDiagnosticMessageText(err.messageText, '\n'))
      .join('\n');
    throw new Error(msg);
  }

  const normalizedSrcDir = path.resolve(UI_CORE_SRC_DIR).replace(/\\/g, '/').toLowerCase() + '/';
  const entries = [];

  for (const fileName of parsedConfig.fileNames) {
    if (fileName.endsWith('.d.ts')) {
      continue;
    }
    const normalizedFile = path.resolve(fileName).replace(/\\/g, '/').toLowerCase();
    if (!normalizedFile.startsWith(normalizedSrcDir)) {
      continue;
    }

    const content = await readFile(fileName, 'utf8');
    const sourceFile = ts.createSourceFile(
      fileName,
      content,
      ts.ScriptTarget.ES2022,
      true,
      ts.ScriptKind.TS,
    );

    ts.forEachChild(sourceFile, (node) => {
      if (ts.isClassDeclaration(node)) {
        const entry = extractEntryFromClass(node, sourceFile);
        if (entry) {
          entries.push(entry);
        }
        return;
      }

      if (
        normalizedFile.endsWith('/lib/pipes/angular-pipes.ts') &&
        ts.isExportDeclaration(node) &&
        !node.isTypeOnly &&
        node.moduleSpecifier &&
        ts.isStringLiteral(node.moduleSpecifier) &&
        node.moduleSpecifier.text === '@angular/common' &&
        node.exportClause &&
        ts.isNamedExports(node.exportClause)
      ) {
        for (const element of node.exportClause.elements) {
          if (element.isTypeOnly) {
            continue;
          }
          const exportedName = (element.propertyName ?? element.name).text;
          const meta = ANGULAR_PIPE_METADATA[exportedName];
          if (!meta) {
            continue;
          }
          entries.push({
            kind: 'pipe',
            name: exportedName,
            selector: meta.selector,
            sourceDir: 'pipes/angular-pipes',
            pure: meta.pure,
            summary: meta.summary,
            description: meta.description,
            inputs: [],
            outputs: [],
            methods: [],
            example: meta.example,
          });
        }
      }
    });
  }

  entries.sort((a, b) => KIND_ORDER[a.kind] - KIND_ORDER[b.kind] || a.name.localeCompare(b.name));
  return entries;
}

async function main() {
  const [tokensCss, libPkgRaw] = await Promise.all([
    readFile(TOKENS_CSS_PATH, 'utf8'),
    readFile(LIB_PKG_PATH, 'utf8'),
  ]);

  const libPkg = JSON.parse(libPkgRaw);
  const tokens = parseCdkTokens(tokensCss);
  const entries = await loadProgramEntries();

  const manifest = {
    name: libPkg.name ?? '@cdk/core',
    version: libPkg.version ?? '1.0.0',
    generatedAt: new Date().toISOString(),
    entries,
    tokens,
  };

  await writeFile(MANIFEST_OUT_PATH, `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');

  process.stdout.write(
    `[generate-manifest] ${entries.length} entrées exportées dans cdk-manifest.json\n` +
    `[generate-manifest] Tokens résolus : ${Object.keys(tokens.themes.technique.light).length} (technique/light), ${Object.keys(tokens.themes.organique.dark).length} (organique/dark)\n`,
  );
}

main().catch((error) => {
  process.stderr.write(`[generate-manifest] Erreur : ${error instanceof Error ? error.message : String(error)}\n`);
  process.exit(1);
});
