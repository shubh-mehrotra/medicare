'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ShoppingCart, Package, AlertTriangle, XCircle, TrendingUp, ArrowRight, Receipt } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { ProductRepository } from '@/lib/repositories/product.repository'
import { SalesRepository } from '@/lib/repositories/sales.repository'
import { formatCurrency, formatDateTime } from '@/lib/utils/format'
import type { Pharmacy, Product, Sale } from '@/types'
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

export default function PharmacyDashboard() {
  const { storeSlug } = useParams<{ storeSlug: string }>()
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [sales, setSales] = useState<Sale[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const p = await PharmacyRepository.getBySlug(storeSlug)
      if (!p) return
      setPharmacy(p)
      const [prods, sls] = await Promise.all([
        ProductRepository.getByPharmacy(p.id),
        SalesRepository.getByPharmacy(p.id),
      ])
      setProducts(prods)
      setSales(sls)
      setLoading(false)
    }
    load()
  }, [storeSlug])

  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const todaySales = sales.filter(s => new Date(s.created_at) >= today && s.status === 'completed')
  const todayRevenue = todaySales.reduce((sum, s) => sum + s.total, 0)

  const thisWeek = new Date(); thisWeek.setDate(thisWeek.getDate() - 7)
  const weekRevenue = sales.filter(s => new Date(s.created_at) >= thisWeek && s.status === 'completed').reduce((sum, s) => sum + s.total, 0)

  const lowStock = products.filter(p => p.stock_quantity > 0 && p.stock_quantity <= 10)
  const outOfStock = products.filter(p => p.stock_quantity === 0)

  // Chart data — last 7 days
  const chartData = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i)); d.setHours(0, 0, 0, 0)
    const next = new Date(d); next.setDate(next.getDate() + 1)
    const daySales = sales.filter(s => { const t = new Date(s.created_at); return t >= d && t < next && s.status === 'completed' })
    return {
      date: d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
      sales: daySales.reduce((sum, s) => sum + s.total, 0),
      bills: daySales.length,
    }
  })

  if (loading) return (
    <div className="p-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
      {[...Array(8)].map((_, i) => <div key={i} className="h-24 rounded-xl bg-white animate-pulse border border-slate-100" />)}
    </div>
  )

  const stats = [
    { label: "Today's Revenue", value: formatCurrency(todayRevenue), icon: TrendingUp, color: 'bg-teal-50 text-teal-600', sub: `${todaySales.length} bills` },
    { label: 'This Week', value: formatCurrency(weekRevenue), icon: Receipt, color: 'bg-blue-50 text-blue-600', sub: 'Last 7 days' },
    { label: 'Total Products', value: products.length, icon: Package, color: 'bg-purple-50 text-purple-600', sub: `${products.filter(p => p.status === 'active').length} active` },
    { label: 'Low Stock', value: lowStock.length, icon: AlertTriangle, color: 'bg-amber-50 text-amber-600', sub: `${outOfStock.length} out of stock` },
  ]

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-sm text-slate-500">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p>
        </div>
        <Link href={`/shop/${storeSlug}/pos`} className="flex items-center gap-2 rounded-xl bg-teal-600 px-4 py-2 text-sm font-medium text-white hover:bg-teal-700 transition-colors">
          <ShoppingCart className="h-4 w-4" />New Bill
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {stats.map(({ label, value, icon: Icon, color, sub }) => (
          <Card key={label}>
            <div className="flex items-start justify-between mb-3">
              <div className={`rounded-xl p-2.5 ${color}`}><Icon className="h-4 w-4" /></div>
            </div>
            <p className="text-2xl font-bold text-slate-900">{value}</p>
            <p className="text-xs font-medium text-slate-500 mt-0.5">{label}</p>
            <p className="text-xs text-slate-400 mt-0.5">{sub}</p>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-slate-900">Sales — Last 7 Days</h2>
            </div>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0d9488" stopOpacity={0.15} />
                    <stop offset="95%" stopColor="#0d9488" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#94a3b8' }} axisLine={false} tickLine={false} tickFormatter={v => `₹${v}`} />
                <Tooltip formatter={(v) => [formatCurrency(Number(v)), 'Sales']} contentStyle={{ borderRadius: 8, border: '1px solid #e2e8f0', fontSize: 12 }} />
                <Area type="monotone" dataKey="sales" stroke="#0d9488" strokeWidth={2} fill="url(#salesGrad)" />
              </AreaChart>
            </ResponsiveContainer>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-slate-900">Recent Sales</h2>
              <Link href={`/shop/${storeSlug}/sales`} className="text-xs text-teal-600 hover:underline flex items-center gap-1">
                All <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {sales.slice(0, 4).length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">No sales yet</p>
            ) : (
              <div className="space-y-2">
                {sales.slice(0, 4).map(s => (
                  <div key={s.id} className="flex items-center justify-between py-1.5">
                    <div>
                      <p className="text-xs font-medium text-slate-800">{s.invoice_number}</p>
                      <p className="text-xs text-slate-400">{s.customer_name || 'Walk-in'}</p>
                    </div>
                    <p className="text-xs font-semibold text-slate-900">{formatCurrency(s.total)}</p>
                  </div>
                ))}
              </div>
            )}
          </Card>

          {lowStock.length > 0 && (
            <Card>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-semibold text-slate-900">Low Stock</h2>
                <Badge variant="warning">{lowStock.length}</Badge>
              </div>
              <div className="space-y-2">
                {lowStock.slice(0, 4).map(p => (
                  <div key={p.id} className="flex items-center justify-between py-1">
                    <p className="text-xs text-slate-700 truncate">{p.name}</p>
                    <Badge variant={p.stock_quantity === 0 ? 'danger' : 'warning'}>{p.stock_quantity} {p.unit}</Badge>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}
