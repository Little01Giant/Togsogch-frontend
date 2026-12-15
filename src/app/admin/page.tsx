'use client';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { ArrowUpRight, Clock, Receipt, Users, Wallet } from 'lucide-react';
import { api } from '@/lib/api';
import { fmtNumber, t } from '@/i18n';
import { cn } from '@/lib/utils';
import { StateBoundary } from '@/components/common';

interface AdminStats { totalUsers: number; payments?: { revenueMnt?: number; byStatus?: { paid?: number; pending?: number; cancelled?: number } } }

function Tile({ label, value, icon: Icon, href, tone }: { label: string; value: React.ReactNode; icon: React.ComponentType<{ className?: string }>; href: string; tone: 'teal' | 'gold' | 'success' | 'warning' }) {
  const tones = {
    warning: { bg: 'from-warning-soft/70', icon: 'bg-warning-soft text-warning-soft-foreground' },
    teal: { bg: 'from-teal-soft/70', icon: 'bg-teal-soft text-teal-soft-foreground' },
    gold: { bg: 'from-gold-soft/70', icon: 'bg-gold-soft text-gold-soft-foreground' },
    success: { bg: 'from-success-soft/70', icon: 'bg-success-soft text-success-soft-foreground' },
  }[tone];
  return (
    <Link href={href} className={cn('group relative flex items-center gap-4 overflow-hidden rounded-xl border bg-gradient-to-br to-card p-5 transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-ring sm:p-6', tones.bg)}>
      <span className={cn('grid size-12 shrink-0 place-items-center rounded-xl', tones.icon)}><Icon className="size-6" aria-hidden /></span>
      <div className="min-w-0">
        <p className="text-body-sm text-muted-foreground">{label}</p>
        <p className="mt-0.5 truncate text-3xl font-bold leading-tight tracking-tight sm:text-4xl">{value}</p>
      </div>
      <ArrowUpRight className="absolute right-4 top-4 size-4 text-muted-foreground opacity-60 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100" aria-hidden />
    </Link>
  );
}

export default function AdminOverview() {
  const { data, isLoading, error, refetch } = useQuery<AdminStats>({ queryKey: ['admin-stats'], queryFn: () => api('/admin/stats/overview') });
  return (
    <div className="grid gap-5">
      <StateBoundary isLoading={isLoading} error={error} onRetry={refetch}>
        {data && (
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            <Tile label={t.admin.totalUsers} value={fmtNumber(data.totalUsers)} icon={Users} href="/admin/users" tone="teal" />
            <Tile label={t.pay.revenue} value={`${fmtNumber(data.payments?.revenueMnt ?? 0)} ₮`} icon={Wallet} href="/admin/payments" tone="gold" />
            <Tile label={t.pay.paidCount} value={fmtNumber(data.payments?.byStatus?.paid ?? 0)} icon={Receipt} href="/admin/payments" tone="success" />
            <Tile label={`${t.pay.statuses.pending} · ${t.pay.statuses.cancelled}`} value={fmtNumber((data.payments?.byStatus?.pending ?? 0) + (data.payments?.byStatus?.cancelled ?? 0))} icon={Clock} href="/admin/payments" tone="warning" />
          </div>
        )}
      </StateBoundary>
    </div>
  );
}
