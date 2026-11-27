/**
 * [INPUT]: React
 * [OUTPUT]: KeyboardHint component and KeyboardHintProps type
 * [POS]: packages/laper-design/src/primitives/KeyboardHint.tsx — sculpted keycap shortcut hint with key-alias normalization
 * [PROTOCOL]: Update this header on change.
 */

import * as React from 'react';

const KEY_ALIASES: Record<string, string> = {
  '\u21b5': 'Enter',
  '\u23ce': 'Enter',
  Return: 'Enter',
  return: 'Enter',
  enter: 'Enter',
  tab: 'Tab',
  esc: 'Esc',
  Escape: 'Esc',
  escape: 'Esc',
  cmd: 'Cmd',
  meta: 'Cmd',
  Meta: 'Cmd',
  shift: 'Shift',
  alt: 'Alt',
  option: 'Alt',
  Option: 'Alt',
  ctrl: 'Ctrl',
  control: 'Ctrl',
  Control: 'Ctrl',
  ArrowUp: '\u2191',
  ArrowDown: '\u2193',
  ArrowLeft: '\u2190',
  ArrowRight: '\u2192',
  Up: '\u2191',
  Down: '\u2193',
  Left: '\u2190',
  Right: '\u2192',
  Space: 'Space',
  ' ': 'Space',
  space: 'Space',
};

const normalizeKey = (key: React.ReactNode): React.ReactNode => {
  if (typeof key !== 'string') return key;
  return KEY_ALIASES[key] ?? key;
};

const KBD_BASE = [
  'inline-flex items-center justify-center select-none whitespace-nowrap',
  'h-6 min-w-12 px-2 rounded-lg',
  'text-[10px] font-semibold tracking-wider',
  'text-muted-foreground',
  'bg-gradient-to-b from-muted/60 to-muted',
].join(' ');

const KBD_INLINE_STYLE: React.CSSProperties = {
  border: '1.5px solid var(--border)',
  borderBottomWidth: '4px',
  textShadow: '0 1px 0 var(--laper-etch-highlight)',
  boxShadow: 'inset 0 1px 0 0 var(--laper-etch-highlight)',
  lineHeight: 1,
};

const KeyCap: React.FC<{
  content: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}> = ({ content, className = '', style }) => (
  <span
    className={`${KBD_BASE} ${className}`}
    style={{ ...KBD_INLINE_STYLE, ...(style || {}) }}
  >
    {content}
  </span>
);

export interface KeyboardHintProps {
  children?: React.ReactNode;
  keyName?: string;
  keys?: string[];
  separator?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
}

const DEFAULT_SEPARATOR = (
  <span className="text-muted-foreground/50 text-xs px-0.5">+</span>
);

const KeyboardHint: React.FC<KeyboardHintProps> = ({
  children,
  keyName,
  keys,
  separator = DEFAULT_SEPARATOR,
  className = '',
  style,
}) => {
  if (keys && keys.length > 0) {
    return (
      <span className="inline-flex items-center gap-1">
        {keys.map((k, i) => (
          <React.Fragment key={i}>
            {i > 0 && separator}
            <KeyCap
              content={normalizeKey(k)}
              className={className}
              style={style}
            />
          </React.Fragment>
        ))}
      </span>
    );
  }

  const raw = children ?? keyName ?? '';
  return (
    <KeyCap content={normalizeKey(raw)} className={className} style={style} />
  );
};

export { KeyboardHint };
export default KeyboardHint;
