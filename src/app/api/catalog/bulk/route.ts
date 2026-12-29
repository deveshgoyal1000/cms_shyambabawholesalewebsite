import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import { getCatalogData, saveCatalogData } from '@/lib/catalogServer'
import { saveCmsMedia, hasCmsDatabase } from '@/lib/cmsStorage'
import { isValidGallerySortMode, sortGalleryImages } from '@/lib/gallerySort'

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const formData = await request.formData()
    const categorySlug = (formData.get('categorySlug') as string) || 'premium-jewellery'
    const subcategorySlug = (formData.get('subcategorySlug') as string) || ''
    const files = formData.getAll('files') as File[]
    const customCodes = formData.getAll('customCodes').map((v) => String(v || '').trim())
    const singleCustomCode = String(formData.get('code') || '').trim()

    if (!files || files.length === 0) {
      return NextResponse.json({ success: false, error: 'No files provided for bulk upload' }, { status: 400 })
    }

    const catalog = await getCatalogData()
    const targetCategory = catalog.find((c: any) => c.slug === categorySlug)
    if (!targetCategory) {
      return NextResponse.json({ success: false, error: `Category ${categorySlug} not found` }, { status: 404 })
    }

    let targetSub = null
    if (subcategorySlug && targetCategory.subcategories) {
      targetSub = targetCategory.subcategories.find((s: any) => s.slug === subcategorySlug)
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    if (!hasCmsDatabase()) {
      try {
        await mkdir(uploadsDir, { recursive: true })
      } catch {}
    }

    const newProducts: any[] = []

    const baseTimestamp = Date.now()

    for (let i = 0; i < files.length; i++) {
      const file = files[i]
      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      const cleanFileName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
      const fileName = `${baseTimestamp}-${i}-${cleanFileName}`

      let fileUrl = `/uploads/${fileName}`
      if (hasCmsDatabase()) {
        await saveCmsMedia(fileName, file.name, file.type || 'image/jpeg', buffer)
        fileUrl = `/api/media/${encodeURIComponent(fileName)}`
      } else {
        const localFilePath = path.join(uploadsDir, fileName)
        await writeFile(localFilePath, buffer)
      }

      const customCode = customCodes[i] || (files.length === 1 ? singleCustomCode : '')
      const baseName = file.name.replace(/\.[^/.]+$/, '').trim()
      const derivedCode = customCode
        ? customCode
        : baseName || `SB-${Date.now().toString(36).toUpperCase().slice(-4)}${i}`

      const newProductItem = {
        id: `${targetSub ? targetSub.slug : targetCategory.slug}-${baseTimestamp}-${i}`,
        code: derivedCode,
        rawFilename: file.name,
        src: fileUrl,
        createdAt: baseTimestamp + i,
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

    if (targetSub) {
      if (isValidGallerySortMode(targetSub.sortBy) && targetSub.sortBy !== 'custom') {
        targetSub.images = sortGalleryImages(targetSub.images, targetSub.sortBy)
      }
      targetSub.itemCount = targetSub.images?.length || 0
    } else if (isValidGallerySortMode(targetCategory.sortBy) && targetCategory.sortBy !== 'custom') {
      targetCategory.images = sortGalleryImages(targetCategory.images || [], targetCategory.sortBy)
    }

    const directCount = Array.isArray(targetCategory.images) ? targetCategory.images.length : 0
    const subsCount = Array.isArray(targetCategory.subcategories)
      ? targetCategory.subcategories.reduce(
          (sum: number, s: any) => sum + (s.images?.length || s.itemCount || 0),
          0
        )
      : 0
    targetCategory.totalItems = directCount + subsCount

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
      message: `Uploaded ${newProducts.length} product(s) to ${targetSub ? targetSub.name : targetCategory.name}!`,
      count: newProducts.length,
      products: newProducts,
    })
  } catch (error: any) {
    console.error('Error in bulk upload:', error)
    return NextResponse.json({ success: false, error: error.message || 'Bulk upload failed' }, { status: 500 })
  }
}
