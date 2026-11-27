/**
 * [INPUT]: Global .laper-shimmer-band CSS animation primitive
 * [OUTPUT]: ShinyLoadingEffect — compositor-thread loading shimmer overlay
 * [POS]: packages/laper-design/src/primitives/Button/ShinyLoadingEffect.tsx — loading visual layer for Button
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';

const ShinyLoadingEffect = React.memo(() => (
  <span aria-hidden className="laper-shimmer-band z-20" />
));

ShinyLoadingEffect.displayName = 'ShinyLoadingEffect';

export default ShinyLoadingEffect;
