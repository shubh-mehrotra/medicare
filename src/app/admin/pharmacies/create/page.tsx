'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { generateSlug } from '@/lib/utils/format'

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <Card className="mb-4">
      <h3 className="text-sm font-semibold text-slate-900 mb-5 pb-3 border-b border-slate-100">{title}</h3>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">{children}</div>
    </Card>
  )
}

const licenceTypes = [
  { value: '', label: 'Select licence type' },
  { value: 'retail', label: 'Retail Drug Licence' },
  { value: 'wholesale', label: 'Wholesale Drug Licence' },
  { value: 'both', label: 'Retail + Wholesale' },
]

const qualifications = [
  { value: '', label: 'Select qualification' },
  { value: 'B.Pharm', label: 'B.Pharm' },
  { value: 'M.Pharm', label: 'M.Pharm' },
  { value: 'D.Pharm', label: 'D.Pharm' },
  { value: 'Pharm.D', label: 'Pharm.D' },
]

export default function CreatePharmacyPage() {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  const [form, setForm] = useState({
    name: '', owner_name: '', phone: '', email: '',
    address: '', city: '', district: '', state: 'Uttar Pradesh', pincode: '',
    drug_licence_number: '', licence_type: '', licence_validity: '',
    pharmacist_name: '', pharmacist_reg_number: '', pharmacist_qualification: '',
    slug: '', status: 'active' as const,
  })

  const set = (k: string, v: string) => {
    setForm(f => {
      const updated = { ...f, [k]: v }
      if (k === 'name' && !form.slug) updated.slug = generateSlug(v)
      return updated
    })
    if (errors[k]) setErrors(e => ({ ...e, [k]: '' }))
  }

  const validate = () => {
    const e: Record<string, string> = {}
    if (!form.name) e.name = 'Required'
    if (!form.owner_name) e.owner_name = 'Required'
    if (!form.phone || !/^\d{10}$/.test(form.phone)) e.phone = 'Enter valid 10-digit number'
    if (!form.city) e.city = 'Required'
    if (!form.slug) e.slug = 'Required'
    if (!form.drug_licence_number) e.drug_licence_number = 'Required'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const submit = async () => {
    if (!validate()) return
    setLoading(true)
    try {
      const pharmacy = await PharmacyRepository.create({ ...form, about: '', logo_url: '', website_theme: 'default' })
      toast(`${pharmacy.name} registered successfully`)
      router.push(`/admin/pharmacies/${pharmacy.id}`)
    } catch (err: any) {
      toast(err.message || 'Failed to create pharmacy', 'error')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/admin/pharmacies"><button className="rounded-lg p-2 hover:bg-slate-100"><ArrowLeft className="h-4 w-4" /></button></Link>
        <div>
          <h1 className="text-xl font-bold text-slate-900">Register New Pharmacy</h1>
          <p className="text-sm text-slate-500">Fill in the details to onboard a new pharmacy</p>
        </div>
      </div>

      <Section title="Basic Information">
        <Input label="Pharmacy Name *" value={form.name} onChange={e => set('name', e.target.value)} error={errors.name} placeholder="e.g. Sharma Medical Store" />
        <Input label="Owner Name *" value={form.owner_name} onChange={e => set('owner_name', e.target.value)} error={errors.owner_name} />
        <Input label="Phone Number *" value={form.phone} onChange={e => set('phone', e.target.value)} error={errors.phone} placeholder="10-digit mobile number" />
        <Input label="Email" type="email" value={form.email} onChange={e => set('email', e.target.value)} />
        <div className="sm:col-span-2">
          <Input label="Address" value={form.address} onChange={e => set('address', e.target.value)} placeholder="Street address" />
        </div>
        <Input label="City *" value={form.city} onChange={e => set('city', e.target.value)} error={errors.city} />
        <Input label="District" value={form.district} onChange={e => set('district', e.target.value)} />
        <Input label="State" value={form.state} onChange={e => set('state', e.target.value)} />
        <Input label="PIN Code" value={form.pincode} onChange={e => set('pincode', e.target.value)} />
      </Section>

      <Section title="Drug Licence">
        <Input label="Drug Licence Number *" value={form.drug_licence_number} onChange={e => set('drug_licence_number', e.target.value)} error={errors.drug_licence_number} />
        <Select label="Licence Type" value={form.licence_type} onChange={e => set('licence_type', e.target.value)} options={licenceTypes} />
        <Input label="Licence Validity" type="date" value={form.licence_validity} onChange={e => set('licence_validity', e.target.value)} />
      </Section>

      <Section title="Pharmacist Details">
        <Input label="Pharmacist Name" value={form.pharmacist_name} onChange={e => set('pharmacist_name', e.target.value)} />
        <Input label="Registration Number" value={form.pharmacist_reg_number} onChange={e => set('pharmacist_reg_number', e.target.value)} />
        <Select label="Qualification" value={form.pharmacist_qualification} onChange={e => set('pharmacist_qualification', e.target.value)} options={qualifications} />
      </Section>

      <Section title="Website">
        <Input label="URL Slug *" value={form.slug} onChange={e => set('slug', e.target.value.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''))} error={errors.slug}
          hint={form.slug ? `Public URL: /shop/${form.slug}` : undefined} />
        <Select label="Status" value={form.status} onChange={e => set('status', e.target.value as 'active' | 'inactive')}
          options={[{ value: 'active', label: 'Active' }, { value: 'inactive', label: 'Inactive' }]} />
      </Section>

      <div className="flex justify-end gap-3 mt-6">
        <Link href="/admin/pharmacies"><Button variant="outline">Cancel</Button></Link>
        <Button onClick={submit} loading={loading}>Register Pharmacy</Button>
      </div>
    </div>
  )
}
