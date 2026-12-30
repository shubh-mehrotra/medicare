'use client'
import { useEffect, useState, useCallback } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { Search, Plus, Minus, Trash2, ShoppingCart, CheckCircle, User, CreditCard, Banknote, Smartphone } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { FeatureDisabled } from '@/components/ui/feature-disabled'
import { useFeatures } from '@/lib/hooks/useFeatures'
import { useToast } from '@/components/ui/toast'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { ProductRepository } from '@/lib/repositories/product.repository'
import { SalesRepository } from '@/lib/repositories/sales.repository'
import { InventoryRepository } from '@/lib/repositories/inventory.repository'
import { formatCurrency, generateInvoiceNumber } from '@/lib/utils/format'
import type { Pharmacy, Product, PaymentMethod } from '@/types'

interface CartItem {
  product: Product
  quantity: number
  discount_percent: number
}

const CATEGORIES = ['All', 'Tablets', 'Capsules', 'Syrups', 'Injections', 'Personal Care', 'Baby Care', 'Healthcare Devices', 'Supplements', 'Other']

export default function POSPage() {
  const { storeSlug } = useParams<{ storeSlug: string }>()
  const router = useRouter()
  const { toast } = useToast()
  const { features, loading: featuresLoading } = useFeatures(storeSlug)
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null)
  const [products, setProducts] = useState<Product[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('All')
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('cash')
  const [discountPercent, setDiscountPercent] = useState(0)
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState<string | null>(null)

  useEffect(() => {
    PharmacyRepository.getBySlug(storeSlug).then(p => {
      setPharmacy(p)
      if (p) ProductRepository.getByPharmacy(p.id).then(ps => setProducts(ps.filter(p => p.status === 'active' && p.stock_quantity > 0)))
    })
  }, [storeSlug])

  const filtered = products.filter(p => {
    const q = search.toLowerCase()
    const matchQ = !q || p.name.toLowerCase().includes(q) || (p.generic_name || '').toLowerCase().includes(q) || (p.brand || '').toLowerCase().includes(q)
    const matchCat = category === 'All' || p.category === category
    return matchQ && matchCat
  })

  const addToCart = (product: Product) => {
    setCart(prev => {
      const ex = prev.find(i => i.product.id === product.id)
      if (ex) {
        if (ex.quantity >= product.stock_quantity) { toast('Not enough stock', 'error'); return prev }
        return prev.map(i => i.product.id === product.id ? { ...i, quantity: i.quantity + 1 } : i)
      }
      return [...prev, { product, quantity: 1, discount_percent: 0 }]
    })
  }

  const updateQty = (id: string, qty: number) => {
    if (qty < 1) return removeItem(id)
    const product = products.find(p => p.id === id)
    if (product && qty > product.stock_quantity) { toast('Not enough stock', 'error'); return }
    setCart(prev => prev.map(i => i.product.id === id ? { ...i, quantity: qty } : i))
  }

  const removeItem = (id: string) => setCart(prev => prev.filter(i => i.product.id !== id))

  const subtotal = cart.reduce((sum, i) => sum + i.product.selling_price * i.quantity, 0)
  const discountAmount = (subtotal * discountPercent) / 100
  const afterDiscount = subtotal - discountAmount
  const gstAmount = cart.reduce((sum, i) => sum + (i.product.selling_price * i.quantity * (i.product.gst_percent || 0)) / 100, 0)
  const total = afterDiscount + gstAmount

  const completeSale = async () => {
    if (!pharmacy || cart.length === 0) return
    setProcessing(true)
    try {
      const invoiceNumber = generateInvoiceNumber(pharmacy.slug)
      const items = cart.map(i => ({
        product_id: i.product.id,
        product_name: i.product.name,
        generic_name: i.product.generic_name || '',
        unit: i.product.unit,
        quantity: i.quantity,
        mrp: i.product.mrp,
        selling_price: i.product.selling_price,
        discount_percent: i.discount_percent,
        gst_percent: i.product.gst_percent || 0,
        line_total: i.product.selling_price * i.quantity,
      }))
      await SalesRepository.create({
        pharmacy_id: pharmacy.id,
        invoice_number: invoiceNumber,
        customer_name: customerName || undefined,
        customer_phone: customerPhone || undefined,
        items,
        subtotal,
        discount_amount: discountAmount,
        gst_amount: gstAmount,
        total,
        payment_method: paymentMethod,
        status: 'completed',
      })
      // Update stock
      await Promise.all(cart.map(i =>
        ProductRepository.updateStock(i.product.id, i.product.stock_quantity - i.quantity)
      ))
      setSuccess(invoiceNumber)
      setCart([])
      setCustomerName(''); setCustomerPhone(''); setDiscountPercent(0)
      setProducts(ps => ps.map(p => {
        const item = cart.find(i => i.product.id === p.id)
        return item ? { ...p, stock_quantity: p.stock_quantity - item.quantity } : p
      }).filter(p => p.stock_quantity > 0))
    } catch (e: any) {
      toast(e.message || 'Failed to process sale', 'error')
    } finally { setProcessing(false) }
  }

  if (!featuresLoading && !features.pos) return <FeatureDisabled feature="POS Billing" />
  if (success) return (
    <div className="flex h-screen items-center justify-center bg-slate-50">
      <div className="text-center bg-white rounded-2xl p-10 shadow-lg max-w-sm w-full mx-4">
        <div className="h-16 w-16 rounded-full bg-emerald-100 flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="h-8 w-8 text-emerald-600" />
        </div>
        <h2 className="text-xl font-bold text-slate-900 mb-1">Sale Completed!</h2>
        <p className="text-sm text-slate-500 mb-1">Invoice generated</p>
        <p className="text-lg font-mono font-bold text-teal-600 mb-6">{success}</p>
        <div className="flex gap-3">
          <Button variant="outline" className="flex-1" onClick={() => router.push(`/shop/${storeSlug}/sales`)}>View Sales</Button>
          <Button className="flex-1" onClick={() => setSuccess(null)}>New Bill</Button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Left: Product catalogue */}
      <div className="flex-1 flex flex-col min-w-0 p-5">
        <div className="mb-4">
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm shadow-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              placeholder="Search medicine by name, brand or generic..." value={search} onChange={e => setSearch(e.target.value)} autoFocus
            />
          </div>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map(c => (
              <button key={c} onClick={() => setCategory(c)}
                className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${category === c ? 'bg-teal-600 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                {c}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto">
          {filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Search className="h-10 w-10 text-slate-200 mb-3" />
              <p className="text-sm text-slate-500">No products found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
              {filtered.map(p => (
                <button key={p.id} onClick={() => addToCart(p)}
                  className="text-left bg-white rounded-xl border border-slate-100 p-3.5 hover:border-teal-200 hover:shadow-md transition-all group">
                  <div className="h-8 w-8 rounded-lg bg-teal-50 flex items-center justify-center mb-2.5 group-hover:bg-teal-100 transition-colors">
                    <span className="text-xs font-bold text-teal-600">{p.name.charAt(0)}</span>
                  </div>
                  <p className="text-xs font-semibold text-slate-900 leading-tight mb-0.5 line-clamp-2">{p.name}</p>
                  {p.generic_name && <p className="text-xs text-slate-400 truncate">{p.generic_name}</p>}
                  <p className="text-sm font-bold text-teal-700 mt-2">{formatCurrency(p.selling_price)}</p>
                  <p className={`text-xs mt-0.5 ${p.stock_quantity <= 10 ? 'text-amber-500' : 'text-slate-400'}`}>
                    {p.stock_quantity} {p.unit}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Cart */}
      <div className="w-96 flex flex-col bg-white border-l border-slate-100 shadow-xl">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-slate-100">
          <ShoppingCart className="h-5 w-5 text-teal-600" />
          <h2 className="font-semibold text-slate-900">Current Bill</h2>
          {cart.length > 0 && <span className="ml-auto text-xs bg-teal-100 text-teal-700 rounded-full px-2 py-0.5 font-medium">{cart.length} items</span>}
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {cart.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <ShoppingCart className="h-12 w-12 text-slate-100 mb-3" />
              <p className="text-sm font-medium text-slate-400">Cart is empty</p>
              <p className="text-xs text-slate-300 mt-1">Search and add medicines</p>
            </div>
          ) : (
            <div className="space-y-2">
              {cart.map(({ product, quantity }) => (
                <div key={product.id} className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-slate-900 truncate">{product.name}</p>
                    <p className="text-xs text-slate-400">{formatCurrency(product.selling_price)} / {product.unit}</p>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button onClick={() => updateQty(product.id, quantity - 1)} className="h-6 w-6 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="text-sm font-bold w-6 text-center">{quantity}</span>
                    <button onClick={() => updateQty(product.id, quantity + 1)} className="h-6 w-6 rounded-lg bg-teal-600 flex items-center justify-center hover:bg-teal-700 text-white">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <div className="text-right min-w-[60px]">
                    <p className="text-xs font-bold text-slate-900">{formatCurrency(product.selling_price * quantity)}</p>
                    <button onClick={() => removeItem(product.id)} className="text-red-400 hover:text-red-600 mt-0.5">
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="border-t border-slate-100 p-4 space-y-4">
          {/* Customer */}
          <div className="grid grid-cols-2 gap-2">
            <div className="relative">
              <User className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
              <input className="w-full rounded-lg border border-slate-200 pl-8 pr-2 py-1.5 text-xs focus:border-teal-500 focus:outline-none" placeholder="Customer name" value={customerName} onChange={e => setCustomerName(e.target.value)} />
            </div>
            <input className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs focus:border-teal-500 focus:outline-none" placeholder="Phone (optional)" value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} />
          </div>

          {/* Discount */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 shrink-0">Discount %</span>
            <input type="number" min="0" max="100" className="w-16 rounded-lg border border-slate-200 px-2 py-1 text-xs text-center focus:border-teal-500 focus:outline-none" value={discountPercent} onChange={e => setDiscountPercent(Math.min(100, Math.max(0, parseFloat(e.target.value) || 0)))} />
          </div>

          {/* Totals */}
          <div className="rounded-xl bg-slate-50 p-3 space-y-1.5 text-xs">
            <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{formatCurrency(subtotal)}</span></div>
            {discountAmount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount ({discountPercent}%)</span><span>-{formatCurrency(discountAmount)}</span></div>}
            {gstAmount > 0 && <div className="flex justify-between text-slate-600"><span>GST</span><span>{formatCurrency(gstAmount)}</span></div>}
            <div className="flex justify-between font-bold text-slate-900 text-sm border-t border-slate-200 pt-1.5 mt-1"><span>Total</span><span>{formatCurrency(total)}</span></div>
          </div>

          {/* Payment method */}
          <div className="grid grid-cols-3 gap-1.5">
            {([['cash', Banknote, 'Cash'], ['upi', Smartphone, 'UPI'], ['card', CreditCard, 'Card']] as [PaymentMethod, React.ElementType, string][]).map(([m, Icon, label]) => (
              <button key={m} onClick={() => setPaymentMethod(m)}
                className={`flex flex-col items-center gap-1 rounded-xl border py-2.5 text-xs font-medium transition-colors ${paymentMethod === m ? 'border-teal-500 bg-teal-50 text-teal-700' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}>
                <Icon className="h-4 w-4" />{label}
              </button>
            ))}
          </div>

          <Button className="w-full" size="lg" disabled={cart.length === 0} loading={processing} onClick={completeSale}>
            Complete Sale — {formatCurrency(total)}
          </Button>
        </div>
      </div>
    </div>
  )
}
