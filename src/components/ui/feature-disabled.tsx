import { Lock } from 'lucide-react'

export function FeatureDisabled({ feature }: { feature: string }) {
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[400px] text-center p-8">
      <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center mb-4">
        <Lock className="h-6 w-6 text-slate-400" />
      </div>
      <h2 className="text-base font-semibold text-slate-800 mb-1">{feature} is disabled</h2>
      <p className="text-sm text-slate-400 max-w-xs">This feature has been disabled by the platform administrator. Contact your admin to enable it.</p>
    </div>
  )
}
