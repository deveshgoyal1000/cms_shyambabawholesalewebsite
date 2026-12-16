import { NextRequest, NextResponse } from 'next/server'
import { put, list } from '@vercel/blob'
import { writeFile, readFile, mkdir } from 'fs/promises'
import path from 'path'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const formData = await request.formData()
    const categorySlug = (formData.get('categorySlug') as string) || 'premium-jewellery'
    const subcategorySlug = (formData.get('subcategorySlug') as string) || ''
    const files = formData.getAll('files') as File[]

    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, error: 'No files provided for bulk upload' }, { status: 400 })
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

    const targetCategory = catalog!.find((c: any) => c.slug === categorySlug)
    if (!targetCategory) {
      return NextResponse.json({ success: false, error: `Category ${categorySlug} not found` }, { status: 404 })
    }

    let targetSub = null
    if (subcategorySlug && targetCategory.subcategories) {
      targetSub = targetCategory.subcategories.find((s: any) => s.slug === subcategorySlug)
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    try {
      await mkdir(uploadsDir, { recursive: true })
    } catch {}

    const newProducts: any[] = []

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
      const fileName = `${Date.now()}-${i}-${cleanFileName}`

      let fileUrl = `/uploads/${fileName}`

      // If Vercel Blob configured
      if (process.env.BLOB_READ_WRITE_TOKEN) {
        try {
          const blob = await put(`uploads/${fileName}`, buffer, { access: 'public' })
          fileUrl = blob.url
        } catch (e) {
          console.warn('Vercel Blob failed, falling back to local file:', e)
        }
      }

      // Local write fallback when writable
      try {
        const localFilePath = path.join(uploadsDir, fileName)
        await writeFile(localFilePath, buffer)
      } catch {}

      // Use the image filename directly as the product code / image title
      const baseName = file.name.replace(/\.[^/.]+$/, '').trim()
      const derivedCode = baseName
        ? baseName.toUpperCase().replace(/\s+/g, '-')
        : `SB-${Date.now().toString(36).toUpperCase().slice(-4)}${i}`

      const newProductItem = {
        id: `${targetSub ? targetSub.slug : targetCategory.slug}-${Date.now()}-${i}`,
        code: derivedCode,
        rawFilename: file.name,
        src: fileUrl,
      }

      if (targetSub) {
        if (!targetSub.images) targetSub.images = []
        targetSub.images.unshift(newProductItem)
        targetSub.itemCount = targetSub.images.length
      } else {
        if (!targetCategory.images) targetCategory.images = []
        targetCategory.images.unshift(newProductItem)
      }

      newProducts.push(newProductItem)
    }

    // Recalculate total items for category
    if (targetCategory.subcategories) {
      targetCategory.totalItems = targetCategory.subcategories.reduce(
        (sum: number, s: any) => sum + (s.images?.length || s.itemCount || 0),
        0
      )
    } else if (targetCategory.images) {
      targetCategory.totalItems = targetCategory.images.length
    }

    // Save updated catalog.json to Vercel Blob + local fallback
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
      message: `Successfully uploaded ${newProducts.length} products to ${targetSub ? targetSub.name : targetCategory.name}!`,
      count: newProducts.length,
      products: newProducts,
    })
  } catch (error: any) {
    console.error('Error in bulk upload:', error)
    return NextResponse.json({ success: false, error: error.message || 'Bulk upload failed' }, { status: 500 })
  }
}
