'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Search, Plus, Minus, Boxes } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Modal } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { FeatureDisabled } from '@/components/ui/feature-disabled'
import { useFeatures } from '@/lib/hooks/useFeatures'
import { ProductRepository } from '@/lib/repositories/product.repository'
import { InventoryRepository } from '@/lib/repositories/inventory.repository'
import { formatCurrency, formatDateTime } from '@/lib/utils/format'
import type { Pharmacy, Product, InventoryMovement } from '@/types'

export default function InventoryPage() {
  const { storeSlug } = useParams<{ storeSlug: string }>()
  const { features, loading: featuresLoading } = useFeatures(storeSlug)
  const { toast } = useToast()
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [movements, setMovements] = useState<InventoryMovement[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [stockFilter, setStockFilter] = useState<'all' | 'low' | 'out'>('all')
  const [adjusting, setAdjusting] = useState<Product | null>(null)
  const [adjType, setAdjType] = useState<'add' | 'reduce'>('add')
  const [adjQty, setAdjQty] = useState('')
  const [adjNote, setAdjNote] = useState('')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    PharmacyRepository.getBySlug(storeSlug).then(p => {
      if (!p) return
      setPharmacy(p)
      Promise.all([
        ProductRepository.getByPharmacy(p.id),
        InventoryRepository.getMovements(p.id),
      ]).then(([ps, mv]) => { setProducts(ps); setMovements(mv) }).finally(() => setLoading(false))
    })
  }, [storeSlug])

  const filtered = products.filter(p => {
    const q = search.toLowerCase()
    const matchQ = !q || p.name.toLowerCase().includes(q)
    const matchStock = stockFilter === 'all' || (stockFilter === 'out' && p.stock_quantity === 0) || (stockFilter === 'low' && p.stock_quantity > 0 && p.stock_quantity <= 10)
    return matchQ && matchStock
  })

  const doAdjust = async () => {
    if (!pharmacy || !adjusting || !adjQty) return
    const qty = parseInt(adjQty)
    if (isNaN(qty) || qty <= 0) return toast('Enter valid quantity', 'error')
    if (adjType === 'reduce' && qty > adjusting.stock_quantity) return toast('Cannot reduce below 0', 'error')
    setSaving(true)
    try {
      const prev = adjusting.stock_quantity
      const newQty = adjType === 'add' ? prev + qty : prev - qty
      await ProductRepository.updateStock(adjusting.id, newQty)
      await InventoryRepository.recordMovement({
        pharmacy_id: pharmacy.id,
        product_id: adjusting.id,
        product_name: adjusting.name,
        type: adjType,
        quantity: qty,
        previous_quantity: prev,
        new_quantity: newQty,
        note: adjNote,
      })
      setProducts(ps => ps.map(p => p.id === adjusting.id ? { ...p, stock_quantity: newQty } : p))
      setMovements(mv => [{ id: Date.now().toString(), pharmacy_id: pharmacy.id, product_id: adjusting.id, product_name: adjusting.name, type: adjType, quantity: qty, previous_quantity: prev, new_quantity: newQty, note: adjNote, created_at: new Date().toISOString() }, ...mv])
      toast(`Stock ${adjType === 'add' ? 'added' : 'reduced'} successfully`)
      setAdjusting(null); setAdjQty(''); setAdjNote('')
    } catch (e: any) {
      toast(e.message || 'Failed', 'error')
    } finally { setSaving(false) }
  }

  const outCount = products.filter(p => p.stock_quantity === 0).length
  const lowCount = products.filter(p => p.stock_quantity > 0 && p.stock_quantity <= 10).length

  if (!featuresLoading && !features.inventory) return <FeatureDisabled feature="Inventory" />
  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Inventory</h1>
          <p className="text-sm text-slate-500">{products.length} products</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-6">
        <Card><p className="text-xs text-slate-500 mb-1">Total Products</p><p className="text-2xl font-bold text-slate-900">{products.length}</p></Card>
        <Card><p className="text-xs text-slate-500 mb-1">Low Stock</p><p className="text-2xl font-bold text-amber-600">{lowCount}</p></Card>
        <Card><p className="text-xs text-slate-500 mb-1">Out of Stock</p><p className="text-2xl font-bold text-red-500">{outCount}</p></Card>
      </div>

      <Card className="mb-4">
        <div className="flex gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input className="w-full rounded-lg border border-slate-200 pl-9 pr-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
            {(['all', 'low', 'out'] as const).map(s => (
              <button key={s} onClick={() => setStockFilter(s)}
                className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${stockFilter === s ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                {s === 'all' ? 'All' : s === 'low' ? 'Low Stock' : 'Out of Stock'}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-14 bg-white rounded-xl border border-slate-100 animate-pulse" />)}</div>
      ) : (
        <div className="bg-white rounded-xl border border-slate-100 overflow-hidden mb-8">
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-xs font-medium text-slate-500">
              <tr>
                <th className="text-left px-5 py-3">Product</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Category</th>
                <th className="text-right px-4 py-3">Stock</th>
                <th className="text-right px-4 py-3 hidden lg:table-cell">MRP</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/50">
                  <td className="px-5 py-3">
                    <p className="font-medium text-slate-900">{p.name}</p>
                    {p.generic_name && <p className="text-xs text-slate-400">{p.generic_name}</p>}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell"><Badge variant="outline">{p.category}</Badge></td>
                  <td className="px-4 py-3 text-right">
                    <span className={`text-sm font-semibold ${p.stock_quantity === 0 ? 'text-red-500' : p.stock_quantity <= 10 ? 'text-amber-600' : 'text-slate-700'}`}>
                      {p.stock_quantity} {p.unit}
                    </span>
                    {p.stock_quantity === 0 && <Badge variant="danger" className="ml-2">Out</Badge>}
                    {p.stock_quantity > 0 && p.stock_quantity <= 10 && <Badge variant="warning" className="ml-2">Low</Badge>}
                  </td>
                  <td className="px-4 py-3 text-right hidden lg:table-cell text-slate-600">{formatCurrency(p.mrp)}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-1 justify-end">
                      <button onClick={() => { setAdjusting(p); setAdjType('add') }} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-teal-50 text-teal-700 text-xs hover:bg-teal-100">
                        <Plus className="h-3 w-3" />Add
                      </button>
                      <button onClick={() => { setAdjusting(p); setAdjType('reduce') }} className="flex items-center gap-1 px-2 py-1 rounded-lg bg-red-50 text-red-600 text-xs hover:bg-red-100 disabled:opacity-40" disabled={p.stock_quantity === 0}>
                        <Minus className="h-3 w-3" />Reduce
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Movement history */}
      <Card>
        <h2 className="text-sm font-semibold text-slate-900 mb-4">Recent Stock Movements</h2>
        {movements.length === 0 ? (
          <p className="text-sm text-slate-400 py-6 text-center">No movements recorded yet</p>
        ) : (
          <div className="space-y-2">
            {movements.slice(0, 10).map(m => (
              <div key={m.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
                <div className={`h-7 w-7 rounded-lg flex items-center justify-center shrink-0 ${m.type === 'add' ? 'bg-teal-50' : m.type === 'reduce' ? 'bg-red-50' : 'bg-blue-50'}`}>
                  {m.type === 'add' ? <Plus className="h-3.5 w-3.5 text-teal-600" /> : <Minus className="h-3.5 w-3.5 text-red-500" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-slate-900">{m.product_name}</p>
                  <p className="text-xs text-slate-400">{m.note || (m.type === 'sale' ? 'Sale' : 'Manual adjustment')}</p>
                </div>
                <div className="text-right">
                  <p className={`text-xs font-bold ${m.type === 'add' ? 'text-teal-600' : 'text-red-500'}`}>
                    {m.type === 'add' ? '+' : '-'}{m.quantity}
                  </p>
                  <p className="text-xs text-slate-400">{m.previous_quantity} → {m.new_quantity}</p>
                </div>
                <p className="text-xs text-slate-400 hidden lg:block">{formatDateTime(m.created_at)}</p>
              </div>
            ))}
          </div>
        )}
      </Card>

      <Modal open={!!adjusting} onClose={() => setAdjusting(null)} title={`${adjType === 'add' ? 'Add' : 'Reduce'} Stock`} size="sm">
        {adjusting && (
          <div className="space-y-4">
            <div className="rounded-xl bg-slate-50 p-3">
              <p className="text-sm font-semibold text-slate-900">{adjusting.name}</p>
              <p className="text-xs text-slate-500">Current stock: <strong>{adjusting.stock_quantity} {adjusting.unit}</strong></p>
            </div>
            <div className="flex gap-2">
              {(['add', 'reduce'] as const).map(t => (
                <button key={t} onClick={() => setAdjType(t)}
                  className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${adjType === t ? 'bg-teal-600 text-white' : 'border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                  {t}
                </button>
              ))}
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Quantity *</label>
              <input type="number" min="1" className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                value={adjQty} onChange={e => setAdjQty(e.target.value)} placeholder="Enter quantity" />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Note (optional)</label>
              <input className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                value={adjNote} onChange={e => setAdjNote(e.target.value)} placeholder="Reason for adjustment" />
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setAdjusting(null)}>Cancel</Button>
              <Button className="flex-1" loading={saving} onClick={doAdjust}>Confirm</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}
