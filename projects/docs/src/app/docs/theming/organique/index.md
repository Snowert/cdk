Le thème `organique` privilégie le confort de lecture et la respiration : formulaires longs, parcours guidés et interfaces éditoriales. Il repose sur `DM Sans`, des contrôles de `44px`, des rayons arrondis (`8px` à `16px`, badges en pilule `9999px`) et des cartes légèrement détachées du fond par une ombre discrète. La palette associe des neutres pierre chauds (`#f5f5f4` / `#1c1917`) à un vert sarcelle `#0f766e` en mode clair (`#14b8a6` en mode sombre).

## Activation

```html
<!-- Mode clair -->
<html data-theme="organique" data-mode="light">

<!-- Mode sombre -->
<html data-theme="organique" data-mode="dark">
```

## Typographie & géométrie

Ces valeurs restent identiques en mode clair et en mode sombre :

| Token | Valeur |
| --- | --- |
| `--cdk-font-sans` | `"DM Sans", system-ui, sans-serif` |
| `--cdk-font-mono` | `"JetBrains Mono", monospace` |
| `--cdk-font-size-sm` | `14px` |
| `--cdk-font-size-base` | `16px` |
| `--cdk-font-size-lg` | `18px` |
| `--cdk-font-size-xl` | `24px` |
| `--cdk-radius-sm` | `8px` |
| `--cdk-radius-md` | `12px` |
| `--cdk-radius-lg` | `16px` |
| `--cdk-radius-pill` | `9999px` |
| `--cdk-control-height` | `44px` |
| `--cdk-padding-card` | `24px` |

## Surfaces, bordures & texte

| Token | Mode clair | Mode sombre |
| --- | --- | --- |
| `--cdk-bg-app` | `#f5f5f4` | `#141210` |
| `--cdk-bg-surface` | `#ffffff` | `#1c1917` |
| `--cdk-bg-surface-subtle` | `#e7e5e4` | `#292524` |
| `--cdk-border-default` | `#e7e5e4` | `#292524` |
| `--cdk-border-strong` | `#8a817c` | `#78716c` |
| `--cdk-text-main` | `#1c1917` | `#f5f5f4` |
| `--cdk-text-muted` | `#57534e` | `#a8a29e` |
| `--cdk-bg-inverse` | `#1c1917` | `#292524` |
| `--cdk-text-on-inverse` | `#f5f5f4` | `#f5f5f4` |
| `--cdk-border-inverse` | `rgba(245, 245, 244, 0.14)` | `#57534e` |

## Actions, focus & overlay

| Token | Mode clair | Mode sombre |
| --- | --- | --- |
| `--cdk-action-primary` | `#0f766e` | `#14b8a6` |
| `--cdk-action-primary-hover` | `#115e59` | `#2dd4bf` |
| `--cdk-action-primary-subtle` | `#ccfbf1` | `rgba(20, 184, 166, 0.18)` |
| `--cdk-text-on-primary` | `#ffffff` | `#042f2e` |
| `--cdk-action-danger` | `#b91c1c` | `#f87171` |
| `--cdk-action-danger-hover` | `#991b1b` | `#fca5a5` |
| `--cdk-text-on-danger` | `#ffffff` | `#141210` |
| `--cdk-focus-ring` | `rgba(15, 118, 110, 0.32)` | `rgba(20, 184, 166, 0.4)` |
| `--cdk-backdrop-bg` | `rgba(28, 25, 23, 0.45)` | `rgba(12, 10, 9, 0.72)` |
| `--cdk-shadow-card` | `0 2px 6px rgba(28, 25, 23, 0.08), 0 8px 20px rgba(28, 25, 23, 0.1)` | `0 2px 8px rgba(0, 0, 0, 0.4), 0 8px 20px rgba(0, 0, 0, 0.36)` |
| `--cdk-shadow-overlay` | `0 14px 32px rgba(28, 25, 23, 0.16)` | `0 14px 36px rgba(0, 0, 0, 0.6)` |

## Statuts

| Token | Mode clair | Mode sombre |
| --- | --- | --- |
| `--cdk-status-success` | `#15803d` | `#4ade80` |
| `--cdk-status-success-bg` | `#dcfce7` | `rgba(21, 128, 61, 0.14)` |
| `--cdk-status-warning` | `#92400e` | `#facc15` |
| `--cdk-status-warning-bg` | `#fef9c3` | `rgba(202, 138, 4, 0.14)` |
| `--cdk-status-danger` | `#b91c1c` | `#f87171` |
| `--cdk-status-danger-bg` | `#fee2e2` | `rgba(185, 28, 28, 0.14)` |
| `--cdk-status-info` | `#0369a1` | `#38bdf8` |
| `--cdk-status-info-bg` | `#e0f2fe` | `rgba(3, 105, 161, 0.14)` |
