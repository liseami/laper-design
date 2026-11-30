# dither-kit vendoring record

- Upstream: `Boring-Software-Inc/dither-kit`
- Registry item: `Boring-Software-Inc/dither-kit/dither-kit`
- Pinned source commit: `5ac0029b2fa793ba8312084b4baf85830dff88f4`
- Upstream package version: `0.1.0`
- Upstream package license declaration: `MIT` (the upstream `package.json` `license` field; the upstream repo ships no `LICENSE` file)
- Upstream author: Boring Software Inc.
- Docs & live demos: https://tripwire.sh/dither-kit
- Imported: `2026-07-12`

## Local hardening in `laper-design`

- Exposed through `laper-design/charts` (`cartesian.tsx` and `polar.tsx`) for subpath tree-shaking.
- Uses `framer-motion` (`motion`) directly so consumers do not need `<LazyMotion>`.
- Uses React `useContext` + `.Provider` for seamless React 18 and React 19 compatibility.
- Resolves canvas palettes from `--laper-dither-*-{fill,line,star}` CSS custom properties defined in `laper-design/styles/tokens.css`, with automatic cache invalidation on dark-mode toggle.
- Replaces continuous rAF loops in all four `*-canvas.tsx` renderers with `laper-design/utils` `createFrameTask` (viewport & tab visibility gated, sleep-when-idle).
- Supports accessible `ariaLabel`, `ariaDescription`, `labels?: { ariaLabel?: string }`, Legend `aria-pressed`, and custom tooltip `content` renderers.
- Full strict TypeScript (`strict: true`, `verbatimModuleSyntax: true`) with zero `any`.
