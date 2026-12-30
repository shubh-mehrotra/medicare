'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Printer } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { SalesRepository } from '@/lib/repositories/sales.repository'
import { formatCurrency, formatDateTime } from '@/lib/utils/format'
import type { Pharmacy, Sale } from '@/types'

export default function InvoicePage() {
  const { storeSlug, saleId } = useParams<{ storeSlug: string; saleId: string }>()
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null)
  const [sale, setSale] = useState<Sale | null>(null)

  useEffect(() => {
    PharmacyRepository.getBySlug(storeSlug).then(p => {
      setPharmacy(p)
      SalesRepository.getById(saleId).then(setSale)
    })
  }, [storeSlug, saleId])

  if (!pharmacy || !sale) return (
    <div className="flex items-center justify-center h-64"><div className="animate-pulse text-slate-400 text-sm">Loading invoice...</div></div>
  )

  return (
    <>
      {/* Screen view */}
      <div className="p-8 max-w-3xl mx-auto print:hidden">
        <div className="flex items-center gap-3 mb-6">
          <Link href={`/shop/${storeSlug}/sales`}><button className="rounded-lg p-2 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" /></button></Link>
          <h1 className="text-xl font-bold text-slate-900 flex-1">Invoice #{sale.invoice_number}</h1>
          <Button variant="outline" size="sm" onClick={() => window.print()}><Printer className="h-3.5 w-3.5" />Print</Button>
        </div>
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm p-8">
          <InvoiceContent pharmacy={pharmacy} sale={sale} />
        </div>
      </div>
      {/* Print view */}
      <div className="hidden print:block p-6">
        <InvoiceContent pharmacy={pharmacy} sale={sale} />
      </div>
    </>
  )
}

function InvoiceContent({ pharmacy, sale }: { pharmacy: Pharmacy; sale: Sale }) {
  return (
    <div>
      {/* Header */}
      <div className="flex justify-between items-start mb-8">
        <div>
          <h2 className="text-xl font-bold text-slate-900">{pharmacy.name}</h2>
          <p className="text-sm text-slate-500 mt-1">{pharmacy.address}</p>
          <p className="text-sm text-slate-500">{pharmacy.city}, {pharmacy.district} — {pharmacy.pincode}</p>
          <p className="text-sm text-slate-500">Ph: {pharmacy.phone}</p>
          {pharmacy.drug_licence_number && <p className="text-xs text-slate-400 mt-1">Drug Licence: {pharmacy.drug_licence_number}</p>}
        </div>
        <div className="text-right">
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide">Invoice</p>
          <p className="text-lg font-mono font-bold text-teal-700">#{sale.invoice_number}</p>
          <p className="text-xs text-slate-500 mt-1">{formatDateTime(sale.created_at)}</p>
          <Badge variant={sale.status === 'completed' ? 'success' : sale.status === 'cancelled' ? 'danger' : 'warning'} className="mt-2">{sale.status}</Badge>
        </div>
      </div>

      {/* Customer */}
      {(sale.customer_name || sale.customer_phone) && (
        <div className="mb-6 p-3 rounded-lg bg-slate-50">
          <p className="text-xs font-medium text-slate-500 mb-1">Bill To</p>
          {sale.customer_name && <p className="text-sm font-medium text-slate-900">{sale.customer_name}</p>}
          {sale.customer_phone && <p className="text-xs text-slate-500">{sale.customer_phone}</p>}
        </div>
      )}

      {/* Items */}
      <table className="w-full text-sm mb-6">
        <thead>
          <tr className="border-b-2 border-slate-200">
            <th className="text-left pb-2 text-xs font-semibold text-slate-600">#</th>
            <th className="text-left pb-2 text-xs font-semibold text-slate-600">Medicine</th>
            <th className="text-right pb-2 text-xs font-semibold text-slate-600">Qty</th>
            <th className="text-right pb-2 text-xs font-semibold text-slate-600">MRP</th>
            <th className="text-right pb-2 text-xs font-semibold text-slate-600">Price</th>
            <th className="text-right pb-2 text-xs font-semibold text-slate-600">Total</th>
          </tr>
        </thead>
        <tbody>
          {sale.items.map((item, i) => (
            <tr key={i} className="border-b border-slate-50">
              <td className="py-2 text-slate-400 text-xs">{i + 1}</td>
              <td className="py-2">
                <p className="font-medium text-slate-900">{item.product_name}</p>
                {item.generic_name && <p className="text-xs text-slate-400">{item.generic_name}</p>}
              </td>
              <td className="py-2 text-right text-slate-600">{item.quantity} {item.unit}</td>
              <td className="py-2 text-right text-slate-400 line-through text-xs">{formatCurrency(item.mrp)}</td>
              <td className="py-2 text-right text-slate-700">{formatCurrency(item.selling_price)}</td>
              <td className="py-2 text-right font-semibold text-slate-900">{formatCurrency(item.line_total)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Totals */}
      <div className="flex justify-end">
        <div className="w-56 space-y-1.5 text-sm">
          <div className="flex justify-between text-slate-600"><span>Subtotal</span><span>{formatCurrency(sale.subtotal)}</span></div>
          {sale.discount_amount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-{formatCurrency(sale.discount_amount)}</span></div>}
          {sale.gst_amount > 0 && <div className="flex justify-between text-slate-600"><span>GST</span><span>{formatCurrency(sale.gst_amount)}</span></div>}
          <div className="flex justify-between font-bold text-slate-900 text-base border-t border-slate-200 pt-2 mt-2">
            <span>Total</span><span>{formatCurrency(sale.total)}</span>
          </div>
          <p className="text-xs text-slate-400 text-right capitalize">Paid via {sale.payment_method}</p>
        </div>
      </div>

      <div className="mt-8 pt-6 border-t border-slate-100 text-center">
        <p className="text-xs text-slate-400">Thank you for your purchase. This is a computer-generated invoice.</p>
        {pharmacy.pharmacist_name && <p className="text-xs text-slate-400 mt-1">Pharmacist: {pharmacy.pharmacist_name} ({pharmacy.pharmacist_qualification})</p>}
      </div>
    </div>
  )
}
