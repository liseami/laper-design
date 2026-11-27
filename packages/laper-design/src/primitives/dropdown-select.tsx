/**
 * [INPUT]: React, lucide-react ChevronDown, cn from ../utils, DropdownMenu primitives
 * [OUTPUT]: DropdownSelect component and DropdownSelectProps / DropdownSelectLabels types
 * [POS]: packages/laper-design/src/primitives/dropdown-select.tsx — Input-matched dropdown selector control
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';
import { ChevronDown } from 'lucide-react';
import { cn } from '../utils';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from './dropdown-menu';

export interface DropdownSelectLabels {
  placeholder?: string;
}

export interface DropdownSelectProps {
  label?: string;
  value?: string;
  placeholder?: string;
  labels?: DropdownSelectLabels;
  children: React.ReactNode;
  className?: string;
  disabled?: boolean;
}

const DropdownSelect = ({
  label,
  value,
  placeholder,
  labels,
  children,
  className,
  disabled = false,
}: DropdownSelectProps) => {
  const finalPlaceholder = placeholder ?? labels?.placeholder ?? 'Select...';
  const [isOpen, setIsOpen] = React.useState(false);
  const [isHovered, setIsHovered] = React.useState(false);
  const triggerRef = React.useRef<HTMLDivElement>(null);
  const [triggerWidth, setTriggerWidth] = React.useState<number | undefined>(
    undefined,
  );

  React.useEffect(() => {
    if (triggerRef.current) {
      setTriggerWidth(triggerRef.current.offsetWidth);
    }
  }, [isOpen]);

  const isActive = isOpen || isHovered;

  const triggerElement = (
    <div
      ref={triggerRef}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className={cn(
        'flex w-full h-9 px-3 items-center justify-between',
        'bg-input',
        'text-foreground text-base',
        'rounded-xl',
        'border transition-[border-color,box-shadow] duration-200',
        disabled && 'opacity-60 cursor-not-allowed',
        !disabled && 'cursor-pointer',
        className,
      )}
      style={{
        borderColor: isActive ? 'var(--primary)' : 'var(--border)',
        boxShadow: isActive ? 'var(--glow-primary)' : 'none',
      }}
    >
      <span className={cn('truncate', !value && 'text-muted-foreground')}>
        {value || finalPlaceholder}
      </span>
      <ChevronDown
        size={14}
        className={cn(
          'text-muted-foreground shrink-0 ml-2 transition-transform duration-200',
          isOpen && 'rotate-180',
        )}
      />
    </div>
  );

  const selectElement = (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild disabled={disabled}>
        {triggerElement}
      </DropdownMenuTrigger>
      <DropdownMenuContent style={{ minWidth: triggerWidth }} align="start">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );

  if (label) {
    return (
      <div className="flex flex-col gap-2">
        <label className="block text-sm font-medium text-muted-foreground">
          {label}
        </label>
        {selectElement}
      </div>
    );
  }

  return selectElement;
};

DropdownSelect.displayName = 'DropdownSelect';

export { DropdownSelect };
