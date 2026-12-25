Le thème `technique` vise les interfaces denses : outils d'exploitation, tableaux de données, back-offices et écrans de configuration. Il associe la police `IBM Plex Sans`, une hauteur de contrôle compacte (`34px`), des rayons courts (`3px` à `8px`) et des cartes à ombre nette et contenue délimitées par des bordures fines. La palette s'appuie sur des neutres ardoise et un bleu d'action `#2563eb` en mode clair (`#60a5fa` en mode sombre).

## Activation

```html
<!-- Mode clair -->
<html data-theme="technique" data-mode="light">

<!-- Mode sombre -->
<html data-theme="technique" data-mode="dark">
```

## Typographie & géométrie

Ces valeurs restent identiques en mode clair et en mode sombre :

| Token | Valeur |
| --- | --- |
| `--cdk-font-sans` | `"IBM Plex Sans", system-ui, sans-serif` |
| `--cdk-font-mono` | `"JetBrains Mono", monospace` |
| `--cdk-font-size-sm` | `12px` |
| `--cdk-font-size-base` | `14px` |
| `--cdk-font-size-lg` | `16px` |
| `--cdk-font-size-xl` | `20px` |
| `--cdk-radius-sm` | `3px` |
| `--cdk-radius-md` | `6px` |
| `--cdk-radius-lg` | `8px` |
| `--cdk-radius-pill` | `6px` |
| `--cdk-control-height` | `34px` |
| `--cdk-padding-card` | `16px` |

## Surfaces, bordures & texte

| Token | Mode clair | Mode sombre |
| --- | --- | --- |
| `--cdk-bg-app` | `#f8fafc` | `#0b1120` |
| `--cdk-bg-surface` | `#ffffff` | `#111827` |
| `--cdk-bg-surface-subtle` | `#f1f5f9` | `#1e293b` |
| `--cdk-border-default` | `#e2e8f0` | `#1f2937` |
| `--cdk-border-strong` | `#7b8ba1` | `#64748b` |
| `--cdk-text-main` | `#0f172a` | `#f1f5f9` |
| `--cdk-text-muted` | `#475569` | `#94a3b8` |
| `--cdk-bg-inverse` | `#0f172a` | `#1e293b` |
| `--cdk-text-on-inverse` | `#f8fafc` | `#f1f5f9` |
| `--cdk-border-inverse` | `rgba(248, 250, 252, 0.14)` | `#475569` |

## Actions, focus & overlay

| Token | Mode clair | Mode sombre |
| --- | --- | --- |
| `--cdk-action-primary` | `#2563eb` | `#60a5fa` |
| `--cdk-action-primary-hover` | `#1d4ed8` | `#93c5fd` |
| `--cdk-action-primary-subtle` | `#eff6ff` | `rgba(59, 130, 246, 0.18)` |
| `--cdk-text-on-primary` | `#ffffff` | `#0b1120` |
| `--cdk-action-danger` | `#b91c1c` | `#f87171` |
| `--cdk-action-danger-hover` | `#991b1b` | `#fca5a5` |
| `--cdk-text-on-danger` | `#ffffff` | `#0b1120` |
| `--cdk-focus-ring` | `rgba(37, 99, 235, 0.35)` | `rgba(59, 130, 246, 0.45)` |
| `--cdk-backdrop-bg` | `rgba(15, 23, 42, 0.48)` | `rgba(2, 6, 23, 0.72)` |
| `--cdk-shadow-card` | `0 1px 3px rgba(15, 23, 42, 0.1), 0 4px 12px rgba(15, 23, 42, 0.08)` | `0 2px 6px rgba(0, 0, 0, 0.36), 0 6px 16px rgba(0, 0, 0, 0.32)` |
| `--cdk-shadow-overlay` | `0 10px 24px rgba(15, 23, 42, 0.14)` | `0 10px 28px rgba(0, 0, 0, 0.55)` |

## Statuts

| Token | Mode clair | Mode sombre |
| --- | --- | --- |
| `--cdk-status-success` | `#15803d` | `#4ade80` |
| `--cdk-status-success-bg` | `#dcfce7` | `rgba(22, 163, 74, 0.14)` |
| `--cdk-status-warning` | `#92400e` | `#fbbf24` |
| `--cdk-status-warning-bg` | `#fef3c7` | `rgba(217, 119, 6, 0.14)` |
| `--cdk-status-danger` | `#b91c1c` | `#f87171` |
| `--cdk-status-danger-bg` | `#fee2e2` | `rgba(220, 38, 38, 0.14)` |
| `--cdk-status-info` | `#1d4ed8` | `#60a5fa` |
| `--cdk-status-info-bg` | `#dbeafe` | `rgba(37, 99, 235, 0.14)` |
