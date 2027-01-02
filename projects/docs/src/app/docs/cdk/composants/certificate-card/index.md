---
keyword: CertificateCardPage
---

Carte d'affichage dédiée aux métadonnées publiques d'un certificat TLS retournées par un endpoint `/api/tls/status`.

## Fonctionnalités

- Badges sémantiques pour le **mode** (`Auto-signé` / `Personnalisé`) et l'**état de validité** (`Valide`, `Provisoire`, `Expire bientôt`, `Expiré`, `Pas encore valide`, `Horloge inconnue`).
- Détails structurés : sujet (`CN`), émetteur (`CN`), algorithme de clé, numéro de série, fenêtre de validité UTC + jours restants.
- Puces pour les noms alternatifs (`SAN` DNS et IPv4) et empreinte SHA-256 formatée en chasse fixe.
- Actions contextuelles : le bouton **Rotation du certificat** n'est affiché que lorsqu'aucun certificat personnalisé n'est actif (`mode === 'self_signed' && can_rotate`).

## Exemple

```html
<cdk-certificate-card
  [certificate]="tlsStatus()"
  [busy]="isBusy()"
  (rotateRequested)="onRotate()"
  (resetRequested)="onReset()"
  (uploadRequested)="onUpload()"
/>
```

## Démo interactive

{{ NgDocActions.playground("CertificateCardPlayground") }}
