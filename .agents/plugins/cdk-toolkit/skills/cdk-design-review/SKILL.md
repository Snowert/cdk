---
name: cdk-design-review
description: >-
  Bridge workflow combining @snowert/cdk (cdk-docs, cdk-lint, cdk-audit),
  DESIGN.md, Hallmark (page architecture & redesign), and Impeccable
  (critique, polish, steering & live browser overlay). Use when designing,
  redesigning, polishing, or auditing Angular UIs built with @snowert/cdk.
---

# CDK Design Review (`@snowert/cdk` + Hallmark + Impeccable)

Use this workflow whenever creating, redesigning, polishing, or auditing a
page or component built with `@snowert/cdk` (including consuming apps like
`alarm/firmware/web`).

## Hierarchy of Truth

Always resolve conflicts in this order:

1. **`@snowert/cdk` components & `var(--cdk-*)` tokens** (`cdk-docs` MCP).
2. **`DESIGN.md`** (`cdk-docs` → `get_design_guidelines`).
3. **Hallmark** (`hallmark` skill) — page structure, macrostructures, redesign flow, visual craft, and `sloplint.mjs`.
4. **Impeccable** (`impeccable` skill + `impeccable` MCP) — targeted steering (`critique`, `polish`, `bolder`, `quieter`, `distill`, `typeset`, `layout`, `harden`), live browser iteration, and deterministic `detect`.

Never replace `var(--cdk-*)` tokens with hardcoded hex colors, fonts, or px
values to satisfy a generic theme suggestion.

## 4-Step Workflow

### 1. Ground in `@snowert/cdk` & `DESIGN.md`
- Query `cdk-docs` first:
  - `list_components` (reuse existing `cdk-*` components before building raw HTML).
  - `get_theme_tokens` (`technique | organique` × `light | dark`).
  - `get_design_guidelines` (read `DESIGN.md` contract & anti-slop rules).

### 2. Structure / Redesign with Hallmark
- For new pages or structural redesigns, apply Hallmark's macrostructure,
  interaction-state, dark-mode, and craft guidance **mapped onto `var(--cdk-*)`
  tokens** and the active `technique` / `organique` identity.
- Preserve Angular Signals, routing, and service wiring during redesigns.

### 3. Critique, Steer & Live-Iterate with Impeccable
- Use Impeccable steering vocabulary (`critique`, `polish`, `bolder`, `quieter`,
  `distill`, `typeset`, `layout`, `harden`, `adapt`, `clarify`).
- For visual tweaks against a running dev server, use the native `impeccable`
  MCP server (live browser overlay).

### 4. Verify Deterministically
- Run **`cdk_design_audit`** (`cdk-audit` MCP, wraps both `impeccable detect`
  and Hallmark `sloplint.mjs`) — treat advisory findings pragmatically when a
  Hallmark page-stamp gate does not apply to an embedded Angular component.
- Run **`cdk_lint`** (`cdk-lint` MCP, `with_typecheck: true`) and confirm
  **0 findings, 0 typecheck diagnostics** before finishing.
- On the CDK repo itself, run `cdk_audit_tokens`, `cdk_check_layout`, and
  `check_docs_drift` when touching tokens or library components.
