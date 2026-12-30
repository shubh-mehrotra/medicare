import Link from 'next/link'
import { ArrowRight, Building2, ShoppingCart, BarChart3, Shield } from 'lucide-react'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 to-slate-800 text-white">
      <nav className="flex items-center justify-between px-8 py-5 border-b border-white/10">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-teal-500 flex items-center justify-center font-bold text-sm">M</div>
          <span className="font-bold text-lg">MediStore</span>
        </div>
        <Link href="/admin" className="flex items-center gap-2 rounded-lg bg-teal-600 px-4 py-2 text-sm font-medium hover:bg-teal-500 transition-colors">
          Platform Admin <ArrowRight className="h-4 w-4" />
        </Link>
      </nav>
      <main className="max-w-4xl mx-auto px-8 py-24 text-center">
        <div className="inline-flex items-center gap-2 rounded-full bg-teal-500/10 border border-teal-500/20 px-4 py-1.5 text-sm text-teal-400 mb-8">
          <span className="h-1.5 w-1.5 rounded-full bg-teal-400 animate-pulse" />
          Built for pharmacies in Uttar Pradesh
        </div>
        <h1 className="text-5xl font-bold mb-6 leading-tight">
          Pharmacy Management<br />
          <span className="text-teal-400">Made Simple</span>
        </h1>
        <p className="text-slate-400 text-lg mb-10 max-w-xl mx-auto">
          Complete billing, inventory, and business management platform for independent medical stores.
        </p>
        <Link href="/admin" className="inline-flex items-center gap-2 rounded-xl bg-teal-600 px-6 py-3 font-medium hover:bg-teal-500 transition-colors">
          Go to Admin Panel <ArrowRight className="h-4 w-4" />
        </Link>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20">
          {[
            { icon: Building2, label: 'Multi-pharmacy', desc: 'Manage multiple stores' },
            { icon: ShoppingCart, label: 'POS Billing', desc: 'Fast billing interface' },
            { icon: BarChart3, label: 'Reports', desc: 'Sales analytics' },
            { icon: Shield, label: 'Secure', desc: 'Role-based access' },
          ].map(({ icon: Icon, label, desc }) => (
            <div key={label} className="rounded-xl border border-white/10 bg-white/5 p-5 text-left">
              <Icon className="h-5 w-5 text-teal-400 mb-3" />
              <p className="font-medium text-sm">{label}</p>
              <p className="text-xs text-slate-400 mt-0.5">{desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  )
}
