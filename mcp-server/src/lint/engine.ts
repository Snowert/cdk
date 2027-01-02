import type { Dirent } from 'node:fs';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import ts from 'typescript';
import {
  collectFiles,
  isTestFile,
  matchesPathPattern,
  relUnixPath,
} from '../core/paths.js';
import type { LintRule, LoadedRule, RuleOverride, Ruleset, ScopedOverride, Severity } from './rules.js';

export interface LintFinding {
  readonly file: string;
  readonly line: number;
  readonly ruleId: LintRule['id'];
  readonly severity: Severity;
  readonly message: string;
}

type FindingEmitter = (finding: LintFinding) => void;

const TOKENS_REL_PATH: string = 'projects/core/src/lib/styles/tokens.css';

const EXCLUDED_DIRS: ReadonlySet<string> = new Set([
  'node_modules',
  'dist',
  'dist-docs',
  'ng-doc',
  '.angular',
  '.git',
  'out-tsc',
]);

const LEGACY_FORM_IMPORTS: ReadonlySet<string> = new Set([
  'FormsModule',
  'ReactiveFormsModule',
  'NgModel',
  'FormControl',
  'FormGroup',
  'FormBuilder',
  'FormArray',
  'UntypedFormControl',
  'UntypedFormGroup',
  'UntypedFormArray',
  'UntypedFormBuilder',
  'NonNullableFormBuilder',
]);

const LEGACY_FORM_CTORS: ReadonlySet<string> = new Set([
  'FormControl',
  'FormGroup',
  'FormArray',
  'UntypedFormControl',
  'UntypedFormGroup',
  'UntypedFormArray',
]);

const SIGNAL_FORM_VALIDATOR_IMPORTS: ReadonlySet<string> = new Set<string>([
  'required',
  'email',
  'min',
  'max',
  'minDate',
  'maxDate',
  'minLength',
  'maxLength',
  'pattern',
  'validate',
  'validateAsync',
  'validateHttp',
  'validateTree',
  'validateStandardSchema',
]);

const VALIDATORS_WRAPPER_REL_PATH: string = 'projects/core/src/lib/forms/validators.ts';

const ANGULAR_PIPE_IMPORTS: ReadonlySet<string> = new Set([
  'AsyncPipe',
  'CurrencyPipe',
  'DatePipe',
  'DecimalPipe',
  'I18nPluralPipe',
  'I18nSelectPipe',
  'JsonPipe',
  'KeyValuePipe',
  'LowerCasePipe',
  'PercentPipe',
  'SlicePipe',
  'TitleCasePipe',
  'UpperCasePipe',
]);

const PIPES_WRAPPER_REL_PATH: string = 'projects/core/src/lib/pipes/angular-pipes.ts';

const LEGACY_FORM_TEMPLATE_REGEX: RegExp =
  /\[\(ngModel\)\]|\[ngModel\]|\(ngModelChange\)|\bngModel\b|\[formControl\]|\[formGroup\]|\bformControlName\b|\bformGroupName\b|\bformArrayName\b/;

const INLINE_TWO_WAY_BINDING_REGEX: RegExp = /\[\([^)]+\)\]/;

const LEGACY_SIGNAL_SUBJECTS: ReadonlySet<string> = new Set([
  'BehaviorSubject',
  'ReplaySubject',
]);

const LEGACY_QUERY_DECORATORS: readonly string[] = [
  'ViewChild',
  'ViewChildren',
  'ContentChild',
  'ContentChildren',
];

const BARREL_IGNORED_FILES: ReadonlySet<string> = new Set([
  'index.ts',
  'public-api.ts',
  'main.ts',
]);

const CSS_COLOR_REGEX: RegExp = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?)\s*\(/;
const CSS_PX_PROPS_REGEX: RegExp =
  /^\s*(padding|margin|gap|row-gap|column-gap|border-radius|font-size|height|min-height|max-height|line-height)(?:-[a-z-]+)?\s*:\s*([^;]+);/i;
const VAR_CDK_TOKEN_REGEX: RegExp = /var\(\s*(--cdk-[a-z0-9-]+)/gi;
const DEFINED_TOKEN_REGEX: RegExp = /(--cdk-[a-z0-9-]+)\s*:/gi;

function isSuppressedInline(lines: readonly string[], lineIndex: number, ruleId: LintRule['id']): boolean {
  const markers: readonly string[] = [
    `lint:allow(${ruleId})`,
    'lint:allow(*)',
  ];
  const current: string = lines[lineIndex] ?? '';
  if (markers.some((m: string): boolean => current.includes(m))) {
    return true;
  }
  // Walk upward through up to 6 contiguous comment lines so Prettier wrapping
  // a `lint:allow(...)` justification never disables the suppression.
  let checked: number = 0;
  for (let cursor: number = lineIndex - 1; cursor >= 0 && checked < 6; cursor -= 1) {
    checked += 1;
    const trimmed: string = (lines[cursor] ?? '').trim();
    if (markers.some((m: string): boolean => trimmed.includes(m))) {
      return true;
    }
    const isComment: boolean =
      trimmed.startsWith('//') ||
      trimmed.startsWith('/*') ||
      trimmed.startsWith('*') ||
      trimmed.startsWith('<!--');
    if (!isComment) {
      break;
    }
  }
  return false;
}

function getLineNumber(sf: ts.SourceFile, pos: number): number {
  return sf.getLineAndCharacterOfPosition(pos).line + 1;
}

function hasModifier(node: ts.Node, kind: ts.SyntaxKind): boolean {
  return ts.canHaveModifiers(node) && Boolean(ts.getModifiers(node)?.some((m: ts.Modifier): boolean => m.kind === kind));
}

function stripCssComments(
  line: string,
  initialInComment: boolean,
): { readonly code: string; readonly inComment: boolean } {
  let inComment: boolean = initialInComment;
  let out: string = '';
  let i: number = 0;
  while (i < line.length) {
    if (inComment) {
      const end: number = line.indexOf('*/', i);
      if (end === -1) {
        return { code: out, inComment: true };
      }
      inComment = false;
      i = end + 2;
    } else {
      const start: number = line.indexOf('/*', i);
      if (start === -1) {
        out += line.slice(i);
        break;
      }
      out += line.slice(i, start);
      inComment = true;
      i = start + 2;
    }
  }
  return { code: out, inComment };
}

/**
 * Extrait l'ensemble des tokens `--cdk-*` déclarés dans `tokens.css`.
 */
export function loadDefinedCdkTokens(projectRoot: string): ReadonlySet<string> {
  const tokenPath: string = path.join(projectRoot, TOKENS_REL_PATH);
  // lint:allow(prefer-readonly) -- Set local retourné en ReadonlySet
  const defined: Set<string> = new Set<string>();
  if (!existsSync(tokenPath)) {
    return defined;
  }
  const content: string = readFileSync(tokenPath, 'utf8');
  let match: RegExpExecArray | null;
  DEFINED_TOKEN_REGEX.lastIndex = 0;
  while ((match = DEFINED_TOKEN_REGEX.exec(content)) !== null) {
    defined.add(match[1]);
  }
  return defined;
}

function ruleAppliesToFile(
  rule: LoadedRule,
  relPath: string,
  isLibraryRepo: boolean,
): boolean {
  if (!rule.enabled) {
    return false;
  }
  if (rule.target_scope === 'library' && !isLibraryRepo) {
    return false;
  }
  if (rule.target_scope === 'consumer' && isLibraryRepo) {
    return false;
  }
  if (rule.skip_tests && isTestFile(relPath)) {
    return false;
  }
  if (rule.file_extensions.length > 0) {
    const ext: string = path.extname(relPath).toLowerCase();
    if (!rule.file_extensions.map((e: string): string => e.toLowerCase()).includes(ext)) {
      return false;
    }
  }
  if (
    rule.include_paths.length > 0 &&
    !rule.include_paths.some((pat: string): boolean => matchesPathPattern(relPath, pat))
  ) {
    return false;
  }
  if (rule.exclude_paths.some((pat: string): boolean => matchesPathPattern(relPath, pat))) {
    return false;
  }
  if (rule.allow_files.some((pat: string): boolean => matchesPathPattern(relPath, pat))) {
    return false;
  }
  return true;
}

function ruleAppliesToDir(
  rule: LoadedRule,
  relDir: string,
  isLibraryRepo: boolean,
): boolean {
  if (!rule.enabled) {
    return false;
  }
  if (rule.target_scope === 'library' && !isLibraryRepo) {
    return false;
  }
  if (rule.target_scope === 'consumer' && isLibraryRepo) {
    return false;
  }
  const normalized: string = relDir.endsWith('/') ? relDir : `${relDir}/`;
  if (
    rule.include_paths.length > 0 &&
    !rule.include_paths.some((pat: string): boolean => matchesPathPattern(normalized, pat))
  ) {
    return false;
  }
  if (rule.exclude_paths.some((pat: string): boolean => matchesPathPattern(normalized, pat))) {
    return false;
  }
  if (rule.allow_files.some((pat: string): boolean => matchesPathPattern(normalized, pat))) {
    return false;
  }
  return true;
}

function evalCssHardcodedColor(
  rule: LoadedRule,
  relPath: string,
  lines: readonly string[],
  emit: FindingEmitter,
): void {
  let inComment: boolean = false;
  for (let i: number = 0; i < lines.length; i++) {
    const stripped: { readonly code: string; readonly inComment: boolean } = stripCssComments(
      lines[i],
      inComment,
    );
    inComment = stripped.inComment;
    const code: string = stripped.code;
    if (!code.trim() || !code.includes(':')) continue;
    if (CSS_COLOR_REGEX.test(code)) {
      if (rule.allow_patterns.some((p: string): boolean => code.includes(p))) continue;
      if (isSuppressedInline(lines, i, rule.id)) continue;
      emit({
        file: relPath,
        line: i + 1,
        ruleId: rule.id,
        severity: rule.severity,
        message: rule.message,
      });
    }
  }
}

function evalCssHardcodedPx(
  rule: LoadedRule,
  relPath: string,
  lines: readonly string[],
  emit: FindingEmitter,
): void {
  let inComment: boolean = false;
  for (let i: number = 0; i < lines.length; i++) {
    const stripped: { readonly code: string; readonly inComment: boolean } = stripCssComments(
      lines[i],
      inComment,
    );
    inComment = stripped.inComment;
    const code: string = stripped.code;
    const propMatch: RegExpMatchArray | null = code.match(CSS_PX_PROPS_REGEX);
    if (!propMatch) continue;
    const valuePart: string = propMatch[2];
    if (!/\b\d+(?:\.\d+)?px\b/i.test(valuePart)) continue;
    if (rule.allow_patterns.some((p: string): boolean => valuePart.includes(p))) continue;
    if (isSuppressedInline(lines, i, rule.id)) continue;
    emit({
      file: relPath,
      line: i + 1,
      ruleId: rule.id,
      severity: rule.severity,
      message: `${rule.message} (${propMatch[1]}: ${valuePart.trim()})`,
    });
  }
}

function evalCssUnknownToken(
  rule: LoadedRule,
  relPath: string,
  lines: readonly string[],
  definedTokens: ReadonlySet<string>,
  emit: FindingEmitter,
): void {
  if (definedTokens.size === 0 || relPath.endsWith('styles/tokens.css')) {
    return;
  }
  for (let i: number = 0; i < lines.length; i++) {
    const line: string = lines[i];
    VAR_CDK_TOKEN_REGEX.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = VAR_CDK_TOKEN_REGEX.exec(line)) !== null) {
      const token: string = match[1];
      if (!definedTokens.has(token) && !isSuppressedInline(lines, i, rule.id)) {
        emit({
          file: relPath,
          line: i + 1,
          ruleId: rule.id,
          severity: rule.severity,
          message: `${rule.message} (${token})`,
        });
      }
    }
  }
}

function evalTextMatch(
  rule: LoadedRule,
  relPath: string,
  lines: readonly string[],
  emit: FindingEmitter,
): void {
  for (let i: number = 0; i < lines.length; i++) {
    const line: string = lines[i];
    if (rule.patterns.some((p: string): boolean => line.includes(p))) {
      if (rule.allow_patterns.some((ap: string): boolean => line.includes(ap))) continue;
      if (isSuppressedInline(lines, i, rule.id)) continue;
      emit({
        file: relPath,
        line: i + 1,
        ruleId: rule.id,
        severity: rule.severity,
        message: rule.message,
      });
    }
  }
}

function evalRegexMatch(
  rule: LoadedRule,
  relPath: string,
  lines: readonly string[],
  emit: FindingEmitter,
): void {
  const regexes: readonly RegExp[] = rule.patterns.map((p: string): RegExp => new RegExp(p, rule.flags ?? ''));
  for (let i: number = 0; i < lines.length; i++) {
    const line: string = lines[i];
    if (regexes.some((rx: RegExp): boolean => rx.test(line))) {
      if (rule.allow_patterns.some((ap: string): boolean => line.includes(ap))) continue;
      if (isSuppressedInline(lines, i, rule.id)) continue;
      emit({
        file: relPath,
        line: i + 1,
        ruleId: rule.id,
        severity: rule.severity,
        message: rule.message,
      });
    }
  }
}

function evalHtmlA11y(
  rule: LoadedRule,
  relPath: string,
  content: string,
  lines: readonly string[],
  emit: FindingEmitter,
): void {
  const tagRegex: RegExp =
    rule.check === 'button_type'
      ? /<button\b([^>]*)>/gi
      : /<[^>]*\brole\s*=\s*["']dialog["']([^>]*)>/gi;

  let match: RegExpExecArray | null;
  while ((match = tagRegex.exec(content)) !== null) {
    const fullTag: string = match[0];
    const lineIdx: number = content.slice(0, match.index).split(/\r?\n/).length - 1;
    if (isSuppressedInline(lines, lineIdx, rule.id)) continue;

    switch (rule.check) {
      case 'button_type': {
        const hasType: boolean = /(?:^|\s)(?:type|\[attr\.type\]|\[type\])\s*=/.test(fullTag);
        if (!hasType) {
          emit({
            file: relPath,
            line: lineIdx + 1,
            ruleId: rule.id,
            severity: rule.severity,
            message: rule.message,
          });
        }
        break;
      }
      case 'dialog_aria_modal': {
        const hasAriaModal: boolean = /(?:^|\s)(?:aria-modal\s*=\s*["']true["']|\[attr\.aria-modal\])/.test(fullTag);
        if (!hasAriaModal) {
          emit({
            file: relPath,
            line: lineIdx + 1,
            ruleId: rule.id,
            severity: rule.severity,
            message: rule.message,
          });
        }
        break;
      }
      default:
        break;
    }
  }
}

function evalHtmlLegacyForms(
  rule: LoadedRule,
  relPath: string,
  lines: readonly string[],
  emit: FindingEmitter,
): void {
  for (let i: number = 0; i < lines.length; i++) {
    const line: string = lines[i];
    if (LEGACY_FORM_TEMPLATE_REGEX.test(line) && !isSuppressedInline(lines, i, rule.id)) {
      emit({
        file: relPath,
        line: i + 1,
        ruleId: rule.id,
        severity: rule.severity,
        message: rule.message,
      });
    }
  }
}

function hasDecoratorNamed(node: ts.Node, names: readonly string[]): ts.Decorator | undefined {
  if (!ts.canHaveDecorators(node)) {
    return undefined;
  }
  const decorators: readonly ts.Decorator[] | undefined = ts.getDecorators(node);
  if (!decorators) {
    return undefined;
  }
  for (const dec of decorators) {
    const expr: ts.Expression = dec.expression;
    const idName: string = ts.isCallExpression(expr)
      ? ts.isIdentifier(expr.expression)
        ? expr.expression.text
        : ''
      : ts.isIdentifier(expr)
        ? expr.text
        : '';
    if (names.includes(idName)) {
      return dec;
    }
  }
  return undefined;
}

function getPropertyInitializer(
  obj: ts.ObjectLiteralExpression,
  propName: string,
): ts.Expression | undefined {
  for (const prop of obj.properties) {
    if (ts.isPropertyAssignment(prop)) {
      const name: string = ts.isIdentifier(prop.name)
        ? prop.name.text
        : ts.isStringLiteral(prop.name)
          ? prop.name.text
          : '';
      if (name === propName) {
        return prop.initializer;
      }
    }
  }
  return undefined;
}

function hasJsDocBeforeClass(content: string, node: ts.ClassDeclaration): boolean {
  const leadingRanges: readonly ts.CommentRange[] = ts.getLeadingCommentRanges(content, node.getFullStart()) ?? [];
  return leadingRanges.some((range: ts.CommentRange): boolean => {
    const txt: string = content.slice(range.pos, range.end);
    return txt.startsWith('/**');
  });
}

function isReassignedInScope(scope: ts.Node, identifierName: string, declNode: ts.VariableDeclaration): boolean {
  let reassigned: boolean = false;
  const check: (node: ts.Node) => void = (node: ts.Node): void => {
    if (reassigned || node === declNode) {
      return;
    }
    if (ts.isBinaryExpression(node)) {
      const op: ts.SyntaxKind = node.operatorToken.kind;
      const isAssignOp: boolean =
        op === ts.SyntaxKind.EqualsToken ||
        op === ts.SyntaxKind.PlusEqualsToken ||
        op === ts.SyntaxKind.MinusEqualsToken ||
        op === ts.SyntaxKind.AsteriskEqualsToken ||
        op === ts.SyntaxKind.SlashEqualsToken ||
        op === ts.SyntaxKind.PercentEqualsToken ||
        op === ts.SyntaxKind.AsteriskAsteriskEqualsToken ||
        op === ts.SyntaxKind.AmpersandEqualsToken ||
        op === ts.SyntaxKind.BarEqualsToken ||
        op === ts.SyntaxKind.CaretEqualsToken ||
        op === ts.SyntaxKind.BarBarEqualsToken ||
        op === ts.SyntaxKind.AmpersandAmpersandEqualsToken ||
        op === ts.SyntaxKind.QuestionQuestionEqualsToken;
      if (isAssignOp && ts.isIdentifier(node.left) && node.left.text === identifierName) {
        reassigned = true;
        return;
      }
    } else if (
      (ts.isPrefixUnaryExpression(node) || ts.isPostfixUnaryExpression(node)) &&
      (node.operator === ts.SyntaxKind.PlusPlusToken || node.operator === ts.SyntaxKind.MinusMinusToken) &&
      ts.isIdentifier(node.operand) &&
      node.operand.text === identifierName
    ) {
      reassigned = true;
      return;
    }
    ts.forEachChild(node, check);
  };
  ts.forEachChild(scope, check);
  return reassigned;
}

function findEnclosingScope(varDeclList: ts.VariableDeclarationList): ts.Node {
  let current: ts.Node = varDeclList.parent;
  while (current.parent) {
    if (
      ts.isBlock(current) ||
      ts.isSourceFile(current) ||
      ts.isModuleBlock(current) ||
      ts.isCaseClause(current) ||
      ts.isDefaultClause(current)
    ) {
      return current;
    }
    current = current.parent;
  }
  return current;
}

function collectKnownTypeNames(sf: ts.SourceFile): ReadonlySet<string> {
  // lint:allow(prefer-readonly) -- Set local retourné en ReadonlySet
  const names: Set<string> = new Set<string>();
  const visit: (node: ts.Node) => void = (node: ts.Node): void => {
    if (
      (ts.isInterfaceDeclaration(node) ||
        ts.isTypeAliasDeclaration(node) ||
        ts.isClassDeclaration(node)) &&
      node.name
    ) {
      names.add(node.name.text);
    } else if (ts.isImportDeclaration(node) && node.importClause) {
      if (node.importClause.name) {
        names.add(node.importClause.name.text);
      }
      const bindings: ts.NamedImportBindings | undefined = node.importClause.namedBindings;
      if (bindings && ts.isNamedImports(bindings)) {
        for (const el of bindings.elements) {
          names.add(el.name.text);
        }
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(sf);
  return names;
}

function isInlineCallbackParam(param: ts.ParameterDeclaration): boolean {
  const parent: ts.Node = param.parent;
  if (!ts.isArrowFunction(parent) && !ts.isFunctionExpression(parent)) {
    return false;
  }
  const grandParent: ts.Node | undefined = parent.parent;
  return Boolean(
    grandParent &&
    ts.isCallExpression(grandParent) &&
    grandParent.arguments.includes(parent),
  );
}

function isInsideEffectWritingSignal(callback: ts.Expression): boolean {
  let writesSignal: boolean = false;
  const walk: (node: ts.Node) => void = (node: ts.Node): void => {
    if (writesSignal) {
      return;
    }
    if (
      ts.isCallExpression(node) &&
      ts.isPropertyAccessExpression(node.expression) &&
      (node.expression.name.text === 'set' || node.expression.name.text === 'update')
    ) {
      writesSignal = true;
      return;
    }
    ts.forEachChild(node, walk);
  };
  walk(callback);
  return writesSignal;
}

function evalComponentFiles(
  rule: LoadedRule,
  projectRoot: string,
  relPath: string,
  lines: readonly string[],
  arg0: ts.ObjectLiteralExpression,
  lineNum: number,
  sf: ts.SourceFile,
  emit: FindingEmitter,
): void {
  if (isSuppressedInline(lines, lineNum - 1, rule.id)) {
    return;
  }

  const absDir: string = path.dirname(path.join(projectRoot, relPath));
  const fileName: string = path.basename(relPath);
  const dirName: string = path.basename(absDir);
  // lint:allow(prefer-readonly) -- accumulateur local de messages
  const issues: string[] = [];

  const isComponentSuffix: boolean = fileName.endsWith('.component.ts');
  const baseName: string = isComponentSuffix
    ? fileName.slice(0, -'.component.ts'.length)
    : fileName.slice(0, -'.ts'.length);

  if (!isComponentSuffix) {
    issues.push('le fichier doit se terminer par ".component.ts"');
  } else {
    const siblingComponents: readonly string[] = readdirSync(absDir).filter((f: string): boolean =>
      f.endsWith('.component.ts'),
    );
    if (siblingComponents.length > 1) {
      issues.push(`un seul composant par dossier attendu (${siblingComponents.length} trouvés)`);
    }
    const baseWithoutPrefix: string = baseName.replace(/^cdk-/, '');
    if (dirName !== baseName && dirName !== baseWithoutPrefix) {
      issues.push(`le dossier "${dirName}" ne correspond pas au composant "${baseName}"`);
    }
  }

  const templateInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'template');
  const templateUrlInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'templateUrl');
  if (templateInit) {
    issues.push('template inline interdit : utilisez templateUrl vers un fichier .html externe');
  } else if (!templateUrlInit) {
    issues.push('templateUrl manquant');
  } else if (ts.isStringLiteral(templateUrlInit)) {
    const tplRel: string = templateUrlInit.text;
    const tplAbs: string = path.resolve(absDir, tplRel);
    const expectedTpl: string = `./${baseName}.component.html`;
    if (path.dirname(tplAbs) !== absDir || path.extname(tplAbs).toLowerCase() !== '.html') {
      issues.push(`templateUrl doit pointer vers un .html du même dossier (${tplRel})`);
    } else if (isComponentSuffix && tplRel !== expectedTpl && tplRel !== `${baseName}.component.html`) {
      issues.push(`templateUrl devrait être nommé "${expectedTpl}" (trouvé "${tplRel}")`);
    }
    if (!existsSync(tplAbs)) {
      issues.push(`fichier templateUrl introuvable (${tplRel})`);
    }
  }

  const stylesInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'styles');
  const styleUrlInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'styleUrl');
  const styleUrlsInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'styleUrls');
  if (stylesInit) {
    issues.push('styles inline interdit : utilisez styleUrl/styleUrls vers un fichier .css/.scss externe');
  } else if (!styleUrlInit && !styleUrlsInit) {
    issues.push('styleUrl ou styleUrls manquant');
  } else {
    // lint:allow(prefer-readonly) -- accumulateur local des littéraux styleUrl(s)
    const styleLiterals: string[] = [];
    if (styleUrlInit && ts.isStringLiteral(styleUrlInit)) {
      styleLiterals.push(styleUrlInit.text);
    } else if (styleUrlsInit && ts.isArrayLiteralExpression(styleUrlsInit)) {
      for (const el of styleUrlsInit.elements) {
        if (ts.isStringLiteral(el)) {
          styleLiterals.push(el.text);
        }
      }
    }
    if (styleLiterals.length === 0) {
      issues.push('styleUrl/styleUrls doit contenir une chaîne littérale (.css/.scss)');
    }
    for (const styleRel of styleLiterals) {
      const styleAbs: string = path.resolve(absDir, styleRel);
      const ext: string = path.extname(styleAbs).toLowerCase();
      if (path.dirname(styleAbs) !== absDir || (ext !== '.css' && ext !== '.scss')) {
        issues.push(`le style doit pointer vers un .css/.scss du même dossier (${styleRel})`);
      } else if (
        isComponentSuffix &&
        styleLiterals.length === 1 &&
        styleRel !== `./${baseName}.component${ext}` &&
        styleRel !== `${baseName}.component${ext}`
      ) {
        issues.push(`le fichier de style devrait être nommé "./${baseName}.component${ext}" (trouvé "${styleRel}")`);
      }
      if (!existsSync(styleAbs)) {
        issues.push(`fichier de style introuvable (${styleRel})`);
      }
    }
  }

  if (issues.length > 0) {
    emit({
      file: relPath,
      line: lineNum,
      ruleId: rule.id,
      severity: rule.severity,
      message: `${rule.message} [${issues.join(' ; ')}]`,
    });
  }
  void sf;
}

function collectExtendedClassNames(projectRoot: string, tsFiles: readonly string[]): ReadonlySet<string> {
  // lint:allow(prefer-readonly) -- Set local retourné en ReadonlySet
  const extended: Set<string> = new Set<string>();
  for (const fullPath of tsFiles) {
    const content: string = readFileSync(fullPath, 'utf8');
    if (!content.includes('extends')) {
      continue;
    }
    const sf: ts.SourceFile = ts.createSourceFile(fullPath, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    const visit: (node: ts.Node) => void = (node: ts.Node): void => {
      if (ts.isClassDeclaration(node) && node.heritageClauses) {
        for (const clause of node.heritageClauses) {
          if (clause.token !== ts.SyntaxKind.ExtendsKeyword) continue;
          for (const typeExpr of clause.types) {
            const expr: ts.Expression = typeExpr.expression;
            if (ts.isIdentifier(expr)) {
              extended.add(expr.text);
            } else {
              extended.add(expr.getText(sf));
            }
          }
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(sf);
  }
  void projectRoot;
  return extended;
}

function evalTsRules(
  rules: readonly LoadedRule[],
  projectRoot: string,
  relPath: string,
  content: string,
  lines: readonly string[],
  extendedClassNames: ReadonlySet<string>,
  emit: FindingEmitter,
): void {
  const sf: ts.SourceFile = ts.createSourceFile(relPath, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);

  const importRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_import_forbid');
  const decoratorRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_decorator_forbid');
  const callRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_call_forbid');
  const compMetaRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_component_meta');
  const compFileRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_component_files');
  const jsdocRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_jsdoc_require');
  const noAnyRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_no_any');
  const explicitTypeRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_explicit_types');
  const visibilityRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_member_visibility');
  const indexedRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_prefer_indexed_access');
  const readonlyRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_prefer_readonly');
  const legacyFormsRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_forbid_legacy_forms');
  const directAngularPipesRules: readonly LoadedRule[] = rules.filter(
    (r: LoadedRule): boolean => r.kind === 'ts_forbid_direct_angular_pipes',
  );
  const signalRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_prefer_signals');
  const effectRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_no_effect_for_derived_state');
  const preferSwitchRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean => r.kind === 'ts_prefer_switch');

  const getStrictEqSubject: (expr: ts.Expression | undefined) => string | null = (
    expr: ts.Expression | undefined,
  ): string | null => {
    if (!expr) {
      return null;
    }
    const unwrapped: ts.Expression = ts.isParenthesizedExpression(expr)
      ? expr.expression
      : expr;
    if (
      ts.isBinaryExpression(unwrapped) &&
      unwrapped.operatorToken.kind === ts.SyntaxKind.EqualsEqualsEqualsToken
    ) {
      if (ts.isStringLiteral(unwrapped.right) || ts.isNumericLiteral(unwrapped.right)) {
        return unwrapped.left.getText(sf).trim();
      }
      if (ts.isStringLiteral(unwrapped.left) || ts.isNumericLiteral(unwrapped.left)) {
        return unwrapped.right.getText(sf).trim();
      }
    }
    return null;
  };

  const knownTypeNames: ReadonlySet<string> = indexedRules.length > 0 ? collectKnownTypeNames(sf) : new Set<string>();

  const pushFinding: (rule: LoadedRule, pos: number, suffix?: string) => void = (rule: LoadedRule, pos: number, suffix?: string): void => {
    const lineNum: number = getLineNumber(sf, pos);
    if (isSuppressedInline(lines, lineNum - 1, rule.id)) {
      return;
    }
    emit({
      file: relPath,
      line: lineNum,
      ruleId: rule.id,
      severity: rule.severity,
      message: suffix ? `${rule.message} ${suffix}` : rule.message,
    });
  };

  const checkIndexedAccess: (
    name: string,
    typeNode: ts.TypeNode | undefined,
    pos: number,
    isParam: boolean,
    checkLiteralUnion: boolean,
  ) => void = (
    name: string,
    typeNode: ts.TypeNode | undefined,
    pos: number,
    isParam: boolean,
    checkLiteralUnion: boolean,
  ): void => {
      if (!typeNode || ts.isIndexedAccessTypeNode(typeNode)) {
        return;
      }
      if (typeNode.kind === ts.SyntaxKind.StringKeyword || typeNode.kind === ts.SyntaxKind.NumberKeyword) {
        const idMatch: RegExpMatchArray | null = name.match(/^([a-z][a-zA-Z0-9]*)Id$/);
        if (idMatch) {
          const entityRaw: string = idMatch[1];
          const entity: string = entityRaw.charAt(0).toUpperCase() + entityRaw.slice(1);
          const target: string = knownTypeNames.has(entity) ? `${entity}['id']` : `${entity}['id']`;
          for (const rule of indexedRules) {
            pushFinding(rule, pos, `(${name}: préférez ${target})`);
          }
        } else if (isParam && name === 'id') {
          for (const rule of indexedRules) {
            pushFinding(rule, pos, `(id: préférez un type indexé ex. Entity['id'])`);
          }
        }
        return;
      }
      if (checkLiteralUnion && ts.isUnionTypeNode(typeNode)) {
        const literalMembers: number = typeNode.types.filter((t: ts.TypeNode): boolean =>
          ts.isLiteralTypeNode(t),
        ).length;
        if (literalMembers >= 2) {
          for (const rule of indexedRules) {
            pushFinding(rule, pos, `(${name}: extrayez l'union littérale en type nommé ou indexé Config['prop'])`);
          }
        }
      }
    };

  const visit: (node: ts.Node) => void = (node: ts.Node): void => {
    // 1. Interdiction de `any`
    if (noAnyRules.length > 0 && node.kind === ts.SyntaxKind.AnyKeyword) {
      for (const rule of noAnyRules) {
        pushFinding(rule, node.getStart(sf));
      }
    }

    // 2. Imports interdits / legacy forms / BehaviorSubject
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const spec: string = node.moduleSpecifier.text;
      for (const rule of importRules) {
        if (rule.imports.some((imp: string): boolean => spec === imp || spec.startsWith(`${imp}/`))) {
          pushFinding(rule, node.getStart(sf), `(${spec})`);
        }
      }

      if (
        legacyFormsRules.length > 0 &&
        spec === '@angular/forms' &&
        node.importClause?.namedBindings &&
        ts.isNamedImports(node.importClause.namedBindings)
      ) {
        for (const el of node.importClause.namedBindings.elements) {
          const importedName: string = (el.propertyName ?? el.name).text;
          if (LEGACY_FORM_IMPORTS.has(importedName)) {
            for (const rule of legacyFormsRules) {
              pushFinding(rule, el.getStart(sf), `(${importedName} depuis @angular/forms)`);
            }
          }
        }
      }

      if (
        legacyFormsRules.length > 0 &&
        spec === '@angular/forms/signals' &&
        relPath !== VALIDATORS_WRAPPER_REL_PATH &&
        node.importClause?.namedBindings &&
        ts.isNamedImports(node.importClause.namedBindings)
      ) {
        for (const el of node.importClause.namedBindings.elements) {
          const importedName: string = (el.propertyName ?? el.name).text;
          if (SIGNAL_FORM_VALIDATOR_IMPORTS.has(importedName)) {
            for (const rule of legacyFormsRules) {
              pushFinding(
                rule,
                el.getStart(sf),
                `(${importedName} doit être importé via Validators de @cdk/core)`,
              );
            }
          }
        }
      }

      if (
        directAngularPipesRules.length > 0 &&
        spec === '@angular/common' &&
        relPath !== PIPES_WRAPPER_REL_PATH &&
        node.importClause?.namedBindings &&
        ts.isNamedImports(node.importClause.namedBindings)
      ) {
        for (const el of node.importClause.namedBindings.elements) {
          const importedName: string = (el.propertyName ?? el.name).text;
          if (ANGULAR_PIPE_IMPORTS.has(importedName)) {
            for (const rule of directAngularPipesRules) {
              pushFinding(
                rule,
                el.getStart(sf),
                `(${importedName} doit être importé depuis @cdk/core)`,
              );
            }
          }
        }
      }

      if (
        signalRules.length > 0 &&
        node.importClause?.namedBindings &&
        ts.isNamedImports(node.importClause.namedBindings)
      ) {
        for (const el of node.importClause.namedBindings.elements) {
          const importedName: string = (el.propertyName ?? el.name).text;
          if (LEGACY_SIGNAL_SUBJECTS.has(importedName)) {
            for (const rule of signalRules) {
              pushFinding(rule, el.getStart(sf), `(${importedName} → utilisez signal()/computed())`);
            }
          }
        }
      }
    }

    // 3. Décorateurs interdits (@Input, @Output, @ViewChild, ...)
    if (ts.canHaveDecorators(node)) {
      for (const rule of decoratorRules) {
        const dec: ts.Decorator | undefined = hasDecoratorNamed(node, rule.decorators);
        if (dec) {
          pushFinding(rule, dec.getStart(sf));
        }
      }
      if (signalRules.length > 0) {
        const queryDec: ts.Decorator | undefined = hasDecoratorNamed(node, LEGACY_QUERY_DECORATORS);
        if (queryDec) {
          for (const rule of signalRules) {
            pushFinding(rule, queryDec.getStart(sf), '(décorateur query legacy → utilisez viewChild()/contentChild())');
          }
        }
      }
    }

    // 4. Appels interdits & effect() vs computed()
    if (ts.isCallExpression(node)) {
      if (callRules.length > 0) {
        const exprText: string = node.expression.getText(sf);
        for (const rule of callRules) {
          const matched: boolean = rule.calls.some(
            (c: string): boolean => exprText === c || exprText.endsWith(`.${c}`),
          );
          if (matched) {
            pushFinding(rule, node.getStart(sf), `(${exprText})`);
          }
        }
      }

      if (
        effectRules.length > 0 &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === 'effect' &&
        node.arguments.length > 0
      ) {
        const callback: ts.Expression = node.arguments[0];
        const writesSignal: boolean = isInsideEffectWritingSignal(callback);
        for (const rule of effectRules) {
          pushFinding(
            rule,
            node.getStart(sf),
            writesSignal
              ? '(effect() appelle .set()/.update() : utilisez computed() ou linkedSignal())'
              : '(vérifiez que computed()/linkedSignal() ne convient pas ; sinon // lint:allow(prefer-computed-over-effect))',
          );
        }
      }
    }

    // 5. `new FormControl()` / `new BehaviorSubject()`
    if (ts.isNewExpression(node) && ts.isIdentifier(node.expression)) {
      const ctorName: string = node.expression.text;
      if (legacyFormsRules.length > 0 && LEGACY_FORM_CTORS.has(ctorName)) {
        for (const rule of legacyFormsRules) {
          pushFinding(rule, node.getStart(sf), `(new ${ctorName}())`);
        }
      }
      if (signalRules.length > 0 && LEGACY_SIGNAL_SUBJECTS.has(ctorName)) {
        for (const rule of signalRules) {
          pushFinding(rule, node.getStart(sf), `(new ${ctorName}() → utilisez signal())`);
        }
      }
    }

    // 6. Variables `var` / `let` non réassigné + typage explicite
    if (ts.isVariableDeclarationList(node)) {
      const isConst: boolean = (node.flags & ts.NodeFlags.Const) !== 0;
      const isLet: boolean = (node.flags & ts.NodeFlags.Let) !== 0;
      const isVar: boolean = !isConst && !isLet;

      if (readonlyRules.length > 0) {
        if (isVar) {
          for (const rule of readonlyRules) {
            pushFinding(rule, node.getStart(sf), '(var interdit : utilisez const)');
          }
        } else if (isLet && !ts.isForStatement(node.parent)) {
          const scope: ts.Node = findEnclosingScope(node);
          for (const decl of node.declarations) {
            if (ts.isIdentifier(decl.name) && !isReassignedInScope(scope, decl.name.text, decl)) {
              for (const rule of readonlyRules) {
                pushFinding(rule, decl.getStart(sf), `(let "${decl.name.text}" jamais réassigné : utilisez const)`);
              }
            }
          }
        }
      }
    }

    if (explicitTypeRules.length > 0 && ts.isVariableDeclaration(node)) {
      const parentList: ts.Node = node.parent;
      const grandParent: ts.Node | undefined = parentList.parent;
      const isForIterVar: boolean = Boolean(
        grandParent && (ts.isForOfStatement(grandParent) || ts.isForInStatement(grandParent)),
      );
      if (node.initializer && ts.isIdentifier(node.name) && !isForIterVar && !node.type) {
        for (const rule of explicitTypeRules) {
          pushFinding(rule, node.name.getStart(sf), `(variable "${node.name.text}" sans type explicite)`);
        }
      }
    }

    // 7. Signatures d'interfaces / types littéraux : readonly & types indexés
    if (ts.isPropertySignature(node)) {
      if (readonlyRules.length > 0 && !hasModifier(node, ts.SyntaxKind.ReadonlyKeyword)) {
        const propName: string = node.name.getText(sf);
        for (const rule of readonlyRules) {
          pushFinding(rule, node.name.getStart(sf), `(propriété "${propName}" sans readonly)`);
        }
      }
      if (indexedRules.length > 0) {
        checkIndexedAccess(node.name.getText(sf), node.type, node.name.getStart(sf), false, false);
      }
    }

    // 8. Types collections mutables (T[], Array<T>, Map, Set, Record)
    if (readonlyRules.length > 0) {
      if (ts.isArrayTypeNode(node)) {
        const isReadonlyWrapped: boolean =
          ts.isTypeOperatorNode(node.parent) && node.parent.operator === ts.SyntaxKind.ReadonlyKeyword;
        if (!isReadonlyWrapped) {
          for (const rule of readonlyRules) {
            pushFinding(rule, node.getStart(sf), `(utilisez "readonly ${node.elementType.getText(sf)}[]" ou ReadonlyArray)`);
          }
        }
      } else if (ts.isTypeReferenceNode(node) && ts.isIdentifier(node.typeName)) {
        const refName: string = node.typeName.text;
        if (refName === 'Array' || refName === 'Map' || refName === 'Set') {
          for (const rule of readonlyRules) {
            pushFinding(rule, node.getStart(sf), `(${refName} mutable : utilisez Readonly${refName})`);
          }
        } else if (refName === 'Record') {
          const isReadonlyWrapped: boolean =
            ts.isTypeReferenceNode(node.parent) &&
            ts.isIdentifier(node.parent.typeName) &&
            node.parent.typeName.text === 'Readonly';
          if (!isReadonlyWrapped) {
            for (const rule of readonlyRules) {
              pushFinding(rule, node.getStart(sf), '(Record mutable : utilisez Readonly<Record<...>>)');
            }
          }
        }
      }
    }

    // 9. Fonctions & accesseurs : type de retour explicite
    if (explicitTypeRules.length > 0) {
      if (
        (ts.isMethodDeclaration(node) ||
          ts.isFunctionDeclaration(node) ||
          ts.isGetAccessorDeclaration(node)) &&
        !node.type
      ) {
        const nameText: string = node.name?.getText(sf) ?? 'fonction';
        for (const rule of explicitTypeRules) {
          pushFinding(rule, node.name?.getStart(sf) ?? node.getStart(sf), `(type de retour manquant sur "${nameText}")`);
        }
      }
    }

    // 10. Paramètres : type explicite & types indexés
    if (ts.isParameter(node)) {
      const paramName: string = node.name.getText(sf);
      if (
        explicitTypeRules.length > 0 &&
        !node.type &&
        paramName !== 'this' &&
        !isInlineCallbackParam(node)
      ) {
        for (const rule of explicitTypeRules) {
          pushFinding(rule, node.name.getStart(sf), `(paramètre "${paramName}" sans type explicite)`);
        }
      }
      if (indexedRules.length > 0) {
        checkIndexedAccess(paramName, node.type, node.name.getStart(sf), true, true);
      }
    }

    // 11. Classes Angular, visibilité, readonly, types explicites, template/style externes
    if (ts.isClassDeclaration(node)) {
      const compDec: ts.Decorator | undefined = hasDecoratorNamed(node, ['Component']);
      if (compDec && ts.isCallExpression(compDec.expression)) {
        const arg0: ts.Expression | undefined = compDec.expression.arguments[0];
        if (arg0 && ts.isObjectLiteralExpression(arg0)) {
          const lineNum: number = getLineNumber(sf, compDec.getStart(sf));
          if (compMetaRules.length > 0) {
            for (const rule of compMetaRules) {
              if (isSuppressedInline(lines, lineNum - 1, rule.id)) continue;
              // lint:allow(prefer-readonly) -- accumulateur local de diagnostics
              const issues: string[] = [];

              if (rule.require_props.includes('standalone')) {
                const standaloneInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'standalone');
                if (!standaloneInit || standaloneInit.kind !== ts.SyntaxKind.TrueKeyword) {
                  issues.push('standalone: true manquant');
                }
              }
              if (rule.require_props.includes('onpush')) {
                const cdInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'changeDetection');
                if (!cdInit || !cdInit.getText(sf).includes('OnPush')) {
                  issues.push('ChangeDetectionStrategy.OnPush manquant');
                }
              }
              if (rule.selector_prefix) {
                const selInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'selector');
                if (!selInit || !ts.isStringLiteral(selInit) || !selInit.text.startsWith(rule.selector_prefix)) {
                  issues.push(`selector doit commencer par "${rule.selector_prefix}"`);
                }
              }

              if (issues.length > 0) {
                emit({
                  file: relPath,
                  line: lineNum,
                  ruleId: rule.id,
                  severity: rule.severity,
                  message: `${rule.message} [${issues.join(', ')}]`,
                });
              }
            }
          }

          if (compFileRules.length > 0) {
            for (const rule of compFileRules) {
              evalComponentFiles(rule, projectRoot, relPath, lines, arg0, lineNum, sf, emit);
            }
          }

          if (legacyFormsRules.length > 0) {
            const importsInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'imports');
            if (importsInit && ts.isArrayLiteralExpression(importsInit)) {
              for (const el of importsInit.elements) {
                if (ts.isIdentifier(el) && LEGACY_FORM_IMPORTS.has(el.text)) {
                  for (const rule of legacyFormsRules) {
                    pushFinding(rule, el.getStart(sf), `(${el.text} dans imports)`);
                  }
                }
              }
            }
            const tplInit: ts.Expression | undefined = getPropertyInitializer(arg0, 'template');
            if (
              tplInit &&
              (ts.isStringLiteral(tplInit) || ts.isNoSubstitutionTemplateLiteral(tplInit)) &&
              (LEGACY_FORM_TEMPLATE_REGEX.test(tplInit.text) || INLINE_TWO_WAY_BINDING_REGEX.test(tplInit.text))
            ) {
              for (const rule of legacyFormsRules) {
                pushFinding(
                  rule,
                  tplInit.getStart(sf),
                  LEGACY_FORM_TEMPLATE_REGEX.test(tplInit.text)
                    ? '(directive legacy dans template inline)'
                    : '(liaison bidirectionnelle [(...)] interdite dans template inline)',
                );
              }
            }
          }
        }
      }

      if (jsdocRules.length > 0) {
        const isExported: boolean = hasModifier(node, ts.SyntaxKind.ExportKeyword);
        const ngDec: ts.Decorator | undefined = hasDecoratorNamed(node, ['Component', 'Injectable', 'Pipe', 'Directive']);
        if (isExported && ngDec && !hasJsDocBeforeClass(content, node)) {
          for (const rule of jsdocRules) {
            pushFinding(rule, node.name?.getStart(sf) ?? node.getStart(sf), `(${node.name?.text ?? 'classe'})`);
          }
        }
      }

      const hasAbstract: boolean = hasModifier(node, ts.SyntaxKind.AbstractKeyword);
      const hasExtends: boolean = Boolean(
        node.heritageClauses?.some((hc: ts.HeritageClause): boolean => hc.token === ts.SyntaxKind.ExtendsKeyword),
      );
      const isExtended: boolean = Boolean(node.name && extendedClassNames.has(node.name.text));
      const isInheritanceClass: boolean = hasAbstract || hasExtends || isExtended;

      for (const member of node.members) {
        if (ts.isConstructorDeclaration(member)) {
          for (const param of member.parameters) {
            const hasPublic: boolean = hasModifier(param, ts.SyntaxKind.PublicKeyword);
            const hasPrivate: boolean = hasModifier(param, ts.SyntaxKind.PrivateKeyword);
            const hasProtected: boolean = hasModifier(param, ts.SyntaxKind.ProtectedKeyword);
            const hasReadonly: boolean = hasModifier(param, ts.SyntaxKind.ReadonlyKeyword);
            const hasVis: boolean = hasPublic || hasPrivate || hasProtected;
            const pName: string = param.name.getText(sf);

            if (visibilityRules.length > 0) {
              if (hasReadonly && !hasVis) {
                for (const rule of visibilityRules) {
                  pushFinding(rule, param.name.getStart(sf), `(paramètre de constructeur "${pName}" sans visibilité)`);
                }
              } else if (hasProtected && !isInheritanceClass) {
                for (const rule of visibilityRules) {
                  pushFinding(rule, param.name.getStart(sf), `("${pName}": protected réservé à l'héritage)`);
                }
              }
            }
            if (readonlyRules.length > 0 && hasVis && !hasReadonly) {
              for (const rule of readonlyRules) {
                pushFinding(rule, param.name.getStart(sf), `(paramètre de constructeur "${pName}" sans readonly)`);
              }
            }
          }
          continue;
        }

        const isCheckedMember: boolean =
          ts.isPropertyDeclaration(member) ||
          ts.isMethodDeclaration(member) ||
          ts.isGetAccessorDeclaration(member) ||
          ts.isSetAccessorDeclaration(member);
        if (!isCheckedMember) {
          continue;
        }

        const memberName: string = member.name?.getText(sf) ?? '';
        const isPrivateId: boolean = Boolean(member.name && ts.isPrivateIdentifier(member.name));

        if (visibilityRules.length > 0 && !isPrivateId) {
          const hasPublic: boolean = hasModifier(member, ts.SyntaxKind.PublicKeyword);
          const hasPrivate: boolean = hasModifier(member, ts.SyntaxKind.PrivateKeyword);
          const hasProtected: boolean = hasModifier(member, ts.SyntaxKind.ProtectedKeyword);
          if (!hasPublic && !hasPrivate && !hasProtected) {
            for (const rule of visibilityRules) {
              pushFinding(rule, member.name?.getStart(sf) ?? member.getStart(sf), `("${memberName}" sans visibilité public/private)`);
            }
          } else if (hasProtected && !isInheritanceClass) {
            for (const rule of visibilityRules) {
              pushFinding(rule, member.name?.getStart(sf) ?? member.getStart(sf), `("${memberName}": protected réservé à l'héritage ; utilisez private ou public)`);
            }
          }
        }

        if (ts.isPropertyDeclaration(member)) {
          if (readonlyRules.length > 0 && !hasModifier(member, ts.SyntaxKind.ReadonlyKeyword)) {
            for (const rule of readonlyRules) {
              pushFinding(rule, member.name.getStart(sf), `(propriété "${memberName}" sans readonly)`);
            }
          }
          if (explicitTypeRules.length > 0 && !member.type) {
            for (const rule of explicitTypeRules) {
              pushFinding(rule, member.name.getStart(sf), `(propriété "${memberName}" sans type explicite)`);
            }
          }
          if (indexedRules.length > 0) {
            checkIndexedAccess(memberName, member.type, member.name.getStart(sf), false, true);
          }
        }
      }
    }

    // prefer-exhaustive-switch : switch sans default, chaînes if/else-if et if consécutifs sur la même expression
    if (preferSwitchRules.length > 0) {
      if (ts.isSwitchStatement(node)) {
        const hasDefault: boolean = node.caseBlock.clauses.some((clause: ts.CaseOrDefaultClause): boolean =>
          ts.isDefaultClause(clause),
        );
        if (!hasDefault) {
          for (const rule of preferSwitchRules) {
            pushFinding(rule, node.getStart(sf), `(switch (${node.expression.getText(sf)}) sans clause default)`);
          }
        }
      }

      if (
        ts.isIfStatement(node) &&
        !(ts.isIfStatement(node.parent) && node.parent.elseStatement === node)
      ) {
        const collectChain: (stmt: ts.Statement | undefined, acc: readonly string[]) => readonly string[] = (
          stmt: ts.Statement | undefined,
          acc: readonly string[],
        ): readonly string[] => {
          if (!stmt || !ts.isIfStatement(stmt)) {
            return acc;
          }
          const subject: string | null = getStrictEqSubject(stmt.expression);
          const nextAcc: readonly string[] = subject ? [...acc, subject] : acc;
          return collectChain(stmt.elseStatement, nextAcc);
        };
        const subjects: readonly string[] = collectChain(node, []);
        if (subjects.length >= 2) {
          const repeated: string | undefined = subjects.find(
            (subj: string): boolean => subjects.filter((item: string): boolean => item === subj).length >= 2,
          );
          if (repeated) {
            for (const rule of preferSwitchRules) {
              pushFinding(rule, node.getStart(sf), `(chaîne if/else-if sur ${repeated})`);
            }
          }
        }
      }

      if (ts.isBlock(node) || ts.isSourceFile(node)) {
        const stmts: readonly ts.Statement[] = node.statements;
        stmts.forEach((stmt: ts.Statement, idx: number): void => {
          if (!ts.isIfStatement(stmt) || stmt.elseStatement) {
            return;
          }
          const subject: string | null = getStrictEqSubject(stmt.expression);
          if (!subject) {
            return;
          }
          const prev: ts.Statement | undefined = idx > 0 ? stmts[idx - 1] : undefined;
          const prevSubject: string | null =
            prev && ts.isIfStatement(prev) && !prev.elseStatement ? getStrictEqSubject(prev.expression) : null;
          if (prevSubject === subject) {
            return;
          }
          const next: ts.Statement | undefined = stmts[idx + 1];
          const nextSubject: string | null =
            next && ts.isIfStatement(next) && !next.elseStatement ? getStrictEqSubject(next.expression) : null;
          if (nextSubject === subject) {
            for (const rule of preferSwitchRules) {
              pushFinding(rule, stmt.getStart(sf), `(if consécutifs sur ${subject})`);
            }
          }
        });
      }
    }

    ts.forEachChild(node, visit);
  };

  visit(sf);
}

function isBarrelCandidateFile(fileName: string): boolean {
  if (!fileName.endsWith('.ts')) {
    return false;
  }
  if (
    BARREL_IGNORED_FILES.has(fileName) ||
    fileName.endsWith('.d.ts') ||
    fileName.endsWith('.spec.ts') ||
    fileName.endsWith('.test.ts') ||
    fileName.startsWith('ng-doc.')
  ) {
    return false;
  }
  return true;
}

function extractExportedSymbols(fullPath: string): readonly string[] {
  const content: string = readFileSync(fullPath, 'utf8');
  const sf: ts.SourceFile = ts.createSourceFile(fullPath, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  // lint:allow(prefer-readonly) -- Set local retourné en tableau
  const symbols: Set<string> = new Set<string>();

  ts.forEachChild(sf, (node: ts.Node): void => {
    if (ts.isExportAssignment(node)) {
      symbols.add('default');
      return;
    }
    if (ts.isExportDeclaration(node)) {
      if (node.exportClause && ts.isNamedExports(node.exportClause)) {
        for (const el of node.exportClause.elements) {
          symbols.add(el.name.text);
        }
      }
      return;
    }
    if (!hasModifier(node, ts.SyntaxKind.ExportKeyword)) {
      return;
    }
    if (hasModifier(node, ts.SyntaxKind.DefaultKeyword)) {
      symbols.add('default');
    }
    if (
      (ts.isClassDeclaration(node) ||
        ts.isFunctionDeclaration(node) ||
        ts.isInterfaceDeclaration(node) ||
        ts.isTypeAliasDeclaration(node) ||
        ts.isEnumDeclaration(node)) &&
      node.name
    ) {
      symbols.add(node.name.text);
    } else if (ts.isVariableStatement(node)) {
      for (const decl of node.declarationList.declarations) {
        if (ts.isIdentifier(decl.name)) {
          symbols.add(decl.name.text);
        }
      }
    }
  });

  return [...symbols];
}

function parseBarrelExports(indexPath: string): {
  readonly starSpecs: ReadonlySet<string>;
  readonly namedSpecs: ReadonlyMap<string, ReadonlySet<string>>;
} {
  const content: string = readFileSync(indexPath, 'utf8');
  const sf: ts.SourceFile = ts.createSourceFile(indexPath, content, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
  // lint:allow(prefer-readonly) -- Set local retourné en ReadonlySet
  const starSpecs: Set<string> = new Set<string>();
  // lint:allow(prefer-readonly) -- Map local retourné en ReadonlyMap
  const namedSpecs: Map<string, Set<string>> = new Map<string, Set<string>>();

  const normalizeSpec: (raw: string) => string = (raw: string): string =>
    raw.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\.(?:ts|js)$/, '');

  ts.forEachChild(sf, (node: ts.Node): void => {
    if (!ts.isExportDeclaration(node) || !node.moduleSpecifier || !ts.isStringLiteral(node.moduleSpecifier)) {
      return;
    }
    const spec: string = normalizeSpec(node.moduleSpecifier.text);
    if (!node.exportClause) {
      starSpecs.add(spec);
      return;
    }
    if (ts.isNamedExports(node.exportClause)) {
      // lint:allow(prefer-readonly) -- Set local inséré dans namedSpecs
      let bucket: Set<string> | undefined = namedSpecs.get(spec);
      if (!bucket) {
        // lint:allow(prefer-readonly) -- Set local mutable dans le constructeur de barrel
        bucket = new Set<string>();
        namedSpecs.set(spec, bucket);
      }
      for (const el of node.exportClause.elements) {
        bucket.add((el.propertyName ?? el.name).text);
      }
    } else if (ts.isNamespaceExport(node.exportClause)) {
      starSpecs.add(spec);
    }
  });

  return { starSpecs, namedSpecs };
}

function evalBarrelIndexRules(
  rules: readonly LoadedRule[],
  projectRoot: string,
  isLibraryRepo: boolean,
  subPath: string | undefined,
  emit: FindingEmitter,
): void {
  const startDir: string = subPath ? path.resolve(projectRoot, subPath) : projectRoot;
  if (!existsSync(startDir)) {
    return;
  }

  // lint:allow(prefer-readonly) -- cache local de parcours récursif
  const eligibleCache: Map<string, boolean> = new Map<string, boolean>();
  const isDirEligible: (dir: string) => boolean = (dir: string): boolean => {
    const cached: boolean | undefined = eligibleCache.get(dir);
    if (cached !== undefined) {
      return cached;
    }
    const entries: readonly Dirent[] = readdirSync(dir, { withFileTypes: true });
    let eligible: boolean = false;
    for (const entry of entries) {
      const full: string = path.join(dir, entry.name);
      if (entry.isFile() && isBarrelCandidateFile(entry.name)) {
        if (extractExportedSymbols(full).length > 0) {
          eligible = true;
        }
      } else if (entry.isDirectory() && !EXCLUDED_DIRS.has(entry.name)) {
        if (entry.name === 'dist' && path.basename(dir) === 'mcp-server') {
          continue;
        }
        if (isDirEligible(full)) {
          eligible = true;
        }
      }
    }
    eligibleCache.set(dir, eligible);
    return eligible;
  };

  const walkDir: (dir: string) => void = (dir: string): void => {
    const entries: readonly Dirent[] = readdirSync(dir, { withFileTypes: true });
    // lint:allow(prefer-readonly) -- accumulateur local de sous-dossiers
    const childDirs: string[] = [];
    // lint:allow(prefer-readonly) -- accumulateur local de fichiers candidats
    const candidateFiles: Array<{ readonly fileName: string; readonly exports: readonly string[] }> = [];

    for (const entry of entries) {
      const full: string = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (EXCLUDED_DIRS.has(entry.name)) continue;
        if (entry.name === 'dist' && path.basename(dir) === 'mcp-server') continue;
        childDirs.push(entry.name);
        walkDir(full);
      } else if (entry.isFile() && isBarrelCandidateFile(entry.name)) {
        const syms: readonly string[] = extractExportedSymbols(full);
        if (syms.length > 0) {
          candidateFiles.push({ fileName: entry.name, exports: syms });
        }
      }
    }

    const eligibleChildDirs: readonly string[] = childDirs.filter((sub: string): boolean =>
      isDirEligible(path.join(dir, sub)),
    );
    if (candidateFiles.length === 0 && eligibleChildDirs.length === 0) {
      return;
    }

    const relDir: string = relUnixPath(projectRoot, dir);
    const matchingRules: readonly LoadedRule[] = rules.filter((r: LoadedRule): boolean =>
      ruleAppliesToDir(r, relDir, isLibraryRepo),
    );
    if (matchingRules.length === 0) {
      return;
    }

    const indexPath: string = path.join(dir, 'index.ts');
    const relIndex: string = relDir ? `${relDir}/index.ts` : 'index.ts';

    if (!existsSync(indexPath)) {
      for (const rule of matchingRules) {
        emit({
          file: relIndex,
          line: 1,
          ruleId: rule.id,
          severity: rule.severity,
          message: `${rule.message} (index.ts manquant dans "${relDir}")`,
        });
      }
      return;
    }

    const indexLines: readonly string[] = readFileSync(indexPath, 'utf8').split(/\r?\n/);
    const { starSpecs, namedSpecs }: {
      readonly starSpecs: ReadonlySet<string>;
      readonly namedSpecs: ReadonlyMap<string, ReadonlySet<string>>;
    } = parseBarrelExports(indexPath);

    for (const rule of matchingRules) {
      if (isSuppressedInline(indexLines, 0, rule.id)) {
        continue;
      }
      // lint:allow(prefer-readonly) -- accumulateur local d'exports manquants
      const missing: string[] = [];

      for (const fileInfo of candidateFiles) {
        const spec: string = fileInfo.fileName.slice(0, -'.ts'.length);
        const hasStar: boolean = starSpecs.has(spec);
        const named: ReadonlySet<string> | undefined = namedSpecs.get(spec);
        const missingSyms: readonly string[] = fileInfo.exports.filter((sym: string): boolean => {
          if (sym === 'default') {
            return !(named?.has('default'));
          }
          return !hasStar && !(named?.has(sym));
        });
        if (missingSyms.length > 0) {
          missing.push(`./${spec} (${missingSyms.join(', ')})`);
        }
      }

      for (const sub of eligibleChildDirs) {
        const covered: boolean =
          starSpecs.has(sub) ||
          starSpecs.has(`${sub}/index`) ||
          namedSpecs.has(sub) ||
          namedSpecs.has(`${sub}/index`);
        if (!covered) {
          missing.push(`./${sub}`);
        }
      }

      if (missing.length > 0) {
        emit({
          file: relIndex,
          line: 1,
          ruleId: rule.id,
          severity: rule.severity,
          message: `${rule.message} [manquants : ${missing.join(', ')}]`,
        });
      }
    }
  };

  walkDir(startDir);
}

/**
 * Exécute toutes les règles actives sur `projectRoot` (ou un sous-chemin `subPath`).
 */
export function runRules(
  projectRoot: string,
  isLibraryRepo: boolean,
  ruleset: Ruleset,
  scopedOverrides: readonly ScopedOverride[],
  onlyRuleIds?: readonly string[],
  subPath?: string,
): readonly LintFinding[] {
  const onlySet: ReadonlySet<string> | null = onlyRuleIds && onlyRuleIds.length > 0 ? new Set<string>(onlyRuleIds) : null;
  const definedTokens: ReadonlySet<string> = loadDefinedCdkTokens(projectRoot);
  // lint:allow(prefer-readonly) -- collecteur local retourné en ReadonlyArray
  const findings: LintFinding[] = [];
  const emit: FindingEmitter = (finding: LintFinding): void => {
    findings.push(finding);
  };

  const supportedExts: ReadonlySet<string> = new Set<string>(['.ts', '.tsx', '.js', '.mjs', '.cjs', '.css', '.scss', '.html', '.json', '.md']);
  const files: readonly string[] = collectFiles(
    projectRoot,
    (_full: string, rel: string): boolean => {
      const ext: string = path.extname(rel).toLowerCase();
      return supportedExts.has(ext);
    },
    subPath,
  );

  const tsFiles: readonly string[] = files.filter((f: string): boolean => /\.tsx?$/.test(f));
  const needsVisibility: boolean = ruleset.rules.some(
    (r: LoadedRule): boolean => r.enabled && r.kind === 'ts_member_visibility',
  );
  const extendedClassNames: ReadonlySet<string> = needsVisibility
    ? collectExtendedClassNames(projectRoot, tsFiles)
    : new Set<string>();

  for (const fullPath of files) {
    const relPath: string = relUnixPath(projectRoot, fullPath);
    const matchingScopes: readonly ScopedOverride[] = scopedOverrides.filter((sc: ScopedOverride): boolean =>
      relPath.startsWith(sc.prefix),
    );

    // lint:allow(prefer-readonly) -- assemblage local des règles effectives par fichier
    const effectiveRules: LoadedRule[] = ruleset.rules.map((r: LoadedRule): LoadedRule => ({ ...r }));
    for (const sc of matchingScopes) {
      for (let i: number = 0; i < effectiveRules.length; i++) {
        const r: LoadedRule = effectiveRules[i];
        const ov: RuleOverride | undefined = sc.overrides[r.id];
        if (ov) {
          effectiveRules[i] = {
            ...r,
            enabled: ov.enabled ?? r.enabled,
            severity: ov.severity ?? r.severity,
          };
        }
      }
      for (const extra of sc.extraRules) {
        const loaded: LoadedRule = {
          ...extra,
          enabled: sc.overrides[extra.id]?.enabled ?? true,
          severity: sc.overrides[extra.id]?.severity ?? extra.severity,
          origin: `${sc.prefix}.cdk-lint.json`,
        };
        const idx: number = effectiveRules.findIndex((r: LoadedRule): boolean => r.id === extra.id);
        if (idx >= 0) {
          effectiveRules[idx] = loaded;
        } else {
          effectiveRules.push(loaded);
        }
      }
    }

    const applicable: readonly LoadedRule[] = effectiveRules.filter((r: LoadedRule): boolean => {
      if (onlySet && !onlySet.has(r.id)) return false;
      return ruleAppliesToFile(r, relPath, isLibraryRepo);
    });
    if (applicable.length === 0) continue;

    const content: string = readFileSync(fullPath, 'utf8');
    const lines: readonly string[] = content.split(/\r?\n/);

    const tsRules: readonly LoadedRule[] = applicable.filter((r: LoadedRule): boolean => r.kind.startsWith('ts_'));
    if (tsRules.length > 0 && /\.tsx?$/.test(relPath)) {
      evalTsRules(tsRules, projectRoot, relPath, content, lines, extendedClassNames, emit);
    }

    for (const rule of applicable) {
      switch (rule.kind) {
        case 'css_hardcoded_color':
          evalCssHardcodedColor(rule, relPath, lines, emit);
          break;
        case 'css_hardcoded_px':
          evalCssHardcodedPx(rule, relPath, lines, emit);
          break;
        case 'css_unknown_cdk_token':
          evalCssUnknownToken(rule, relPath, lines, definedTokens, emit);
          break;
        case 'text_match':
          evalTextMatch(rule, relPath, lines, emit);
          break;
        case 'regex_match':
          evalRegexMatch(rule, relPath, lines, emit);
          break;
        case 'html_a11y':
          evalHtmlA11y(rule, relPath, content, lines, emit);
          break;
        case 'ts_forbid_legacy_forms':
          if (relPath.endsWith('.html')) {
            evalHtmlLegacyForms(rule, relPath, lines, emit);
          }
          break;
        default:
          break;
      }
    }
  }

  const barrelRules: readonly LoadedRule[] = ruleset.rules.filter((r: LoadedRule): boolean => {
    if (!r.enabled || r.kind !== 'fs_barrel_index') return false;
    if (onlySet && !onlySet.has(r.id)) return false;
    return true;
  });
  if (barrelRules.length > 0) {
    evalBarrelIndexRules(barrelRules, projectRoot, isLibraryRepo, subPath, emit);
  }

  return findings;
}
