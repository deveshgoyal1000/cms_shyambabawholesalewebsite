import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import { getCatalogData, saveCatalogData } from '@/lib/catalogServer'
import { cleanupOrphanedCmsMedia } from '@/lib/cmsStorage'

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function computeTotalItems(cat: any): number {
  const direct = Array.isArray(cat.images) ? cat.images.length : 0
  const subTotal = Array.isArray(cat.subcategories)
    ? cat.subcategories.reduce(
        (sum: number, s: any) => sum + (Array.isArray(s.images) ? s.images.length : s.itemCount || 0),
        0
      )
    : 0
  return direct + subTotal
}

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const body = await request.json()
    const {
      action = 'update',
      categorySlug,
      subcategorySlug,
      name,
      description,
      coverImage,
    } = body

    const catalog = await getCatalogData()

    // 1. Create a brand-new top-level Collection page
    if (action === 'create-category') {
      const cleanName = typeof name === 'string' ? name.trim() : ''
      if (!cleanName) {
        return NextResponse.json({ success: false, error: 'Collection name is required' }, { status: 400 })
      }
      const baseSlug = slugify(categorySlug || cleanName) || `collection-${Date.now()}`
      let uniqueSlug = baseSlug
      let counter = 2
      while (catalog.some((c: any) => c.slug === uniqueSlug)) {
        uniqueSlug = `${baseSlug}-${counter++}`
      }

      const newCategory = {
        slug: uniqueSlug,
        name: cleanName,
        description: typeof description === 'string' ? description.trim() : '',
        coverImage:
          typeof coverImage === 'string' && coverImage.trim()
            ? coverImage.trim()
            : '/images/categories/cat-premium-jewellery.jpg',
        aliases: [],
        hasSubcategories: false,
        subcategories: [],
        images: [],
        totalItems: 0,
      }

      catalog.push(newCategory)
      await saveCatalogData(catalog)

      try {
        revalidatePath('/collections', 'layout')
        revalidatePath('/collections/all', 'page')
        revalidatePath(`/collections/${uniqueSlug}`, 'page')
        revalidatePath('/', 'layout')
      } catch {}

      return NextResponse.json({
        success: true,
        message: `Collection "${cleanName}" created!`,
        slug: uniqueSlug,
      })
    }

    if (!categorySlug) {
      return NextResponse.json({ success: false, error: 'categorySlug is required' }, { status: 400 })
    }

    const category = catalog.find((c: any) => c.slug === categorySlug)
    if (!category) {
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 })
    }

    // 2. Create a new Subcategory inside an existing Collection page
    if (action === 'create-subcategory') {
      const cleanName = typeof name === 'string' ? name.trim() : ''
      if (!cleanName) {
        return NextResponse.json({ success: false, error: 'Subcategory name is required' }, { status: 400 })
      }
      if (!Array.isArray(category.subcategories)) {
        category.subcategories = []
      }

      const baseSubSlug = slugify(subcategorySlug || cleanName) || `sub-${Date.now()}`
      let uniqueSubSlug = baseSubSlug
      let counter = 2
      while (category.subcategories.some((s: any) => s.slug === uniqueSubSlug)) {
        uniqueSubSlug = `${baseSubSlug}-${counter++}`
      }

      const newSub = {
        slug: uniqueSubSlug,
        name: cleanName,
        description: typeof description === 'string' ? description.trim() : '',
        parentSlug: category.slug,
        parentName: category.name,
        coverImage:
          typeof coverImage === 'string' && coverImage.trim()
            ? coverImage.trim()
            : category.coverImage || '/images/categories/cat-premium-earrings.jpg',
        itemCount: 0,
        images: [],
      }

      category.subcategories.push(newSub)
      category.hasSubcategories = true
      category.totalItems = computeTotalItems(category)

      await saveCatalogData(catalog)

      try {
        revalidatePath('/collections', 'layout')
        revalidatePath(`/collections/${categorySlug}`, 'page')
        revalidatePath(`/collections/${categorySlug}/${uniqueSubSlug}`, 'page')
        revalidatePath('/', 'layout')
      } catch {}

      return NextResponse.json({
        success: true,
        message: `Subcategory "${cleanName}" added to ${category.name}!`,
        subcategory: newSub,
      })
    }

    // 3. Default: Update existing Category or Subcategory metadata
    if (subcategorySlug && category.subcategories) {
      const sub = category.subcategories.find((s: any) => s.slug === subcategorySlug)
      if (!sub) {
        return NextResponse.json({ success: false, error: 'Subcategory not found' }, { status: 404 })
      }
      if (name !== undefined) sub.name = name
      if (description !== undefined) sub.description = description
      if (coverImage !== undefined) sub.coverImage = coverImage
    } else {
      if (name !== undefined) {
        category.name = name
        if (Array.isArray(category.subcategories)) {
          category.subcategories.forEach((s: any) => {
            s.parentName = name
          })
        }
      }
      if (description !== undefined) category.description = description
      if (coverImage !== undefined) category.coverImage = coverImage
    }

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
      message: 'Category updated & live on website!',
    })
  } catch (err: any) {
    console.error('Error updating category:', err)
    return NextResponse.json({ success: false, error: err.message || 'Update failed' }, { status: 500 })
  }
}

export async function DELETE(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const { searchParams } = new URL(request.url)
    const categorySlug = searchParams.get('category')
    const subcategorySlug = searchParams.get('subcategory')

    if (!categorySlug) {
      return NextResponse.json(
        { success: false, error: 'category is required' },
        { status: 400 }
      )
    }

    const catalog = await getCatalogData()
    const categoryIndex = catalog.findIndex((c: any) => c.slug === categorySlug)
    if (categoryIndex === -1) {
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 })
    }
    const category = catalog[categoryIndex] as any

    // Delete top-level Collection page when subcategorySlug is omitted
    if (!subcategorySlug) {
      if (catalog.length <= 1) {
        return NextResponse.json(
          { success: false, error: 'Cannot delete the last remaining collection page.' },
          { status: 400 }
        )
      }
      const removedUrls: string[] = [
        category.coverImage,
        ...(category.images || []).map((i: any) => i?.src),
        ...(category.subcategories || []).flatMap((s: any) => [
          s?.coverImage,
          ...(s?.images || []).map((i: any) => i?.src),
        ]),
      ]
      catalog.splice(categoryIndex, 1)
      await saveCatalogData(catalog)
      await cleanupOrphanedCmsMedia(removedUrls, catalog)

      try {
        revalidatePath('/collections', 'layout')
        revalidatePath('/collections/all', 'page')
        revalidatePath(`/collections/${categorySlug}`, 'page')
        revalidatePath('/', 'layout')
      } catch {}

      return NextResponse.json({
        success: true,
        message: `Collection "${category.name}" deleted.`,
      })
    }

    if (!Array.isArray(category.subcategories)) {
      return NextResponse.json({ success: false, error: 'Subcategory not found' }, { status: 404 })
    }

    const targetSub = category.subcategories.find((s: any) => s.slug === subcategorySlug)
    if (!targetSub) {
      return NextResponse.json({ success: false, error: 'Subcategory not found' }, { status: 404 })
    }

    const removedUrls: string[] = [
      targetSub.coverImage,
      ...(targetSub.images || []).map((i: any) => i?.src),
    ]
    category.subcategories = category.subcategories.filter((s: any) => s.slug !== subcategorySlug)
    category.hasSubcategories = category.subcategories.length > 0
    category.totalItems = computeTotalItems(category)

    await saveCatalogData(catalog)
    await cleanupOrphanedCmsMedia(removedUrls, catalog)

    try {
      revalidatePath('/collections', 'layout')
      revalidatePath(`/collections/${categorySlug}`, 'page')
      revalidatePath('/', 'layout')
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Subcategory removed from collection.',
    })
  } catch (err: any) {
    console.error('Error deleting collection/subcategory:', err)
    return NextResponse.json({ success: false, error: err.message || 'Delete failed' }, { status: 500 })
  }
}
