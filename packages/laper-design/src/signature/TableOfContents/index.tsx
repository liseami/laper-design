/**
 * [INPUT]: React forwardRef/cloneElement/isValidElement
 * [OUTPUT]: TableOfContents compound component (Root, Title, List, Item, Group) and prop types
 * [POS]: packages/laper-design/src/signature/TableOfContents/index.tsx
 * [PROTOCOL]: Update this header on change.
 */

import { cloneElement, forwardRef, isValidElement } from 'react';
import type { AnchorHTMLAttributes, HTMLAttributes, MouseEventHandler, ReactElement, ReactNode, Ref } from 'react';

export interface TocItemProps extends Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'children'> {
  active?: boolean;
  className?: string;
  children?: ReactNode;
  /** Optional custom router Link element; renders native <a> when omitted */
  render?: ReactElement<Record<string, unknown>>;
}

export interface TocGroupProps extends Omit<HTMLAttributes<HTMLLIElement>, 'children' | 'onClick'> {
  label?: ReactNode;
  href?: string;
  active?: boolean;
  className?: string;
  children?: ReactNode;
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

const ITEM_BASE = 'block w-full truncate border-l-2 border-transparent py-0.5 pl-4 text-left text-sm no-underline transition-colors';
const ITEM_STATE = {
  default: 'text-muted-foreground hover:border-border hover:text-foreground hover:font-medium',
  active: 'border-primary font-medium text-foreground',
};
const NESTED_UL = 'flex flex-col gap-2 border-l-2 border-border [&>li>a]:pl-7 [&>li>button]:pl-7';

const TableOfContentsRoot = forwardRef<HTMLElement, HTMLAttributes<HTMLElement>>(
  ({ className = '', 'aria-label': ariaLabel = 'Table of contents', ...props }, ref) => (
    <nav ref={ref} aria-label={ariaLabel} className={className} {...props} />
  ),
);
TableOfContentsRoot.displayName = 'TableOfContents';

const TableOfContentsTitle = forwardRef<HTMLParagraphElement, HTMLAttributes<HTMLParagraphElement>>(
  ({ className = '', ...props }, ref) => (
    <p
      ref={ref}
      className={`mb-3 text-xs font-semibold uppercase tracking-wide text-muted-foreground ${className}`}
      {...props}
    />
  ),
);
TableOfContentsTitle.displayName = 'TableOfContents.Title';

const TableOfContentsList = forwardRef<HTMLUListElement, HTMLAttributes<HTMLUListElement>>(
  ({ className = '', ...props }, ref) => (
    <ul ref={ref} className={`flex flex-col gap-2 border-l-2 border-border ${className}`} {...props} />
  ),
);
TableOfContentsList.displayName = 'TableOfContents.List';

const TableOfContentsItem = forwardRef<HTMLAnchorElement, TocItemProps>(
  ({ active = false, className = '', children, render, ...props }, ref) => {
    const shared: AnchorHTMLAttributes<HTMLAnchorElement> & { ref: Ref<HTMLAnchorElement>; children: ReactNode } = {
      ref,
      'aria-current': active ? 'true' : undefined,
      className: `${ITEM_BASE} ${active ? ITEM_STATE.active : ITEM_STATE.default} ${className}`,
      children: <span className="block min-w-0 leading-5">{children}</span>,
      ...props,
    };
    return (
      <li className="-ml-0.5">
        {render && isValidElement(render) ? cloneElement(render, shared as unknown as Record<string, unknown>) : <a {...shared} />}
      </li>
    );
  },
);
TableOfContentsItem.displayName = 'TableOfContents.Item';

const TableOfContentsGroup = forwardRef<HTMLLIElement, TocGroupProps>(
  ({ label, href, active = false, className = '', children, onClick, ...props }, ref) => (
    <li ref={ref} className={`-ml-0.5 flex flex-col gap-2 ${className}`} {...props}>
      {href ? (
        <a
          href={href}
          onClick={onClick}
          aria-current={active ? 'true' : undefined}
          className={`${ITEM_BASE} ${active ? ITEM_STATE.active : ITEM_STATE.default}`}
        >
          <span className="block min-w-0 leading-5">{label}</span>
        </a>
      ) : (
        <p className="py-0.5 pl-4 text-sm font-medium leading-5 text-muted-foreground">{label}</p>
      )}
      <ul className={NESTED_UL}>{children}</ul>
    </li>
  ),
);
TableOfContentsGroup.displayName = 'TableOfContents.Group';

export const TableOfContents = Object.assign(TableOfContentsRoot, {
  Title: TableOfContentsTitle,
  List: TableOfContentsList,
  Item: TableOfContentsItem,
  Group: TableOfContentsGroup,
});

export default TableOfContents;
