/**
 * [INPUT]: React, framer-motion, TRANSITION & VARIANTS from ../../motion, Button from ../Button, AppleCard from ../AppleCard
 * [OUTPUT]: AlertModal, StandaloneAlertModal, AlertOptions, AlertModalProps, AlertLabels
 * [POS]: packages/laper-design/src/primitives/Alert/index.tsx — self-contained modal confirmation dialog with focus trap and async confirm loading
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '../Button';
import { AppleCard } from '../AppleCard';
import { TRANSITION, VARIANTS } from '../../motion';

const CLEANUP_DELAY = 200;
const Z_INDEX = 99999;
const ALERT_WIDTH = '420px';

const BACKDROP_MOTION = {
  ...VARIANTS.backdropFade,
  transition: TRANSITION.dialog,
};

const MODAL_MOTION = {
  ...VARIANTS.dialogPop,
  transition: TRANSITION.dialog,
};

export interface AlertLabels {
  defaultTitle?: string;
  confirm?: string;
  cancel?: string;
  gotIt?: string;
  ok?: string;
  deleteConfirm?: string;
  deleteTitle?: (item: string) => string;
  deleteMessage?: (item: string) => string;
}

export interface AlertOptions {
  title?: string;
  message?: string;
  children?: React.ReactNode;
  confirmText?: string;
  cancelText?: string;
  labels?: AlertLabels;
  isDanger?: boolean;
  showCancel?: boolean;
  onConfirm?: () => unknown;
  onCancel?: () => void;
}

export interface AlertModalProps extends AlertOptions {
  isLoading?: boolean;
}

export const AlertModal = ({
  title,
  message,
  children,
  confirmText,
  cancelText,
  labels,
  isDanger = false,
  showCancel = true,
  isLoading = false,
  onConfirm,
  onCancel,
}: AlertModalProps) => {
  const resolvedTitle = title ?? labels?.defaultTitle ?? 'Notice';
  const resolvedConfirm = confirmText ?? labels?.confirm ?? 'Confirm';
  const resolvedCancel = cancelText ?? labels?.cancel ?? 'Cancel';

  return (
    <AppleCard
      className="relative flex flex-col overflow-hidden min-h-0 max-h-[90vh]"
      style={{ width: ALERT_WIDTH, maxWidth: '90vw' }}
      radius="2xl"
      shadowLevel={1}
      border
    >
      {(resolvedTitle || message) && (
        <div className="px-6 pt-6 pb-0 flex-shrink-0">
          {resolvedTitle && (
            <h2 className="text-2xl font-normal text-foreground m-0">
              {resolvedTitle}
            </h2>
          )}
          {message && (
            <p className="text-sm text-muted-foreground mt-2 mb-0">{message}</p>
          )}
        </div>
      )}

      {children && (
        <div className="flex-1 min-h-0 overflow-y-auto px-6 pt-4">
          {children}
        </div>
      )}

      <div className="px-6 pb-6 pt-6 flex justify-end items-center flex-shrink-0">
        <div className="flex items-center gap-3">
          {showCancel && (
            <Button
              variant="secondary"
              size="medium"
              onClick={onCancel}
              disabled={isLoading}
            >
              {resolvedCancel}
            </Button>
          )}
          <Button
            variant={isDanger ? 'danger' : 'primary'}
            size="medium"
            onClick={onConfirm}
            loading={isLoading}
            disabled={isLoading}
          >
            {resolvedConfirm}
          </Button>
        </div>
      </div>
    </AppleCard>
  );
};

export const StandaloneAlertModal = ({
  title,
  message,
  children,
  confirmText,
  cancelText,
  labels,
  isDanger,
  showCancel = true,
  onConfirm,
  onCancel,
}: AlertOptions) => {
  const [isOpen, setIsOpen] = React.useState(true);
  const [isLoading, setIsLoading] = React.useState(false);
  const dialogRef = React.useRef<HTMLDivElement>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    const el = dialogRef.current;
    if (!el) return;
    const previousFocus = document.activeElement as HTMLElement | null;

    const getFocusable = (): HTMLElement[] =>
      Array.from(
        el.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((n) => {
        const s = window.getComputedStyle(n);
        return s.display !== 'none' && s.visibility !== 'hidden';
      });

    requestAnimationFrame(() => {
      const list = getFocusable();
      if (list.length > 0) {
        const target = isDanger && showCancel ? list[0] : list[list.length - 1];
        target.focus();
      } else {
        el.focus();
      }
    });

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && showCancel && !isLoading) {
        e.preventDefault();
        setIsOpen(false);
        setTimeout(() => onCancel?.(), CLEANUP_DELAY);
        return;
      }
      if (e.key !== 'Tab') return;
      const list = getFocusable();
      if (list.length === 0) {
        e.preventDefault();
        return;
      }
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };

    el.addEventListener('keydown', handleKey);
    return () => {
      el.removeEventListener('keydown', handleKey);
      if (
        previousFocus &&
        typeof previousFocus.focus === 'function' &&
        el.contains(document.activeElement)
      ) {
        previousFocus.focus();
      }
    };
  }, [isOpen, isDanger, showCancel, isLoading, onCancel]);

  const handleConfirm = async () => {
    setIsLoading(true);
    try {
      await onConfirm?.();
      setIsOpen(false);
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const handleCancel = () => {
    if (isLoading) return;
    setIsOpen(false);
    setTimeout(() => onCancel?.(), CLEANUP_DELAY);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            {...BACKDROP_MOTION}
            onClick={showCancel && !isLoading ? handleCancel : undefined}
            className="fixed inset-0 bg-black/40"
            style={{ zIndex: Z_INDEX }}
          />

          <motion.div
            ref={dialogRef}
            role="alertdialog"
            aria-modal="true"
            tabIndex={-1}
            {...MODAL_MOTION}
            className="fixed inset-0 flex items-center justify-center p-4 focus:outline-none"
            style={{ zIndex: Z_INDEX + 1 }}
          >
            <AlertModal
              title={title}
              message={message}
              confirmText={confirmText}
              cancelText={cancelText}
              labels={labels}
              isDanger={isDanger}
              showCancel={showCancel}
              isLoading={isLoading}
              onConfirm={handleConfirm}
              onCancel={handleCancel}
            >
              {children}
            </AlertModal>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default AlertModal;
