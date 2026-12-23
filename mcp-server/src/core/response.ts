/**
 * Budget de caractères et formatage compact des réponses MCP pour économiser les tokens.
 */

export const DEFAULT_MAX_CHARS: number = 1600;
export const HARD_MAX_CHARS: number = 12000;

export function clampMaxChars(value?: number): number {
  if (value === undefined || !Number.isFinite(value)) {
    return DEFAULT_MAX_CHARS;
  }
  return Math.max(200, Math.min(HARD_MAX_CHARS, Math.floor(value)));
}

export class ResponseBudget {
  private readonly maxChars: number;
  // lint:allow(prefer-readonly) -- tampon interne mutable
  private readonly lines: string[] = [];
  // lint:allow(prefer-readonly) -- compteur interne mutable
  private usedChars: number = 0;
  // lint:allow(prefer-readonly) -- drapeau interne mutable
  private truncated: boolean = false;

  public constructor(maxChars: number = DEFAULT_MAX_CHARS) {
    this.maxChars = clampMaxChars(maxChars);
  }

  /**
   * Ajoute une ligne si elle tient dans le budget restant.
   * Retourne `false` dès que le budget est atteint.
   */
  public pushLine(line: string): boolean {
    const cost: number = this.lines.length === 0 ? line.length : line.length + 1;
    if (this.usedChars + cost > this.maxChars) {
      if (this.lines.length === 0) {
        this.lines.push(`${line.slice(0, Math.max(0, this.maxChars - 3))}...`);
        this.usedChars = this.maxChars;
      }
      this.truncated = true;
      return false;
    }
    this.lines.push(line);
    this.usedChars += cost;
    return true;
  }

  /** Indique si du contenu a été tronqué. */
  public get wasTruncated(): boolean {
    return this.truncated;
  }

  /** Finalise le texte en ajoutant une mention concise de troncature le cas échéant. */
  public finish(hint?: string): string {
    const body: string = this.lines.join('\n');
    if (!this.truncated && !hint) {
      return body;
    }
    const suffix: string = hint ? `... (truncated — ${hint})` : '... (truncated)';
    return `${body}\n${suffix}`;
  }
}

export interface McpTextResult {
  readonly [key: string]: unknown;
  readonly isError?: boolean;
  // lint:allow(prefer-readonly) -- contrat CallToolResult de @modelcontextprotocol/sdk
  readonly content: Array<{ readonly type: 'text'; readonly text: string }>;
}

export function okText(text: string): McpTextResult {
  return {
    content: [{ type: 'text', text }],
  };
}

export function toolErr(message: string): McpTextResult {
  return {
    isError: true,
    content: [{ type: 'text', text: `ERROR: ${message}` }],
  };
}

/**
 * Formate une ou plusieurs occurrences regroupées sur une seule ligne dense.
 */
export function formatGroupedLine(
  file: string,
  severityTag: string,
  code: string,
  lines: readonly number[],
  message: string,
): string {
  const uniqueLines: readonly number[] = Array.from(new Set<number>(lines)).sort((a, b) => a - b);
  if (uniqueLines.length === 1) {
    return `- ${file}:${uniqueLines[0]} [${severityTag}] ${code}: ${message}`;
  }
  return `- ${file} [${severityTag}] ${code} (${uniqueLines.length}x: L${uniqueLines.join(',')}): ${message}`;
}
