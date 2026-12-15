'use client';
import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ChevronDown, Menu } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from '@/components/ui/overlays';

export interface SidebarLink { href: string; label: string; /** доор нь тусгаарлах зураас */ sepAfter?: boolean }
export interface SidebarGroup { label: string; children: SidebarLink[] }
export type SidebarItem = SidebarLink | SidebarGroup;

const isActive = (path: string, href: string) => (href === '/admin' ? path === '/admin' : path === href || path.startsWith(href + '/'));
const linkCls = (on: boolean, nested?: boolean) => cn('block rounded-md px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-muted hover:text-foreground', nested && 'py-1.5 text-body-sm', on && 'bg-muted text-foreground shadow-[inset_3px_0_0_var(--secondary)]');

function Group({ group, onNavigate }: { group: SidebarGroup; onNavigate?: () => void }) {
  const path = usePathname();
  const hasActive = group.children.some((c) => isActive(path, c.href));
  const [open, setOpen] = React.useState(hasActive);
  React.useEffect(() => { if (hasActive) setOpen(true); }, [hasActive]);
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)} className={cn('flex w-full items-center justify-between rounded-md px-3 py-2 text-left text-sm font-semibold text-foreground/90 transition-colors hover:bg-muted', hasActive && !open && 'text-foreground')}>
        <span>{group.label}</span><ChevronDown className={cn('size-4 text-muted-foreground transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && <ul className="ml-3 mt-0.5 space-y-0.5 border-l border-border pl-2">{group.children.map((c) => { const on = isActive(path, c.href); return <li key={c.href}><Link href={c.href} onClick={onNavigate} aria-current={on ? 'page' : undefined} className={linkCls(on, true)}>{c.label}</Link></li>; })}</ul>}
    </li>
  );
}

function Items({ items, onNavigate }: { items: SidebarItem[]; onNavigate?: () => void }) {
  const path = usePathname();
  return (
    <ul className="space-y-0.5">
      {items.map((n) => {
        if ('children' in n) return <Group key={n.label} group={n} onNavigate={onNavigate} />;
        const on = isActive(path, n.href);
        return <li key={n.href} className={cn(n.sepAfter && 'mb-3 border-b border-border pb-3')}><Link href={n.href} onClick={onNavigate} aria-current={on ? 'page' : undefined} className={linkCls(on)}>{n.label}</Link></li>;
      })}
    </ul>
  );
}

/** Desktop: тогтмол сайдбар. Mobile: Sheet-д нээгдэх цэс. */
export function Sidebar({ items, title }: { items: SidebarItem[]; title: string }) {
  return <aside aria-label={title} className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-60 shrink-0 overflow-y-auto border-r bg-card p-3 md:block"><Items items={items} /></aside>;
}
export function MobileSidebar({ items, title, footer }: { items: SidebarItem[]; title: string; footer?: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild><Button variant="ghost" size="icon" className="-ml-1 md:hidden" aria-label={title}><Menu /></Button></SheetTrigger>
      <SheetContent side="left"><SheetTitle className="mb-4">{title}</SheetTitle><Items items={items} onNavigate={() => setOpen(false)} />{footer && <div className="mt-4 border-t border-border pt-4">{footer}</div>}</SheetContent>
    </Sheet>
  );
}
