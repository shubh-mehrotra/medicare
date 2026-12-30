import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { ProductRepository } from '@/lib/repositories/product.repository'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { MapPin, Phone, Mail, Package, ArrowRight, ShieldCheck } from 'lucide-react'
import { getTheme } from '@/lib/themes'
import { HeroSlider } from '@/components/pharmacy/HeroSlider'
import { ProductImage } from '@/components/ui/product-image'
import type { Metadata } from 'next'

export async function generateMetadata({ params }: { params: Promise<{ storeSlug: string }> }): Promise<Metadata> {
  const { storeSlug } = await params
  const pharmacy = await PharmacyRepository.getBySlug(storeSlug)
  if (!pharmacy) return {}

  const title = `${pharmacy.name} — ${pharmacy.city}, ${pharmacy.state}`
  const description = pharmacy.about
    || `${pharmacy.name} is a licensed pharmacy in ${pharmacy.city}, ${pharmacy.district}, ${pharmacy.state}. Contact us at ${pharmacy.phone}.`

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: 'website',
      images: [
        {
          url: 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=1200&h=630&q=80&auto=format&fit=crop',
          width: 1200,
          height: 630,
          alt: pharmacy.name,
        },
      ],
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: ['https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=1200&h=630&q=80&auto=format&fit=crop'],
    },
  }
}

export default async function PublicPharmacyPage({ params }: { params: Promise<{ storeSlug: string }> }) {
  const { storeSlug } = await params
  const pharmacy = await PharmacyRepository.getBySlug(storeSlug)
  if (!pharmacy || pharmacy.status !== 'active') notFound()
  const products = await ProductRepository.getByPharmacy(pharmacy.id)
  const featured = products.filter(p => p.status === 'active' && p.stock_quantity > 0).slice(0, 8)
  const categories = [...new Set(products.map(p => p.category))]
  const theme = getTheme(pharmacy.website_theme || 'teal')

  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="sticky top-0 z-10 backdrop-blur border-b border-black/10" style={{ backgroundColor: theme.navBg === '#ffffff' ? 'rgba(255,255,255,0.95)' : theme.navBg }}>
        <div className="max-w-5xl mx-auto px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center font-bold text-white text-sm" style={{ backgroundColor: theme.primary }}>{pharmacy.name.charAt(0)}</div>
            <span className="font-bold text-slate-900">{pharmacy.name}</span>
          </div>
          <div className="flex gap-4 text-sm">
            <a href="#products" className="text-slate-600 transition-colors" style={{ ['--hover-color' as string]: theme.primary }}>Products</a>
            <a href="#contact" className="text-slate-600">Contact</a>
            <Link href={`/shop/${storeSlug}/products`} className="font-medium" style={{ color: theme.primary }}>View All →</Link>
          </div>
        </div>
      </nav>

      {/* Hero Slider */}
      <HeroSlider
        pharmacyName={pharmacy.name}
        storeSlug={storeSlug}
        themeColor={theme.primary}
        themeFrom={theme.heroFrom}
        themeTo={theme.heroTo}
      />

      <div className="max-w-5xl mx-auto px-6 py-12">
        {/* Categories */}
        {categories.length > 0 && (
          <div className="mb-12">
            <h2 className="text-lg font-bold text-slate-900 mb-5">Categories</h2>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {categories.map(cat => (
                <Link key={cat} href={`/shop/${storeSlug}/products?category=${encodeURIComponent(cat)}`}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center transition-all hover:shadow-md"
                  style={{ ['--hover-bg' as string]: theme.primaryLight }}>
                  <p className="text-sm font-medium text-slate-800">{cat}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{products.filter(p => p.category === cat).length} items</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Featured products */}
        {featured.length > 0 && (
          <div id="products" className="mb-12">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-slate-900">Available Products</h2>
              <Link href={`/shop/${storeSlug}/products`} className="text-sm hover:underline flex items-center gap-1" style={{ color: theme.primary }}>
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {featured.map(p => (
                <Link key={p.id} href={`/shop/${storeSlug}/products/${p.slug}`}
                  className="rounded-xl border border-slate-100 overflow-hidden hover:shadow-md transition-all">
                  <div className="h-32 w-full overflow-hidden bg-slate-100">
                    <ProductImage src={p.image_url} category={p.category} alt={p.name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="p-3">
                  <p className="text-sm font-semibold text-slate-900 line-clamp-2">{p.name}</p>
                  {p.generic_name && <p className="text-xs text-slate-400 mt-0.5 truncate">{p.generic_name}</p>}
                  <p className="font-bold mt-2" style={{ color: theme.primary }}>₹{p.selling_price}</p>
                  <p className="text-xs text-emerald-600 mt-0.5">In stock</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Contact */}
        <div id="contact" className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          <div className="rounded-2xl border border-slate-100 p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Contact & Location</h3>
            <div className="space-y-3 text-sm">
              <div className="flex gap-3"><MapPin className="h-4 w-4 mt-0.5 shrink-0" style={{ color: theme.primary }} /><p className="text-slate-600">{[pharmacy.address, pharmacy.city, pharmacy.district, pharmacy.state, pharmacy.pincode].filter(Boolean).join(', ')}</p></div>
              <div className="flex gap-3"><Phone className="h-4 w-4 shrink-0" style={{ color: theme.primary }} /><p className="text-slate-600">{pharmacy.phone}</p></div>
              {pharmacy.email && <div className="flex gap-3"><Mail className="h-4 w-4 shrink-0" style={{ color: theme.primary }} /><p className="text-slate-600">{pharmacy.email}</p></div>}
            </div>
          </div>
          <div className="rounded-2xl border border-slate-100 p-6">
            <h3 className="font-semibold text-slate-900 mb-4">Pharmacist</h3>
            {pharmacy.pharmacist_name ? (
              <div className="flex items-center gap-3">
                <div className="h-10 w-10 rounded-full flex items-center justify-center font-bold" style={{ backgroundColor: theme.badge, color: theme.badgeText }}>{pharmacy.pharmacist_name.charAt(0)}</div>
                <div>
                  <p className="font-medium text-slate-900">{pharmacy.pharmacist_name}</p>
                  <p className="text-sm text-slate-500">{pharmacy.pharmacist_qualification}</p>
                  {pharmacy.pharmacist_reg_number && <p className="text-xs text-slate-400">Reg: {pharmacy.pharmacist_reg_number}</p>}
                </div>
              </div>
            ) : <p className="text-sm text-slate-400">Details not available</p>}
            <div className="mt-4 flex items-center gap-2 text-xs text-slate-500 rounded-lg px-3 py-2" style={{ backgroundColor: theme.primaryLight }}>
              <ShieldCheck className="h-3.5 w-3.5" style={{ color: theme.primary }} />
              Licensed under Drug Licence: {pharmacy.drug_licence_number || 'N/A'}
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-400 text-center border-t border-slate-100 pt-6">
          Product availability and prices should be confirmed directly with the pharmacy. Prices may vary. · Powered by MediStore
        </p>
      </div>
    </div>
  )
}
