'use client'
import { useState } from 'react'
import { LogOut, Database, CheckCircle, AlertCircle } from 'lucide-react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { createClient } from '@/lib/supabase/client'

export default function AdminSettingsPage() {
  const [migrating, setMigrating] = useState(false)
  const [migrateResult, setMigrateResult] = useState<{ success: boolean; message: string } | null>(null)

  const signOut = async () => {
    await createClient().auth.signOut()
    window.location.href = '/login'
  }

  const runMigration = async () => {
    setMigrating(true)
    setMigrateResult(null)
    try {
      const res = await fetch('/api/migrate', { method: 'POST' })
      const data = await res.json()
      setMigrateResult({ success: data.success, message: data.message || data.error || 'Unknown error' })
    } catch (e: any) {
      setMigrateResult({ success: false, message: e.message })
    } finally {
      setMigrating(false)
    }
  }

  return (
    <div className="p-8 max-w-2xl mx-auto">
      <div className="mb-8">
        <h1 className="text-xl font-bold text-slate-900">Settings</h1>
        <p className="text-sm text-slate-500">Platform administration settings</p>
      </div>

      <Card className="mb-4">
        <h3 className="text-sm font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-100">Database</h3>
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-slate-900">Run Migration</p>
            <p className="text-xs text-slate-500 mt-0.5">Creates all required tables in Supabase if they don't exist</p>
            {migrateResult && (
              <div className={`flex items-center gap-2 mt-3 text-xs font-medium ${migrateResult.success ? 'text-emerald-600' : 'text-red-600'}`}>
                {migrateResult.success ? <CheckCircle className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
                {migrateResult.message}
              </div>
            )}
          </div>
          <Button size="sm" variant="outline" loading={migrating} onClick={runMigration}>
            <Database className="h-3.5 w-3.5" />Run Migration
          </Button>
        </div>
      </Card>

      <Card>
        <h3 className="text-sm font-semibold text-slate-900 mb-4 pb-3 border-b border-slate-100">Account</h3>
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-slate-900">Sign out</p>
            <p className="text-xs text-slate-500 mt-0.5">Sign out of the platform admin account</p>
          </div>
          <Button variant="danger" size="sm" onClick={signOut}>
            <LogOut className="h-3.5 w-3.5" />Sign Out
          </Button>
        </div>
      </Card>
    </div>
  )
}
