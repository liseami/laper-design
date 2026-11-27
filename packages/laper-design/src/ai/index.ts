/**
 * [INPUT]: ./ThinkingTrace · ./ToolTrace · ./GlideMenu · ./StreamText · ./PixelLoader · ./CodeBlock · ./ShimmerText
 * [OUTPUT]: AI-native interaction primitives barrel (`laper-design/ai`)
 * [POS]: packages/laper-design/src/ai/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export {
  ThinkingTrace,
  type ThinkingTraceLabels,
  type ThinkingTraceProps,
} from './ThinkingTrace';
export { useMeasuredHeight } from './ThinkingTrace/useMeasuredHeight';
export { useSmoothStreamText } from './ThinkingTrace/useSmoothStreamText';
export { useTraceDisclosure } from './ThinkingTrace/useTraceDisclosure';

export {
  ToolTrace,
  type ToolTraceItem,
  type ToolTraceProps,
  type ToolTraceStatus,
  type ToolTraceStatusLabels,
} from './ToolTrace';

export {
  GlideMenu,
  GlideMenuRow,
  type GlideMenuProps,
  type GlideMenuRowProps,
} from './GlideMenu';

export {
  StreamText,
  type StreamTextProps,
} from './StreamText';
export {
  useStreamReveal,
  type StreamRevealOptions,
} from './StreamText/useStreamReveal';

export {
  PixelLoader,
  type PixelLoaderProps,
  type PixelLoaderSize,
  type PixelLoaderVariant,
} from './PixelLoader';
export {
  useElapsed,
  formatElapsed,
} from './PixelLoader/useElapsed';

export {
  CodeBlock,
  type CodeBlockLabels,
  type CodeBlockProps,
} from './CodeBlock';
export {
  tokenizeLine,
  type CodeToken,
  type CodeTokenKind,
} from './CodeBlock/tokenize';
export { useCopyFeedback } from './CodeBlock/useCopyFeedback';

export {
  ShimmerText,
  type ShimmerTextProps,
} from './ShimmerText';
