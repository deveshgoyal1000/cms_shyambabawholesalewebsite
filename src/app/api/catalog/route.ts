import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import { getCatalogData, saveCatalogData } from '@/lib/catalogServer'
import { isValidGallerySortMode, sortGalleryImages } from '@/lib/gallerySort'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categorySlug = searchParams.get('category')
    const subcategorySlug = searchParams.get('subcategory')
    const search = searchParams.get('search')?.toLowerCase()
    const limit = parseInt(searchParams.get('limit') || '100', 10)
    const page = parseInt(searchParams.get('page') || '1', 10)

    const categories = await getCatalogData()

    let allProducts: any[] = []

    categories.forEach((cat: any) => {
      if (cat.images && Array.isArray(cat.images)) {
        cat.images.forEach((img: any) => {
          allProducts.push({
            ...img,
            categorySlug: cat.slug,
            categoryName: cat.name,
            subcategorySlug: null,
            subcategoryName: null,
          })
        })
      }

      if (cat.subcategories && Array.isArray(cat.subcategories)) {
        cat.subcategories.forEach((sub: any) => {
          if (sub.images && Array.isArray(sub.images)) {
            sub.images.forEach((img: any) => {
              allProducts.push({
                ...img,
                categorySlug: cat.slug,
                categoryName: cat.name,
                subcategorySlug: sub.slug,
                subcategoryName: sub.name,
              })
            })
          }
        })
      }
    })

    if (categorySlug && categorySlug !== 'all') {
      allProducts = allProducts.filter(
        (p) => p.categorySlug === categorySlug || p.subcategorySlug === categorySlug
      )
    }

    if (subcategorySlug) {
      allProducts = allProducts.filter((p) => p.subcategorySlug === subcategorySlug)
    }

    if (search) {
      allProducts = allProducts.filter(
        (p) =>
          p.code?.toLowerCase().includes(search) ||
          p.categoryName?.toLowerCase().includes(search) ||
          p.subcategoryName?.toLowerCase().includes(search)
      )
    }

    const total = allProducts.length
    const startIndex = (page - 1) * limit
    const paginatedProducts = allProducts.slice(startIndex, startIndex + limit)

    const categoriesSummary = categories.map((c: any) => ({
      slug: c.slug,
      name: c.name,
      description: c.description,
      coverImage: c.coverImage,
      totalItems: c.totalItems,
      sortBy: isValidGallerySortMode(c.sortBy) ? c.sortBy : 'custom',
      images: c.images || [],
      subcategories: (c.subcategories || []).map((s: any) => ({
        slug: s.slug,
        name: s.name,
        description: s.description,
        coverImage: s.coverImage,
        itemCount: s.itemCount || s.images?.length || 0,
        sortBy: isValidGallerySortMode(s.sortBy) ? s.sortBy : 'custom',
        images: s.images || [],
      })),
    }))

    return NextResponse.json(
      {
        success: true,
        total,
        page,
        limit,
        categories: categoriesSummary,
        products: paginatedProducts,
      },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    )
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to fetch catalog' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const body = await request.json()
    const { code, src, categorySlug, subcategorySlug } = body

    if (!code || !src || !categorySlug) {
      return NextResponse.json(
        { success: false, error: 'Code, image URL, and category are required' },
        { status: 400 }
      )
    }

    const categories = await getCatalogData()
    const targetCat = categories.find((c: any) => c.slug === categorySlug)

    if (!targetCat) {
      return NextResponse.json(
        { success: false, error: `Category '${categorySlug}' not found` },
        { status: 404 }
      )
    }

    const now = Date.now()
    const newProduct = {
      id: `prod-${now}`,
      code: code.trim(),
      rawFilename: `${code.trim()}.jpg`,
      src: src.trim(),
      createdAt: now,
    }

    if (subcategorySlug && targetCat.subcategories) {
      const targetSub = targetCat.subcategories.find((s: any) => s.slug === subcategorySlug)
      if (targetSub) {
        if (!targetSub.images) targetSub.images = []
        targetSub.images.unshift(newProduct)
        if (isValidGallerySortMode(targetSub.sortBy) && targetSub.sortBy !== 'custom') {
          targetSub.images = sortGalleryImages(targetSub.images, targetSub.sortBy)
        }
        targetSub.itemCount = (targetSub.itemCount || 0) + 1
        targetCat.totalItems = (targetCat.totalItems || 0) + 1
      } else {
        return NextResponse.json(
          { success: false, error: `Subcategory '${subcategorySlug}' not found` },
          { status: 404 }
        )
      }
    } else {
      if (!targetCat.images) targetCat.images = []
      targetCat.images.unshift(newProduct)
      if (isValidGallerySortMode(targetCat.sortBy) && targetCat.sortBy !== 'custom') {
        targetCat.images = sortGalleryImages(targetCat.images, targetCat.sortBy)
      }
      targetCat.totalItems = (targetCat.totalItems || 0) + 1
    }

    await saveCatalogData(categories)

    try {
      revalidatePath('/collections', 'layout')
      revalidatePath('/', 'layout')
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Product added successfully to catalog',
      product: newProduct,
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to save product' },
      { status: 500 }
    )
  }
}

export async function PATCH(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const body = await request.json()
    const id = typeof body?.id === 'string' ? body.id.trim() : ''
    const code = typeof body?.code === 'string' ? body.code.trim() : ''

    if (!id || !code) {
      return NextResponse.json(
        { success: false, error: 'Product ID and image name/code are required' },
        { status: 400 }
      )
    }

    const categories = await getCatalogData()
    let updatedProduct: any = null

    for (const cat of categories as any[]) {
      if (Array.isArray(cat.images)) {
        const hit = cat.images.find((img: any) => img.id === id)
        if (hit) {
          hit.code = code
          if (isValidGallerySortMode(cat.sortBy) && cat.sortBy !== 'custom') {
            cat.images = sortGalleryImages(cat.images, cat.sortBy)
          }
          updatedProduct = hit
          break
        }
      }
      if (Array.isArray(cat.subcategories)) {
        for (const sub of cat.subcategories) {
          if (Array.isArray(sub.images)) {
            const hit = sub.images.find((img: any) => img.id === id)
            if (hit) {
              hit.code = code
              if (isValidGallerySortMode(sub.sortBy) && sub.sortBy !== 'custom') {
                sub.images = sortGalleryImages(sub.images, sub.sortBy)
              }
              updatedProduct = hit
              break
            }
          }
        }
        if (updatedProduct) break
      }
    }

    if (!updatedProduct) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
    }

    await saveCatalogData(categories)

    try {
      revalidatePath('/collections', 'layout')
      revalidatePath('/', 'layout')
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Image name updated!',
      product: updatedProduct,
    })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to rename product' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const { searchParams } = new URL(request.url)
    const id = searchParams.get('id')
    const code = searchParams.get('code')
    const clearSubcategory = searchParams.get('clearSubcategory') === 'true'
    const clearCategoryImages = searchParams.get('clearCategoryImages') === 'true'
    const categorySlug = searchParams.get('category')
    const subcategorySlug = searchParams.get('subcategory')

    if (clearCategoryImages && categorySlug) {
      const categories = await getCatalogData()
      const targetCat = categories.find((c: any) => c.slug === categorySlug)
      if (targetCat) {
        const removedCount = targetCat.images?.length || 0
        targetCat.images = []
        targetCat.totalItems = Math.max(0, (targetCat.totalItems || 0) - removedCount)
        await saveCatalogData(categories)
        try {
          revalidatePath('/collections', 'layout')
          revalidatePath('/', 'layout')
        } catch {}
        return NextResponse.json({
          success: true,
          message: `Cleared all ${removedCount} direct images from ${targetCat.name}`,
        })
      }
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 })
    }

    if (clearSubcategory && categorySlug && subcategorySlug) {
      const categories = await getCatalogData()
      const targetCat = categories.find((c: any) => c.slug === categorySlug)
      if (targetCat && targetCat.subcategories) {
        const targetSub = targetCat.subcategories.find((s: any) => s.slug === subcategorySlug)
        if (targetSub) {
          const removedCount = targetSub.images?.length || 0
          targetSub.images = []
          targetSub.itemCount = 0
          targetCat.totalItems = Math.max(0, (targetCat.totalItems || 0) - removedCount)
          await saveCatalogData(categories)
          try {
            revalidatePath('/collections', 'layout')
            revalidatePath('/', 'layout')
          } catch {}
          return NextResponse.json({
            success: true,
            message: `Cleared all ${removedCount} images from ${targetSub.name}`,
          })
        }
      }
      return NextResponse.json({ success: false, error: 'Subcategory not found' }, { status: 404 })
    }

    if (!id && !code) {
      return NextResponse.json(
        { success: false, error: 'Product ID or Code is required to delete' },
        { status: 400 }
      )
    }

    const categories = await getCatalogData()
    let found = false

    categories.forEach((cat: any) => {
      if (cat.images && Array.isArray(cat.images)) {
        const initialLength = cat.images.length
        cat.images = cat.images.filter((img: any) => img.id !== id && img.code !== code)
        if (cat.images.length !== initialLength) {
          cat.totalItems = Math.max(0, (cat.totalItems || 0) - (initialLength - cat.images.length))
          found = true
        }
      }

      if (cat.subcategories && Array.isArray(cat.subcategories)) {
        cat.subcategories.forEach((sub: any) => {
          if (sub.images && Array.isArray(sub.images)) {
            const initialLength = sub.images.length
            sub.images = sub.images.filter((img: any) => img.id !== id && img.code !== code)
            if (sub.images.length !== initialLength) {
              const diff = initialLength - sub.images.length
              sub.itemCount = Math.max(0, (sub.itemCount || 0) - diff)
              cat.totalItems = Math.max(0, (cat.totalItems || 0) - diff)
              found = true
            }
          }
        })
      }
    })

    if (!found) {
      return NextResponse.json({ success: false, error: 'Product not found' }, { status: 404 })
    }

    await saveCatalogData(categories)

    try {
      revalidatePath('/collections', 'layout')
      revalidatePath('/', 'layout')
    } catch {}

    return NextResponse.json({ success: true, message: 'Product deleted successfully' })
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to delete product' },
      { status: 500 }
    )
  }
}
