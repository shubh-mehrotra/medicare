'use client'
import { useEffect, useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Edit, ExternalLink, Plus, Users, Trash2 } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Modal, ConfirmDialog } from '@/components/ui/modal'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import { UserRepository, AppUser } from '@/lib/repositories/user.repository'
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
          <div className="lg:col-span-2">
            <PharmacyUsers pharmacyId={pharmacy.id} />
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

const ROLES = [
  { value: 'pharmacy_owner', label: 'Pharmacy Owner' },
  { value: 'pharmacist', label: 'Pharmacist' },
  { value: 'staff', label: 'Staff / Cashier' },
]

function PharmacyUsers({ pharmacyId }: { pharmacyId: string }) {
  const { toast } = useToast()
  const [users, setUsers] = useState<AppUser[]>([])
  const [open, setOpen] = useState(false)
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'pharmacy_owner' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    UserRepository.getByPharmacy(pharmacyId).then(setUsers)
  }, [pharmacyId])

  const createUser = async () => {
    if (!form.email || !form.password) return toast('Email and password required', 'error')
    setSaving(true)
    try {
      const res = await fetch('/api/users/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, pharmacy_id: pharmacyId }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error)
      await UserRepository.getByPharmacy(pharmacyId).then(setUsers)
      setOpen(false)
      setForm({ name: '', email: '', password: '', role: 'pharmacy_owner' })
      toast('User created successfully')
    } catch (e: any) {
      toast(e.message || 'Failed to create user', 'error')
    } finally { setSaving(false) }
  }

  const removeUser = async (id: string) => {
    await UserRepository.delete(id)
    setUsers(u => u.filter(x => x.id !== id))
    toast('User removed')
  }

  const roleLabel: Record<string, string> = {
    pharmacy_owner: 'Owner',
    pharmacist: 'Pharmacist',
    staff: 'Staff',
    platform_admin: 'Admin',
  }

  return (
    <Card>
      <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4 text-slate-500" />
          <h3 className="text-sm font-semibold text-slate-900">Staff Accounts</h3>
        </div>
        <Button size="sm" onClick={() => setOpen(true)}><Plus className="h-3.5 w-3.5" />Add User</Button>
      </div>

      {users.length === 0 ? (
        <p className="text-sm text-slate-400 py-4 text-center">No staff accounts yet</p>
      ) : (
        <div className="space-y-2">
          {users.map(u => (
            <div key={u.id} className="flex items-center gap-3 py-2 border-b border-slate-50 last:border-0">
              <div className="h-8 w-8 rounded-full bg-teal-100 flex items-center justify-center font-bold text-teal-700 text-sm shrink-0">
                {(u.name || u.email || '?').charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900">{u.name || '—'}</p>
                <p className="text-xs text-slate-400">{u.email}</p>
              </div>
              <Badge variant="outline">{roleLabel[u.role]}</Badge>
              <button onClick={() => removeUser(u.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-slate-400 hover:text-red-500">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal open={open} onClose={() => setOpen(false)} title="Add Staff Account" size="sm">
        <div className="space-y-4">
          <Input label="Full Name" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="e.g. Ramesh Kumar" />
          <Input label="Email *" type="email" value={form.email} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
          <Input label="Password *" type="password" value={form.password} onChange={e => setForm(f => ({ ...f, password: e.target.value }))} hint="Minimum 6 characters" />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1">Role</label>
            <select className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm focus:border-teal-500 focus:outline-none"
              value={form.role} onChange={e => setForm(f => ({ ...f, role: e.target.value }))}>
              {ROLES.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
            </select>
            <p className="text-xs text-slate-400 mt-1">
              {form.role === 'pharmacy_owner' && 'Full access to pharmacy dashboard'}
              {form.role === 'pharmacist' && 'Access to POS, inventory and products'}
              {form.role === 'staff' && 'POS billing only'}
            </p>
          </div>
          <div className="flex gap-3 pt-2">
            <Button variant="outline" className="flex-1" onClick={() => setOpen(false)}>Cancel</Button>
            <Button className="flex-1" loading={saving} onClick={createUser}>Create Account</Button>
          </div>
        </div>
      </Modal>
    </Card>
  )
}
