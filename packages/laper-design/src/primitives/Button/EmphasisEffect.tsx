/**
 * [INPUT]: Host Button CSS custom properties (--btn-emphasis-bg, --btn-emphasis-from, --btn-emphasis-to)
 * [OUTPUT]: EmphasisEffect — lit top-to-bottom gradient and 1px inner highlight layer for colored buttons
 * [POS]: packages/laper-design/src/primitives/Button/EmphasisEffect.tsx — pure CSS visual depth layer
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';

const EmphasisEffect = React.memo(() => (
  <span
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 rounded-[inherit] bg-linear-to-b from-(--btn-emphasis-from) to-(--btn-emphasis-to) shadow-[inset_0_1px_0_0_var(--btn-emphasis-bg)] transition-colors duration-150 group-hover:from-(--btn-emphasis-bg)"
  />
));

EmphasisEffect.displayName = 'EmphasisEffect';

export default EmphasisEffect;
