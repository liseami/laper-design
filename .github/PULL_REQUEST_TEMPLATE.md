## Summary

<!-- Briefly describe what this PR changes and why. Link related issues if applicable (e.g., Fixes #12). -->

## Affected Subpaths

<!-- Check all that apply -->
- [ ] `laper-design/styles`
- [ ] `laper-design/tokens`
- [ ] `laper-design/motion`
- [ ] `laper-design/caret`
- [ ] `laper-design/primitives`
- [ ] `laper-design/signature`
- [ ] `laper-design/ai`
- [ ] `laper-design/effects`
- [ ] `laper-design/charts`
- [ ] `apps/playground` / Docs / Repo Infrastructure

## Verification

- [ ] `bun run typecheck` passes
- [ ] `bun run lint` passes
- [ ] `bun run test` passes
- [ ] `bun run build` passes (library + playground)
- [ ] Verified in both Light Mode and Dark Mode (`.dark`)

## Design System Invariants Checklist

- [ ] **Zero-overshoot motion**: All animations use `laper-design/motion` or `var(--ease-*)` and satisfy `ζ >= 1` / bezier `y <= 1`
- [ ] **Single shimmer law**: Uses `.laper-shimmer-band` (no duplicate shimmer keyframes or inline `<style>`)
- [ ] **Semantic tokens**: Uses CSS custom properties with light/dark parity (no hardcoded hex colors or repeated card `backdrop-blur` storms)
- [ ] **Zero business coupling**: No app-specific state, API calls, or external i18n runtime (uses optional `labels` props with English defaults)
- [ ] **Documentation sync**: Updated L3 file headers, local `AGENTS.md`, and README/playground demos as needed
