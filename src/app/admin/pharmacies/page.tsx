'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { Plus, Search, Building2, MapPin, Phone, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { ConfirmDialog } from '@/components/ui/modal'
import { useToast } from '@/components/ui/toast'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { formatDate } from '@/lib/utils/format'
import type { Pharmacy } from '@/types'

export default function PharmaciesPage() {
  const [pharmacies, setPharmacies] = useState<Pharmacy[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'inactive'>('all')
  const [confirmId, setConfirmId] = useState<string | null>(null)
  const { toast } = useToast()

  useEffect(() => {
    PharmacyRepository.getAll().then(setPharmacies).finally(() => setLoading(false))
  }, [])

  const filtered = pharmacies.filter(p => {
    const q = search.toLowerCase()
    const matchSearch = !q || p.name.toLowerCase().includes(q) || p.city.toLowerCase().includes(q) || p.owner_name.toLowerCase().includes(q)
    const matchStatus = statusFilter === 'all' || p.status === statusFilter
    return matchSearch && matchStatus
  })

  const toggleStatus = async (p: Pharmacy) => {
    const next = p.status === 'active' ? 'inactive' : 'active'
    await PharmacyRepository.updateStatus(p.id, next)
    setPharmacies(prev => prev.map(x => x.id === p.id ? { ...x, status: next } : x))
    toast(`${p.name} marked as ${next}`)
  }

  return (
    <div className="p-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Pharmacies</h1>
          <p className="text-sm text-slate-500 mt-0.5">{pharmacies.length} registered</p>
        </div>
        <Link href="/admin/pharmacies/create"><Button><Plus className="h-4 w-4" />New Pharmacy</Button></Link>
      </div>

      <Card className="mb-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              className="w-full rounded-lg border border-slate-200 bg-white pl-9 pr-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              placeholder="Search by name, city or owner..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div className="flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
            {(['all', 'active', 'inactive'] as const).map(s => (
              <button key={s} onClick={() => setStatusFilter(s)}
                className={`rounded-md px-3 py-1 text-xs font-medium capitalize transition-colors ${statusFilter === s ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-50'}`}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {loading ? (
        <div className="space-y-3">
          {[...Array(4)].map((_, i) => <div key={i} className="h-24 rounded-xl bg-white animate-pulse border border-slate-100" />)}
        </div>
      ) : filtered.length === 0 ? (
        <Card>
          <div className="py-16 text-center">
            <Building2 className="h-12 w-12 text-slate-200 mx-auto mb-3" />
            <p className="text-sm font-medium text-slate-500">{search ? 'No pharmacies found' : 'No pharmacies yet'}</p>
            {!search && <Link href="/admin/pharmacies/create" className="mt-4 inline-block"><Button size="sm"><Plus className="h-3.5 w-3.5" />Create Pharmacy</Button></Link>}
          </div>
        </Card>
      ) : (
        <div className="space-y-3">
          {filtered.map(p => (
            <Card key={p.id} className="hover:border-slate-200 transition-colors">
              <div className="flex items-center gap-4">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-teal-400 to-teal-700 flex items-center justify-center text-white font-bold text-lg shrink-0">
                  {p.name.charAt(0)}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <p className="font-semibold text-slate-900">{p.name}</p>
                    <Badge variant={p.status === 'active' ? 'success' : 'danger'}>{p.status}</Badge>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-0.5 text-xs text-slate-500">
                    <span className="flex items-center gap-1"><Building2 className="h-3 w-3" />{p.owner_name}</span>
                    <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{p.city}, {p.district}</span>
                    <span className="flex items-center gap-1"><Phone className="h-3 w-3" />{p.phone}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <Link href={`/shop/${p.slug}`} target="_blank" className="flex items-center gap-1 text-xs text-slate-500 hover:text-teal-600">
                    <ExternalLink className="h-3.5 w-3.5" />Website
                  </Link>
                  <Link href={`/shop/${p.slug}/admin`} target="_blank" className="flex items-center gap-1 text-xs text-slate-500 hover:text-teal-600">
                    <ExternalLink className="h-3.5 w-3.5" />Dashboard
                  </Link>
                  <Link href={`/admin/pharmacies/${p.id}`}>
                    <Button variant="outline" size="sm">View</Button>
                  </Link>
                  <Button variant={p.status === 'active' ? 'outline' : 'primary'} size="sm"
                    onClick={() => setConfirmId(p.id)}>
                    {p.status === 'active' ? 'Deactivate' : 'Activate'}
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={() => { const p = pharmacies.find(x => x.id === confirmId); if (p) toggleStatus(p) }}
        title="Change Status"
        message={`Are you sure you want to ${pharmacies.find(x => x.id === confirmId)?.status === 'active' ? 'deactivate' : 'activate'} this pharmacy?`}
      />
    </div>
  )
}
