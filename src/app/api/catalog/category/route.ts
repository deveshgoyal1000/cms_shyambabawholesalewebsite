import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import { getCatalogData, saveCatalogData } from '@/lib/catalogServer'

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const body = await request.json()
    const { categorySlug, subcategorySlug, name, description, coverImage } = body

    if (!categorySlug) {
      return NextResponse.json({ success: false, error: 'categorySlug is required' }, { status: 400 })
    }

    const catalog = await getCatalogData()
    const category = catalog.find((c: any) => c.slug === categorySlug)
    if (!category) {
      return NextResponse.json({ success: false, error: 'Category not found' }, { status: 404 })
    }

    if (subcategorySlug && category.subcategories) {
      const sub = category.subcategories.find((s: any) => s.slug === subcategorySlug)
      if (!sub) {
        return NextResponse.json({ success: false, error: 'Subcategory not found' }, { status: 404 })
      }
      if (name !== undefined) sub.name = name
      if (description !== undefined) sub.description = description
      if (coverImage !== undefined) sub.coverImage = coverImage
    } else {
      if (name !== undefined) category.name = name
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
      category,
    })
  } catch (err: any) {
    console.error('Error updating category:', err)
    return NextResponse.json({ success: false, error: err.message || 'Update failed' }, { status: 500 })
  }
}
