'use client';
import { useEffect, useState, type ComponentProps } from 'react';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { Ban, CheckCircle2, Clock, Search, TimerOff, Wallet, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { fmtNumber, t } from '@/i18n';
import { StateBoundary } from '@/components/common';
import { StatCard } from '@/components/dashboard/stat-card';
import { Badge, Card, Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/data-display';
import { Input } from '@/components/ui/form-controls';
import { Pagination } from '@/components/ui/misc';
import { SimpleSelect } from '@/components/ui/select';

const PAY = t.pay;
type BadgeVariant = ComponentProps<typeof Badge>['variant'];
interface AdminPayment { id: string; createdAt: string; user?: { email?: string } | null; productKey: string; amount: number; status: string; senderInvoiceNo?: string; qpayPaymentId?: string | null; qpayInvoiceId?: string | null; provider?: string }
interface BillingStats { revenueMnt?: number; byStatus?: Record<string, number>; byProduct?: Record<string, { paid: number; revenue: number }> }
const STATUS_ORDER = [['paid', CheckCircle2, 'success'], ['pending', Clock, 'warning'], ['failed', XCircle, 'destructive'], ['expired', TimerOff, 'muted'], ['cancelled', Ban, 'muted']] as const;
const variant: Record<string, BadgeVariant> = { paid: 'success', pending: 'warning', failed: 'destructive', expired: 'muted', cancelled: 'muted' };

export default function AdminPayments() {
  const [q, setQ] = useState(''); const [dq, setDq] = useState(''); const [status, setStatus] = useState<string | undefined>(); const [page, setPage] = useState(1);
  useEffect(() => { const h = setTimeout(() => { setDq(q); setPage(1); }, 300); return () => clearTimeout(h); }, [q]);
  const stats = useQuery<BillingStats>({ queryKey: ['billing-stats'], queryFn: () => api('/admin/billing/stats') });
  const query = { q: dq, status, page, pageSize: 20 };
  const list = useQuery<{ items: AdminPayment[]; total: number }>({ queryKey: ['billing-payments', query], queryFn: () => api('/admin/billing/payments', { query }), placeholderData: keepPreviousData });
  const revenue = stats.data?.revenueMnt ?? 0;
  const paidCount = stats.data?.byStatus?.paid ?? 0;
  const products = Object.entries(stats.data?.byProduct ?? {}).sort((a, b) => b[1].revenue - a[1].revenue);
  return (
    <div className="grid gap-5">
      <h1 className="text-h1">{PAY.adminPayments}</h1>
      <StateBoundary isLoading={stats.isLoading} error={stats.error} onRetry={stats.refetch}>
        <div className="grid gap-4 lg:grid-cols-3">
          <StatCard label={PAY.revenue} value={`${fmtNumber(revenue)} ₮`} icon={Wallet} tone="gold" description={`${paidCount} ${PAY.statuses.paid.toLowerCase()}`} className="h-full" />
          {products.length > 0 && (
            <Card className="p-5 lg:col-span-2">
              <p className="text-body-sm text-muted-foreground">{PAY.product}</p>
              <ul className="mt-3 grid gap-3">{products.map(([k, v]) => (
                <li key={k} className="grid gap-1.5">
                  <div className="flex items-baseline justify-between gap-3 text-body-sm"><span className="font-medium">{PAY.products[k] ?? k}</span><span className="text-muted-foreground"><span className="font-semibold text-foreground">{fmtNumber(v.revenue)} ₮</span> · {v.paid}</span></div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${revenue ? Math.max(3, (v.revenue / revenue) * 100) : 0}%` }} /></div>
                </li>
              ))}</ul>
            </Card>
          )}
        </div>
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-5">
          {STATUS_ORDER.map(([s, Icon, tone]) => <StatCard key={s} label={PAY.statuses[s] ?? s} value={stats.data?.byStatus?.[s] ?? 0} icon={Icon} tone={tone} />)}
        </div>
      </StateBoundary>
      <div className="flex flex-wrap gap-2">
        <div className="relative w-full sm:w-72"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden /><Input className="pl-9" placeholder={`${t.common.search} (Email, ${PAY.invoice})`} aria-label={t.common.search} value={q} onChange={(e) => setQ(e.target.value)} /></div>
        <SimpleSelect className="w-full sm:w-44" clearable placeholder={t.common.status} options={Object.entries(PAY.statuses).map(([value, label]) => ({ value, label }))} value={status} onValueChange={(v) => { setStatus(v); setPage(1); }} />
      </div>
      <StateBoundary isLoading={list.isLoading} error={list.error} onRetry={list.refetch} isEmpty={!list.data?.items.length}>
        <ul className="grid gap-3 md:hidden">{list.data?.items.map((p) => (
          <li key={p.id} className="rounded-lg border bg-card p-4">
            <div className="flex items-start justify-between gap-3"><p className="min-w-0 break-all text-body-sm font-medium">{p.user?.email ?? '—'}</p><Badge variant={variant[p.status]}>{PAY.statuses[p.status]}</Badge></div>
            <div className="mt-2 flex items-baseline justify-between gap-3"><span className="text-body-sm text-muted-foreground">{PAY.products[p.productKey] ?? p.productKey}</span><span className="font-bold">{fmtNumber(p.amount)} ₮</span></div>
            <p className="mt-2 text-caption text-muted-foreground">{new Date(p.createdAt).toLocaleString('sv-SE', { timeZone: 'Asia/Ulaanbaatar' }).slice(0, 16)} · <code>{p.senderInvoiceNo}</code></p>
          </li>
        ))}</ul>
        <div className="hidden md:block"><Table><TableHeader><TableRow><TableHead>Огноо</TableHead><TableHead>{t.admin.users}</TableHead><TableHead>{PAY.product}</TableHead><TableHead>{PAY.amount}</TableHead><TableHead>{t.common.status}</TableHead><TableHead>{PAY.invoice}</TableHead><TableHead>QPay ID</TableHead><TableHead>{PAY.provider}</TableHead></TableRow></TableHeader>
          <TableBody>{list.data?.items.map((p) => (
            <TableRow key={p.id}><TableCell>{new Date(p.createdAt).toLocaleString('sv-SE', { timeZone: 'Asia/Ulaanbaatar' }).slice(0, 16)}</TableCell><TableCell>{p.user?.email ?? '—'}</TableCell><TableCell>{PAY.products[p.productKey] ?? p.productKey}</TableCell><TableCell>{fmtNumber(p.amount)} ₮</TableCell>
              <TableCell><Badge variant={variant[p.status]}>{PAY.statuses[p.status]}</Badge></TableCell><TableCell><code className="text-caption">{p.senderInvoiceNo}</code></TableCell><TableCell><code className="text-caption">{p.qpayPaymentId ?? p.qpayInvoiceId ?? '—'}</code></TableCell><TableCell>{p.provider}</TableCell></TableRow>
          ))}</TableBody></Table></div>
        <Pagination page={page} total={Math.ceil((list.data?.total ?? 0) / 20)} onChange={setPage} />
      </StateBoundary>
    </div>
  );
}
