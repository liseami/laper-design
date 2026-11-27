/**
 * [INPUT]: Browser navigator / window / document globals (SSR-safe)
 * [OUTPUT]: isMacOs, isWindows, isMobile, isWebKit, isSafari, isIOSWebKit, RENDER_CAPS,
 *           getModifierKey, getModifierKeyName
 * [POS]: packages/laper-design/src/utils/platform.ts — zero-dependency OS & rendering engine detection.
 * [PROTOCOL]: Update this header on change.
 */

const UA: string = typeof navigator !== 'undefined' ? navigator.userAgent || '' : '';
const UA_PLATFORM: string =
  (typeof navigator !== 'undefined' &&
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform) ||
  '';

const IOS_UA_RE = /iPhone|iPad|iPod/;
const IPAD_DESKTOP_MODE: boolean =
  typeof navigator !== 'undefined' &&
  navigator.platform === 'MacIntel' &&
  navigator.maxTouchPoints > 1;

export const isMacOs: boolean = UA_PLATFORM
  ? UA_PLATFORM === 'macOS'
  : !IOS_UA_RE.test(UA) && /Macintosh|Mac OS X|Mac_PowerPC/.test(UA);

export const isWindows: boolean = UA_PLATFORM
  ? UA_PLATFORM === 'Windows'
  : /Windows/.test(UA) && !/Windows Phone|Windows Mobile|Windows CE|IEMobile/.test(UA);

export const isMobile: boolean =
  /Android|iPhone|iPad|iPod|webOS|BlackBerry|BB10|IEMobile|Windows Phone|Opera Mini|Mobi|Silk|Kindle|PlayBook/i.test(
    UA,
  ) || IPAD_DESKTOP_MODE;

interface WebKitFlags {
  isWebKit: boolean;
  isSafari: boolean;
  isIOSWebKit: boolean;
}

const detectWebKitFromEnv = (): WebKitFlags => {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return { isWebKit: false, isSafari: false, isIOSWebKit: false };
  }
  const win = window as Window & { chrome?: unknown };
  if (/\bElectron\//i.test(UA)) {
    return { isWebKit: false, isSafari: false, isIOSWebKit: false };
  }
  const uad = (
    navigator as Navigator & { userAgentData?: { brands?: Array<{ brand: string }> } }
  ).userAgentData;
  if (
    uad &&
    Array.isArray(uad.brands) &&
    uad.brands.some((b) => /Chrom|Edge|Opera|Brave/i.test(b.brand))
  ) {
    return { isWebKit: false, isSafari: false, isIOSWebKit: false };
  }
  if (typeof win.chrome !== 'undefined') {
    return { isWebKit: false, isSafari: false, isIOSWebKit: false };
  }
  if (/Gecko\/\d|Firefox\//i.test(UA) && !/FxiOS/i.test(UA)) {
    return { isWebKit: false, isSafari: false, isIOSWebKit: false };
  }
  if (!/AppleWebKit\//i.test(UA) || /Chrome\/|Chromium\/|Edg\/|OPR\/|Android/i.test(UA)) {
    return { isWebKit: false, isSafari: false, isIOSWebKit: false };
  }
  const ios = IOS_UA_RE.test(UA) || IPAD_DESKTOP_MODE;
  const safari =
    /Safari\//i.test(UA) &&
    !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo|MicroMessenger|WeChat|FBAN|FBAV/i.test(UA);
  return { isWebKit: true, isSafari: safari, isIOSWebKit: ios };
};

const resolveWebKitFlags = (): WebKitFlags => {
  if (typeof document !== 'undefined' && document.documentElement?.dataset?.engine === 'webkit') {
    const ds = document.documentElement.dataset;
    return {
      isWebKit: true,
      isIOSWebKit: ds.webkitPlatform === 'ios',
      isSafari: ds.browser === 'safari',
    };
  }
  return detectWebKitFromEnv();
};

const WEBKIT_FLAGS = resolveWebKitFlags();
export const isWebKit: boolean = WEBKIT_FLAGS.isWebKit;
export const isSafari: boolean = WEBKIT_FLAGS.isSafari;
export const isIOSWebKit: boolean = WEBKIT_FLAGS.isIOSWebKit;

/** Semantic rendering capabilities table used to gracefully degrade expensive GPU paths on WebKit */
export const RENDER_CAPS = Object.freeze({
  scrollPointerEventsGate: !isWebKit,
  allowWebGLPrismatic: !isWebKit,
  allowSvgTurbulenceBorder: !isWebKit,
  allowHeavyParticleBlur: !isWebKit,
  modalBackdropBlurPx: isWebKit ? 10 : 24,
});

export const getModifierKey = (): string => (isMacOs ? '⌘' : 'Ctrl');

export const getModifierKeyName = (): string => (isMacOs ? 'Command' : 'Ctrl');
