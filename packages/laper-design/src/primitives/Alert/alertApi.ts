/**
 * [INPUT]: React createElement/isValidElement, react-dom/client createRoot, StandaloneAlertModal
 * [OUTPUT]: Alert imperative Promise API (confirm, info, warning, error, success, delete)
 * [POS]: packages/laper-design/src/primitives/Alert/alertApi.ts — imperative facade managing transient React roots
 * [PROTOCOL]: Update this header on change.
 */

import { createElement, isValidElement } from 'react';
import { createRoot } from 'react-dom/client';
import { StandaloneAlertModal, type AlertOptions } from './index';

const CLEANUP_DELAY = 200;

const isOptionsObject = (value: unknown): value is AlertOptions =>
  value !== null &&
  typeof value === 'object' &&
  !Array.isArray(value) &&
  !isValidElement(value);

export const Alert = {
  confirm: (options: AlertOptions = {}) =>
    new Promise<boolean>((resolve) => {
      if (typeof document === 'undefined') {
        resolve(false);
        return;
      }
      const container = document.createElement('div');
      document.body.appendChild(container);
      const root = createRoot(container);

      const cleanup = () => {
        setTimeout(() => {
          root.unmount();
          container.remove();
        }, CLEANUP_DELAY);
      };

      root.render(
        createElement(StandaloneAlertModal, {
          ...options,
          onConfirm: async () => {
            await options.onConfirm?.();
            cleanup();
            resolve(true);
          },
          onCancel: () => {
            cleanup();
            resolve(false);
            options.onCancel?.();
          },
        }),
      );
    }),

  info: (
    titleOrOptions: string | AlertOptions,
    message?: string,
    options: AlertOptions = {},
  ) => {
    const opts = isOptionsObject(titleOrOptions)
      ? titleOrOptions
      : { title: titleOrOptions, message, ...options };
    return Alert.confirm({
      ...opts,
      showCancel: false,
      confirmText: opts.confirmText || opts.labels?.gotIt || 'Got it',
      isDanger: false,
    });
  },

  warning: (
    titleOrOptions: string | AlertOptions,
    message?: string,
    options: AlertOptions = {},
  ) => {
    const opts = isOptionsObject(titleOrOptions)
      ? titleOrOptions
      : { title: titleOrOptions, message, ...options };
    return Alert.confirm({ ...opts, isDanger: false });
  },

  error: (
    titleOrOptions: string | AlertOptions,
    message?: string,
    options: AlertOptions = {},
  ) => {
    const opts = isOptionsObject(titleOrOptions)
      ? titleOrOptions
      : { title: titleOrOptions, message, ...options };
    return Alert.confirm({
      ...opts,
      showCancel: false,
      confirmText: opts.confirmText || opts.labels?.gotIt || 'Got it',
      isDanger: true,
    });
  },

  success: (
    titleOrOptions: string | AlertOptions,
    message?: string,
    options: AlertOptions = {},
  ) => {
    const opts = isOptionsObject(titleOrOptions)
      ? titleOrOptions
      : { title: titleOrOptions, message, ...options };
    return Alert.confirm({
      ...opts,
      showCancel: false,
      confirmText: opts.confirmText || opts.labels?.ok || 'OK',
      isDanger: false,
    });
  },

  delete: (itemName: string, options: AlertOptions = {}) =>
    Alert.confirm({
      ...options,
      title:
        options.title ||
        options.labels?.deleteTitle?.(itemName) ||
        `Delete ${itemName}?`,
      message:
        options.message ||
        options.labels?.deleteMessage?.(itemName) ||
        `Are you sure you want to delete "${itemName}"? This action cannot be undone.`,
      confirmText:
        options.confirmText || options.labels?.deleteConfirm || 'Delete',
      isDanger: true,
    }),
};
