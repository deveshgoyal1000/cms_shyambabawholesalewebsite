import { readFile, writeFile } from 'fs/promises'
import path from 'path'
import { readCmsJson, writeCmsJson, hasCmsDatabase } from '@/lib/cmsStorage'
import { type Category, type Subcategory } from '@/lib/catalog'

const catalogFilePath = path.join(process.cwd(), 'src', 'data', 'catalog.json')

export async function getCatalogData(): Promise<Category[]> {
  const dbCatalog = await readCmsJson<Category[]>('catalog')
  if (Array.isArray(dbCatalog) && dbCatalog.length > 0) {
    return dbCatalog
  }

  try {
    const raw = await readFile(catalogFilePath, 'utf-8')
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed
    }
  } catch (err) {
    console.warn('Error reading local catalog.json:', err)
  }

  return []
}

export async function saveCatalogData(categories: Category[]): Promise<void> {
  const savedToDb = hasCmsDatabase() ? await writeCmsJson('catalog', categories) : false

  let savedToFs = false
  try {
    await writeFile(catalogFilePath, JSON.stringify(categories, null, 2), 'utf-8')
    savedToFs = true
  } catch {}

  if (!savedToDb && !savedToFs) {
    throw new Error('Database not configured to persist catalog changes in production.')
  }
}

function buildSlugMap(categories: Category[]): Map<string, Category> {
  const slugMap = new Map<string, Category>()
  categories.forEach((cat) => {
    slugMap.set(cat.slug.toLowerCase(), cat)
    ;(cat.aliases || []).forEach((alias) => {
      slugMap.set(alias.toLowerCase(), cat)
    })
  })
  return slugMap
}

export async function getDynamicSubcategory(
  categorySlug: string,
  subSlug: string
): Promise<{ category: Category; subcategory: Subcategory } | undefined> {
  if (!categorySlug || !subSlug) return undefined
  const categories = await getCatalogData()
  const slugMap = buildSlugMap(categories)
  const cat = slugMap.get(decodeURIComponent(categorySlug).toLowerCase().trim())
  if (!cat || !cat.subcategories) return undefined

  const normSub = decodeURIComponent(subSlug).toLowerCase().trim()
  const sub = cat.subcategories.find(
    (s) => s.slug.toLowerCase() === normSub || s.name.toLowerCase() === normSub
  )
  return sub ? { category: cat, subcategory: sub } : undefined
}

export async function findDynamicCategoryOrSubcategory(slug: string): Promise<
  | {
      type: 'category-with-subs' | 'category-direct' | 'subcategory'
      category: Category
      subcategory?: Subcategory
    }
  | undefined
> {
  if (!slug) return undefined
  const norm = decodeURIComponent(slug).toLowerCase().trim()
  const categories = await getCatalogData()
  const slugMap = buildSlugMap(categories)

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
    const cat = slugMap.get(sc.categorySlug.toLowerCase())
    if (cat) {
      if (sc.subSlug && cat.subcategories) {
        const sub = cat.subcategories.find((s) => s.slug.toLowerCase() === sc.subSlug)
        if (sub) {
          return { type: 'subcategory', category: cat, subcategory: sub }
        }
      }
      const hasSubs = Boolean(cat.subcategories && cat.subcategories.length > 0)
      return {
        type: hasSubs ? 'category-with-subs' : 'category-direct',
        category: cat,
      }
    }
  }

  const mainCat = slugMap.get(norm)
  if (mainCat) {
    const hasSubs = Boolean(mainCat.subcategories && mainCat.subcategories.length > 0)
    return {
      type: hasSubs ? 'category-with-subs' : 'category-direct',
      category: mainCat,
    }
  }

  for (const cat of categories) {
    if (cat.subcategories) {
      const sub = cat.subcategories.find(
        (s) => s.slug.toLowerCase() === norm || s.name.toLowerCase() === norm
      )
      if (sub) {
        return { type: 'subcategory', category: cat, subcategory: sub }
      }
    }
  }

  return undefined
}
