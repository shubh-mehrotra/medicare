'use client'
import { useEffect, useState } from 'react'
import { PharmacyRepository } from '@/lib/repositories/pharmacy.repository'
import { PharmacyFeatures, DEFAULT_PHARMACY_FEATURES } from '@/types'

export function useFeatures(storeSlug: string) {
  const [features, setFeatures] = useState<PharmacyFeatures>(DEFAULT_PHARMACY_FEATURES)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!storeSlug) return
    PharmacyRepository.getBySlug(storeSlug).then(p => {
      if (p?.features) setFeatures({ ...DEFAULT_PHARMACY_FEATURES, ...p.features })
    }).finally(() => setLoading(false))
  }, [storeSlug])

  return { features, loading }
}
