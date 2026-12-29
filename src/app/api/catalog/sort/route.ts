import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import { getCatalogData, saveCatalogData } from '@/lib/catalogServer'
import {
  GALLERY_SORT_OPTIONS,
  isValidGallerySortMode,
  moveGalleryItem,
  sortGalleryImages,
  type GallerySortMode,
} from '@/lib/gallerySort'

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }

  try {
    const body = await request.json()
    const categorySlug = typeof body?.categorySlug === 'string' ? body.categorySlug.trim() : ''
    const subcategorySlug =
      typeof body?.subcategorySlug === 'string' ? body.subcategorySlug.trim() : ''
    const action = typeof body?.action === 'string' ? body.action.trim() : 'sort'
    const productId = typeof body?.productId === 'string' ? body.productId.trim() : ''
    const rawSortBy = body?.sortBy

    if (!categorySlug) {
      return NextResponse.json(
        { success: false, error: 'categorySlug is required' },
        { status: 400 }
      )
    }

    const catalog = await getCatalogData()
    const targetCategory = catalog.find((c: any) => c.slug === categorySlug)
    if (!targetCategory) {
      return NextResponse.json(
        { success: false, error: `Category '${categorySlug}' not found` },
        { status: 404 }
      )
    }

    let target: any = targetCategory
    if (subcategorySlug) {
      target = (targetCategory.subcategories || []).find(
        (s: any) => s.slug === subcategorySlug
      )
      if (!target) {
        return NextResponse.json(
          { success: false, error: `Subcategory '${subcategorySlug}' not found` },
          { status: 404 }
        )
      }
    }

    const currentImages = Array.isArray(target.images) ? [...target.images] : []
    let nextImages = currentImages
    let nextSortBy: GallerySortMode = isValidGallerySortMode(target.sortBy)
      ? target.sortBy
      : 'custom'
    let toastMessage = 'Gallery order updated!'

    if (action === 'reverse') {
      nextImages = [...currentImages].reverse()
      nextSortBy = 'custom'
      toastMessage = 'Gallery order reversed & saved live!'
    } else if (action === 'move-first' || action === 'move-prev' || action === 'move-next') {
      if (!productId) {
        return NextResponse.json(
          { success: false, error: 'productId is required to move item' },
          { status: 400 }
        )
      }
      const dir =
        action === 'move-first' ? 'first' : action === 'move-prev' ? 'prev' : 'next'
      nextImages = moveGalleryItem(currentImages, productId, dir)
      nextSortBy = 'custom'
      toastMessage = 'Photo position updated & saved live!'
    } else {
      if (!isValidGallerySortMode(rawSortBy)) {
        return NextResponse.json(
          { success: false, error: 'Invalid sort mode' },
          { status: 400 }
        )
      }
      nextSortBy = rawSortBy
      nextImages = sortGalleryImages(currentImages, nextSortBy)
      const label =
        GALLERY_SORT_OPTIONS.find((opt) => opt.value === nextSortBy)?.label || nextSortBy
      toastMessage = `Sorted by ${label} & saved live!`
    }

    target.images = nextImages
    target.sortBy = nextSortBy

    await saveCatalogData(catalog)

    try {
      revalidatePath('/collections', 'layout')
      revalidatePath(`/collections/${categorySlug}`, 'page')
      if (subcategorySlug) {
        revalidatePath(`/collections/${categorySlug}/${subcategorySlug}`, 'page')
      }
      revalidatePath('/', 'layout')
    } catch {}

    return NextResponse.json({
      success: true,
      sortBy: nextSortBy,
      images: nextImages,
      message: toastMessage,
    })
  } catch (error: any) {
    console.error('Error sorting gallery:', error)
    return NextResponse.json(
      { success: false, error: error.message || 'Failed to sort gallery' },
      { status: 500 }
    )
  }
}
