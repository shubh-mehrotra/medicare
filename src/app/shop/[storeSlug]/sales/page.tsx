'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Search, Eye, Receipt, TrendingUp } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { ConfirmDialog } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { FeatureDisabled } from '@/components/ui/feature-disabled'
import { useFeatures } from '@/lib/hooks/useFeatures'
import { SalesRepository } from '@/lib/repositories/sales.repository'
import { formatCurrency, formatDateTime } from '@/lib/utils/format'
import type { Sale, SaleStatus } from '@/types'

const statusVariant: Record<SaleStatus, 'success' | 'danger' | 'warning'> = { completed: 'success', cancelled: 'danger', refunded: 'warning' }

export default function SalesPage() {
  const { storeSlug } = useParams<{ storeSlug: string }>()
  const { features, loading: featuresLoading } = useFeatures(storeSlug)
  const { toast } = useToast()
  const [pharmacyId, setPharmacyId] = useState('')
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | SaleStatus>('all')
  const [paymentFilter, setPaymentFilter] = useState('all')
  const [actionId, setActionId] = useState<{ id: string; action: 'cancel' | 'refund' } | null>(null)

  useEffect(() => {
    PharmacyRepository.getBySlug(storeSlug).then(p => {
      if (!p) return
      setPharmacyId(p.id)
      SalesRepository.getByPharmacy(p.id).then(setSales).finally(() => setLoading(false))
    })
  }, [storeSlug])

  const filtered = sales.filter(s => {
    const q = search.toLowerCase()
    const matchQ = !q || s.invoice_number.toLowerCase().includes(q) || (s.customer_name || '').toLowerCase().includes(q)
    const matchStatus = statusFilter === 'all' || s.status === statusFilter
    const matchPay = paymentFilter === 'all' || s.payment_method === paymentFilter
    return matchQ && matchStatus && matchPay
  })

  const today = new Date(); today.setHours(0, 0, 0, 0)
  const thisWeek = new Date(); thisWeek.setDate(thisWeek.getDate() - 7)
  const thisMonth = new Date(); thisMonth.setDate(1); thisMonth.setHours(0, 0, 0, 0)

  const completed = sales.filter(s => s.status === 'completed')
  const todayRev = completed.filter(s => new Date(s.created_at) >= today).reduce((sum, s) => sum + s.total, 0)
  const weekRev = completed.filter(s => new Date(s.created_at) >= thisWeek).reduce((sum, s) => sum + s.total, 0)
  const monthRev = completed.filter(s => new Date(s.created_at) >= thisMonth).reduce((sum, s) => sum + s.total, 0)

  const doAction = async (id: string, action: 'cancel' | 'refund') => {
    const status: SaleStatus = action === 'cancel' ? 'cancelled' : 'refunded'
    await SalesRepository.updateStatus(id, status)
    setSales(prev => prev.map(s => s.id === id ? { ...s, status } : s))
    toast(`Sale ${status}`)
  }

  if (!featuresLoading && !features.sales) return <FeatureDisabled feature="Sales History" />
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Sales History</h1>
          <p className="text-sm text-slate-500">{sales.length} total transactions</p>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: "Today", value: formatCurrency(todayRev), sub: `${completed.filter(s => new Date(s.created_at) >= today).length} bills` },
          { label: "This Week", value: formatCurrency(weekRev), sub: 'Last 7 days' },
          { label: "This Month", value: formatCurrency(monthRev), sub: 'Current month' },
          { label: "Total Bills", value: sales.length, sub: `${completed.length} completed` },
        ].map(({ label, value, sub }) => (
          <Card key={label}>
            <p className="text-xs text-slate-500 mb-1">{label}</p>
            <p className="text-xl font-bold text-slate-900">{value}</p>
            <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
          </Card>
        ))}
      </div>

      <Card className="mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              placeholder="Search by invoice or customer..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-500 focus:outline-none"
            value={statusFilter} onChange={e => setStatusFilter(e.target.value as any)}>
            <option value="all">All Status</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
            <option value="refunded">Refunded</option>
          </select>
          <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-500 focus:outline-none"
            value={paymentFilter} onChange={e => setPaymentFilter(e.target.value)}>
            <option value="all">All Payment</option>
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="card">Card</option>
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-white rounded-xl border border-slate-100 animate-pulse" />)}</div>
      ) : filtered.length === 0 ? (
        <Card><div className="py-16 text-center"><Receipt className="h-10 w-10 text-slate-200 mx-auto mb-3" /><p className="text-sm text-slate-500">No sales found</p></div></Card>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="text-left px-5 py-3">Invoice</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Customer</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Date</th>
                <th className="text-right px-4 py-3 hidden md:table-cell">Items</th>
                <th className="text-right px-4 py-3">Total</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Payment</th>
                <th className="text-left px-4 py-3">Status</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(s => (
                <tr key={s.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3"><p className="font-mono text-xs font-semibold text-teal-700">{s.invoice_number}</p></td>
                  <td className="px-4 py-3 hidden md:table-cell text-slate-600">{s.customer_name || 'Walk-in'}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-slate-500 text-xs">{formatDateTime(s.created_at)}</td>
                  <td className="px-4 py-3 text-right hidden md:table-cell text-slate-600">{s.items.length}</td>
                  <td className="px-4 py-3 text-right font-semibold text-slate-900">{formatCurrency(s.total)}</td>
                  <td className="px-4 py-3 hidden lg:table-cell capitalize text-slate-600 text-xs">{s.payment_method}</td>
                  <td className="px-4 py-3"><Badge variant={statusVariant[s.status]}>{s.status}</Badge></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <Link href={`/shop/${storeSlug}/sales/${s.id}`}><button className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><Eye className="h-3.5 w-3.5" /></button></Link>
                      {s.status === 'completed' && (
                        <>
                          <button onClick={() => setActionId({ id: s.id, action: 'refund' })} className="text-xs text-amber-600 hover:underline px-2">Refund</button>
                          <button onClick={() => setActionId({ id: s.id, action: 'cancel' })} className="text-xs text-red-500 hover:underline px-2">Cancel</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmDialog
        open={!!actionId}
        onClose={() => setActionId(null)}
        onConfirm={() => actionId && doAction(actionId.id, actionId.action)}
        title={actionId?.action === 'cancel' ? 'Cancel Sale' : 'Refund Sale'}
        message={`Are you sure you want to ${actionId?.action} this sale?`}
        confirmLabel={actionId?.action === 'cancel' ? 'Cancel Sale' : 'Process Refund'}
        danger
      />
    </div>
  )
}
