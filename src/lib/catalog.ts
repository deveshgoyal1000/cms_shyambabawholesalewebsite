import catalogData from '@/data/catalog.json'
import type { GallerySortMode } from '@/lib/gallerySort'

export interface ProductImage {
  id: string
  code: string
  rawFilename: string
  src: string
  createdAt?: number | string
}

export interface Subcategory {
  slug: string
  name: string
  description: string
  parentSlug: string
  parentName: string
  coverImage: string
  itemCount: number
  sortBy?: GallerySortMode
  images: ProductImage[]
}

export interface Category {
  slug: string
  aliases: string[]
  name: string
  description: string
  hasSubcategories: boolean
  coverImage: string
  totalItems: number
  sortBy?: GallerySortMode
  subcategories?: Subcategory[]
  images?: ProductImage[]
}

const categories: Category[] = catalogData as Category[]

// Quick lookup map including aliases
const slugMap = new Map<string, Category>()

categories.forEach((cat) => {
  slugMap.set(cat.slug.toLowerCase(), cat)
  cat.aliases.forEach((alias) => {
    slugMap.set(alias.toLowerCase(), cat)
  })
})

export function getAllCategories(): Category[] {
  return categories
}

export function getCategoryBySlug(slug: string): Category | undefined {
  if (!slug) return undefined
  const normalized = decodeURIComponent(slug).toLowerCase().trim()
  return slugMap.get(normalized)
}

export function getSubcategory(
  categorySlug: string,
  subSlug: string
): { category: Category; subcategory: Subcategory } | undefined {
  const cat = getCategoryBySlug(categorySlug)
  if (!cat || !cat.subcategories) return undefined

  const normSub = decodeURIComponent(subSlug).toLowerCase().trim()
  const sub = cat.subcategories.find(
    (s) => s.slug.toLowerCase() === normSub || s.name.toLowerCase() === normSub
  )

  if (!sub) return undefined
  return { category: cat, subcategory: sub }
}

export function findCategoryOrSubcategory(slug: string): {
  type: 'category-with-subs' | 'category-direct' | 'subcategory'
  category: Category
  subcategory?: Subcategory
} | undefined {
  const norm = decodeURIComponent(slug).toLowerCase().trim()

  // Homepage Krishaz shortcuts mapping directly to respective subcategories or direct collections
  const shortcuts: Record<string, { categorySlug: string; subSlug?: string }> = {
    'premium-jewellery': { categorySlug: 'premium-jewellery' },
    'normal-jewellery': { categorySlug: 'normal-jewellery' },
    'premium-earrings': { categorySlug: 'premium-jewellery' },
    'silver-earrings': { categorySlug: 'normal-jewellery' },
    'studs': { categorySlug: 'normal-jewellery', subSlug: 'kundan-studs' },
    'kundan-earrings': { categorySlug: 'premium-jewellery', subSlug: 'kundan' },
    'kundan': { categorySlug: 'premium-jewellery', subSlug: 'kundan' },
    'rajwadi': { categorySlug: 'premium-jewellery', subSlug: 'rajwadi' },
    'ear-chain': { categorySlug: 'normal-jewellery', subSlug: 'ear-chain' },
    'kanchain': { categorySlug: 'normal-jewellery', subSlug: 'ear-chain' },
    'anti-tarnish': { categorySlug: 'normal-jewellery', subSlug: 'daily-wear-oxydised-earrings' },
    'new-arrivals': { categorySlug: 'premium-jewellery', subSlug: 'new-arrivals' },
  }

  if (shortcuts[norm]) {
    const sc = shortcuts[norm]
    const cat = getCategoryBySlug(sc.categorySlug)
    if (cat) {
      if (sc.subSlug && cat.subcategories) {
        const sub = cat.subcategories.find((s) => s.slug.toLowerCase() === sc.subSlug)
        if (sub) {
          return { type: 'subcategory', category: cat, subcategory: sub }
        }
      }
      if (cat.hasSubcategories) {
        return { type: 'category-with-subs', category: cat }
      }
      return { type: 'category-direct', category: cat }
    }
  }

  // 1. Check if it's a main category
  const mainCat = slugMap.get(norm)
  if (mainCat) {
    if (mainCat.hasSubcategories) {
      return { type: 'category-with-subs', category: mainCat }
    }
    return { type: 'category-direct', category: mainCat }
  }

  // 2. Check if it's a subcategory slug directly (e.g., /collections/meenakari-earrings)
  for (const cat of categories) {
    if (cat.subcategories) {
      const sub = cat.subcategories.find((s) => s.slug.toLowerCase() === norm)
      if (sub) {
        return { type: 'subcategory', category: cat, subcategory: sub }
      }
    }
  }

  return undefined
}
