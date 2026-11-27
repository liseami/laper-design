/**
 * [INPUT]: React (useLayoutEffect, useState, RefObject), react-dom createPortal, Input from ./input
 * [OUTPUT]: RenameInput component and RenameInputProps type
 * [POS]: packages/laper-design/src/primitives/RenameInput.tsx — portal-mounted inline rename input anchored to a DOM element
 * [PROTOCOL]: Update this header on change.
 */

import type React from 'react';
import { useLayoutEffect, useState, type RefObject } from 'react';
import { createPortal } from 'react-dom';
import { Input } from './input';

const MIN_WIDTH = 128;

export interface RenameInputProps {
  /** Anchor element whose bounding rect positions the portal input */
  anchorRef: RefObject<HTMLElement | null>;
  initialValue: string;
  /** Called on Enter or blur; trimming/persistence is left to the caller */
  onCommit: (value: string) => void;
  onCancel: () => void;
}

export function RenameInput({
  anchorRef,
  initialValue,
  onCommit,
  onCancel,
}: RenameInputProps) {
  const [val, setVal] = useState(initialValue);
  const [box, setBox] = useState<{
    left: number;
    top: number;
    width: number;
  } | null>(null);

  useLayoutEffect(() => {
    const r = anchorRef.current?.getBoundingClientRect();
    if (r) {
      setBox({ left: r.left, top: r.top, width: Math.max(r.width, MIN_WIDTH) });
    }
  }, [anchorRef]);

  if (!box || typeof document === 'undefined') return null;
  return createPortal(
    <div
      data-rename-portal
      style={{
        position: 'fixed',
        left: box.left,
        top: box.top,
        width: box.width,
        zIndex: 1000,
      }}
    >
      <Input
        autoFocus
        value={val}
        onFocus={(e: React.FocusEvent<HTMLInputElement>) => e.target.select()}
        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
          setVal(e.target.value)
        }
        onBlur={() => onCommit(val)}
        onKeyDown={(e: React.KeyboardEvent<HTMLInputElement>) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            onCommit(val);
          } else if (e.key === 'Escape') {
            e.preventDefault();
            onCancel();
          }
        }}
        className="h-8 w-full text-sm"
      />
    </div>,
    document.body,
  );
}

export default RenameInput;
