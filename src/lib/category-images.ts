import type { ProductCategory } from '@/types'

export const CATEGORY_IMAGES: Record<ProductCategory, string> = {
  'Tablets': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80&auto=format&fit=crop',
  'Capsules': 'https://images.unsplash.com/photo-1471864190281-a93a3070b6de?w=400&q=80&auto=format&fit=crop',
  'Syrups': 'https://images.unsplash.com/photo-1587854692152-cbe660dbde88?w=400&q=80&auto=format&fit=crop',
  'Injections': 'https://images.unsplash.com/photo-1579154204601-01588f351e67?w=400&q=80&auto=format&fit=crop',
  'Personal Care': 'https://images.unsplash.com/photo-1556228578-8c89e6adf883?w=400&q=80&auto=format&fit=crop',
  'Baby Care': 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400&q=80&auto=format&fit=crop',
  'Healthcare Devices': 'https://images.unsplash.com/photo-1612277795421-9bc7706a4a34?w=400&q=80&auto=format&fit=crop',
  'Supplements': 'https://images.unsplash.com/photo-1550572017-edd951b55104?w=400&q=80&auto=format&fit=crop',
  'Drops': 'https://images.unsplash.com/photo-1559757175-5700dde675bc?w=400&q=80&auto=format&fit=crop',
  'Creams & Ointments': 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&q=80&auto=format&fit=crop',
  'Other': 'https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=400&q=80&auto=format&fit=crop',
}

export function getProductImage(imageUrl: string | undefined, category: ProductCategory): string {
  if (imageUrl) return imageUrl
  return CATEGORY_IMAGES[category] ?? CATEGORY_IMAGES['Other']
}
