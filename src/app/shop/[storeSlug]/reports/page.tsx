'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { FeatureDisabled } from '@/components/ui/feature-disabled'
import { useFeatures } from '@/lib/hooks/useFeatures'
import { SalesRepository } from '@/lib/repositories/sales.repository'
import { formatCurrency } from '@/lib/utils/format'
import type { Sale } from '@/types'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts'

const COLORS = ['#0d9488', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ef4444', '#10b981']

export default function ReportsPage() {
  const { storeSlug } = useParams<{ storeSlug: string }>()
  const { features, loading: featuresLoading } = useFeatures(storeSlug)
  const [sales, setSales] = useState<Sale[]>([])
  const [range, setRange] = useState<'7' | '30' | '90'>('30')

  useEffect(() => {
    PharmacyRepository.getBySlug(storeSlug).then(p => {
      if (p) SalesRepository.getByPharmacy(p.id).then(setSales)
    })
  }, [storeSlug])

  const days = parseInt(range)
  const cutoff = new Date(); cutoff.setDate(cutoff.getDate() - days)
  const filtered = sales.filter(s => new Date(s.created_at) >= cutoff && s.status === 'completed')

  // Daily sales chart
  const dailyData = Array.from({ length: Math.min(days, 30) }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (Math.min(days, 30) - 1 - i)); d.setHours(0, 0, 0, 0)
    const next = new Date(d); next.setDate(next.getDate() + 1)
    const daySales = filtered.filter(s => { const t = new Date(s.created_at); return t >= d && t < next })
    return { date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }), sales: daySales.reduce((sum, s) => sum + s.total, 0), bills: daySales.length }
  })

  // Payment breakdown
  const paymentData = [
    { name: 'Cash', value: filtered.filter(s => s.payment_method === 'cash').reduce((sum, s) => sum + s.total, 0) },
    { name: 'UPI', value: filtered.filter(s => s.payment_method === 'upi').reduce((sum, s) => sum + s.total, 0) },
    { name: 'Card', value: filtered.filter(s => s.payment_method === 'card').reduce((sum, s) => sum + s.total, 0) },
  ].filter(d => d.value > 0)

  // Best-selling products
  const productMap: Record<string, { name: string; qty: number; revenue: number }> = {}
  filtered.forEach(s => s.items.forEach(i => {
    if (!productMap[i.product_id]) productMap[i.product_id] = { name: i.product_name, qty: 0, revenue: 0 }
    productMap[i.product_id].qty += i.quantity
    productMap[i.product_id].revenue += i.line_total
  }))
  const topProducts = Object.values(productMap).sort((a, b) => b.revenue - a.revenue).slice(0, 10)

  const totalRevenue = filtered.reduce((sum, s) => sum + s.total, 0)

  if (!featuresLoading && !features.reports) return <FeatureDisabled feature="Reports" />
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-500">{filtered.length} transactions in selected period</p>
        </div>
        <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
          {(['7', '30', '90'] as const).map(r => (
            <button key={r} onClick={() => setRange(r)}
              className={`rounded-md px-3 py-1 text-xs font-medium transition-colors ${range === r ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
              {r}d
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { label: 'Total Revenue', value: formatCurrency(totalRevenue) },
          { label: 'Total Bills', value: filtered.length },
          { label: 'Avg Bill Value', value: filtered.length ? formatCurrency(totalRevenue / filtered.length) : '₹0' },
          { label: 'Products Sold', value: filtered.reduce((sum, s) => sum + s.items.reduce((a, i) => a + i.quantity, 0), 0) },
        ].map(({ label, value }) => (
          <Card key={label}>
            <p className="text-xs text-slate-500 mb-1">{label}</p>
            <p className="text-xl font-bold text-slate-900">{value}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <Card>
            <h2 className="text-sm font-semibold text-slate-900 mb-5">Daily Sales</h2>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={dailyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} interval={days <= 7 ? 0 : Math.floor(days / 10)} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                <Tooltip formatter={(v) => [formatCurrency(Number(v)), 'Sales']} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Bar dataKey="sales" fill="#0d9488" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </div>
        <Card>
          <h2 className="text-sm font-semibold text-slate-900 mb-5">Payment Methods</h2>
          {paymentData.length === 0 ? (
            <div className="flex items-center justify-center h-40 text-slate-300 text-sm">No data</div>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={paymentData} cx="50%" cy="50%" innerRadius={50} outerRadius={80} paddingAngle={3} dataKey="value">
                  {paymentData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
                </Pie>
                <Tooltip formatter={(v) => formatCurrency(Number(v))} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </Card>
      </div>

      <Card>
        <h2 className="text-sm font-semibold text-slate-900 mb-5">Best-Selling Products</h2>
        {topProducts.length === 0 ? (
          <div className="py-10 text-center text-sm text-slate-400">No sales data yet</div>
        ) : (
          <div className="space-y-2">
            {topProducts.map((p, i) => (
              <div key={p.name} className="flex items-center gap-4">
                <span className="text-xs font-bold text-slate-400 w-5">{i + 1}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-900 truncate">{p.name}</p>
                  <div className="mt-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full bg-teal-500" style={{ width: `${(p.revenue / topProducts[0].revenue) * 100}%` }} />
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold text-slate-900">{formatCurrency(p.revenue)}</p>
                  <p className="text-xs text-slate-400">{p.qty} units</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  )
}
