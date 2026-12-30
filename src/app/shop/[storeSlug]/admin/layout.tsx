import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { PharmacySidebar } from '@/components/layout/PharmacySidebar'
import { notFound } from 'next/navigation'

export default async function PharmacyAdminLayout({ children, params }: { children: React.ReactNode; params: Promise<{ storeSlug: string }> }) {
  const { storeSlug } = await params
  const pharmacy = await PharmacyRepository.getBySlug(storeSlug)
  if (!pharmacy) notFound()
  return (
    <div className="flex h-screen overflow-hidden">
      <PharmacySidebar pharmacy={pharmacy} />
      <main className="flex-1 overflow-y-auto bg-slate-50">{children}</main>
    </div>
  )
}
