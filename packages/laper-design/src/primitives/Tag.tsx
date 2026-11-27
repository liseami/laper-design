/**
 * [INPUT]: React, lucide-react X icon
 * [OUTPUT]: Tag, TagGroup, and prop/variant types
 * [POS]: packages/laper-design/src/primitives/Tag.tsx — semantic pill tags with optional close button and overflow grouping
 * [PROTOCOL]: Update this header on change.
 */

import React, { useMemo, useCallback, type ReactNode } from 'react';
import { X } from 'lucide-react';

export type TagVariant = 'default' | 'outlined' | 'solid';
export type TagSize = 'xs' | 'sm' | 'md';
export type TagColor = 'default' | 'primary' | 'success' | 'warning' | 'danger';

export interface TagProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: TagVariant;
  size?: TagSize;
  color?: TagColor;
  closable?: boolean;
  onClose?: () => void;
  closeLabel?: string;
  icon?: ReactNode;
  className?: string;
}

export type TagItem =
  | string
  | number
  | { id?: string | number; label?: ReactNode };

export interface TagGroupProps extends React.HTMLAttributes<HTMLDivElement> {
  tags?: TagItem[];
  size?: TagSize;
  color?: TagColor;
  variant?: TagVariant;
  className?: string;
  onRemove?: (tag: TagItem, index: number) => void;
  max?: number;
}

const ICON_SIZE: Record<TagSize, number> = {
  xs: 10,
  sm: 12,
  md: 14,
};

const SIZE_STYLES: Record<TagSize, string> = {
  xs: 'px-1.5 py-0.5 text-xs',
  sm: 'px-2 py-0.5 text-sm',
  md: 'px-2.5 py-1 text-base',
};

const COLOR_STYLES: Record<TagColor, Record<TagVariant, string>> = {
  default: {
    default: 'bg-accent text-foreground',
    outlined: 'border border-border text-foreground',
    solid: 'bg-muted-foreground text-background',
  },
  primary: {
    default: 'bg-accent text-primary',
    outlined: 'border border-primary text-primary',
    solid: 'bg-primary text-primary-foreground',
  },
  success: {
    default: 'bg-accent text-success',
    outlined: 'border border-success text-success',
    solid: 'bg-success text-primary-foreground',
  },
  warning: {
    default: 'bg-warning/10 text-warning',
    outlined: 'border border-warning text-warning',
    solid: 'bg-warning text-background',
  },
  danger: {
    default: 'bg-error/10 text-error',
    outlined: 'border border-error text-error',
    solid: 'bg-error text-background',
  },
};

const Tag = ({
  children,
  variant = 'default',
  size = 'sm',
  color = 'default',
  closable = false,
  onClose,
  closeLabel = 'Remove',
  icon,
  className = '',
  ...props
}: TagProps) => {
  const handleClose = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      onClose?.();
    },
    [onClose],
  );

  const tagClasses = useMemo(() => {
    const baseStyles =
      'inline-flex items-center gap-1 rounded-full transition-colors';
    return `${baseStyles} ${SIZE_STYLES[size]} ${COLOR_STYLES[color][variant]} ${className}`;
  }, [size, color, variant, className]);

  const closeIconSize = ICON_SIZE[size];

  return (
    <span className={tagClasses} {...props}>
      {icon && <span className="flex-shrink-0">{icon}</span>}
      <span>{children}</span>
      {closable && (
        <button
          type="button"
          onClick={handleClose}
          aria-label={closeLabel}
          className="flex-shrink-0 ml-0.5 hover:opacity-70 transition-opacity"
        >
          <X size={closeIconSize} strokeWidth={2.5} aria-hidden="true" />
        </button>
      )}
    </span>
  );
};

export const TagGroup = ({
  tags = [],
  size = 'sm',
  color = 'default',
  variant = 'default',
  className = '',
  onRemove,
  max,
  ...props
}: TagGroupProps) => {
  const { displayTags, remainingCount } = useMemo(() => {
    const display = max ? tags.slice(0, max) : tags;
    const remaining = max && tags.length > max ? tags.length - max : 0;
    return { displayTags: display, remainingCount: remaining };
  }, [tags, max]);

  return (
    <div className={`flex flex-wrap gap-1 ${className}`} {...props}>
      {displayTags.map((tag, index) => (
        <Tag
          key={
            (typeof tag === 'object' && tag !== null ? tag.id : undefined) ??
            index
          }
          size={size}
          color={color}
          variant={variant}
          closable={Boolean(onRemove)}
          onClose={() => onRemove?.(tag, index)}
        >
          {(typeof tag === 'object' && tag !== null
            ? tag.label ?? ''
            : tag) as ReactNode}
        </Tag>
      ))}
      {remainingCount > 0 && (
        <Tag size={size} color="default" variant="outlined">
          +{remainingCount}
        </Tag>
      )}
    </div>
  );
};

export { Tag };
export default Tag;
