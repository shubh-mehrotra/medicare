'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Edit, ExternalLink } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { useToast } from '@/components/ui/toast'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { formatDate } from '@/lib/utils/format'
import type { Pharmacy } from '@/types'
import { DEFAULT_PHARMACY_FEATURES, type PharmacyFeatures } from '@/types'

export default function PharmacyDetailPage() {
  const { id } = useParams<{ id: string }>()
  const router = useRouter()
  const { toast } = useToast()
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null)
  const [editing, setEditing] = useState(false)
  const [form, setForm] = useState<Partial<Pharmacy>>({})
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    PharmacyRepository.getById(id).then(p => {
      setPharmacy(p)
      if (p) setForm(p)
    })
  }, [id])

  const save = async () => {
    if (!pharmacy) return
    setLoading(true)
    try {
      const updated = await PharmacyRepository.update(pharmacy.id, form)
      setPharmacy(updated)
      setEditing(false)
      toast('Pharmacy updated successfully')
    } catch {
      toast('Failed to update', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (!pharmacy) return (
    <div className="p-8 flex items-center justify-center">
      <div className="animate-pulse text-sm text-slate-400">Loading...</div>
    </div>
  )

  const Field = ({ label, value }: { label: string; value?: string }) => (
    <div>
      <p className="text-xs font-medium text-slate-500 mb-1">{label}</p>
      <p className="text-sm text-slate-900">{value || '—'}</p>
    </div>
  )

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/pharmacies"><button className="rounded-lg p-2 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" /></button></Link>
        <div className="flex-1">
          <h1 className="text-xl font-bold text-slate-900">{pharmacy.name}</h1>
          <p className="text-sm text-slate-500">Registered {formatDate(pharmacy.created_at)}</p>
        </div>
        <div className="flex gap-2">
          <Link href={`/shop/${pharmacy.slug}/admin`} target="_blank">
            <Button variant="outline" size="sm"><ExternalLink className="h-3.5 w-3.5" />Dashboard</Button>
          </Link>
          {editing ? (
            <>
              <Button variant="outline" size="sm" onClick={() => setEditing(false)}>Cancel</Button>
              <Button size="sm" loading={loading} onClick={save}>Save Changes</Button>
            </>
          ) : (
            <Button variant="outline" size="sm" onClick={() => setEditing(true)}><Edit className="h-3.5 w-3.5" />Edit</Button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6 p-4 rounded-xl bg-gradient-to-r from-teal-500 to-teal-700 text-white">
        <div className="h-12 w-12 rounded-xl bg-white/20 flex items-center justify-center font-bold text-xl">{pharmacy.name.charAt(0)}</div>
        <div className="flex-1">
          <p className="font-semibold">{pharmacy.name}</p>
          <p className="text-sm text-teal-100">{pharmacy.city}, {pharmacy.district}</p>
        </div>
        <Badge variant={pharmacy.status === 'active' ? 'success' : 'danger'}>{pharmacy.status}</Badge>
      </div>

      {editing ? (
        <div className="space-y-4">
          <Card>
            <h3 className="text-sm font-semibold mb-4 pb-3 border-b border-slate-100">Edit Details</h3>
            <div className="grid grid-cols-2 gap-4">
              <Input label="Pharmacy Name" value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
              <Input label="Owner Name" value={form.owner_name || ''} onChange={e => setForm(f => ({ ...f, owner_name: e.target.value }))} />
              <Input label="Phone" value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
              <Input label="Email" value={form.email || ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
              <Input label="City" value={form.city || ''} onChange={e => setForm(f => ({ ...f, city: e.target.value }))} />
              <Input label="District" value={form.district || ''} onChange={e => setForm(f => ({ ...f, district: e.target.value }))} />
              <div className="col-span-2">
                <Input label="Address" value={form.address || ''} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
              </div>
              <Select label="Status" value={form.status || 'active'} onChange={e => setForm(f => ({ ...f, status: e.target.value as 'active' | 'inactive' }))}
                options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
            </div>
          </Card>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card>
            <h3 className="text-sm font-semibold mb-4 pb-3 border-b border-slate-100">Contact Details</h3>
            <div className="space-y-3">
              <Field label="Owner" value={pharmacy.owner_name} />
              <Field label="Phone" value={pharmacy.phone} />
              <Field label="Email" value={pharmacy.email} />
              <Field label="Address" value={[pharmacy.address, pharmacy.city, pharmacy.district, pharmacy.state, pharmacy.pincode].filter(Boolean).join(', ')} />
            </div>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold mb-4 pb-3 border-b border-slate-100">Drug Licence</h3>
            <div className="space-y-3">
              <Field label="Licence Number" value={pharmacy.drug_licence_number} />
              <Field label="Licence Type" value={pharmacy.licence_type} />
              <Field label="Valid Until" value={pharmacy.licence_validity ? formatDate(pharmacy.licence_validity) : undefined} />
            </div>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold mb-4 pb-3 border-b border-slate-100">Pharmacist</h3>
            <div className="space-y-3">
              <Field label="Name" value={pharmacy.pharmacist_name} />
              <Field label="Registration No." value={pharmacy.pharmacist_reg_number} />
              <Field label="Qualification" value={pharmacy.pharmacist_qualification} />
            </div>
          </Card>
          <Card>
            <h3 className="text-sm font-semibold mb-4 pb-3 border-b border-slate-100">Website</h3>
            <div className="space-y-3">
              <Field label="URL Slug" value={pharmacy.slug} />
              <div>
                <p className="text-xs font-medium text-slate-500 mb-1">Public URL</p>
                <Link href={`/shop/${pharmacy.slug}`} target="_blank" className="text-sm text-teal-600 hover:underline flex items-center gap-1">
                  /shop/{pharmacy.slug} <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
            </div>
          </Card>
          <div className="lg:col-span-2">
            <FeatureControls pharmacy={pharmacy} onSave={updated => setPharmacy(updated)} />
          </div>
        </div>
      )}
    </div>
  )
}

function FeatureControls({ pharmacy, onSave }: { pharmacy: Pharmacy; onSave: (p: Pharmacy) => void }) {
  const { toast } = useToast()
  const features: PharmacyFeatures = { ...DEFAULT_PHARMACY_FEATURES, ...(pharmacy.features || {}) }
  const [local, setLocal] = useState<PharmacyFeatures>(features)
  const [saving, setSaving] = useState(false)

  const toggle = (key: keyof PharmacyFeatures) => setLocal(f => ({ ...f, [key]: !f[key] }))

  const save = async () => {
    setSaving(true)
    try {
      const updated = await PharmacyRepository.update(pharmacy.id, { features: local })
      onSave(updated)
      toast('Features updated')
    } catch { toast('Failed to save', 'error') }
    finally { setSaving(false) }
  }

  const items: { key: keyof PharmacyFeatures; label: string; desc: string }[] = [
    { key: 'pos', label: 'POS Billing', desc: 'Create bills and process sales' },
    { key: 'sales', label: 'Sales History', desc: 'View past invoices and transactions' },
    { key: 'inventory', label: 'Inventory', desc: 'Track and adjust stock levels' },
    { key: 'reports', label: 'Reports', desc: 'Sales analytics and charts' },
    { key: 'bulk_upload', label: 'Bulk Upload', desc: 'Upload products via CSV' },
  ]

  return (
    <Card>
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <h3 className="text-sm font-semibold text-slate-900">Feature Controls</h3>
        <Button size="sm" loading={saving} onClick={save}>Save</Button>
      </div>
      <div className="space-y-3">
        {items.map(({ key, label, desc }) => (
          <div key={key} className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-slate-900">{label}</p>
              <p className="text-xs text-slate-500">{desc}</p>
            </div>
            <button onClick={() => toggle(key)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${local[key] ? 'bg-teal-600' : 'bg-slate-200'}`}>
              <span className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition-transform ${local[key] ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        ))}
      </div>
    </Card>
  )
}
