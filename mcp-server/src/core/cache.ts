import { Stats, statSync } from 'node:fs';

interface FileStamp {
  readonly path: string;
  readonly size: number;
  readonly mtimeMs: number;
}

/**
 * Cache mémoire invalidé automatiquement par empreinte `(path, size, mtimeMs)`.
 */
export class MtimeCache<T> {
  // lint:allow(prefer-readonly) -- état interne mutable du cache
  private cachedStamp: string | null = null;
  // lint:allow(prefer-readonly) -- état interne mutable du cache
  private cachedValue: T | null = null;

  public get(paths: readonly string[], loader: () => T): T {
    const fingerprint: string = paths
      .map((filePath) => readStamp(filePath))
      .map((s) => (s ? `${s.path}|${s.size}|${s.mtimeMs}` : 'missing'))
      .join(';;');

    if (this.cachedValue !== null && this.cachedStamp === fingerprint) {
      return this.cachedValue;
    }

    const nextValue: T = loader();
    this.cachedStamp = fingerprint;
    this.cachedValue = nextValue;
    return nextValue;
  }

  public invalidate(): void {
    this.cachedStamp = null;
    this.cachedValue = null;
  }
}

export function readStamp(filePath: string): FileStamp | null {
  try {
    const st: Stats = statSync(filePath);
    return { path: filePath, size: st.size, mtimeMs: st.mtimeMs };
  } catch {
    return null;
  }
}
