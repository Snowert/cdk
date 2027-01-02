/**
 * Mode de gestion du certificat TLS exposé par `/api/tls/status`.
 */
export type CertificateMode = 'self_signed' | 'custom';

/**
 * État de validité calculé du certificat TLS par rapport à l'horloge UTC.
 */
export type CertificateValidityState =
  | 'valid'
  | 'expiring_soon'
  | 'expired'
  | 'not_yet_valid'
  | 'provisional'
  | 'clock_unknown';

/**
 * Métadonnées publiques (non secrètes) retournées par `GET /api/tls/status`.
 */
export interface CertificateStatus {
  readonly mode: CertificateMode;
  readonly can_rotate: boolean;
  readonly validity_state: CertificateValidityState;
  readonly validity_provisional: boolean;
  readonly subject_cn: string;
  readonly issuer_cn: string;
  readonly san_dns: readonly string[];
  readonly san_ips: readonly string[];
  readonly not_before_utc: number;
  readonly not_after_utc: number;
  readonly days_remaining: number | null;
  readonly fingerprint_sha256: string;
  readonly serial_hex: string;
  readonly key_algorithm: string;
}
