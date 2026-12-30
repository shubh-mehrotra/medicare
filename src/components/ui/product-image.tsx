'use client'
import { useState } from 'react'
import { getProductImage } from '@/lib/category-images'
import type { ProductCategory } from '@/types'

interface ProductImageProps {
  src?: string
  category: ProductCategory
  alt: string
  className?: string
}

export function ProductImage({ src, category, alt, className = '' }: ProductImageProps) {
  const primary = getProductImage(src, category)
  const fallback = getProductImage(undefined, category)
  const [current, setCurrent] = useState(primary)
  const [failed, setFailed] = useState(false)

  const handleError = () => {
    if (!failed && current !== fallback) {
      setCurrent(fallback)
      setFailed(true)
    }
  }

  return (
    <img
      src={current}
      alt={alt}
      className={className}
      onError={handleError}
    />
  )
}
