'use client';
import Link from 'next/link';
import { Home, LogOut } from 'lucide-react';
import { Loading } from '@/components/common';
import { MobileSidebar, Sidebar } from '@/components/layout/sidebar';
import { Button } from '@/components/ui/button';
import { Alert } from '@/components/ui/data-display';
import { t } from '@/i18n';
import { isAdmin, useLogout, useMe } from '@/lib/auth';
import { ADMIN_NAV } from '@/features/admin/config';
import Login from '@/features/login-form';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { data: me, isLoading } = useMe();
  const logout = useLogout();
  if (isLoading) return <Loading />;
  if (!me) return <Login />;
  if (!isAdmin(me)) return <div className="mx-auto max-w-lg p-6"><Alert variant="destructive" title={t.admin.title}>{t.admin.forbidden}</Alert><Button asChild variant="outline" className="mt-4"><Link href="/">{t.nav.home}</Link></Button></div>;
  return (
    <div className="min-h-dvh bg-background">
      <header className="sticky top-0 z-header flex h-14 items-center justify-between gap-3 border-b border-border bg-card/90 px-3 backdrop-blur sm:px-5">
        <div className="flex items-center gap-3">
          <MobileSidebar items={ADMIN_NAV} title={t.admin.title} footer={
            <div className="grid gap-3">
              <div className="flex items-center gap-2.5 rounded-lg bg-muted p-2.5">
                <span className="grid size-8 shrink-0 place-items-center rounded-full bg-teal-soft text-body-sm font-bold uppercase text-teal-soft-foreground" aria-hidden>{(me.name || me.email || '?').charAt(0)}</span>
                <span className="min-w-0 break-all text-body-sm">{me.email}</span>
              </div>
              <Button asChild variant="ghost" className="justify-start gap-2"><Link href="/"><Home className="size-4" aria-hidden />{t.nav.home}</Link></Button>
              <Button variant="outline" onClick={logout} className="justify-start gap-2"><LogOut className="size-4" aria-hidden />{t.nav.logout}</Button>
            </div>
          } />
          <Link href="/admin" className="font-bold tracking-tight" aria-label={t.admin.title}>{t.brand.name}.mn</Link>
          <span className="hidden h-5 w-px bg-border sm:block" aria-hidden />
          <span className="hidden text-body-sm font-medium text-muted-foreground sm:inline">{t.admin.title}</span>
        </div>
        <Button asChild variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground md:hidden"><Link href="/" aria-label={t.nav.home}><Home className="size-5" aria-hidden /></Link></Button>
        <div className="hidden items-center gap-2 md:flex">
          <Button asChild variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-foreground"><Link href="/"><Home className="size-4" aria-hidden /><span className="hidden sm:inline">{t.nav.home}</span></Link></Button>
          <span className="hidden h-5 w-px bg-border sm:block" aria-hidden />
          <div className="flex items-center gap-2 rounded-full bg-muted py-1 pl-1 pr-3" title={me.email}>
            <span className="grid size-7 place-items-center rounded-full bg-teal-soft text-caption font-bold uppercase text-teal-soft-foreground" aria-hidden>{(me.name || me.email || '?').charAt(0)}</span>
            <span className="hidden max-w-48 truncate text-body-sm sm:inline">{me.email}</span>
          </div>
          <Button variant="outline" size="sm" onClick={logout} className="gap-1.5"><LogOut className="size-4" aria-hidden /><span className="hidden sm:inline">{t.nav.logout}</span></Button>
        </div>
      </header>
      <div className="flex items-start"><Sidebar items={ADMIN_NAV} title={t.admin.title} /><main className="min-w-0 flex-1 p-3 sm:p-4 md:p-8">{children}</main></div>
    </div>
  );
}
