'use client'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import {
  LayoutDashboard, ShoppingCart, Receipt, Package, Boxes,
  BarChart3, User, Settings, ChevronRight, ExternalLink, LogOut
} from 'lucide-react'
import { cn } from '@/lib/utils/cn'
import { createClient } from '@/lib/supabase/client'
import { useFeatures } from '@/lib/hooks/useFeatures'
import type { Pharmacy } from '@/types'

export function PharmacySidebar({ pharmacy }: { pharmacy: Pharmacy }) {
  const pathname = usePathname()
  const router = useRouter()
  const { features } = useFeatures(pharmacy.slug)
  const signOut = async () => {
    await createClient().auth.signOut()
    router.push('/login')
  }
  const base = `/shop/${pharmacy.slug}`

  const links = [
    { href: `${base}/admin`, label: 'Overview', icon: LayoutDashboard, exact: true, enabled: true },
    { href: `${base}/pos`, label: 'POS Billing', icon: ShoppingCart, enabled: features.pos },
    { href: `${base}/sales`, label: 'Sales History', icon: Receipt, enabled: features.sales },
    { href: `${base}/admin/products`, label: 'Products', icon: Package, enabled: true },
    { href: `${base}/admin/inventory`, label: 'Inventory', icon: Boxes, enabled: features.inventory },
    { href: `${base}/reports`, label: 'Reports', icon: BarChart3, enabled: features.reports },
    { href: `${base}/admin/profile`, label: 'Profile', icon: User, enabled: true },
    { href: `${base}/admin/settings`, label: 'Settings', icon: Settings, enabled: true },
  ]

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-slate-100 bg-white">
      <div className="flex h-14 items-center gap-2.5 border-b border-slate-100 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-teal-500 to-teal-700 text-white font-bold text-sm shrink-0">
          {pharmacy.name.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-900 truncate">{pharmacy.name}</p>
          <p className="text-xs text-slate-400 truncate">{pharmacy.city}</p>
        </div>
      </div>
      <nav className="flex-1 space-y-0.5 overflow-y-auto p-3">
        {links.map(({ href, label, icon: Icon, exact, enabled }) => {
          if (!enabled) return null
          const active = exact ? pathname === href : pathname.startsWith(href)
          return (
            <Link key={href} href={href} className={cn(
              'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
              active ? 'bg-teal-50 text-teal-700' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            )}>
              <Icon className="h-4 w-4 shrink-0" />
              {label}
              {active && <ChevronRight className="ml-auto h-3.5 w-3.5" />}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-slate-100 p-3 space-y-1">
        <Link href={`${base}`} target="_blank" className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-500 hover:bg-slate-50 hover:text-slate-700">
          <ExternalLink className="h-3.5 w-3.5" />
          View Public Website
        </Link>
        <div className="flex items-center gap-3 rounded-lg px-3 py-2">
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-slate-400 to-slate-600 flex items-center justify-center shrink-0">
            <span className="text-xs font-bold text-white">{pharmacy.owner_name.charAt(0)}</span>
          </div>
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-900 truncate">{pharmacy.owner_name}</p>
            <p className="text-xs text-slate-400">Owner</p>
          </div>
        </div>
        <button onClick={signOut} className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-xs font-medium text-slate-500 hover:bg-red-50 hover:text-red-600 transition-colors">
          <LogOut className="h-3.5 w-3.5" />Sign Out
        </button>
      </div>
    </aside>
  )
}
