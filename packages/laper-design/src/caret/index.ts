/**
 * [INPUT]: ./GlobalCaretLayer · ./host · ./physics
 * [OUTPUT]: GlobalCaretLayer, CaretLayer, installCaret, CARET_ATTR, NATIVE_CARET, physics types
 * [POS]: packages/laper-design/src/caret/index.ts (`laper-design/caret`)
 * [PROTOCOL]: Update this header on change.
 */

export { GlobalCaretLayer, GlobalCaretLayer as CaretLayer } from './GlobalCaretLayer';
export { installCaret, CARET_ATTR, NATIVE_CARET } from './host';
export type { CaretRect, CaretViewport, CaretCorners } from './physics';
