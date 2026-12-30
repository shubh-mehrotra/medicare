'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Plus, Search, Pencil, Trash2, Package } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Modal, ConfirmDialog } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { ProductRepository } from '@/lib/repositories/product.repository'
import { useFeatures } from '@/lib/hooks/useFeatures'
import { formatCurrency, generateSlug } from '@/lib/utils/format'
import { BulkUpload } from '@/components/pharmacy/BulkUpload'
import { ProductImage } from '@/components/ui/product-image'
import type { Pharmacy, Product, ProductCategory } from '@/types'

const CATEGORIES: ProductCategory[] = ['Tablets','Capsules','Syrups','Injections','Personal Care','Baby Care','Healthcare Devices','Supplements','Drops','Creams & Ointments','Other']
const UNITS = ['strip','bottle','tube','box','vial','sachet','piece','pack']

const emptyForm = {
  name: '', generic_name: '', brand: '', manufacturer: '', category: 'Tablets' as ProductCategory,
  description: '', mrp: '', selling_price: '', stock_quantity: '', unit: 'strip',
  barcode: '', hsn_code: '', gst_percent: '0', status: 'active' as 'active' | 'inactive', image_url: '',
}

export default function ProductsPage() {
  const { storeSlug } = useParams<{ storeSlug: string }>()
  const { toast } = useToast()
  const { features } = useFeatures(storeSlug)
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState<Product | null>(null)
  const [deleteId, setDeleteId] = useState<string | null>(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [page, setPage] = useState(1)
  const PER_PAGE = 15

  useEffect(() => {
    PharmacyRepository.getBySlug(storeSlug).then(p => {
      setPharmacy(p)
      if (p) ProductRepository.getByPharmacy(p.id).then(setProducts).finally(() => setLoading(false))
    })
  }, [storeSlug])

  const filtered = products.filter(p => {
    const q = search.toLowerCase()
    const match = !q || p.name.toLowerCase().includes(q) || (p.generic_name || '').toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q)
    const catMatch = !category || p.category === category
    return match && catMatch
  })
  const paginated = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE)
  const totalPages = Math.ceil(filtered.length / PER_PAGE)

  const openCreate = () => { setEditing(null); setForm(emptyForm); setModalOpen(true) }
  const openEdit = (p: Product) => {
    setEditing(p)
    setForm({ name: p.name, generic_name: p.generic_name || '', brand: p.brand || '', manufacturer: p.manufacturer || '', category: p.category, description: p.description || '', mrp: String(p.mrp), selling_price: String(p.selling_price), stock_quantity: String(p.stock_quantity), unit: p.unit, barcode: p.barcode || '', hsn_code: p.hsn_code || '', gst_percent: String(p.gst_percent || 0), status: p.status, image_url: p.image_url || '' })
    setModalOpen(true)
  }

  const setF = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    if (!pharmacy || !form.name || !form.mrp) return toast('Name and MRP are required', 'error')
    setSaving(true)
    try {
      const payload = {
        pharmacy_id: pharmacy.id,
        name: form.name, generic_name: form.generic_name, brand: form.brand,
        manufacturer: form.manufacturer, category: form.category, description: form.description,
        mrp: parseFloat(form.mrp), selling_price: parseFloat(form.selling_price || form.mrp),
        stock_quantity: parseInt(form.stock_quantity || '0'),
        unit: form.unit, barcode: form.barcode, hsn_code: form.hsn_code,
        gst_percent: parseFloat(form.gst_percent || '0'),
        image_url: form.image_url || undefined,
        status: form.status, slug: generateSlug(form.name),
      }
      if (editing) {
        const updated = await ProductRepository.update(editing.id, payload)
        setProducts(ps => ps.map(p => p.id === editing.id ? updated : p))
        toast('Product updated')
      } else {
        const created = await ProductRepository.create(payload)
        setProducts(ps => [created, ...ps])
        toast('Product added')
      }
      setModalOpen(false)
    } catch (e: any) {
      toast(e.message || 'Failed to save', 'error')
    } finally { setSaving(false) }
  }

  const remove = async (id: string) => {
    await ProductRepository.delete(id)
    setProducts(ps => ps.filter(p => p.id !== id))
    toast('Product deleted')
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Products</h1>
          <p className="text-sm text-slate-500">{products.length} products</p>
        </div>
        <div className="flex gap-2">
          {features.bulk_upload && pharmacy && (
            <BulkUpload pharmacyId={pharmacy.id} onSuccess={newProducts => setProducts(ps => [...newProducts, ...ps])} />
          )}
          <Button onClick={openCreate}><Plus className="h-4 w-4" />Add Product</Button>
        </div>
      </div>

      <Card className="mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              placeholder="Search by name, generic name or brand..." value={search} onChange={e => { setSearch(e.target.value); setPage(1) }} />
          </div>
          <select className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 focus:border-teal-500 focus:outline-none"
            value={category} onChange={e => { setCategory(e.target.value); setPage(1) }}>
            <option value="">All Categories</option>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-14 rounded-xl bg-white animate-pulse border border-slate-100" />)}</div>
      ) : paginated.length === 0 ? (
        <Card><div className="py-16 text-center"><Package className="h-10 w-10 text-slate-200 mx-auto mb-3" /><p className="text-sm text-slate-500">{search ? 'No products found' : 'No products yet'}</p>{!search && <Button size="sm" className="mt-4" onClick={openCreate}><Plus className="h-3.5 w-3.5" />Add Product</Button>}</div></Card>
      ) : (
        <>
          <div className="bg-white rounded-xl border border-slate-100 overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 text-xs font-medium text-slate-500">
                <tr>
                  <th className="text-left px-5 py-3">Product</th>
                  <th className="text-left px-4 py-3 hidden md:table-cell">Category</th>
                  <th className="text-right px-4 py-3">MRP</th>
                  <th className="text-right px-4 py-3">Price</th>
                  <th className="text-right px-4 py-3">Stock</th>
                  <th className="text-left px-4 py-3 hidden lg:table-cell">Status</th>
                  <th className="px-4 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {paginated.map(p => (
                  <tr key={p.id} className="hover:bg-slate-50/50 transition-colors">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <ProductImage src={p.image_url} category={p.category} alt={p.name} className="h-9 w-9 rounded-lg object-cover shrink-0 bg-slate-100" />
                        <div>
                          <p className="font-medium text-slate-900">{p.name}</p>
                          {p.generic_name && <p className="text-xs text-slate-400">{p.generic_name}</p>}
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell"><Badge variant="outline">{p.category}</Badge></td>
                    <td className="px-4 py-3 text-right text-slate-500 line-through text-xs">{formatCurrency(p.mrp)}</td>
                    <td className="px-4 py-3 text-right font-medium text-slate-900">{formatCurrency(p.selling_price)}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={`text-sm font-medium ${p.stock_quantity === 0 ? 'text-red-500' : p.stock_quantity <= 10 ? 'text-amber-600' : 'text-slate-700'}`}>
                        {p.stock_quantity} {p.unit}
                      </span>
                    </td>
                    <td className="px-4 py-3 hidden lg:table-cell"><Badge variant={p.status === 'active' ? 'success' : 'outline'}>{p.status}</Badge></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 justify-end">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500"><Pencil className="h-3.5 w-3.5" /></button>
                        <button onClick={() => setDeleteId(p.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between mt-4 text-sm text-slate-500">
              <span>{filtered.length} products</span>
              <div className="flex gap-1">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40">Prev</button>
                <span className="px-3 py-1.5">{page} / {totalPages}</span>
                <button disabled={page === totalPages} onClick={() => setPage(p => p + 1)} className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 disabled:opacity-40">Next</button>
              </div>
            </div>
          )}
        </>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit Product' : 'Add Product'} size="lg">
        <div className="grid grid-cols-2 gap-4">
          <div className="col-span-2"><Input label="Product Name *" value={form.name} onChange={e => setF('name', e.target.value)} /></div>
          <Input label="Generic Name" value={form.generic_name} onChange={e => setF('generic_name', e.target.value)} />
          <Input label="Brand" value={form.brand} onChange={e => setF('brand', e.target.value)} />
          <Input label="Manufacturer" value={form.manufacturer} onChange={e => setF('manufacturer', e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Category</label>
            <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              value={form.category} onChange={e => setF('category', e.target.value)}>
              {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <Input label="MRP (₹) *" type="number" value={form.mrp} onChange={e => setF('mrp', e.target.value)} />
          <Input label="Selling Price (₹)" type="number" value={form.selling_price} onChange={e => setF('selling_price', e.target.value)} />
          <Input label="Stock Quantity" type="number" value={form.stock_quantity} onChange={e => setF('stock_quantity', e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Unit</label>
            <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              value={form.unit} onChange={e => setF('unit', e.target.value)}>
              {UNITS.map(u => <option key={u} value={u}>{u}</option>)}
            </select>
          </div>
          <Input label="HSN Code" value={form.hsn_code} onChange={e => setF('hsn_code', e.target.value)} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">GST %</label>
            <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              value={form.gst_percent} onChange={e => setF('gst_percent', e.target.value)}>
              {['0','5','12','18'].map(v => <option key={v} value={v}>{v}%</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Status</label>
            <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              value={form.status} onChange={e => setF('status', e.target.value as 'active' | 'inactive')}>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Description</label>
            <textarea className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none resize-none"
              rows={2} value={form.description} onChange={e => setF('description', e.target.value)} />
          </div>
          <div className="col-span-2">
            <label className="block text-sm font-medium text-slate-700 mb-1">Product Image URL</label>
            <div className="flex gap-3 items-start">
              <input
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
                placeholder="https://images.unsplash.com/... or any image URL"
                value={form.image_url}
                onChange={e => setF('image_url', e.target.value)}
              />
              {form.image_url && (
                <img
                  src={form.image_url}
                  alt="Preview"
                  className="h-16 w-16 rounded-lg object-cover border border-slate-200 shrink-0"
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none' }}
                />
              )}
              {!form.image_url && (
                <div className="h-16 w-16 rounded-lg border border-dashed border-slate-200 bg-slate-50 flex items-center justify-center shrink-0">
                  <span className="text-xs text-slate-400">Preview</span>
                </div>
              )}
            </div>
            <p className="text-xs text-slate-400 mt-1">Leave blank to use automatic category image</p>
          </div>
        </div>
        <div className="flex justify-end gap-3 mt-5">
          <Button variant="outline" onClick={() => setModalOpen(false)}>Cancel</Button>
          <Button loading={saving} onClick={save}>{editing ? 'Update' : 'Add'} Product</Button>
        </div>
      </Modal>

      <ConfirmDialog open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={() => deleteId && remove(deleteId)}
        title="Delete Product" message="Are you sure you want to delete this product? This cannot be undone." confirmLabel="Delete" danger />
    </div>
  )
}
