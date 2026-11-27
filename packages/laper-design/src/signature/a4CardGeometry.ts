/**
 * [INPUT]: Pure ISO A4 (210:297) geometry constants
 * [OUTPUT]: A4_CARD_STYLE and A4_BINDING_HOLES_STYLE
 * [POS]: packages/laper-design/src/signature/a4CardGeometry.ts
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';

const CARD_WIDTH = 180;
const CARD_ASPECT_RATIO = 210 / 297;

export const A4_CARD_STYLE: React.CSSProperties = {
  width: `${CARD_WIDTH}px`,
  height: `${CARD_WIDTH / CARD_ASPECT_RATIO}px`,
};

export const A4_BINDING_HOLES_STYLE: React.CSSProperties = {
  backgroundImage: `
    radial-gradient(circle, transparent 2px, transparent 2px),
    repeating-linear-gradient(
      to bottom,
      transparent 0px,
      transparent 6px,
      var(--color-border) 6px,
      var(--color-border) 7px,
      transparent 7px,
      transparent 13px
    )
  `,
  backgroundSize: '5px 13px, 1px 13px',
  backgroundPosition: 'center center, right center',
  backgroundRepeat: 'repeat-y, repeat-y',
};
