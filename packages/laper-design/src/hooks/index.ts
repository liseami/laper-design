/**
 * [INPUT]: ./useAsyncSubmit · ./useResizableWidth · ./useScrollEdges · ./useDomSelectionRect
 * [OUTPUT]: Pure UI hooks barrel (`laper-design/hooks`)
 * [POS]: packages/laper-design/src/hooks/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export {
  useAsyncSubmit,
  type UseAsyncSubmitOptions,
  type UseAsyncSubmitResult,
} from './useAsyncSubmit';
export {
  useResizableWidth,
  type ResizeEdge,
  type ResizableWidthStorage,
  type UseResizableWidthOptions,
  type ResizeHandleProps,
  type UseResizableWidthResult,
} from './useResizableWidth';
export { useScrollEdges, type ScrollEdges } from './useScrollEdges';
export {
  useDomSelectionRect,
  type DomSelectionSnapshot,
  type UseDomSelectionRectOptions,
} from './useDomSelectionRect';
