import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { ProductRepository } from '@/lib/repositories/product.repository'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Search } from 'lucide-react'
import { ProductImage } from '@/components/ui/product-image'

export default async function PublicProductsPage({ params, searchParams }: { params: Promise<{ storeSlug: string }>; searchParams: Promise<{ category?: string; q?: string }> }) {
  const { storeSlug } = await params
  const { category, q } = await searchParams
  const pharmacy = await PharmacyRepository.getBySlug(storeSlug)
  if (!pharmacy || pharmacy.status !== 'active') notFound()
  const allProducts = await ProductRepository.getByPharmacy(pharmacy.id)
  const products = allProducts.filter(p => p.status === 'active' && (!category || p.category === category) && (!q || p.name.toLowerCase().includes(q.toLowerCase())))
  const categories = [...new Set(allProducts.map(p => p.category))]

  return (
    <div className="min-h-screen bg-slate-50">
      <nav className="bg-white border-b border-slate-100 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center gap-4">
          <Link href={`/shop/${storeSlug}`} className="flex items-center gap-1 text-sm text-slate-500 hover:text-teal-600">
            <ArrowLeft className="h-4 w-4" />{pharmacy.name}
          </Link>
          <span className="text-slate-300">/</span>
          <span className="text-sm font-medium text-slate-900">Products</span>
        </div>
      </nav>
      <div className="max-w-5xl mx-auto px-6 py-8">
        <form method="GET" className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input name="q" defaultValue={q} className="w-full rounded-xl border border-slate-200 bg-white pl-9 pr-4 py-2.5 text-sm shadow-sm focus:border-teal-500 focus:outline-none" placeholder="Search medicines..." />
          </div>
          <select name="category" defaultValue={category ?? ''} className="rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm focus:border-teal-500 focus:outline-none">
            <option value="">All Categories</option>
            {categories.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
          <button type="submit" className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-teal-700 transition-colors">Search</button>
        </form>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {products.map(p => (
            <Link key={p.id} href={`/shop/${storeSlug}/products/${p.slug}`}
              className="bg-white rounded-xl border border-slate-100 overflow-hidden hover:border-teal-200 hover:shadow-md transition-all">
              <div className="h-36 w-full overflow-hidden bg-slate-100">
                <ProductImage src={p.image_url} category={p.category} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
              </div>
              <div className="p-3">
                <p className="text-sm font-semibold text-slate-900 line-clamp-2">{p.name}</p>
                {p.generic_name && <p className="text-xs text-slate-400 truncate mt-0.5">{p.generic_name}</p>}
                <p className="text-xs text-slate-400 mt-0.5">{p.category}</p>
                <div className="flex items-center justify-between mt-2">
                  <p className="text-teal-700 font-bold">₹{p.selling_price}</p>
                  <p className={`text-xs ${p.stock_quantity === 0 ? 'text-red-500' : 'text-emerald-600'}`}>
                    {p.stock_quantity === 0 ? 'Out' : 'In stock'}
                  </p>
                </div>
              </div>
            </Link>
          ))}
        </div>
        {products.length === 0 && (
          <div className="text-center py-16 text-slate-400">No products found</div>
        )}
      </div>
    </div>
  )
}
