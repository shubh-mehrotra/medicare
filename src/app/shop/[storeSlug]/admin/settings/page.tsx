'use client'
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import Link from 'next/link'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { useToast } from '@/components/ui/toast'
import { ExternalLink, LogOut } from 'lucide-react'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { ThemePicker } from '@/components/pharmacy/ThemePicker'
import type { Pharmacy } from '@/types'

export default function SettingsPage() {
  const { storeSlug } = useParams<{ storeSlug: string }>()
  const { toast } = useToast()
  const [pharmacy, setPharmacy] = useState<Pharmacy | null>(null)
  const [selectedTheme, setSelectedTheme] = useState('teal')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    PharmacyRepository.getBySlug(storeSlug).then(p => {
      setPharmacy(p)
      if (p?.website_theme) setSelectedTheme(p.website_theme)
    })
  }, [storeSlug])

  const saveTheme = async () => {
    if (!pharmacy) return
    setSaving(true)
    try {
      await PharmacyRepository.update(pharmacy.id, { website_theme: selectedTheme })
      toast('Theme saved successfully')
    } catch {
      toast('Failed to save theme', 'error')
    } finally { setSaving(false) }
  }

  if (!pharmacy) return null

  return (
    <div className="p-8 max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Manage your pharmacy settings</p>
      </div>

      {/* Theme picker */}
      <Card className="mb-4">
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
          <h3 className="text-sm font-semibold text-slate-900">Website Theme</h3>
          <Button size="sm" loading={saving} onClick={saveTheme}>Save Theme</Button>
        </div>
        <ThemePicker value={selectedTheme} onChange={setSelectedTheme} pharmacyName={pharmacy.name} />
      </Card>

      <Card className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-100">Public Website</h3>
        <div>
          <p className="text-xs text-slate-500 mb-1">Your public URL</p>
          <div className="flex items-center gap-2">
            <code className="flex-1 rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-sm text-teal-700">/shop/{pharmacy.slug}</code>
            <Link href={`/shop/${pharmacy.slug}`} target="_blank">
              <Button variant="outline" size="sm"><ExternalLink className="h-3.5 w-3.5" />Visit</Button>
            </Link>
          </div>
        </div>
      </Card>

      <Card className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-100">Pharmacy Status</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Status</p>
            <p className="text-xs text-slate-500">Controlled by platform admin</p>
          </div>
          <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${pharmacy.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
            {pharmacy.status}
          </span>
        </div>
      </Card>

      <Card className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-100">Account Information</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between"><span className="text-slate-500">Pharmacy ID</span><span className="font-mono text-xs text-slate-700">{pharmacy.id}</span></div>
          <div className="flex justify-between"><span className="text-slate-500">Slug</span><span className="text-slate-700">{pharmacy.slug}</span></div>
        </div>
      </Card>

      <Card>
        <h3 className="text-sm font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-100">Account</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Sign out</p>
            <p className="text-xs text-slate-500 mt-0.5">Sign out of your pharmacy account</p>
          </div>
          <Button variant="danger" size="sm" onClick={async () => {
            const { createClient } = await import('@/lib/supabase/client')
            await createClient().auth.signOut()
            window.location.href = '/login'
          }}>
            <LogOut className="h-3.5 w-3.5" />Sign Out
          </Button>
        </div>
      </Card>
    </div>
  )
}
