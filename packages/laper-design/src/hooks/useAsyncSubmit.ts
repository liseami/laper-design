/**
 * [INPUT]: react (useCallback, useEffect, useRef, useState)
 * [OUTPUT]: useAsyncSubmit, UseAsyncSubmitOptions, UseAsyncSubmitResult
 * [POS]: packages/laper-design/src/hooks/useAsyncSubmit.ts — paint-safe, re-entry-guarded async submit hook.
 * [PROTOCOL]: Update this header on change.
 */

import { useCallback, useEffect, useRef, useState } from 'react';

export interface UseAsyncSubmitOptions {
  /** Optional error callback invoked when the submitted task throws */
  onError?: (error: unknown) => void;
}

export interface UseAsyncSubmitResult {
  /** True while an async submission is active */
  submitting: boolean;
  /** Runs `fn` after a double-rAF paint barrier so loading UI renders before heavy synchronous work */
  submit: (fn: () => Promise<void> | void) => Promise<void>;
}

export function useAsyncSubmit(options?: UseAsyncSubmitOptions): UseAsyncSubmitResult {
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const submit = useCallback(async (fn: () => Promise<void> | void): Promise<void> => {
    if (submittingRef.current) return;
    submittingRef.current = true;
    setSubmitting(true);

    await new Promise<void>((resolve) => {
      if (typeof requestAnimationFrame === 'undefined') {
        resolve();
        return;
      }
      requestAnimationFrame(() => {
        requestAnimationFrame(() => resolve());
      });
    });

    try {
      await fn();
    } catch (error) {
      if (optionsRef.current?.onError) {
        optionsRef.current.onError(error);
      } else {
        console.error('[useAsyncSubmit] submit failed:', error);
      }
    } finally {
      submittingRef.current = false;
      if (mountedRef.current) setSubmitting(false);
    }
  }, []);

  return { submitting, submit };
}
