'use client'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="mb-4">
      <h3 className="text-sm font-semibold text-slate-900 mb-5 pb-3 border-b border-slate-100">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </Card>
  )
}
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import type { Pharmacy } from '@/types'

export default function ProfilePage() {
  const { storeSlug } = useParams<{ storeSlug: string }>()
  const { toast } = useToast()
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null)
  const [form, setForm] = useState<Partial<Pharmacy>>({})
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    PharmacyRepository.getBySlug(storeSlug).then(p => { setPharmacy(p); if (p) setForm(p) })
  }, [storeSlug])

  const set = (k: string, v: string) => setForm(f => ({ ...f, [k]: v }))

  const save = async () => {
    if (!pharmacy) return
    setSaving(true)
    try {
      await PharmacyRepository.update(pharmacy.id, form)
      toast('Profile updated successfully')
    } catch { toast('Failed to update', 'error') }
    finally { setSaving(false) }
  }

  if (!pharmacy) return <div className="p-8 animate-pulse text-sm text-slate-400">Loading...</div>

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Pharmacy Profile</h1>
          <p className="text-sm text-slate-500">Update your pharmacy details</p>
        </div>
        <Button loading={saving} onClick={save}>Save Changes</Button>
      </div>

      <Section title="Basic Information">
        <Input label="Pharmacy Name" value={form.name || ''} onChange={e => set('name', e.target.value)} />
        <Input label="Owner Name" value={form.owner_name || ''} onChange={e => set('owner_name', e.target.value)} />
        <Input label="Phone" value={form.phone || ''} onChange={e => set('phone', e.target.value)} />
        <Input label="Email" value={form.email || ''} onChange={e => set('email', e.target.value)} />
        <div className="sm:col-span-2"><Input label="Address" value={form.address || ''} onChange={e => set('address', e.target.value)} /></div>
        <Input label="City" value={form.city || ''} onChange={e => set('city', e.target.value)} />
        <Input label="District" value={form.district || ''} onChange={e => set('district', e.target.value)} />
        <Input label="State" value={form.state || ''} onChange={e => set('state', e.target.value)} />
        <Input label="PIN Code" value={form.pincode || ''} onChange={e => set('pincode', e.target.value)} />
      </Section>

      <Section title="Drug Licence">
        <Input label="Licence Number" value={form.drug_licence_number || ''} onChange={e => set('drug_licence_number', e.target.value)} />
        <Input label="Licence Type" value={form.licence_type || ''} onChange={e => set('licence_type', e.target.value)} />
        <Input label="Valid Until" type="date" value={form.licence_validity || ''} onChange={e => set('licence_validity', e.target.value)} />
      </Section>

      <Section title="Pharmacist">
        <Input label="Pharmacist Name" value={form.pharmacist_name || ''} onChange={e => set('pharmacist_name', e.target.value)} />
        <Input label="Registration No." value={form.pharmacist_reg_number || ''} onChange={e => set('pharmacist_reg_number', e.target.value)} />
        <Input label="Qualification" value={form.pharmacist_qualification || ''} onChange={e => set('pharmacist_qualification', e.target.value)} />
      </Section>

      <Section title="About">
        <div className="sm:col-span-2">
          <label className="block text-sm font-medium text-slate-700 mb-1">About Your Pharmacy</label>
          <textarea className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none resize-none" rows={3}
            value={form.about || ''} onChange={e => set('about', e.target.value)} placeholder="Brief description for your public website..." />
        </div>
      </Section>
    </div>
  )
}
