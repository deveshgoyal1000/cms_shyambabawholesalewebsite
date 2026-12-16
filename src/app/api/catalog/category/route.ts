import { NextRequest, NextResponse } from 'next/server'
import { put, list } from '@vercel/blob'
import { readFile, writeFile } from 'fs/promises'
import path from 'path'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'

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

    const catalogPath = path.join(process.cwd(), 'src', 'data', 'catalog.json')
    let catalog: any[] | null = null
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const { blobs } = await list({ prefix: 'catalog.json' })
        if (blobs.length > 0) {
          const r = await fetch(`${blobs[0].url}?t=${Date.now()}`, { cache: 'no-store' })
          if (r.ok) catalog = await r.json()
        }
      } catch {}
    }
    if (!catalog) {
      const catalogRaw = await readFile(catalogPath, 'utf8')
      catalog = JSON.parse(catalogRaw)
    }

    const category = catalog!.find((c: any) => c.slug === categorySlug)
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

    const jsonString = JSON.stringify(catalog, null, 2)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        await put('catalog.json', jsonString, {
          access: 'public',
          addRandomSuffix: false,
          allowOverwrite: true,
          cacheControlMaxAge: 0,
        })
      } catch {}
    }
    try {
      await writeFile(catalogPath, jsonString, 'utf8')
    } catch {}

    return NextResponse.json({
      success: true,
      message: 'Category updated successfully!',
      category,
    })
  } catch (err: any) {
    console.error('Error updating category:', err)
    return NextResponse.json({ success: false, error: err.message || 'Update failed' }, { status: 500 })
  }
}
