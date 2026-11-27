/**
 * [INPUT]: React, framer-motion (useReducedMotion), lucide-react icons, CircleButton from ../CircleButton, co-located ./Toast.css
 * [OUTPUT]: Toast, ToastContainer, and ToastProps / ToastContainerProps / ToastType / ToastLabels types
 * [POS]: packages/laper-design/src/primitives/Toast/index.tsx — stacked notification cards with hover expansion and pausable progress ring
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useReducedMotion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  Info,
  Sparkles,
  X,
  XCircle,
} from 'lucide-react';
import { CircleButton } from '../CircleButton';
import './Toast.css';

export type ToastType = 'success' | 'error' | 'info' | 'warning' | 'upgrade';
export type ToastId = string | number;

export interface ToastLabels {
  success?: string;
  error?: string;
  info?: string;
  warning?: string;
  upgrade?: string;
  dismiss?: string;
}

export interface ToastProps {
  id: ToastId;
  type: ToastType;
  /** Optional custom heading; falls back to labels[type] or English default */
  title?: React.ReactNode;
  message?: React.ReactNode;
  /** Optional secondary detail line */
  detail?: React.ReactNode;
  /** Optional custom icon slot replacing the default status icon */
  icon?: React.ReactNode;
  labels?: ToastLabels;
  duration?: number;
  closing?: boolean;
  onClose?: (id: ToastId) => void;
  onExited?: (id: ToastId) => void;
  index?: number;
  expanded?: boolean;
  offsetY?: number;
  frontWidth?: number;
  frontHeight?: number;
  reducedMotion?: boolean;
  registerNode?: (id: ToastId, node: HTMLElement | null) => void;
}

export interface ToastContainerProps {
  toasts: ToastProps[];
  requestCloseToast: (id: ToastId) => void;
  removeToast: (id: ToastId) => void;
  labels?: ToastLabels;
}

interface ToastSize {
  width: number;
  height: number;
}

type ToastStyle = React.CSSProperties & Record<string, string | number>;

const DEFAULT_DURATION = 5000;
const STACK_GAP = 12;
const TOAST_LIMIT = 3;
const EXIT_FALLBACK_MS = 700;

const DEFAULT_TITLES: Record<ToastType, string> = {
  success: 'Success',
  error: 'Error',
  info: 'Info',
  warning: 'Warning',
  upgrade: 'Upgrade',
};

const ICONS: Record<
  ToastType,
  React.ComponentType<{ size?: number; style?: React.CSSProperties }>
> = {
  success: Check,
  error: XCircle,
  info: Info,
  warning: AlertTriangle,
  upgrade: Sparkles,
};

const STATUS_COLORS: Record<ToastType, string> = {
  success: 'var(--success)',
  error: '#a85751',
  warning: '#9b7d4c',
  info: '#4a6b7c',
  upgrade: 'var(--primary)',
};

const getColorConfig = (type: ToastType) => {
  const baseColor = STATUS_COLORS[type] ?? STATUS_COLORS.info;
  return {
    iconColor: baseColor,
    bgGradient: `linear-gradient(180deg, color-mix(in srgb, ${baseColor} 4%, transparent), color-mix(in srgb, ${baseColor} 28%, transparent))`,
    borderGradient: `linear-gradient(180deg, color-mix(in srgb, ${baseColor} 24%, transparent), color-mix(in srgb, ${baseColor} 44%, transparent))`,
  };
};

function usePausableTimeout(
  fire: () => void,
  duration: number,
  { paused, disabled }: { paused: boolean; disabled: boolean },
) {
  const remainingRef = useRef(duration);
  const startedAtRef = useRef(0);
  const fireRef = useRef(fire);
  useEffect(() => {
    fireRef.current = fire;
  }, [fire]);

  useEffect(() => {
    if (disabled || paused) return undefined;
    startedAtRef.current = Date.now();
    const timer = setTimeout(() => fireRef.current(), remainingRef.current);
    return () => {
      clearTimeout(timer);
      remainingRef.current = Math.max(
        0,
        remainingRef.current - (Date.now() - startedAtRef.current),
      );
    };
  }, [paused, disabled]);
}

const noop = () => {};

export const Toast = ({
  id,
  type,
  title,
  message,
  detail,
  icon,
  labels,
  duration = DEFAULT_DURATION,
  closing = false,
  onClose,
  onExited = noop,
  index = 0,
  expanded = false,
  offsetY = 0,
  frontWidth,
  frontHeight,
  reducedMotion = false,
  registerNode,
}: ToastProps) => {
  const staged = typeof registerNode === 'function';
  const [starting, setStarting] = useState(staged && !reducedMotion);

  useLayoutEffect(() => {
    if (!starting) return undefined;
    const raf = requestAnimationFrame(() => setStarting(false));
    return () => cancelAnimationFrame(raf);
  }, [starting]);

  usePausableTimeout(() => onClose?.(id), duration, {
    paused: expanded,
    disabled: closing || !onClose,
  });

  useEffect(() => {
    if (!closing) return undefined;
    const timer = setTimeout(
      () => onExited(id),
      reducedMotion ? 0 : EXIT_FALLBACK_MS,
    );
    return () => clearTimeout(timer);
  }, [closing, id, onExited, reducedMotion]);

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (
      closing &&
      e.target === e.currentTarget &&
      e.propertyName === 'transform'
    ) {
      onExited(id);
    }
  };

  const setRef = useCallback(
    (node: HTMLElement | null) => {
      if (staged) registerNode(id, node);
    },
    [id, registerNode, staged],
  );

  const Icon = ICONS[type] ?? Info;
  const config = getColorConfig(type);
  const behind = staged && index > 0 && !expanded && !closing;
  const limited = staged && !closing && index >= TOAST_LIMIT;

  const heading = title ?? labels?.[type] ?? DEFAULT_TITLES[type];
  const dismissLabel = labels?.dismiss ?? 'Dismiss';

  return (
    <div
      ref={setRef}
      data-starting={starting ? '' : undefined}
      data-ending={closing ? '' : undefined}
      data-expanded={expanded ? '' : undefined}
      data-behind={behind ? '' : undefined}
      data-limited={limited ? '' : undefined}
      onTransitionEnd={handleTransitionEnd}
      className={`${
        staged ? 'laper-toast' : 'relative'
      } px-4 py-3 rounded-2xl flex items-center gap-3 min-w-75 max-w-125`}
      style={
        {
          '--toast-index': index,
          '--toast-offset-y': `${offsetY}px`,
          ...(behind && frontWidth
            ? { width: frontWidth, height: frontHeight }
            : {}),
          background:
            'linear-gradient(90deg, var(--background), var(--muted) 50%, var(--background))',
          border: '2px solid var(--muted)',
          boxShadow:
            '0 0 0 2px var(--background), 0 8px 24px rgba(0, 0, 0, 0.08)',
        } as ToastStyle
      }
    >
      <div className="laper-toast-content flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center relative">
        <div
          className="absolute inset-0 rounded-full"
          style={{
            background: config.borderGradient,
            padding: '2px',
            WebkitMask:
              'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            WebkitMaskComposite: 'xor',
            mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
            maskComposite: 'exclude',
          }}
        />
        <div
          className="absolute inset-0 rounded-full"
          style={{
            boxShadow:
              '0 0 0 2px var(--background), 0 0 0 3px rgba(0, 0, 0, 0.04)',
          }}
        />
        <div
          className="relative z-10 w-full h-full rounded-full flex items-center justify-center"
          style={{ background: config.bgGradient }}
        >
          {icon ?? (
            <Icon
              size={20}
              style={{ color: config.iconColor }}
              aria-hidden="true"
            />
          )}
        </div>
      </div>

      <div className="laper-toast-content flex-1 flex flex-col gap-0.5">
        <div className="text-sm font-semibold leading-[1.4em] text-foreground">
          {heading}
        </div>
        {message && (
          <div className="text-sm font-normal leading-[1.4em] text-foreground/[0.68]">
            {message}
          </div>
        )}
        {detail && (
          <div className="text-xs font-normal leading-[1.4em] text-muted-foreground">
            {detail}
          </div>
        )}
      </div>

      <div className="laper-toast-content flex-shrink-0 relative">
        <svg className="absolute inset-0 w-10 h-10 -rotate-90 z-10 pointer-events-none">
          <circle
            cx="20"
            cy="20"
            r="17"
            fill="none"
            stroke={config.iconColor}
            strokeWidth="3"
            strokeDasharray="106.814"
            strokeDashoffset="0"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="opacity-50 animate-[toast-progress_5s_linear_forwards] motion-reduce:animate-none"
            style={{
              animationDuration: `${duration}ms`,
              animationPlayState: expanded ? 'paused' : 'running',
            }}
          />
        </svg>
        <CircleButton
          icon={<X strokeWidth={2.5} />}
          onClick={() => onClose?.(id)}
          className="!w-10 !h-10 toast-close-btn"
          style={{ '--toast-icon-color': config.iconColor } as ToastStyle}
          title={dismissLabel}
        />
      </div>
    </div>
  );
};

export const ToastContainer = ({
  toasts,
  requestCloseToast,
  removeToast,
  labels,
}: ToastContainerProps) => {
  const reducedMotion = Boolean(useReducedMotion());
  const [expanded, setExpanded] = useState(false);
  const [sizes, setSizes] = useState<Map<ToastId, ToastSize>>(() => new Map());
  const observerRef = useRef<ResizeObserver | null>(null);
  const nodesRef = useRef<Map<ToastId, HTMLElement>>(new Map());

  const registerNode = useCallback((id: ToastId, node: HTMLElement | null) => {
    const prev = nodesRef.current.get(id);
    if (prev === node) return;
    if (prev) observerRef.current?.unobserve(prev);
    if (node) {
      nodesRef.current.set(id, node);
      observerRef.current?.observe(node);
    } else {
      nodesRef.current.delete(id);
      setSizes((m) => {
        if (!m.has(id)) return m;
        const next = new Map(m);
        next.delete(id);
        return next;
      });
    }
  }, []);

  useLayoutEffect(() => {
    if (typeof ResizeObserver === 'undefined') return undefined;
    const ro = new ResizeObserver((entries) => {
      setSizes((m) => {
        const next = new Map(m);
        for (const entry of entries) {
          const id = [...nodesRef.current].find(
            ([, el]) => el === entry.target,
          )?.[0];
          if (id === undefined) continue;
          if (entry.target.hasAttribute('data-behind')) continue;
          const { width, height } = entry.target.getBoundingClientRect();
          next.set(id, { width, height });
        }
        return next;
      });
    });
    observerRef.current = ro;
    nodesRef.current.forEach((el) => ro.observe(el));
    return () => {
      ro.disconnect();
      observerRef.current = null;
    };
  }, []);

  const ordered = useMemo(() => {
    const live = toasts.filter((tst) => !tst.closing).reverse();
    const ending = toasts.filter((tst) => tst.closing);
    return [...live, ...ending];
  }, [toasts]);

  const front = ordered.find((tst) => !tst.closing);
  const frontSize = front ? sizes.get(front.id) : undefined;

  let acc = 0;
  const laidOut = ordered.map((tst, i) => {
    const offsetY = acc;
    if (!tst.closing) {
      acc += (sizes.get(tst.id)?.height ?? frontSize?.height ?? 0) + STACK_GAP;
    }
    return { tst, index: i, offsetY };
  });
  const liveCount = ordered.filter((tst) => !tst.closing).length;
  const viewportHeight = expanded
    ? Math.max(0, acc - STACK_GAP)
    : (frontSize?.height ?? 0) +
      Math.min(Math.max(liveCount - 1, 0), TOAST_LIMIT - 1) * STACK_GAP;

  useEffect(() => {
    if (toasts.length === 0) setExpanded(false);
  }, [toasts.length]);

  return (
    <div
      className="laper-toast-viewport fixed bottom-6 left-1/2 z-[9999] w-125 max-w-[calc(100vw-2rem)]"
      data-reduced-motion={reducedMotion ? '' : undefined}
      style={{ height: viewportHeight }}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setExpanded(false);
        }
      }}
      role="status"
      aria-live="polite"
      aria-atomic="true"
    >
      {laidOut.map(({ tst, index, offsetY }) => (
        <Toast
          key={tst.id}
          labels={labels}
          {...tst}
          index={index}
          offsetY={offsetY}
          expanded={expanded}
          frontWidth={frontSize?.width}
          frontHeight={frontSize?.height}
          reducedMotion={reducedMotion}
          registerNode={registerNode}
          onClose={requestCloseToast}
          onExited={removeToast}
        />
      ))}
    </div>
  );
};

export default Toast;
