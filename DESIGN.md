# `@snowert/cdk` — Design Guidelines (`DESIGN.md`)

> Single design contract shared by **@snowert/cdk**, **Hallmark**, and **Impeccable** (and served by `cdk-docs` via `get_design_guidelines`).

## 1. Hierarchy of Truth

When designing, reviewing, or redesigning any UI in `@snowert/cdk` or a consuming Angular app (such as `alarm/firmware/web`):

1. **`@snowert/cdk` components & `var(--cdk-*)` tokens** (`projects/core/src/lib/styles/tokens.css`, queried via `cdk-docs`) — always authoritative.
2. **This `DESIGN.md`** — brand personalities, scale, density, accessibility floor, and anti-patterns.
3. **Hallmark** — page structure, macrostructures, redesign flow, visual craft, and `sloplint.mjs`.
4. **Impeccable** — targeted steering (`critique`, `polish`, `bolder`, `quieter`, `distill`, `typeset`, `layout`, `harden`), live browser iteration, and deterministic `impeccable detect`.

Never override a `--cdk-*` token with a hardcoded color, spacing, or font literal to satisfy a generic aesthetic recommendation.

## 2. Two Brand Identities × Two Modes

Every surface uses `[data-theme="technique" | "organique"]` × `[data-mode="light" | "dark"]`. All 4 matrices maintain strict token parity (verified by `cdk_audit_tokens`).

### `technique` — Precision / Dense Instrumentation

- **Typography**: `--cdk-font-sans` (`IBM Plex Sans`, system-ui) · `--cdk-font-mono` (`JetBrains Mono`)
- **Scale**: `sm 12px` · `base 14px` · `lg 16px` · `xl 20px` · line-height `1.5`
- **Geometry & Density**: radii `3px / 6px / 8px` (pill `6px`) · control height `34px` · card padding `16px`
- **Palette (Light)**: app `#f8fafc` · surface `#ffffff` · subtle `#f1f5f9` · border `#e2e8f0` / `#7b8ba1` · text `#0f172a` / `#475569` · primary `#2563eb`
- **Palette (Dark)**: app `#0b1120` · surface `#111827` · subtle `#1e293b` · border `#1f2937` / `#64748b` · text `#f1f5f9` / `#94a3b8` · primary `#60a5fa`
- **Use for**: technical consoles, diagnostics, developer tools, compact settings panels.

### `organique` — Calm / Tactile Consumer Devices

- **Typography**: `--cdk-font-sans` (`DM Sans`, system-ui) · `--cdk-font-mono` (`JetBrains Mono`)
- **Scale**: `sm 14px` · `base 16px` · `lg 18px` · `xl 24px` · line-height `1.5`
- **Geometry & Density**: radii `8px / 12px / 16px` (pill `9999px`) · control height `44px` · card padding `24px`
- **Palette (Light)**: app `#f5f5f4` · surface `#ffffff` · subtle `#e7e5e4` · border `#e7e5e4` / `#8a817c` · text `#1c1917` / `#57534e` · primary `#0f766e`
- **Palette (Dark)**: app `#141210` · surface `#1c1917` · subtle `#292524` · border `#292524` / `#78716c` · text `#f5f5f4` / `#a8a29e` · primary `#14b8a6`
- **Use for**: consumer appliances, calm home dashboards (e.g. Aube alarm clock), mobile-first controls.

### Shared Primitives

- **Spacing grid** (4px base): `--cdk-space-1` (4px), `2` (8px), `3` (12px), `4` (16px), `6` (24px), `8` (32px).
- **Motion**: `--cdk-transition-fast` (`150ms cubic-bezier(0.4, 0, 0.2, 1)`). No bounce/elastic easing on utility controls.
- **Weights**: `400` regular · `500` medium · `600` semibold · `700` bold.
- **Semantic status tokens**: `--cdk-status-{success,warning,danger,info}` and matching `-bg` surfaces (solid light tints, translucent dark tints).

## 3. Accessibility & Craft Floor

- **Contrast**: WCAG AA minimum (`4.5:1` body text, `3:1` large text / UI chrome) across all 4 theme × mode matrices.
- **Focus & Keyboard**: visible `--cdk-focus-ring`, full keyboard activation, proper ARIA roles/labels on interactive elements.
- **Reduced Motion**: honor `@media (prefers-reduced-motion: reduce)` for ripples, spinners, and transitions.
- **Touch Targets**: `organique` controls default to `44px` (`--cdk-control-height`).
- **States**: every async view renders an explicit loading, empty, error-with-retry, and populated state using Angular Signals.

## 4. Anti-AI-Slop Rules

- **No hardcoded colors or arbitrary px** — always use `var(--cdk-*)`.
- **No generic purple/violet/cyan neon gradients**, gradient text on headings, or glowing dark-mode borders.
- **No nested card-in-card soup** — use subtle surfaces (`--cdk-bg-surface-subtle`), dividers, or spacing hierarchy inside cards.
- **No unstyled native controls** where an `@snowert/cdk` component exists (check `cdk-docs` `list_components` first).
- **No tracked all-caps label clutter** or fake marketing filler copy.
- **Advisory audit**: run `cdk_design_audit` (Impeccable `detect` + Hallmark `sloplint`) and `cdk_lint` after visual edits.
