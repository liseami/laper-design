/**
 * [INPUT]: React
 * [OUTPUT]: Text typography primitive and TextProps type
 * [POS]: packages/laper-design/src/primitives/Text.tsx — semantic text component mapped to the compressed 6-step type scale
 * [PROTOCOL]: Update this header on change.
 */

import React from 'react';

export interface TextProps
  extends Omit<React.HTMLAttributes<HTMLElement>, 'children'> {
  as?: React.ElementType;
  variant?: string;
  size?: string | number;
  weight?: string | number;
  color?: string;
  align?: 'left' | 'center' | 'right' | 'justify';
  className?: string;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}

const VARIANT_CLASSES: Record<string, string> = {
  h1: 'text-2xl font-semibold',
  h2: 'text-2xl font-semibold',
  h3: 'text-2xl font-semibold',
  h4: 'text-2xl font-semibold',
  h5: 'text-xl font-semibold',
  h6: 'text-lg font-semibold',
  body: 'text-base font-normal',
  bodySmall: 'text-base font-normal',
  label: 'text-xs font-semibold uppercase',
  button: 'text-base font-normal',
  buttonSmall: 'text-base font-normal',
  caption: 'text-base font-normal',
  code: 'text-base font-normal font-mono',
};

const ALIGN_CLASSES: Record<string, string> = {
  left: 'text-left',
  center: 'text-center',
  right: 'text-right',
  justify: 'text-justify',
};

const COLOR_CLASSES: Record<string, string> = {
  foreground: 'text-foreground',
  muted: 'text-muted-foreground',
  primary: 'text-primary',
  secondary: 'text-secondary-foreground',
  accent: 'text-accent-foreground',
  destructive: 'text-destructive',
};

const WEIGHT_CLASSES: Record<string | number, string> = {
  100: 'font-thin',
  200: 'font-extralight',
  300: 'font-light',
  400: 'font-normal',
  500: 'font-medium',
  600: 'font-semibold',
  700: 'font-bold',
  800: 'font-extrabold',
  900: 'font-black',
};

const SIZE_CLASSES: Record<string, string> = {
  '11px': 'text-xs',
  '12px': 'text-xs',
  '13px': 'text-sm',
  '14px': 'text-base',
  '15px': 'text-base',
  '16px': 'text-base',
  '17px': 'text-lg',
  '18px': 'text-lg',
  '20px': 'text-xl',
  '24px': 'text-2xl',
  '28px': 'text-2xl',
  '30px': 'text-2xl',
  '32px': 'text-2xl',
  '36px': 'text-2xl',
  '48px': 'text-2xl',
  '52px': 'text-2xl',
};

const Text = ({
  as: Component = 'span',
  variant = 'body',
  size,
  weight,
  color,
  align = 'left',
  className = '',
  style = {},
  children,
  ...props
}: TextProps) => {
  const colorClass = color ? COLOR_CLASSES[color] || '' : 'text-foreground';
  const sizeKey = size !== undefined ? String(size) : '';

  const finalClasses = [
    VARIANT_CLASSES[variant] || '',
    ALIGN_CLASSES[align] || '',
    colorClass,
    weight !== undefined ? WEIGHT_CLASSES[weight] || '' : '',
    sizeKey ? SIZE_CLASSES[sizeKey] || '' : '',
    'm-0',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const dynamicStyles: React.CSSProperties = {
    ...style,
    ...(color && !colorClass ? { color } : {}),
    ...(size !== undefined && !SIZE_CLASSES[sizeKey] ? { fontSize: size } : {}),
    ...(weight !== undefined && !WEIGHT_CLASSES[weight]
      ? { fontWeight: weight }
      : {}),
  };

  return (
    <Component className={finalClasses} style={dynamicStyles} {...props}>
      {children}
    </Component>
  );
};

export { Text };
export default Text;
