'use client'
import { Check } from 'lucide-react'
import { THEMES, Theme } from '@/lib/themes'

interface ThemePickerProps {
  value: string
  onChange: (themeId: string) => void
  pharmacyName?: string
}

function MiniWebsitePreview({ theme, pharmacyName }: { theme: Theme; pharmacyName: string }) {
  return (
    <div className="rounded-lg overflow-hidden border border-black/10 shadow-sm text-left" style={{ fontSize: '0' }}>
      {/* Nav bar */}
      <div className="flex items-center gap-1.5 px-2.5 py-1.5" style={{ backgroundColor: theme.navBg, borderBottom: '1px solid rgba(0,0,0,0.06)' }}>
        <div className="h-3 w-3 rounded-sm flex items-center justify-center font-bold" style={{ backgroundColor: theme.primary, fontSize: 7, color: '#fff' }}>
          {pharmacyName.charAt(0)}
        </div>
        <div className="h-1.5 rounded-full flex-1" style={{ backgroundColor: theme.navBg === '#ffffff' ? '#e2e8f0' : 'rgba(255,255,255,0.15)', maxWidth: 40 }} />
        <div className="ml-auto flex gap-1">
          <div className="h-1 w-6 rounded-full" style={{ backgroundColor: theme.navBg === '#ffffff' ? '#cbd5e1' : 'rgba(255,255,255,0.2)' }} />
          <div className="h-1 w-4 rounded-full" style={{ backgroundColor: theme.primary, opacity: 0.8 }} />
        </div>
      </div>

      {/* Hero banner */}
      <div className="relative px-3 py-3" style={{ background: `${theme.heroPattern}, linear-gradient(135deg, ${theme.heroFrom}, ${theme.heroTo})` }}>
        <div className="h-1.5 w-16 rounded-full bg-white/40 mb-1.5" />
        <div className="h-2.5 w-24 rounded-full bg-white/90 mb-1" />
        <div className="h-1 w-20 rounded-full bg-white/50 mb-2" />
        <div className="flex gap-1.5">
          <div className="h-4 w-10 rounded-full flex items-center justify-center" style={{ backgroundColor: 'rgba(255,255,255,0.25)', border: '1px solid rgba(255,255,255,0.3)' }}>
            <div className="h-0.5 w-6 rounded-full bg-white/70" />
          </div>
          <div className="h-4 w-8 rounded-full" style={{ backgroundColor: theme.accent, opacity: 0.9 }} />
        </div>
        {/* Decorative circle */}
        <div className="absolute right-2 top-1 h-10 w-10 rounded-full opacity-10" style={{ backgroundColor: '#fff' }} />
        <div className="absolute right-5 top-4 h-6 w-6 rounded-full opacity-10" style={{ backgroundColor: '#fff' }} />
      </div>

      {/* Product cards row */}
      <div className="px-2 py-2 bg-white flex gap-1.5">
        {[0, 1, 2].map(i => (
          <div key={i} className="flex-1 rounded-md p-1.5" style={{ backgroundColor: i === 0 ? theme.primaryLight : '#f8fafc', border: `1px solid ${i === 0 ? theme.badge : '#e2e8f0'}` }}>
            <div className="h-3 w-3 rounded-sm mb-1" style={{ backgroundColor: i === 0 ? theme.badge : '#e2e8f0' }} />
            <div className="h-1 w-full rounded-full mb-0.5" style={{ backgroundColor: '#cbd5e1' }} />
            <div className="h-1.5 w-8 rounded-full" style={{ backgroundColor: i === 0 ? theme.primary : '#94a3b8' }} />
          </div>
        ))}
      </div>

      {/* Footer strip */}
      <div className="h-2 w-full" style={{ background: `linear-gradient(to right, ${theme.heroFrom}22, ${theme.heroTo}22)` }} />
    </div>
  )
}

export function ThemePicker({ value, onChange, pharmacyName = 'Pharmacy' }: ThemePickerProps) {
  const selected = THEMES.find(t => t.id === value) ?? THEMES[0]

  return (
    <div className="space-y-5">
      {/* Theme grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        {THEMES.map(theme => {
          const isSelected = value === theme.id
          return (
            <button
              key={theme.id}
              onClick={() => onChange(theme.id)}
              className={`relative rounded-xl overflow-hidden text-left transition-all duration-200 ${
                isSelected
                  ? 'ring-2 ring-offset-2 shadow-lg scale-[1.02]'
                  : 'hover:shadow-md hover:scale-[1.01] border border-slate-100'
              }`}
              style={isSelected ? { boxShadow: `0 0 0 2px ${theme.primary}, 0 4px 12px ${theme.primary}30` } : {}}
            >
              {/* Mini website preview */}
              <MiniWebsitePreview theme={theme} pharmacyName={pharmacyName} />

              {/* Theme info */}
              <div className="p-2.5 bg-white border-t border-slate-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold text-slate-900 flex items-center gap-1">
                      <span>{theme.emoji}</span> {theme.name}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5 leading-tight">{theme.description}</p>
                  </div>
                  {isSelected && (
                    <div className="h-5 w-5 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: theme.primary }}>
                      <Check className="h-3 w-3 text-white" />
                    </div>
                  )}
                </div>
              </div>

              {/* Selected indicator strip */}
              {isSelected && (
                <div className="absolute top-0 left-0 right-0 h-0.5" style={{ backgroundColor: theme.primary }} />
              )}
            </button>
          )
        })}
      </div>

      {/* Full live preview */}
      <div className="rounded-xl overflow-hidden border border-slate-200 shadow-sm">
        <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <p className="text-xs font-medium text-slate-500">Live Preview — {selected.emoji} {selected.name}</p>
          <div className="flex gap-1">
            <div className="h-2.5 w-2.5 rounded-full bg-red-400" />
            <div className="h-2.5 w-2.5 rounded-full bg-amber-400" />
            <div className="h-2.5 w-2.5 rounded-full bg-green-400" />
          </div>
        </div>

        {/* Nav */}
        <div className="flex items-center gap-3 px-5 py-3 border-b" style={{ backgroundColor: selected.navBg, borderColor: selected.navBg === '#ffffff' ? '#e2e8f0' : 'rgba(255,255,255,0.1)' }}>
          <div className="h-7 w-7 rounded-lg flex items-center justify-center font-bold text-white text-sm" style={{ backgroundColor: selected.primary }}>
            {pharmacyName.charAt(0)}
          </div>
          <span className="font-bold text-sm" style={{ color: selected.navBg === '#ffffff' ? '#0f172a' : '#fff' }}>{pharmacyName}</span>
          <div className="ml-auto flex gap-3 text-xs font-medium" style={{ color: selected.navBg === '#ffffff' ? '#64748b' : 'rgba(255,255,255,0.7)' }}>
            <span>Products</span>
            <span>Contact</span>
            <span style={{ color: selected.primary }}>View All →</span>
          </div>
        </div>

        {/* Hero */}
        <div className="relative px-5 py-8 overflow-hidden" style={{ background: `${selected.heroPattern}, linear-gradient(135deg, ${selected.heroFrom}, ${selected.heroTo})` }}>
          <div className="relative z-10">
            <p className="text-xs font-medium mb-1 opacity-70 text-white">Licensed Pharmacy</p>
            <h3 className="text-xl font-bold text-white mb-1">{pharmacyName}</h3>
            <p className="text-sm text-white/70 mb-3">Lucknow, Uttar Pradesh</p>
            <div className="flex gap-2">
              <span className="text-xs bg-white/15 text-white rounded-full px-3 py-1 border border-white/20">📞 Contact</span>
              <span className="text-xs rounded-full px-3 py-1 font-medium text-white" style={{ backgroundColor: selected.accent }}>View Products</span>
            </div>
          </div>
          {/* Decorative elements */}
          <div className="absolute right-4 top-2 h-20 w-20 rounded-full opacity-5 bg-white" />
          <div className="absolute right-10 top-8 h-12 w-12 rounded-full opacity-5 bg-white" />
          <div className="absolute right-0 bottom-0 h-16 w-16 rounded-full opacity-5 bg-white" />
        </div>

        {/* Product cards */}
        <div className="p-4 bg-white">
          <p className="text-xs font-semibold text-slate-700 mb-3">Available Products</p>
          <div className="grid grid-cols-3 gap-2">
            {['Paracetamol 500mg', 'Azithromycin', 'Vitamin C'].map((name, i) => (
              <div key={i} className="rounded-lg p-2.5 border transition-all" style={{ backgroundColor: i === 0 ? selected.primaryLight : '#f8fafc', borderColor: i === 0 ? selected.badge : '#e2e8f0' }}>
                <div className="h-7 w-7 rounded-lg flex items-center justify-center mb-2 font-bold text-xs" style={{ backgroundColor: selected.badge, color: selected.badgeText }}>
                  {name.charAt(0)}
                </div>
                <p className="text-[10px] font-semibold text-slate-800 leading-tight truncate">{name}</p>
                <p className="text-[10px] font-bold mt-1" style={{ color: selected.primary }}>₹{[22, 85, 34][i]}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="h-6 flex items-center justify-center text-[10px] text-slate-400" style={{ background: `linear-gradient(to right, ${selected.heroFrom}15, ${selected.heroTo}15)` }}>
          Powered by MediStore
        </div>
      </div>
    </div>
  )
}
