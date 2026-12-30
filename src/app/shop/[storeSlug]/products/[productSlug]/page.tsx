import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { ProductRepository } from '@/lib/repositories/product.repository'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Info } from 'lucide-react'
import { ProductImage } from '@/components/ui/product-image'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ storeSlug: string; productSlug: string }> }): Promise<Metadata> {
  const { storeSlug, productSlug } = await params
  const pharmacy = await PharmacyRepository.getBySlug(storeSlug)
  if (!pharmacy) return {}
  const product = await ProductRepository.getBySlug(pharmacy.id, productSlug)
  if (!product) return {}
  const title = `${product.name} — ${pharmacy.name}`
  const description = product.description || `${product.name} (${product.generic_name || product.category}) available at ${pharmacy.name}, ${pharmacy.city}. MRP ₹${product.mrp}.`
  const image = product.image_url || 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=1200&h=630&q=80&auto=format&fit=crop'
  return {
    title,
    description,
    openGraph: { title, description, type: 'website', images: [{ url: image, width: 1200, height: 630, alt: product.name }] },
    twitter: { card: 'summary_large_image', title, description, images: [image] },
  }
}

export default async function ProductDetailPage({ params }: { params: Promise<{ storeSlug: string; productSlug: string }> }) {
  const { storeSlug, productSlug } = await params
  const pharmacy = await PharmacyRepository.getBySlug(storeSlug)
  if (!pharmacy) notFound()
  const product = await ProductRepository.getBySlug(pharmacy.id, productSlug)
  if (!product) notFound()

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-6 h-14 flex items-center gap-2 text-sm text-slate-500">
          <Link href={`/shop/${storeSlug}`} className="hover:text-teal-600">{pharmacy.name}</Link>
          <span>/</span>
          <Link href={`/shop/${storeSlug}/products`} className="hover:text-teal-600">Products</Link>
          <span>/</span>
          <span className="text-slate-900 font-medium truncate">{product.name}</span>
        </div>
      </nav>
      <div className="max-w-4xl mx-auto px-6 py-10">
        <div className="bg-white rounded-2xl border border-slate-100 p-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-64 rounded-2xl overflow-hidden bg-slate-100">
              <ProductImage src={product.image_url} category={product.category} alt={product.name} className="w-full h-full object-cover" />
            </div>
            <div>
              <p className="text-xs font-medium text-teal-600 uppercase tracking-wide mb-1">{product.category}</p>
              <h1 className="text-2xl font-bold text-slate-900 mb-1">{product.name}</h1>
              {product.generic_name && <p className="text-sm text-slate-500 mb-4">Generic: {product.generic_name}</p>}
              <div className="flex items-baseline gap-3 mb-4">
                <span className="text-3xl font-bold text-teal-700">₹{product.selling_price}</span>
                {product.mrp !== product.selling_price && <span className="text-lg text-slate-400 line-through">₹{product.mrp}</span>}
              </div>
              <p className={`text-sm font-medium mb-6 ${product.stock_quantity === 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                {product.stock_quantity === 0 ? 'Out of stock' : `In stock · ${product.stock_quantity} ${product.unit}s available`}
              </p>
              <div className="rounded-xl bg-amber-50 border border-amber-100 p-3 text-xs text-amber-700 flex gap-2">
                <Info className="h-4 w-4 shrink-0 mt-0.5" />
                <span>Please confirm availability and price directly with the pharmacy before purchase. This is for informational purposes only.</span>
              </div>
            </div>
          </div>
          <div className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4 border-t border-slate-100 pt-6">
            {[
              { label: 'Manufacturer', value: product.manufacturer },
              { label: 'Brand', value: product.brand },
              { label: 'HSN Code', value: product.hsn_code },
              { label: 'GST', value: product.gst_percent ? `${product.gst_percent}%` : undefined },
            ].filter(f => f.value).map(({ label, value }) => (
              <div key={label}>
                <p className="text-xs text-slate-400 mb-0.5">{label}</p>
                <p className="text-sm font-medium text-slate-800">{value}</p>
              </div>
            ))}
          </div>
          {product.description && (
            <div className="mt-6 border-t border-slate-100 pt-6">
              <p className="text-sm font-medium text-slate-700 mb-2">Description</p>
              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
