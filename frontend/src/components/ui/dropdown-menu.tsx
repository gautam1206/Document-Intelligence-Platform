'use client';

import * as React from 'react';
import { cn } from '@/src/lib/utils';

type MenuContextValue = {
  open: boolean;
  setOpen: (open: boolean) => void;
};

const MenuContext = React.createContext<MenuContextValue | null>(null);

function useMenuContext(component: string) {
  const ctx = React.useContext(MenuContext);
  if (!ctx) {
    throw new Error(`${component} must be used within DropdownMenu`);
  }
  return ctx;
}

export function DropdownMenu({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const close = () => setOpen(false);
    window.addEventListener('click', close);
    return () => window.removeEventListener('click', close);
  }, []);

  return <MenuContext.Provider value={{ open, setOpen }}>{children}</MenuContext.Provider>;
}

export function DropdownMenuTrigger({ asChild, children }: { asChild?: boolean; children: React.ReactElement }) {
  const { setOpen } = useMenuContext('DropdownMenuTrigger');

  if (asChild) {
    const child = children as React.ReactElement<{ onClick?: (event: React.MouseEvent) => void }>;

    return React.cloneElement(child, {
      onClick: (event: React.MouseEvent) => {
        event.stopPropagation();
        setOpen(true);
        child.props.onClick?.(event);
      },
    });
  }

  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        setOpen(true);
      }}
    >
      {children}
    </button>
  );
}

export function DropdownMenuContent({
  children,
  align = 'start',
}: {
  children: React.ReactNode;
  align?: 'start' | 'end';
}) {
  const { open } = useMenuContext('DropdownMenuContent');

  if (!open) return null;

  return (
    <div
      className={cn(
        'absolute z-50 mt-2 min-w-40 rounded-md border bg-background p-1 shadow-lg',
        align === 'end' ? 'right-0' : 'left-0'
      )}
    >
      {children}
    </div>
  );
}

export function DropdownMenuItem({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  const { setOpen } = useMenuContext('DropdownMenuItem');

  return (
    <button
      type="button"
      className="flex w-full items-center rounded-sm px-3 py-2 text-sm hover:bg-accent"
      onClick={() => {
        onClick?.();
        setOpen(false);
      }}
    >
      {children}
    </button>
  );
}