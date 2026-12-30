'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Building2, CheckCircle, XCircle, Package, Plus, ArrowRight, TrendingUp } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { formatDate, formatCurrency } from '@/lib/utils/format'
import type { Pharmacy } from '@/types'

function StatCard({ label, value, icon: Icon, color }: { label: string; value: number | string; icon: React.ElementType; color: string }) {
  return (
    <Card>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <div className={`rounded-xl p-2.5 ${color}`}>
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </Card>
  )
}

export default function AdminDashboard() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    PharmacyRepository.getAll()
      .then(setPharmacies)
      .finally(() => setLoading(false))
  }, [])

  const active = pharmacies.filter(p => p.status === 'active').length
  const inactive = pharmacies.length - active
  const recent = pharmacies.slice(0, 5)

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Platform Dashboard</h1>
          <p className="text-sm text-slate-500 mt-0.5">Overview of all registered pharmacies</p>
        </div>
        <Link href="/admin/pharmacies/create">
          <Button size="md">
            <Plus className="h-4 w-4" />
            New Pharmacy
          </Button>
        </Link>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <StatCard label="Total Pharmacies" value={pharmacies.length} icon={Building2} color="bg-blue-50 text-blue-600" />
        <StatCard label="Active" value={active} icon={CheckCircle} color="bg-emerald-50 text-emerald-600" />
        <StatCard label="Inactive" value={inactive} icon={XCircle} color="bg-red-50 text-red-500" />
        <StatCard label="Total Products" value="—" icon={Package} color="bg-purple-50 text-purple-600" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-sm font-semibold text-slate-900">Recent Pharmacies</h2>
              <Link href="/admin/pharmacies" className="text-xs text-teal-600 hover:underline flex items-center gap-1">
                View all <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
            {loading ? (
              <div className="space-y-3">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-14 rounded-lg bg-slate-100 animate-pulse" />
                ))}
              </div>
            ) : recent.length === 0 ? (
              <div className="py-12 text-center">
                <Building2 className="h-10 w-10 text-slate-200 mx-auto mb-3" />
                <p className="text-sm font-medium text-slate-500">No pharmacies yet</p>
                <p className="text-xs text-slate-400 mt-1">Create your first pharmacy to get started</p>
                <Link href="/admin/pharmacies/create" className="mt-4 inline-block">
                  <Button size="sm"><Plus className="h-3.5 w-3.5" />Create Pharmacy</Button>
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-50">
                {recent.map(p => (
                  <div key={p.id} className="flex items-center gap-4 py-3">
                    <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-teal-400 to-teal-600 flex items-center justify-center text-white font-bold text-sm shrink-0">
                      {p.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">{p.name}</p>
                      <p className="text-xs text-slate-400">{p.city}, {p.district}</p>
                    </div>
                    <Badge variant={p.status === 'active' ? 'success' : 'danger'}>{p.status}</Badge>
                    <Link href={`/admin/pharmacies/${p.id}`} className="text-xs text-teal-600 hover:underline">View</Link>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div>
          <Card>
            <h2 className="text-sm font-semibold text-slate-900 mb-5">Quick Actions</h2>
            <div className="space-y-2">
              {[
                { href: '/admin/pharmacies/create', label: 'Register New Pharmacy', icon: Plus },
                { href: '/admin/pharmacies', label: 'Manage Pharmacies', icon: Building2 },
              ].map(({ href, label, icon: Icon }) => (
                <Link key={href} href={href} className="flex items-center gap-3 rounded-lg border border-slate-100 px-4 py-3 text-sm text-slate-700 hover:bg-slate-50 transition-colors">
                  <Icon className="h-4 w-4 text-teal-600" />
                  {label}
                </Link>
              ))}
            </div>
            <div className="mt-5 rounded-xl bg-gradient-to-br from-teal-500 to-teal-700 p-4 text-white">
              <TrendingUp className="h-5 w-5 mb-2" />
              <p className="text-sm font-semibold">Platform Status</p>
              <p className="text-xs text-teal-100 mt-0.5">{active} active {active === 1 ? 'pharmacy' : 'pharmacies'} running</p>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}
