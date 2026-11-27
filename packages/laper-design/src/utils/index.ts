/**
 * [INPUT]: ./cn · ./emphasize · ./platform · ./appVisibility · ./darkMode · ./frameLoop
 * [OUTPUT]: Shared utility primitives for Laper Design (`laper-design/utils`)
 * [POS]: packages/laper-design/src/utils/index.ts
 * [PROTOCOL]: Update this header on change.
 */

export { cn } from './cn';
export { emphasize } from './emphasize';
export {
  isMacOs,
  isWindows,
  isMobile,
  isWebKit,
  isSafari,
  isIOSWebKit,
  RENDER_CAPS,
  getModifierKey,
  getModifierKeyName,
} from './platform';
export { isAppVisible, subscribeAppVisibility } from './appVisibility';
export { isDarkMode, subscribeDarkMode } from './darkMode';
export {
  createFrameTask,
  useFrameTask,
  type FrameTick,
  type FrameTask,
  type FrameTaskOptions,
} from './frameLoop';
