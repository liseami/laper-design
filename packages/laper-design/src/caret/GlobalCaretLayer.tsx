/**
 * [INPUT]: react (useEffect) · ./host (installCaret)
 * [OUTPUT]: GlobalCaretLayer (and CaretLayer alias) React mount component
 * [POS]: packages/laper-design/src/caret/GlobalCaretLayer.tsx — mount once at the app root.
 * [PROTOCOL]: Update this header on change.
 */

import { useEffect } from 'react';
import { installCaret } from './host';

export function GlobalCaretLayer(): null {
  useEffect(() => installCaret(), []);
  return null;
}

export default GlobalCaretLayer;
