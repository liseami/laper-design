/**
 * [INPUT]: React, Loading from ../Loading, SIZE_CONFIG from ./constants
 * [OUTPUT]: ButtonContent component and ButtonContentProps type
 * [POS]: packages/laper-design/src/primitives/Button/ButtonContent.tsx — icon/loading/label layout layer for Button
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';
import { Loading } from '../Loading';
import { SIZE_CONFIG } from './constants';

const CUSTOM_ICON_SIZE = {
  small: 'w-4 h-4',
  medium: 'w-5 h-5',
  large: 'w-6 h-6',
} as const;

const LOADING_PX = {
  small: 14,
  medium: 16,
  large: 18,
} as const;

export interface ButtonContentProps {
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  customIcon?: React.ReactNode;
  size: 'small' | 'medium' | 'large';
  renderIcon: (icon: React.ReactNode) => React.ReactNode;
  children?: React.ReactNode;
}

const ButtonContent = React.memo(
  ({
    isLoading,
    leftIcon,
    rightIcon,
    customIcon,
    size,
    renderIcon,
    children,
  }: ButtonContentProps) => {
    const sizeConfig = SIZE_CONFIG[size];
    const customIconSizeClass = CUSTOM_ICON_SIZE[size];
    const loadingPx = LOADING_PX[size] || LOADING_PX.medium;

    return (
      <span
        className={`relative z-30 flex items-center justify-center ${sizeConfig.gap}`}
      >
        {customIcon ? (
          <span
            className={`flex items-center justify-center flex-shrink-0 rounded-md overflow-hidden ${customIconSizeClass}`}
          >
            {customIcon}
          </span>
        ) : isLoading ? (
          <span className="flex items-center justify-center flex-shrink-0">
            <Loading width={loadingPx} color="currentColor" />
          </span>
        ) : leftIcon ? (
          <span className="flex items-center justify-center flex-shrink-0">
            {renderIcon(leftIcon)}
          </span>
        ) : null}

        {children !== null &&
          children !== undefined &&
          children !== false &&
          children !== '' && (
            <span className={isLoading ? 'opacity-50' : 'opacity-100'}>
              {children}
            </span>
          )}

        {!isLoading && rightIcon && (
          <span className="flex items-center justify-center flex-shrink-0">
            {renderIcon(rightIcon)}
          </span>
        )}
      </span>
    );
  },
);

ButtonContent.displayName = 'ButtonContent';

export default ButtonContent;
