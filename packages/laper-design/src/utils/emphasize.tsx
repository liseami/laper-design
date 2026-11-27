/**
 * [INPUT]: react
 * [OUTPUT]: emphasize(text) — renders inline *keyword* spans as bold italic <em>
 * [POS]: packages/laper-design/src/utils/emphasize.tsx
 * [PROTOCOL]: Update this header on change.
 */

import type { ReactNode } from 'react';

/** Renders `*keyword*` segments inside a string as bold italic `<em>` nodes; zero-overhead passthrough otherwise */
export function emphasize(text: string): ReactNode {
  if (typeof text !== 'string' || !text.includes('*')) return text;
  const parts = text.split(/\*([^*]+)\*/g);
  if (parts.length === 1) return text;
  return parts.map((seg, i) =>
    i % 2 === 1 ? (
      <em key={i} className="italic font-bold">
        {seg}
      </em>
    ) : (
      seg
    ),
  );
}
