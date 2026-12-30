import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { notFound } from 'next/navigation'

export default async function ShopLayout({ children, params }: { children: React.ReactNode; params: Promise<{ storeSlug: string }> }) {
  const { storeSlug } = await params
  const pharmacy = await PharmacyRepository.getBySlug(storeSlug)
  if (!pharmacy) notFound()
  return <>{children}</>
}
