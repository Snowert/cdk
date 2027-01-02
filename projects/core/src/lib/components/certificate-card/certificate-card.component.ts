import {
  ChangeDetectionStrategy,
  Component,
  computed,
  input,
  output,
  type InputSignal,
  type OutputEmitterRef,
  type Signal,
} from '@angular/core';
import { DashIfNullPipe } from '../../pipes';
import { BadgeComponent, type BadgeVariant } from '../badge';
import { ButtonComponent } from '../button';
import { CardComponent } from '../card';
import { ChipComponent } from '../chips';
import { DividerComponent } from '../divider';
import type { CertificateStatus } from './certificate-card.types';

interface ValidityMeta {
  readonly label: string;
  readonly variant: BadgeVariant;
}

const VALIDITY_FORMATTER: Intl.DateTimeFormat = new Intl.DateTimeFormat('fr-FR', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'UTC',
});

/**
 * Carte de synthèse dédiée à l'affichage des métadonnées publiques d'un
 * certificat TLS retournées par un endpoint `/api/tls/status`.
 *
 * Affiche le mode (`auto-signé` / `personnalisé`), l'état de validité, le
 * sujet/émetteur, l'algorithme, le numéro de série, la fenêtre de validité,
 * les SAN (DNS / IP), l'empreinte SHA-256 et les actions contextuelles
 * (rotation réservée aux certificats auto-signés, réinitialisation du
 * certificat personnalisé, import).
 *
 * @example
 * ```html
 * <cdk-certificate-card
 *   [certificate]="tlsStatus()"
 *   (rotateRequested)="rotateCert()"
 *   (resetRequested)="resetCert()"
 *   (uploadRequested)="openUpload()"
 * />
 * ```
 */
@Component({
  selector: 'cdk-certificate-card',
  standalone: true,
  imports: [CardComponent, BadgeComponent, ChipComponent, ButtonComponent, DividerComponent, DashIfNullPipe],
  templateUrl: './certificate-card.component.html',
  styleUrl: './certificate-card.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CertificateCardComponent {
  /**
   * Données publiques du certificat retournées par `GET /api/tls/status`.
   */
  public readonly certificate: InputSignal<CertificateStatus | null> =
    input<CertificateStatus | null>(null);

  /**
   * Titre affiché dans l'en-tête de la carte.
   */
  public readonly title: InputSignal<string> = input<string>('Certificat TLS');

  /**
   * Indique qu'une opération réseau (rotation, import, reset) est en cours.
   */
  public readonly busy: InputSignal<boolean> = input<boolean>(false);

  /**
   * Affiche les boutons d'action en pied de carte.
   */
  public readonly showActions: InputSignal<boolean> = input<boolean>(true);

  /**
   * Émis lorsque l'utilisateur demande une rotation du certificat auto-signé.
   */
  public readonly rotateRequested: OutputEmitterRef<void> = output<void>();

  /**
   * Émis lorsque l'utilisateur demande la suppression du certificat personnalisé
   * et le retour à un certificat auto-signé.
   */
  public readonly resetRequested: OutputEmitterRef<void> = output<void>();

  /**
   * Émis lorsque l'utilisateur souhaite importer un certificat personnalisé.
   */
  public readonly uploadRequested: OutputEmitterRef<void> = output<void>();

  public readonly modeLabel: Signal<string> = computed<string>((): string => {
    const cert: CertificateStatus | null = this.certificate();
    if (cert === null) {
      return 'Indisponible';
    }
    switch (cert.mode) {
      case 'self_signed':
        return 'Auto-signé';
      case 'custom':
        return 'Personnalisé';
      default:
        return 'Inconnu';
    }
  });

  public readonly modeVariant: Signal<BadgeVariant> = computed<BadgeVariant>((): BadgeVariant => {
    const cert: CertificateStatus | null = this.certificate();
    if (cert === null) {
      return 'info';
    }
    switch (cert.mode) {
      case 'self_signed':
        return 'info';
      case 'custom':
        return 'success';
      default:
        return 'warning';
    }
  });

  public readonly validityMeta: Signal<ValidityMeta> = computed<ValidityMeta>((): ValidityMeta => {
    const cert: CertificateStatus | null = this.certificate();
    if (cert === null) {
      return { label: 'Aucune donnée', variant: 'info' };
    }
    switch (cert.validity_state) {
      case 'valid':
        return { label: 'Valide', variant: 'success' };
      case 'provisional':
        return { label: 'Provisoire (horloge non sync.)', variant: 'warning' };
      case 'expiring_soon':
        return { label: 'Expire bientôt', variant: 'warning' };
      case 'expired':
        return { label: 'Expiré', variant: 'danger' };
      case 'not_yet_valid':
        return { label: 'Pas encore valide', variant: 'warning' };
      case 'clock_unknown':
        return { label: 'Horloge inconnue', variant: 'info' };
      default:
        return { label: 'Inconnu', variant: 'info' };
    }
  });

  public readonly canRotate: Signal<boolean> = computed<boolean>((): boolean => {
    const cert: CertificateStatus | null = this.certificate();
    return cert !== null && cert.mode === 'self_signed' && cert.can_rotate;
  });

  public readonly isCustom: Signal<boolean> = computed<boolean>((): boolean => {
    const cert: CertificateStatus | null = this.certificate();
    return cert !== null && cert.mode === 'custom';
  });

  public readonly subjectCn: Signal<string | null> = computed<string | null>((): string | null => {
    const cert: CertificateStatus | null = this.certificate();
    if (cert === null || cert.subject_cn.trim().length === 0) {
      return null;
    }
    return cert.subject_cn;
  });

  public readonly issuerCn: Signal<string | null> = computed<string | null>((): string | null => {
    const cert: CertificateStatus | null = this.certificate();
    if (cert === null || cert.issuer_cn.trim().length === 0) {
      return null;
    }
    return cert.issuer_cn;
  });

  public readonly validityWindow: Signal<string | null> = computed<string | null>((): string | null => {
    const cert: CertificateStatus | null = this.certificate();
    if (cert === null) {
      return null;
    }
    const start: string = VALIDITY_FORMATTER.format(new Date(cert.not_before_utc * 1000));
    const end: string = VALIDITY_FORMATTER.format(new Date(cert.not_after_utc * 1000));
    return `${start} UTC → ${end} UTC`;
  });

  public readonly daysRemainingLabel: Signal<string | null> = computed<string | null>(
    (): string | null => {
      const cert: CertificateStatus | null = this.certificate();
      if (cert === null || cert.days_remaining === null) {
        return null;
      }
      if (cert.days_remaining < 0) {
        return `Expiré depuis ${Math.abs(cert.days_remaining)} j`;
      }
      return `${cert.days_remaining} j restant${cert.days_remaining > 1 ? 's' : ''}`;
    },
  );

  public readonly formattedFingerprint: Signal<string | null> = computed<string | null>(
    (): string | null => {
      const cert: CertificateStatus | null = this.certificate();
      if (cert === null || cert.fingerprint_sha256.length === 0) {
        return null;
      }
      const pairs: readonly string[] = cert.fingerprint_sha256.match(/.{1,2}/g) ?? [];
      return pairs.map((pair: string): string => pair.toUpperCase()).join(':');
    },
  );

  public readonly formattedSerial: Signal<string | null> = computed<string | null>(
    (): string | null => {
      const cert: CertificateStatus | null = this.certificate();
      if (cert === null || cert.serial_hex.length === 0) {
        return null;
      }
      return cert.serial_hex.toUpperCase();
    },
  );

  public readonly hasSanEntries: Signal<boolean> = computed<boolean>((): boolean => {
    const cert: CertificateStatus | null = this.certificate();
    return cert !== null && (cert.san_dns.length > 0 || cert.san_ips.length > 0);
  });

  public onRotate(): void {
    if (!this.busy() && this.canRotate()) {
      this.rotateRequested.emit();
    }
  }

  public onReset(): void {
    if (!this.busy() && this.isCustom()) {
      this.resetRequested.emit();
    }
  }

  public onUpload(): void {
    if (!this.busy()) {
      this.uploadRequested.emit();
    }
  }
}
