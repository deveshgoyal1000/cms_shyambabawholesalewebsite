'use client'

import React, { useState, useEffect, useRef } from 'react'
import {
  prepareImageForUpload,
  parseApiResponse,
  fetchWithRetry,
  buildUploadBatches,
} from '@/lib/clientUpload'
import { readEditorUrlState, writeEditorUrlState } from '@/lib/editorUrl'
import {
  GALLERY_SORT_OPTIONS,
  isValidGallerySortMode,
  type GallerySortMode,
} from '@/lib/gallerySort'
import {
  ChevronLeft,
  Upload,
  Plus,
  Trash2,
  ExternalLink,
  Loader2,
  Image as ImageIcon,
  Check,
  FolderOpen,
  ArrowRight,
  ArrowLeft,
  ArrowUpDown,
  AlertTriangle,
  Layers,
  Eye,
  SlidersHorizontal,
} from 'lucide-react'

interface ProductItem {
  id: string
  code: string
  src: string
  rawFilename?: string
  createdAt?: number | string
}

interface SubcategoryData {
  slug: string
  name: string
  description?: string
  parentSlug?: string
  parentName?: string
  coverImage?: string
  itemCount?: number
  sortBy?: GallerySortMode
  images?: ProductItem[]
}

interface CategoryData {
  slug: string
  name: string
  description?: string
  coverImage?: string
  totalItems?: number
  sortBy?: GallerySortMode
  subcategories?: SubcategoryData[]
  images?: ProductItem[]
}

interface CollectionPageEditorProps {
  collectionSlug: string
  onBackToHome: () => void
  onCollectionDeleted?: (slug: string) => void
  onOpenLiveSite?: (path: string) => void
}

export default function CollectionPageEditor({
  collectionSlug,
  onBackToHome,
  onCollectionDeleted,
}: CollectionPageEditorProps) {
  const [category, setCategory] = useState<CategoryData | null>(null)
  const [resolvedSlug, setResolvedSlug] = useState<string>(collectionSlug)
  const [loading, setLoading] = useState<boolean>(true)
  const [loadError, setLoadError] = useState<string | null>(null)

  // Gallery navigation states: either viewing a subcategory gallery, OR direct category gallery
  const [activeSubcategory, setActiveSubcategory] = useState<SubcategoryData | null>(null)
  const [isDirectGalleryMode, setIsDirectGalleryMode] = useState<boolean>(false)

  // Selected subcategory for editing in inspector
  const [selectedSubcategory, setSelectedSubcategory] = useState<SubcategoryData | null>(null)
  const [mobileTab, setMobileTab] = useState<'preview' | 'sections' | 'edit'>('preview')

  const desiredSubSlugRef = useRef<string | null>(null)
  const desiredGalleryRef = useRef<boolean | 'direct'>(false)
  const loadSeqRef = useRef(0)
  const createSubSectionRef = useRef<HTMLDivElement>(null)

  // Subcategory metadata inputs
  const [subNameInput, setSubNameInput] = useState<string>('')
  const [subDescInput, setSubDescInput] = useState<string>('')
  const [subImageInput, setSubImageInput] = useState<string>('')
  const [savingSub, setSavingSub] = useState<boolean>(false)
  const [confirmDeleteSubOpen, setConfirmDeleteSubOpen] = useState<boolean>(false)
  const [deletingSub, setDeletingSub] = useState<boolean>(false)

  // New Subcategory creation inputs
  const [newSubName, setNewSubName] = useState<string>('')
  const [newSubDesc, setNewSubDesc] = useState<string>('')
  const [newSubCover, setNewSubCover] = useState<string>('')
  const [creatingSub, setCreatingSub] = useState<boolean>(false)
  const newSubCoverInputRef = useRef<HTMLInputElement>(null)

  // Top-level Collection metadata + delete state
  const [catNameInput, setCatNameInput] = useState<string>('')
  const [catDescInput, setCatDescInput] = useState<string>('')
  const [catCoverInput, setCatCoverInput] = useState<string>('')
  const [savingCat, setSavingCat] = useState<boolean>(false)
  const [confirmDeleteCatOpen, setConfirmDeleteCatOpen] = useState<boolean>(false)
  const [deletingCat, setDeletingCat] = useState<boolean>(false)
  const catCoverInputRef = useRef<HTMLInputElement>(null)

  // Selected product in gallery view + rename/delete state
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null)
  const [editCodeInput, setEditCodeInput] = useState<string>('')
  const [renamingProduct, setRenamingProduct] = useState<boolean>(false)
  const [sortingGallery, setSortingGallery] = useState<boolean>(false)
  const [confirmDeleteProdId, setConfirmDeleteProdId] = useState<string | null>(null)
  const [subFilter, setSubFilter] = useState<string>('')
  const prevTabRef = useRef<'preview' | 'sections'>('preview')
  const categoryRef = useRef<CategoryData | null>(null)
  categoryRef.current = category

  // Direct Bulk Upload in inspector (with editable image name / code per item)
  const [uploadItems, setUploadItems] = useState<{ file: File; preview: string; code: string }[]>([])
  const [isUploading, setIsUploading] = useState<boolean>(false)
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const coverInputRef = useRef<HTMLInputElement>(null)

  // Clear all images confirmation
  const [isClearingAll, setIsClearingAll] = useState<boolean>(false)
  const [confirmClearOpen, setConfirmClearOpen] = useState<boolean>(false)

  const [toastMessage, setToastMessage] = useState<{ text: string; isError?: boolean } | null>(null)

  const showToast = (msg: string, isError = false) => {
    setToastMessage({ text: msg, isError })
    setTimeout(() => setToastMessage(null), isError ? 4500 : 3000)
  }

  const selectMobileTab = (nextTab: 'preview' | 'sections' | 'edit', push = false) => {
    if (nextTab === 'edit' && mobileTab !== 'edit') {
      prevTabRef.current = mobileTab
    }
    setMobileTab(nextTab)
    writeEditorUrlState({ tab: nextTab }, { push })
  }

  // Keep local state in sync when user navigates back/forward with Browser Back or iPhone swipe-back
  useEffect(() => {
    const handlePopState = () => {
      const state = readEditorUrlState()
      if (state.view !== 'collection') return
      setMobileTab(state.tab || 'preview')
      const currentCat = categoryRef.current
      if (!currentCat) return
      const subs = currentCat.subcategories || []
      if (state.gallery === 'direct') {
        setActiveSubcategory(null)
        setIsDirectGalleryMode(true)
      } else if (state.gallery === true && state.sub) {
        const matched = subs.find((s) => s.slug === state.sub)
        if (matched) {
          setIsDirectGalleryMode(false)
          setActiveSubcategory(matched)
          selectSubcategoryForEditing(matched, false, currentCat.slug)
        }
      } else {
        setActiveSubcategory(null)
        setIsDirectGalleryMode(false)
        if (state.sub) {
          const matched = subs.find((s) => s.slug === state.sub)
          if (matched) selectSubcategoryForEditing(matched, false, currentCat.slug)
        }
      }
    }
    window.addEventListener('popstate', handlePopState)
    return () => window.removeEventListener('popstate', handlePopState)
  }, [])

  const notifyCatalogChanged = () => {
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('sb_catalog_updated'))
    }
  }

  const selectProductForEditing = (item: ProductItem | null) => {
    setSelectedProduct(item)
    setEditCodeInput(item?.code || '')
    setConfirmDeleteProdId(null)
  }

  const handleClosestBack = () => {
    if (typeof window !== 'undefined' && window.innerWidth < 768) {
      if (mobileTab === 'edit') {
        selectMobileTab(prevTabRef.current || 'preview', false)
        return
      }
      if (mobileTab === 'sections') {
        selectMobileTab('preview', false)
        return
      }
    }
    if (activeSubcategory || isDirectGalleryMode) {
      exitGallery(false)
      return
    }
    onBackToHome()
  }

  const jumpToCreateSubcategory = () => {
    selectMobileTab('edit')
    setTimeout(() => {
      createSubSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }, 60)
  }

  const selectSubcategoryForEditing = (sub: SubcategoryData, syncUrl = true, parentSlug = resolvedSlug) => {
    setSelectedSubcategory(sub)
    setSubNameInput(sub.name)
    setSubDescInput(sub.description || '')
    setSubImageInput(sub.coverImage || '')
    setConfirmDeleteSubOpen(false)
    if (syncUrl) {
      writeEditorUrlState({ view: 'collection', collection: parentSlug, sub: sub.slug })
    }
  }

  const loadCategoryData = async (
    restoreSubSlug?: string | null,
    restoreGallery?: boolean | 'direct'
  ) => {
    const seq = ++loadSeqRef.current
    setLoading(true)
    setLoadError(null)
    try {
      const res = await fetchWithRetry('/api/catalog?limit=1')
      const json = await parseApiResponse(res)
      if (seq !== loadSeqRef.current) return
      if (!res.ok || !json.success || !Array.isArray(json.categories)) {
        throw new Error(json?.error || `Unable to load collection (${res.status})`)
      }

      const normTarget = collectionSlug.toLowerCase().trim()
      let found: CategoryData | undefined = json.categories.find(
        (c: any) => c.slug.toLowerCase() === normTarget
      )
      let matchedSubFromSlug: SubcategoryData | undefined

      // If caller passed a subcategory slug (e.g. clicked a Jewellery Collections circle like kundan-choker or rajwadi)
      if (!found) {
        for (const cat of json.categories) {
          const sub = (cat.subcategories || []).find(
            (s: any) => s.slug.toLowerCase() === normTarget
          )
          if (sub) {
            found = cat
            matchedSubFromSlug = sub
            break
          }
        }
      }

      if (found) {
        setCategory(found)
        setResolvedSlug(found.slug)
        setCatNameInput(found.name || '')
        setCatDescInput(found.description || '')
        setCatCoverInput(found.coverImage || '')
        setConfirmDeleteCatOpen(false)

        const subs = found.subcategories || []
        const targetSubSlug = restoreSubSlug || matchedSubFromSlug?.slug || selectedSubcategory?.slug || null
        const matchedSub =
          (targetSubSlug && subs.find((s) => s.slug === targetSubSlug)) || subs[0] || null

        if (restoreGallery === 'direct') {
          setActiveSubcategory(null)
          setIsDirectGalleryMode(true)
          if (matchedSub) selectSubcategoryForEditing(matchedSub, false, found.slug)
        } else if (matchedSub) {
          selectSubcategoryForEditing(matchedSub, false, found.slug)
          if (restoreGallery === true) {
            setIsDirectGalleryMode(false)
            setActiveSubcategory(matchedSub)
          }
        } else {
          setSelectedSubcategory(null)
        }

        // Refresh open gallery photos if already in gallery mode
        if (!restoreGallery && activeSubcategory) {
          const refreshedSub = subs.find((s) => s.slug === activeSubcategory.slug)
          if (refreshedSub) {
            setActiveSubcategory(refreshedSub)
            if (selectedProduct && refreshedSub.images) {
              const refreshedProd = refreshedSub.images.find((p) => p.id === selectedProduct.id)
              setSelectedProduct(refreshedProd || null)
            }
          } else {
            setActiveSubcategory(null)
          }
        } else if (!restoreGallery && isDirectGalleryMode) {
          if (selectedProduct && found.images) {
            const refreshedProd = found.images.find((p) => p.id === selectedProduct.id)
            setSelectedProduct(refreshedProd || null)
          }
        }
      } else {
        setCategory(null)
      }
    } catch (err: any) {
      if (seq !== loadSeqRef.current) return
      console.error('Failed to load collection data:', err)
      setLoadError(err?.message || 'Connection interrupted while loading collection.')
    } finally {
      if (seq === loadSeqRef.current) setLoading(false)
    }
  }

  useEffect(() => {
    const urlState = readEditorUrlState()
    const shouldRestore = urlState.view === 'collection' && urlState.collection === collectionSlug
    desiredSubSlugRef.current = shouldRestore ? urlState.sub || null : null
    desiredGalleryRef.current = shouldRestore ? urlState.gallery || false : false
    setMobileTab(urlState.tab || 'preview')

    setActiveSubcategory(null)
    setIsDirectGalleryMode(false)
    setSelectedSubcategory(null)
    setSelectedProduct(null)
    clearUploadItems()
    setUploadSuccess(null)
    setConfirmClearOpen(false)
    setConfirmDeleteSubOpen(false)
    setNewSubName('')
    setNewSubDesc('')
    setNewSubCover('')
    setSubFilter('')
    setConfirmDeleteProdId(null)
    if (fileInputRef.current) fileInputRef.current.value = ''

    loadCategoryData(desiredSubSlugRef.current, desiredGalleryRef.current)
  }, [collectionSlug])

  const clearUploadItems = () => {
    setUploadItems((prev) => {
      prev.forEach((item) => {
        try {
          URL.revokeObjectURL(item.preview)
        } catch {}
      })
      return []
    })
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const resetUploadAndConfirm = () => {
    clearUploadItems()
    setUploadSuccess(null)
    setConfirmClearOpen(false)
    setSelectedProduct(null)
  }

  const enterSubGallery = (sub: SubcategoryData, nextTab?: 'preview' | 'sections' | 'edit') => {
    resetUploadAndConfirm()
    selectSubcategoryForEditing(sub, false)
    setIsDirectGalleryMode(false)
    setActiveSubcategory(sub)
    writeEditorUrlState(
      {
        view: 'collection',
        collection: resolvedSlug,
        sub: sub.slug,
        gallery: true,
        ...(nextTab ? { tab: nextTab } : {}),
      },
      { push: true }
    )
    if (nextTab) setMobileTab(nextTab)
  }

  const enterDirectGallery = (nextTab?: 'preview' | 'sections' | 'edit') => {
    resetUploadAndConfirm()
    setActiveSubcategory(null)
    setIsDirectGalleryMode(true)
    writeEditorUrlState(
      {
        view: 'collection',
        collection: resolvedSlug,
        sub: undefined,
        gallery: 'direct',
        ...(nextTab ? { tab: nextTab } : {}),
      },
      { push: true }
    )
    if (nextTab) setMobileTab(nextTab)
  }

  const exitGallery = (push = false) => {
    resetUploadAndConfirm()
    setActiveSubcategory(null)
    setIsDirectGalleryMode(false)
    writeEditorUrlState(
      {
        view: 'collection',
        collection: resolvedSlug,
        sub: selectedSubcategory?.slug,
        gallery: false,
        tab: 'preview',
      },
      { push }
    )
    setMobileTab('preview')
  }

  const uploadSingleImage = async (rawFile: File): Promise<string | null> => {
    const file = await prepareImageForUpload(rawFile)
    const formData = new FormData()
    formData.append('file', file)
    const res = await fetchWithRetry('/api/upload', { method: 'POST', body: formData })
    const json = await parseApiResponse(res)
    if (!res.ok || !json.success || !json.url) {
      throw new Error(json.error || 'Image upload failed')
    }
    return json.url as string
  }

  const handleSaveSubcategory = async () => {
    if (!selectedSubcategory || !category) return
    setSavingSub(true)

    try {
      const res = await fetchWithRetry('/api/catalog/category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          categorySlug: category.slug,
          subcategorySlug: selectedSubcategory.slug,
          name: subNameInput,
          description: subDescInput,
          coverImage: subImageInput,
        }),
      })

      const json = await parseApiResponse(res)
      if (res.ok && json.success) {
        const updatedSub: SubcategoryData = {
          ...selectedSubcategory,
          name: subNameInput,
          description: subDescInput,
          coverImage: subImageInput,
        }
        setSelectedSubcategory(updatedSub)
        setCategory((prev) =>
          prev
            ? {
                ...prev,
                subcategories: prev.subcategories?.map((s) =>
                  s.slug === selectedSubcategory.slug ? updatedSub : s
                ),
              }
            : prev
        )
        notifyCatalogChanged()
        showToast('Subcategory saved & live on website!')
      } else {
        showToast(json.error || 'Failed to update subcategory', true)
      }
    } catch {
      showToast('Connection interrupted. Please check internet and tap Save again.', true)
    } finally {
      setSavingSub(false)
    }
  }

  const handleCreateSubcategory = async (openGalleryAfter = false) => {
    if (!category) return
    const cleanName = newSubName.trim()
    if (!cleanName) {
      showToast('Please enter a subcategory name.', true)
      return
    }

    setCreatingSub(true)
    try {
      const res = await fetchWithRetry('/api/catalog/category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'create-subcategory',
          categorySlug: category.slug,
          name: cleanName,
          description: newSubDesc.trim(),
          coverImage: newSubCover.trim(),
        }),
      })

      const json = await parseApiResponse(res)
      if (!res.ok || !json.success || !json.subcategory) {
        showToast(json.error || 'Unable to create subcategory', true)
        return
      }

      const created: SubcategoryData = json.subcategory
      setNewSubName('')
      setNewSubDesc('')
      setNewSubCover('')
      notifyCatalogChanged()
      showToast(`"${created.name}" created in ${category.name}!`)

      await loadCategoryData(created.slug, openGalleryAfter ? true : false)
      if (openGalleryAfter) {
        enterSubGallery(created, 'edit')
      }
    } catch (err: any) {
      showToast('Error creating subcategory: ' + (err?.message || 'Connection interrupted'), true)
    } finally {
      setCreatingSub(false)
    }
  }

  const handleDeleteSubcategory = async () => {
    if (!category || !selectedSubcategory) return
    setDeletingSub(true)
    try {
      const res = await fetchWithRetry(
        `/api/catalog/category?category=${encodeURIComponent(
          category.slug
        )}&subcategory=${encodeURIComponent(selectedSubcategory.slug)}`,
        { method: 'DELETE' }
      )
      const json = await parseApiResponse(res)
      if (!res.ok || !json.success) {
        showToast(json.error || 'Failed to delete subcategory', true)
        return
      }
      setConfirmDeleteSubOpen(false)
      setSelectedSubcategory(null)
      notifyCatalogChanged()
      showToast(`Subcategory "${selectedSubcategory.name}" removed.`)
      await loadCategoryData(null, false)
    } catch (err: any) {
      showToast('Error deleting subcategory: ' + (err?.message || 'Connection interrupted'), true)
    } finally {
      setDeletingSub(false)
    }
  }

  const handleSaveCollection = async () => {
    if (!category || !catNameInput.trim()) {
      showToast('Collection title cannot be empty.', true)
      return
    }
    setSavingCat(true)
    try {
      const res = await fetchWithRetry('/api/catalog/category', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          categorySlug: category.slug,
          name: catNameInput.trim(),
          description: catDescInput,
          coverImage: catCoverInput.trim(),
        }),
      })
      const json = await parseApiResponse(res)
      if (!res.ok || !json.success) {
        showToast(json.error || 'Failed to save collection info', true)
        return
      }
      setCategory((prev) =>
        prev
          ? {
              ...prev,
              name: catNameInput.trim(),
              description: catDescInput,
              coverImage: catCoverInput.trim(),
            }
          : prev
      )
      notifyCatalogChanged()
      showToast('Collection details saved & live!')
    } catch {
      showToast('Connection interrupted while saving collection.', true)
    } finally {
      setSavingCat(false)
    }
  }

  const handleDeleteCollection = async () => {
    if (!category) return
    setDeletingCat(true)
    try {
      const res = await fetchWithRetry(
        `/api/catalog/category?category=${encodeURIComponent(category.slug)}`,
        { method: 'DELETE' }
      )
      const json = await parseApiResponse(res)
      if (!res.ok || !json.success) {
        showToast(json.error || 'Failed to delete collection', true)
        return
      }
      notifyCatalogChanged()
      setConfirmDeleteCatOpen(false)
      if (onCollectionDeleted) {
        onCollectionDeleted(category.slug)
      } else {
        onBackToHome()
      }
    } catch {
      showToast('Connection interrupted while deleting collection.', true)
    } finally {
      setDeletingCat(false)
    }
  }

  const handleCoverUpload = async (
    e: React.ChangeEvent<HTMLInputElement>,
    target: 'sub' | 'new-sub' | 'cat'
  ) => {
    const rawFile = e.target.files?.[0]
    if (!rawFile) return
    try {
      const url = await uploadSingleImage(rawFile)
      if (!url) return
      if (target === 'sub') {
        setSubImageInput(url)
        showToast('Cover photo uploaded! Tap Save to publish.')
      } else if (target === 'cat') {
        setCatCoverInput(url)
        showToast('Collection cover uploaded! Tap Save to publish.')
      } else {
        setNewSubCover(url)
        showToast('New subcategory cover ready!')
      }
    } catch (err: any) {
      showToast('Cover upload failed: ' + (err?.message || 'Connection interrupted'), true)
    }
  }

  const handleDirectBulkUpload = async () => {
    if (!category || uploadItems.length === 0) return
    if (!activeSubcategory && !isDirectGalleryMode) return

    setIsUploading(true)
    setUploadSuccess(null)

    let uploadedCount = 0
    try {
      const preparedItems: { file: File; code: string }[] = []
      for (let i = 0; i < uploadItems.length; i++) {
        setUploadSuccess(`Preparing ${i + 1} of ${uploadItems.length}...`)
        const prepared = await prepareImageForUpload(uploadItems[i].file)
        preparedItems.push({ file: prepared, code: uploadItems[i].code.trim() })
      }

      const batches = buildUploadBatches(preparedItems)
      for (const batch of batches) {
        setUploadSuccess(
          `Uploading ${Math.min(uploadedCount + batch.length, preparedItems.length)} of ${preparedItems.length}...`
        )
        const formData = new FormData()
        formData.append('categorySlug', category.slug)
        if (activeSubcategory) {
          formData.append('subcategorySlug', activeSubcategory.slug)
        }
        for (const entry of batch) {
          formData.append('files', entry.file)
          formData.append('customCodes', entry.code)
        }

        const res = await fetchWithRetry('/api/catalog/bulk', {
          method: 'POST',
          body: formData,
        })

        const json = await parseApiResponse(res)
        if (!res.ok || !json.success) {
          throw new Error(json.error || 'Failed to upload photos')
        }
        uploadedCount += json.count || batch.length
      }

      showToast(`Uploaded ${uploadedCount} photos live!`)
      setUploadSuccess(`Successfully uploaded ${uploadedCount} items!`)
      clearUploadItems()
      notifyCatalogChanged()
      await loadCategoryData(
        activeSubcategory?.slug || null,
        activeSubcategory ? true : 'direct'
      )
    } catch (err: any) {
      setUploadSuccess(null)
      showToast('Upload error: ' + (err?.message || 'Connection interrupted'), true)
      if (uploadedCount > 0) {
        await loadCategoryData(
          activeSubcategory?.slug || null,
          activeSubcategory ? true : 'direct'
        )
      }
    } finally {
      setIsUploading(false)
    }
  }

  const handleRenameSelectedProduct = async () => {
    if (!selectedProduct || !editCodeInput.trim()) {
      showToast('Please enter a valid image name/code.', true)
      return
    }
    setRenamingProduct(true)
    try {
      const res = await fetchWithRetry('/api/catalog', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: selectedProduct.id,
          code: editCodeInput.trim(),
          categorySlug: category?.slug,
          subcategorySlug: activeSubcategory?.slug,
        }),
      })
      const json = await parseApiResponse(res)
      if (res.ok && json.success) {
        const nextCode = editCodeInput.trim()
        setSelectedProduct((prev) => (prev ? { ...prev, code: nextCode } : prev))
        showToast(`Renamed to "${nextCode}"!`)
        await loadCategoryData(
          activeSubcategory?.slug || null,
          activeSubcategory ? true : isDirectGalleryMode ? 'direct' : false
        )
      } else {
        showToast(json.error || 'Failed to rename image', true)
      }
    } catch (e: any) {
      showToast('Error renaming photo: ' + (e?.message || 'Connection interrupted'), true)
    } finally {
      setRenamingProduct(false)
    }
  }

  const handleDeleteProduct = async (productId: string, code: string) => {
    try {
      const scopeParams = new URLSearchParams({ id: productId })
      if (category?.slug) scopeParams.set('category', category.slug)
      if (activeSubcategory?.slug) scopeParams.set('subcategory', activeSubcategory.slug)
      const res = await fetchWithRetry(`/api/catalog?${scopeParams.toString()}`, {
        method: 'DELETE',
      })
      const json = await parseApiResponse(res)
      if (res.ok && json.success) {
        showToast(`Product ${code} removed!`)
        setConfirmDeleteProdId(null)
        if (selectedProduct?.id === productId) selectProductForEditing(null)
        notifyCatalogChanged()
        await loadCategoryData(
          activeSubcategory?.slug || null,
          activeSubcategory ? true : isDirectGalleryMode ? 'direct' : false
        )
      } else {
        showToast(json.error || 'Failed to delete', true)
      }
    } catch (e: any) {
      showToast('Error deleting product: ' + (e?.message || 'Connection interrupted'), true)
    }
  }

  const handleSortGallery = async (
    action: 'sort' | 'reverse' | 'move-first' | 'move-prev' | 'move-next',
    nextMode?: GallerySortMode,
    productId?: string
  ) => {
    if (!category || (!activeSubcategory && !isDirectGalleryMode)) return
    setSortingGallery(true)
    try {
      const res = await fetchWithRetry('/api/catalog/sort', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          categorySlug: category.slug,
          subcategorySlug: activeSubcategory ? activeSubcategory.slug : undefined,
          action,
          sortBy: nextMode,
          productId,
        }),
      })
      const json = await parseApiResponse(res)
      if (!res.ok || !json.success) {
        showToast(json.error || 'Failed to update gallery order', true)
        return
      }

      const nextImages: ProductItem[] = Array.isArray(json.images) ? json.images : galleryImages
      const nextSortBy: GallerySortMode = isValidGallerySortMode(json.sortBy)
        ? json.sortBy
        : 'custom'

      if (activeSubcategory) {
        const updatedSub: SubcategoryData = {
          ...activeSubcategory,
          sortBy: nextSortBy,
          images: nextImages,
          itemCount: nextImages.length,
        }
        setActiveSubcategory(updatedSub)
        setSelectedSubcategory((prev) =>
          prev && prev.slug === updatedSub.slug ? updatedSub : prev
        )
        setCategory((prev) =>
          prev
            ? {
                ...prev,
                subcategories: prev.subcategories?.map((s) =>
                  s.slug === updatedSub.slug ? updatedSub : s
                ),
              }
            : prev
        )
      } else {
        setCategory((prev) =>
          prev
            ? {
                ...prev,
                sortBy: nextSortBy,
                images: nextImages,
              }
            : prev
        )
      }
      showToast(json.message || 'Gallery sorted & saved live!')
    } catch (e: any) {
      showToast('Error sorting gallery: ' + (e?.message || 'Connection interrupted'), true)
    } finally {
      setSortingGallery(false)
    }
  }

  const handleClearAllGalleryImages = async () => {
    if (!category) return
    if (!activeSubcategory && !isDirectGalleryMode) return

    setIsClearingAll(true)
    try {
      const url = activeSubcategory
        ? `/api/catalog?clearSubcategory=true&category=${encodeURIComponent(
            category.slug
          )}&subcategory=${encodeURIComponent(activeSubcategory.slug)}`
        : `/api/catalog?clearCategoryImages=true&category=${encodeURIComponent(category.slug)}`
      const res = await fetchWithRetry(url, { method: 'DELETE' })
      const json = await parseApiResponse(res)
      if (res.ok && json.success) {
        showToast(
          `Cleared all images from ${activeSubcategory ? activeSubcategory.name : category.name}`
        )
        setConfirmClearOpen(false)
        setSelectedProduct(null)
        notifyCatalogChanged()
        await loadCategoryData(
          activeSubcategory?.slug || null,
          activeSubcategory ? true : 'direct'
        )
      } else {
        showToast(json.error || 'Failed to clear gallery images', true)
      }
    } catch (e: any) {
      showToast('Error clearing images: ' + (e?.message || 'Connection interrupted'), true)
    } finally {
      setIsClearingAll(false)
    }
  }

  if (loading) {
    return (
      <div className="w-full h-full bg-[#FAF8F5] flex flex-col items-center justify-center space-y-3 font-sans">
        <Loader2 className="w-8 h-8 text-[#195799] animate-spin" />
        <p className="text-neutral-600 text-sm font-medium">Loading Collection Editor...</p>
      </div>
    )
  }

  if (loadError && !category) {
    return (
      <div className="p-8 text-center bg-[#FAF8F5] h-full flex flex-col items-center justify-center font-sans space-y-3">
        <p className="text-neutral-800 font-semibold">Unable to load collection</p>
        <p className="text-neutral-500 text-xs max-w-xs">{loadError}</p>
        <div className="flex items-center gap-2 pt-1">
          <button
            type="button"
            onClick={() => loadCategoryData(desiredSubSlugRef.current, desiredGalleryRef.current)}
            className="px-4 py-2 rounded-xl bg-[#195799] text-white text-xs font-semibold cursor-pointer"
          >
            Retry
          </button>
          <button
            type="button"
            onClick={onBackToHome}
            className="px-4 py-2 rounded-xl border border-neutral-300 bg-white text-neutral-700 text-xs font-semibold cursor-pointer"
          >
            Back to Home
          </button>
        </div>
      </div>
    )
  }

  if (!category) {
    return (
      <div className="p-8 text-center bg-[#FAF8F5] h-full flex flex-col items-center justify-center font-sans">
        <p className="text-neutral-700 font-semibold mb-4">Collection "{collectionSlug}" not found.</p>
        <button
          onClick={onBackToHome}
          className="px-5 py-2.5 rounded-xl bg-[#195799] text-white text-xs font-semibold cursor-pointer"
        >
          ← Return to Home Page Editor
        </button>
      </div>
    )
  }

  const inGallery = Boolean(activeSubcategory || isDirectGalleryMode)
  const galleryTitle = activeSubcategory ? activeSubcategory.name : `${category.name} Direct Gallery`
  const galleryImages = activeSubcategory ? activeSubcategory.images || [] : category.images || []
  const gallerySortBy: GallerySortMode = isValidGallerySortMode(
    activeSubcategory ? activeSubcategory.sortBy : category.sortBy
  )
    ? ((activeSubcategory ? activeSubcategory.sortBy : category.sortBy) as GallerySortMode)
    : 'custom'
  const subcategories = category.subcategories || []
  const directImages = category.images || []

  return (
    <div className="w-full h-full flex flex-col bg-[#F9F9F8] text-neutral-900 font-sans select-none overflow-hidden">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`fixed top-16 right-3 sm:right-6 max-w-[calc(100vw-24px)] z-50 text-white font-medium px-4 py-2.5 rounded-xl shadow-xl text-xs flex items-center gap-2 border ${
            toastMessage.isError
              ? 'bg-red-700 border-red-500'
              : 'bg-neutral-900 border-neutral-700'
          }`}
        >
          {toastMessage.isError ? (
            <AlertTriangle className="w-4 h-4 text-white shrink-0" />
          ) : (
            <Check className="w-4 h-4 text-emerald-400 shrink-0" />
          )}
          <span>{toastMessage.text}</span>
        </div>
      )}

      {/* Clean Sub-Header with Smart Closest-Step Back Button */}
      <header className="w-full h-12 bg-white border-b border-neutral-200 px-2.5 sm:px-6 z-30 flex items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          <button
            type="button"
            onClick={handleClosestBack}
            className="inline-flex items-center gap-1 text-neutral-800 hover:text-neutral-950 bg-neutral-100 hover:bg-neutral-200 py-1.5 px-2.5 sm:px-3 rounded-lg text-xs font-semibold transition-colors shrink-0 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">
              {inGallery ? `Back to ${category.name}` : 'Back'}
            </span>
          </button>

          <div className="flex items-center gap-1.5 min-w-0">
            <h1 className="text-xs sm:text-sm font-bold text-neutral-900 tracking-tight truncate">
              {inGallery ? `${category.name} › ${galleryTitle}` : category.name}
            </h1>
            <span className="hidden md:inline-flex text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full bg-[#195799]/10 text-[#195799] border border-[#195799]/20 shrink-0">
              Collection Editor
            </span>
          </div>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          {inGallery ? (
            <button
              type="button"
              onClick={() => selectMobileTab('edit')}
              className="md:hidden inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#195799] text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              <span>Upload</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={jumpToCreateSubcategory}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-xs font-semibold shrink-0 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Subcategory</span>
              <span className="sm:hidden">Add Sub</span>
            </button>
          )}
          <a
            href={
              activeSubcategory
                ? `https://shyambabawholesalewebsite.vercel.app/collections/${category.slug}/${activeSubcategory.slug}`
                : `https://shyambabawholesalewebsite.vercel.app/collections/${category.slug}`
            }
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold transition-colors"
            title="View Live Page"
          >
            <span className="hidden sm:inline">View Live Site</span>
            <span className="sm:hidden">Live</span>
            <ExternalLink className="w-3 h-3 text-neutral-500" />
          </a>
        </div>
      </header>

      {/* Responsive Workspace */}
      <div className="flex-1 flex flex-col md:flex-row min-h-0 overflow-hidden relative isolate z-0">
        {/* LEFT COLUMN / MOBILE PREVIEW TAB */}
        <main
          className={`flex-1 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y p-3 sm:p-7 pb-20 md:pb-7 ${
            mobileTab === 'preview' ? 'block' : 'hidden md:block'
          }`}
        >
          {/* VIEW 1: Overview (Clean Subcategories Grid OR Direct Photos Preview) */}
          {!inGallery && (
            <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 border-b border-neutral-200 pb-3.5">
                <div className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight leading-snug">
                      {subcategories.length > 0 ? `${category.name} Subcategories` : category.name}
                    </h2>
                    <span className="sm:hidden text-[11px] font-semibold px-2.5 py-1 rounded-full bg-neutral-100 text-neutral-700 border border-neutral-200 whitespace-nowrap shrink-0">
                      {category.totalItems || 0} items
                    </span>
                  </div>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                    {subcategories.length > 0
                      ? 'Tap Edit to rename or change cover, or Gallery to manage product photos.'
                      : 'Manage direct gallery photos below or tap + Add Sub to create subcategories.'}
                  </p>
                </div>
                <div className="hidden sm:inline-flex items-center text-xs font-semibold px-3 py-1.5 rounded-lg bg-neutral-100 text-neutral-700 border border-neutral-200 whitespace-nowrap shrink-0">
                  Total Items: {category.totalItems || 0}
                </div>
              </div>

              {/* Subcategories Grid (when collection has subcategories) */}
              {subcategories.length > 0 ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
                  {subcategories.map((sub) => {
                    const isSelected = selectedSubcategory?.slug === sub.slug
                    const count = sub.images?.length ?? sub.itemCount ?? 0

                    return (
                      <div
                        key={sub.slug}
                        onClick={() => selectSubcategoryForEditing(sub)}
                        className={`group cursor-pointer rounded-xl overflow-hidden bg-white border transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-[#195799] ring-2 ring-[#195799]/20 shadow-md'
                            : 'border-neutral-200 hover:border-neutral-300 hover:shadow-sm'
                        }`}
                      >
                        <div className="relative aspect-4/5 bg-neutral-100 overflow-hidden">
                          <img
                            src={sub.coverImage || '/images/categories/cat-premium-earrings.jpg'}
                            alt={sub.name}
                            className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-300"
                          />
                          {isSelected && (
                            <div className="absolute top-2 right-2 px-2 py-0.5 rounded-md bg-[#195799] text-white text-[10px] font-semibold flex items-center gap-1 shadow-xs">
                              <Check className="w-3 h-3" />
                              <span>Editing</span>
                            </div>
                          )}
                        </div>

                        <div className="p-2.5 sm:p-3 bg-white border-t border-neutral-100 flex flex-col gap-2">
                          <div className="flex items-center justify-between gap-1.5">
                            <h3 className="text-[12.5px] sm:text-xs font-bold text-neutral-900 truncate">
                              {sub.name}
                            </h3>
                            <span className="text-[10.5px] font-medium text-neutral-500 whitespace-nowrap shrink-0">
                              {count}
                            </span>
                          </div>
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                selectSubcategoryForEditing(sub)
                                selectMobileTab('edit')
                              }}
                              className="md:hidden py-1.5 px-2.5 rounded-lg border border-neutral-300 bg-neutral-50 hover:bg-neutral-100 text-neutral-700 text-[11px] font-semibold shrink-0 transition-colors cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                enterSubGallery(sub)
                              }}
                              className="flex-1 py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg bg-[#195799] hover:bg-[#124378] text-white text-[11px] sm:text-xs font-semibold flex items-center justify-center gap-1 shadow-xs transition-colors cursor-pointer whitespace-nowrap"
                            >
                              <span>Gallery</span>
                              <ArrowRight className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white shrink-0" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )
                  })}

                  {/* Add New Subcategory Tile */}
                  <button
                    type="button"
                    onClick={jumpToCreateSubcategory}
                    className="rounded-xl border-2 border-dashed border-neutral-300 hover:border-[#195799] bg-white/70 hover:bg-[#195799]/5 p-4 flex flex-col items-center justify-center text-center gap-2 min-h-[200px] transition-colors cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-[#195799]/10 text-[#195799] flex items-center justify-center">
                      <Plus className="w-5 h-5" />
                    </div>
                    <span className="text-xs font-bold text-neutral-900">Add New Subcategory</span>
                    <span className="text-[11px] text-neutral-500">Create gallery folder</span>
                  </button>
                </div>
              ) : directImages.length > 0 ? (
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-neutral-600">
                      {directImages.length} Direct Photos
                    </span>
                    <button
                      type="button"
                      onClick={() => enterDirectGallery('edit')}
                      className="px-3 py-1.5 rounded-lg bg-[#195799] text-white text-xs font-semibold cursor-pointer"
                    >
                      Manage / Upload Photos →
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-3.5">
                    {directImages.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => enterDirectGallery()}
                        className="group cursor-pointer bg-white rounded-xl border border-neutral-200 hover:border-[#195799] overflow-hidden flex flex-col justify-between transition-all"
                      >
                        <div className="relative aspect-square bg-[#F7F4EE] overflow-hidden">
                          <img
                            src={item.src}
                            alt={item.code}
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-200"
                          />
                        </div>
                        <div className="px-2.5 py-2 bg-white border-t border-neutral-100">
                          <p className="font-mono font-bold text-[11.5px] sm:text-xs text-neutral-900 truncate">
                            {item.code}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-white rounded-2xl border border-dashed border-neutral-300 p-6 sm:p-8 text-center space-y-3">
                  <ImageIcon className="w-9 h-9 text-neutral-300 mx-auto" />
                  <h3 className="text-sm font-bold text-neutral-900">
                    {category.name} has no photos or subcategories yet
                  </h3>
                  <p className="text-xs text-neutral-500 max-w-md mx-auto">
                    Open the Edit tab to upload direct photos or scroll down to create your first subcategory.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* VIEW 2: Product Gallery (Subcategory OR Direct Category Gallery) */}
          {inGallery && (
            <div className="max-w-6xl mx-auto space-y-4 sm:space-y-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 border-b border-neutral-200 pb-3.5">
                <div className="min-w-0">
                  <h2 className="text-lg sm:text-xl font-bold text-neutral-900 tracking-tight flex flex-wrap items-baseline gap-2">
                    <span className="truncate">{galleryTitle}</span>
                    <span className="text-xs font-medium text-neutral-500 whitespace-nowrap">
                      ({galleryImages.length} Photos)
                    </span>
                  </h2>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                    Wholesale product codes and catalog photos. Sort below or tap any item to edit.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {galleryImages.length > 1 && (
                    <div className="flex items-center gap-1.5 bg-white border border-neutral-300 rounded-lg px-2 py-1 shadow-2xs">
                      <ArrowUpDown className="w-3.5 h-3.5 text-[#195799] shrink-0" />
                      <label htmlFor="gallery-sort-select" className="text-[11px] font-semibold text-neutral-500 shrink-0">
                        Sort:
                      </label>
                      <select
                        id="gallery-sort-select"
                        aria-label="Sort gallery items"
                        disabled={sortingGallery}
                        value={gallerySortBy}
                        onChange={(e) =>
                          handleSortGallery('sort', e.target.value as GallerySortMode)
                        }
                        className="bg-transparent text-base md:text-xs font-semibold text-neutral-800 focus:outline-hidden cursor-pointer disabled:opacity-50"
                      >
                        {GALLERY_SORT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={sortingGallery}
                        onClick={() => handleSortGallery('reverse')}
                        title="Reverse current order"
                        className="ml-0.5 px-1.5 py-0.5 rounded border border-neutral-200 bg-neutral-50 hover:bg-neutral-100 text-[11px] font-semibold text-neutral-700 cursor-pointer disabled:opacity-50"
                      >
                        {sortingGallery ? '...' : 'Flip'}
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => exitGallery(false)}
                    className="hidden md:inline-flex px-3 py-1.5 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-neutral-700 text-xs font-medium items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>All {category.name}</span>
                  </button>
                </div>
              </div>

              {galleryImages.length === 0 ? (
                <div className="py-16 sm:py-20 text-center bg-white rounded-2xl border border-dashed border-neutral-300 p-6 sm:p-8 space-y-3">
                  <ImageIcon className="w-10 h-10 text-neutral-300 mx-auto" />
                  <h3 className="text-sm font-semibold text-neutral-800">No photos in {galleryTitle} yet</h3>
                  <p className="text-xs text-neutral-500">
                    Tap Upload or Edit to add jewellery photos in bulk.
                  </p>
                  <button
                    type="button"
                    onClick={() => selectMobileTab('edit')}
                    className="md:hidden inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#195799] text-white text-xs font-semibold"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    <span>Upload Photos Now</span>
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-3.5">
                  {galleryImages.map((item, imgIdx) => {
                    const isSelected = selectedProduct?.id === item.id

                    return (
                      <div
                        key={`${resolvedSlug}-${activeSubcategory?.slug || 'direct'}-${item.id}-${imgIdx}`}
                        onClick={() => selectProductForEditing(item)}
                        className={`group cursor-pointer bg-white rounded-xl border overflow-hidden transition-all flex flex-col justify-between ${
                          isSelected
                            ? 'border-[#195799] ring-2 ring-[#195799]/20 shadow-md'
                            : 'border-neutral-200 hover:border-neutral-300 hover:shadow-xs'
                        }`}
                      >
                        <div className="relative aspect-square bg-[#F7F4EE] overflow-hidden">
                          <img
                            src={item.src}
                            alt={item.code}
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-200"
                          />
                          {isSelected && (
                            <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded bg-[#195799] text-white text-[9px] font-medium shadow-xs">
                              Selected
                            </div>
                          )}
                        </div>

                        <div className="px-2.5 py-2 bg-white border-t border-neutral-100 flex items-center justify-between gap-1.5">
                          <p className="font-mono font-bold text-[11.5px] sm:text-xs text-neutral-900 truncate" title={item.code}>
                            {item.code}
                          </p>
                          {confirmDeleteProdId === item.id ? (
                            <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                              <button
                                type="button"
                                onClick={() => handleDeleteProduct(item.id, item.code)}
                                className="px-1.5 py-0.5 rounded bg-red-600 text-white text-[10px] font-bold cursor-pointer"
                              >
                                Delete
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteProdId(null)}
                                className="px-1.5 py-0.5 rounded bg-neutral-100 text-neutral-600 text-[10px] font-semibold cursor-pointer"
                              >
                                No
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation()
                                setConfirmDeleteProdId(item.id)
                              }}
                              className="p-1 rounded-md text-neutral-400 hover:text-red-600 hover:bg-red-50 active:text-red-600 transition-colors shrink-0 cursor-pointer"
                              title="Delete photo"
                              aria-label={`Delete ${item.code}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          )}
        </main>

        {/* MOBILE SECTIONS TAB */}
        {mobileTab === 'sections' && (
          <div className="md:hidden flex-1 overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y bg-white p-3.5 pb-16 space-y-3">
            {!inGallery ? (
              <>
                <div className="border-b border-neutral-200 pb-2.5 flex items-center justify-between gap-2">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">
                      {category.name} ({subcategories.length} Subcategories)
                    </h2>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Add subcategories, edit details, or open galleries
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={jumpToCreateSubcategory}
                    className="px-2.5 py-1.5 rounded-lg bg-[#195799] text-white text-[11px] font-semibold shrink-0"
                  >
                    + New Sub
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => enterDirectGallery('preview')}
                  className="w-full p-3 rounded-xl border border-[#195799]/30 bg-[#195799]/5 text-left flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-[#195799]">
                      Direct Page Gallery ({directImages.length} Photos)
                    </p>
                    <p className="text-[11px] text-neutral-600">
                      Manage photos directly under {category.name}
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#195799]" />
                </button>

                <div className="space-y-2">
                  {subcategories.map((sub) => {
                    const isSelected = selectedSubcategory?.slug === sub.slug
                    return (
                      <div
                        key={sub.slug}
                        className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 ${
                          isSelected
                            ? 'border-[#195799] bg-[#195799]/5'
                            : 'border-neutral-200 bg-white'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            selectSubcategoryForEditing(sub)
                            selectMobileTab('edit')
                          }}
                          className="flex items-center gap-2.5 min-w-0 flex-1 text-left"
                        >
                          <img
                            src={sub.coverImage || '/images/categories/cat-premium-earrings.jpg'}
                            alt={sub.name}
                            className="w-10 h-10 rounded-lg object-cover border border-neutral-200 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-neutral-900 truncate">{sub.name}</p>
                            <p className="text-[10.5px] text-neutral-500">
                              {sub.images?.length ?? sub.itemCount ?? 0} items · Tap to edit
                            </p>
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() => enterSubGallery(sub, 'preview')}
                          className="px-2.5 py-1.5 rounded-lg bg-[#195799] text-white text-[11px] font-semibold shrink-0"
                        >
                          Gallery &rarr;
                        </button>
                      </div>
                    )
                  })}
                </div>
              </>
            ) : (
              <>
                <div className="border-b border-neutral-200 pb-2.5 flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-bold text-neutral-900">{galleryTitle}</h2>
                    <p className="text-[11px] text-neutral-500">{galleryImages.length} product photos</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => exitGallery(false)}
                    className="px-2.5 py-1 rounded-lg bg-neutral-100 text-neutral-700 text-xs font-semibold"
                  >
                    Back
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => selectMobileTab('edit')}
                  className="w-full p-3.5 rounded-xl border border-[#195799]/30 bg-[#195799]/5 text-left flex items-center justify-between"
                >
                  <div>
                    <p className="text-xs font-bold text-[#195799]">Upload or Manage Photos</p>
                    <p className="text-[11px] text-neutral-600">
                      Add multiple designs or clear gallery photos
                    </p>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#195799]" />
                </button>
              </>
            )}
          </div>
        )}

        {/* RIGHT COLUMN / MOBILE EDIT TAB: Persistent Inspector */}
        <aside
          className={`w-full md:w-[340px] shrink-0 md:border-l border-neutral-200 bg-white flex flex-col overflow-y-auto overflow-x-hidden overscroll-contain touch-pan-y pb-20 md:pb-4 ${
            mobileTab === 'edit' ? 'flex-1 md:flex-initial flex' : 'hidden md:flex'
          }`}
        >
          <div className="p-4 border-b border-neutral-200 bg-neutral-50/70 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-neutral-700">
              {inGallery
                ? 'Gallery & Upload Panel'
                : selectedSubcategory
                ? 'Subcategory Details'
                : `${category.name} Editor`}
            </span>
            {inGallery && (
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-neutral-200 text-neutral-700">
                {galleryImages.length} items
              </span>
            )}
          </div>

          <div className="p-4 space-y-6 flex-1">
            {/* PANEL STATE 1: Single Scrollable Overview Inspector (Edit Subcategory + Direct Gallery + Add New Subcategory) */}
            {!inGallery && (
              <div className="space-y-6">
                {selectedSubcategory && (
                  <div className="space-y-5">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                        Selected Subcategory
                      </span>
                      <h3 className="text-sm font-bold text-neutral-900 mt-0.5">
                        {selectedSubcategory.name}
                      </h3>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        Subcategory Title
                      </label>
                      <input
                        type="text"
                        value={subNameInput}
                        onChange={(e) => setSubNameInput(e.target.value)}
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-base md:text-xs font-medium text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799]"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1">
                        Description / Subtitle
                      </label>
                      <textarea
                        rows={2}
                        value={subDescInput}
                        onChange={(e) => setSubDescInput(e.target.value)}
                        placeholder="Brief description of this collection..."
                        className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-base md:text-xs font-normal text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799] resize-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                        Cover Image
                      </label>
                      <div className="flex items-center gap-3 mb-2">
                        {subImageInput ? (
                          <img
                            src={subImageInput}
                            alt="cover preview"
                            className="w-14 h-14 rounded-lg object-cover border border-neutral-200 shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-400 shrink-0">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                        <div className="flex-1">
                          <button
                            type="button"
                            onClick={() => coverInputRef.current?.click()}
                            className="w-full py-1.5 px-3 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                          >
                            <Upload className="w-3.5 h-3.5 text-neutral-500" />
                            <span>Upload New Cover</span>
                          </button>
                          <input
                            ref={coverInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => handleCoverUpload(e, 'sub')}
                          />
                        </div>
                      </div>
                      <input
                        type="text"
                        value={subImageInput}
                        onChange={(e) => setSubImageInput(e.target.value)}
                        placeholder="/images/categories/..."
                        className="w-full px-2.5 py-1.5 border border-neutral-200 rounded-md text-base md:text-[11px] text-neutral-600 font-mono"
                      />
                    </div>

                    {(subNameInput !== selectedSubcategory.name ||
                      subDescInput !== (selectedSubcategory.description || '') ||
                      subImageInput !== (selectedSubcategory.coverImage || '')) && (
                      <p className="text-[11px] font-semibold text-amber-700 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 text-center">
                        Unsaved changes — tap Save below
                      </p>
                    )}

                    <button
                      type="button"
                      disabled={savingSub}
                      onClick={handleSaveSubcategory}
                      className="w-full py-2 px-3 rounded-lg bg-[#195799] hover:bg-[#124378] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                    >
                      {savingSub ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                      <span>Save Subcategory Details</span>
                    </button>

                    <div className="pt-4 border-t border-neutral-200">
                      <button
                        type="button"
                        onClick={() => enterSubGallery(selectedSubcategory, 'preview')}
                        className="w-full py-2.5 px-3 rounded-lg bg-neutral-900 hover:bg-black text-white text-xs font-semibold flex items-center justify-center gap-2 shadow-xs transition-colors cursor-pointer"
                      >
                        <FolderOpen className="w-4 h-4 text-amber-400" />
                        <span>Enter &amp; Edit Product Gallery →</span>
                      </button>
                      <p className="text-[11px] text-neutral-400 text-center mt-1.5">
                        Upload photos, delete items or clear all gallery images.
                      </p>
                    </div>

                    {/* Quick subcategory switcher list with search filter */}
                    <div className="pt-4 border-t border-neutral-200">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400 block mb-2">
                        All Subcategories ({subcategories.length})
                      </span>
                      {subcategories.length > 5 && (
                        <input
                          type="text"
                          value={subFilter}
                          onChange={(e) => setSubFilter(e.target.value)}
                          placeholder="Search subcategories..."
                          className="w-full mb-2 px-2.5 py-1.5 rounded-lg border border-neutral-200 bg-neutral-50 text-base md:text-xs text-neutral-800 focus:outline-hidden focus:border-[#195799]"
                        />
                      )}
                      <div className="space-y-1 max-h-48 overflow-y-auto pr-1">
                        {subcategories
                          .filter((s) =>
                            !subFilter.trim()
                              ? true
                              : s.name.toLowerCase().includes(subFilter.trim().toLowerCase())
                          )
                          .map((s) => (
                            <button
                              key={s.slug}
                              onClick={() => selectSubcategoryForEditing(s)}
                              className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs flex items-center justify-between transition-colors ${
                                selectedSubcategory.slug === s.slug
                                  ? 'bg-[#195799]/10 text-[#195799] font-bold'
                                  : 'hover:bg-neutral-100 text-neutral-700 font-normal'
                              }`}
                            >
                              <span className="truncate">{s.name}</span>
                              <span className="font-mono text-[10px] text-neutral-400">
                                {s.images?.length ?? s.itemCount ?? 0}
                              </span>
                            </button>
                          ))}
                      </div>
                    </div>

                    {/* Remove Subcategory */}
                    <div className="pt-4 border-t border-neutral-200">
                      {!confirmDeleteSubOpen ? (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteSubOpen(true)}
                          className="w-full py-2 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Remove Subcategory</span>
                        </button>
                      ) : (
                        <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2">
                          <p className="text-xs text-red-800 font-medium">
                            Delete subcategory &ldquo;{selectedSubcategory.name}&rdquo; and its photos?
                          </p>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              disabled={deletingSub}
                              onClick={handleDeleteSubcategory}
                              className="flex-1 py-1.5 px-2 rounded-lg bg-red-600 text-white text-xs font-bold"
                            >
                              {deletingSub ? 'Removing...' : 'Yes, Remove'}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteSubOpen(false)}
                              className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-neutral-700 text-xs font-medium"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {subcategories.length === 0 && (
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => enterDirectGallery('edit')}
                      className="w-full py-2.5 px-3 rounded-lg bg-neutral-900 hover:bg-black text-white text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <FolderOpen className="w-4 h-4 text-amber-400" />
                      <span>Upload / Manage Direct Photos ({directImages.length}) →</span>
                    </button>
                  </div>
                )}

                {/* Inline Create New Subcategory Section (Same Scrollable Edit Page) */}
                <div ref={createSubSectionRef} className="pt-5 border-t border-neutral-200 space-y-4">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-[#195799]">
                      Add to {category.name}
                    </span>
                    <h3 className="text-sm font-bold text-neutral-900 mt-0.5">
                      Add New Subcategory
                    </h3>
                    <p className="text-[11px] text-neutral-500 mt-0.5">
                      Create a new sub-level category and upload its own jewellery gallery.
                    </p>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Subcategory Name *
                    </label>
                    <input
                      type="text"
                      value={newSubName}
                      onChange={(e) => setNewSubName(e.target.value)}
                      placeholder="e.g. Bridal Gold Mangalsutra"
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-base md:text-xs font-medium text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Subtitle / Description
                    </label>
                    <textarea
                      rows={2}
                      value={newSubDesc}
                      onChange={(e) => setNewSubDesc(e.target.value)}
                      placeholder="Optional short description..."
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-base md:text-xs font-normal text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799] resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      Cover Image (Optional)
                    </label>
                    <div className="flex items-center gap-3">
                      {newSubCover ? (
                        <img
                          src={newSubCover}
                          alt="new subcategory cover"
                          className="w-12 h-12 rounded-lg object-cover border border-neutral-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-400 shrink-0">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => newSubCoverInputRef.current?.click()}
                        className="flex-1 py-1.5 px-3 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Upload Cover</span>
                      </button>
                      <input
                        ref={newSubCoverInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleCoverUpload(e, 'new-sub')}
                      />
                    </div>
                  </div>

                  <div className="space-y-2 pt-1">
                    <button
                      type="button"
                      disabled={creatingSub}
                      onClick={() => handleCreateSubcategory(true)}
                      className="w-full py-2.5 px-3 rounded-lg bg-[#195799] hover:bg-[#124378] disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-xs cursor-pointer"
                    >
                      {creatingSub ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Plus className="w-3.5 h-3.5" />
                      )}
                      <span>Create &amp; Open Gallery →</span>
                    </button>

                    <button
                      type="button"
                      disabled={creatingSub}
                      onClick={() => handleCreateSubcategory(false)}
                      className="w-full py-2 px-3 rounded-lg border border-neutral-300 hover:bg-neutral-50 disabled:opacity-50 text-neutral-700 text-xs font-semibold cursor-pointer"
                    >
                      Create Subcategory Only
                    </button>
                  </div>
                </div>

                {/* Top-Level Collection Page Settings & Delete */}
                <div className="pt-5 border-t border-neutral-200 space-y-3">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-neutral-400">
                      Collection Page Settings
                    </span>
                    <h3 className="text-sm font-bold text-neutral-900 mt-0.5">{category.name}</h3>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Collection Title
                    </label>
                    <input
                      type="text"
                      value={catNameInput}
                      onChange={(e) => setCatNameInput(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-base md:text-xs font-medium text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1">
                      Collection Description
                    </label>
                    <textarea
                      rows={2}
                      value={catDescInput}
                      onChange={(e) => setCatDescInput(e.target.value)}
                      className="w-full px-3 py-2 border border-neutral-300 rounded-lg text-base md:text-xs font-normal text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799] resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-neutral-700 mb-1.5">
                      Collection Cover Image
                    </label>
                    <div className="flex items-center gap-3 mb-2">
                      {catCoverInput ? (
                        <img
                          src={catCoverInput}
                          alt="collection cover"
                          className="w-12 h-12 rounded-lg object-cover border border-neutral-200 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-neutral-100 flex items-center justify-center text-neutral-400 shrink-0">
                          <ImageIcon className="w-5 h-5" />
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() => catCoverInputRef.current?.click()}
                        className="flex-1 py-1.5 px-3 rounded-lg border border-neutral-300 hover:bg-neutral-50 text-neutral-700 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5 text-neutral-500" />
                        <span>Upload Cover</span>
                      </button>
                      <input
                        ref={catCoverInputRef}
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleCoverUpload(e, 'cat')}
                      />
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={savingCat}
                    onClick={handleSaveCollection}
                    className="w-full py-2 px-3 rounded-lg bg-neutral-900 hover:bg-black disabled:opacity-50 text-white text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    {savingCat ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Check className="w-3.5 h-3.5" />}
                    <span>Save Collection Info</span>
                  </button>

                  {!confirmDeleteCatOpen ? (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteCatOpen(true)}
                      className="w-full py-2 px-3 rounded-lg border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete Collection Page</span>
                    </button>
                  ) : (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2">
                      <p className="text-xs text-red-800 font-medium">
                        Delete &ldquo;{category.name}&rdquo; and all of its photos/subcategories?
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={deletingCat}
                          onClick={handleDeleteCollection}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-red-600 text-white text-xs font-bold cursor-pointer"
                        >
                          {deletingCat ? 'Deleting...' : 'Yes, Delete'}
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteCatOpen(false)}
                          className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-neutral-700 text-xs font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* PANEL STATE 2: Product Gallery & Bulk Upload */}
            {inGallery && (
              <div className="space-y-6">
                {galleryImages.length > 1 && (
                  <div className="p-3 rounded-xl border border-neutral-200 bg-neutral-50/80 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <label
                        htmlFor="gallery-sort-inspector"
                        className="text-xs font-bold uppercase tracking-wider text-neutral-700 flex items-center gap-1.5"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5 text-[#195799]" />
                        <span>Sort Gallery Items</span>
                      </label>
                      {sortingGallery && <Loader2 className="w-3.5 h-3.5 text-[#195799] animate-spin" />}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        id="gallery-sort-inspector"
                        disabled={sortingGallery}
                        value={gallerySortBy}
                        onChange={(e) =>
                          handleSortGallery('sort', e.target.value as GallerySortMode)
                        }
                        className="flex-1 min-w-0 px-2.5 py-2 rounded-lg border border-neutral-300 bg-white text-base md:text-xs font-semibold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799]"
                      >
                        {GALLERY_SORT_OPTIONS.map((opt) => (
                          <option key={opt.value} value={opt.value}>
                            {opt.label}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        disabled={sortingGallery}
                        onClick={() => handleSortGallery('reverse')}
                        title="Reverse current order"
                        className="px-2.5 py-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 text-neutral-700 text-xs font-semibold shrink-0 cursor-pointer disabled:opacity-50"
                      >
                        Flip
                      </button>
                    </div>
                    <p className="text-[10.5px] text-neutral-500">
                      Applies &amp; saves live display order for this gallery on the website.
                    </p>
                  </div>
                )}

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold uppercase tracking-wider text-neutral-700">
                      Upload Photos
                    </label>
                    <span className="text-[10px] text-neutral-400 font-mono">Multiple allowed</span>
                  </div>

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="cursor-pointer border-2 border-dashed border-neutral-300 hover:border-[#195799] bg-neutral-50 hover:bg-[#195799]/5 rounded-xl p-4 text-center transition-colors"
                  >
                    <Upload className="w-6 h-6 text-neutral-400 mx-auto mb-1.5" />
                    <p className="text-xs font-semibold text-neutral-800">
                      {uploadItems.length > 0 ? `${uploadItems.length} file(s) selected` : 'Choose photos to upload'}
                    </p>
                    <p className="text-[10px] text-neutral-500 mt-0.5">
                      Enter a custom Image Name / Code below, or keep filename code
                    </p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        if (e.target.files) {
                          const picked = Array.from(e.target.files).map((file) => {
                            const defaultTitle = file.name.replace(/\.[^/.]+$/, '').trim()
                            return {
                              file,
                              preview: URL.createObjectURL(file),
                              code: defaultTitle,
                            }
                          })
                          setUploadItems((prev) => [...prev, ...picked])
                          setUploadSuccess(null)
                          if (fileInputRef.current) fileInputRef.current.value = ''
                        }
                      }}
                    />
                  </div>

                  {uploadItems.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="max-h-64 overflow-y-auto space-y-2 pr-0.5">
                        {uploadItems.map((item, idx) => (
                          <div
                            key={`${item.file.name}-${idx}`}
                            className="p-2.5 rounded-xl border border-neutral-200 bg-neutral-50 flex items-center gap-2.5"
                          >
                            <img
                              src={item.preview}
                              alt={item.code || item.file.name}
                              className="w-11 h-11 rounded-lg object-cover border border-neutral-200 shrink-0 bg-white"
                            />
                            <div className="min-w-0 flex-1 space-y-1">
                              <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                                Image Name / Code
                              </label>
                              <input
                                type="text"
                                value={item.code}
                                disabled={isUploading}
                                onChange={(e) => {
                                  const nextVal = e.target.value
                                  setUploadItems((prev) =>
                                    prev.map((entry, entryIdx) =>
                                      entryIdx === idx ? { ...entry, code: nextVal } : entry
                                    )
                                  )
                                }}
                                placeholder="e.g. SB-501 or Gold Jhumka"
                                className="w-full px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-base md:text-xs font-semibold text-neutral-900 focus:outline-hidden focus:ring-2 focus:ring-[#195799]/30 focus:border-[#195799]"
                              />
                            </div>
                            <button
                              type="button"
                              disabled={isUploading}
                              onClick={() => {
                                try {
                                  URL.revokeObjectURL(item.preview)
                                } catch {}
                                setUploadItems((prev) => prev.filter((_, entryIdx) => entryIdx !== idx))
                              }}
                              className="p-1.5 rounded-lg text-neutral-400 hover:text-red-600 hover:bg-red-50 shrink-0 cursor-pointer"
                              title="Remove file"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={clearUploadItems}
                          className="px-3 py-2 rounded-lg border border-neutral-300 hover:bg-neutral-100 text-neutral-600 text-xs font-medium"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={isUploading}
                          onClick={handleDirectBulkUpload}
                          className="flex-1 py-2 px-3 rounded-lg bg-[#195799] hover:bg-[#124378] disabled:opacity-50 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                        >
                          {isUploading ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Uploading...</span>
                            </>
                          ) : (
                            <>
                              <Upload className="w-3.5 h-3.5" />
                              <span>Upload {uploadItems.length} Photo{uploadItems.length > 1 ? 's' : ''} Now</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  )}

                  {uploadSuccess && (
                    <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
                      <Check className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>{uploadSuccess}</span>
                    </div>
                  )}
                </div>

                {selectedProduct && (
                  <div className="pt-4 border-t border-neutral-200 space-y-3">
                    <span className="text-xs font-bold uppercase tracking-wider text-neutral-700 block">
                      Selected Photo
                    </span>
                    <div className="p-3 bg-neutral-50 rounded-xl border border-neutral-200 space-y-2.5">
                      <div className="flex items-center gap-3">
                        <img
                          src={selectedProduct.src}
                          alt={selectedProduct.code}
                          className="w-14 h-14 rounded-lg object-cover border border-neutral-200 shrink-0 bg-white"
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <label className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                            Image Name / Code
                          </label>
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              value={editCodeInput}
                              onChange={(e) => setEditCodeInput(e.target.value)}
                              className="flex-1 min-w-0 px-2.5 py-1.5 rounded-lg border border-neutral-300 bg-white text-base md:text-xs font-semibold text-neutral-900"
                            />
                            <button
                              type="button"
                              disabled={renamingProduct || !editCodeInput.trim() || editCodeInput.trim() === selectedProduct.code}
                              onClick={handleRenameSelectedProduct}
                              className="px-2.5 py-1.5 rounded-lg bg-[#195799] disabled:opacity-40 text-white text-xs font-semibold shrink-0 cursor-pointer"
                            >
                              {renamingProduct ? '...' : 'Save'}
                            </button>
                          </div>
                        </div>
                      </div>
                      <div className="pt-2 border-t border-neutral-200 space-y-2">
                        <span className="block text-[10px] font-bold uppercase tracking-wider text-neutral-500">
                          Reorder Position
                        </span>
                        <div className="grid grid-cols-3 gap-1.5">
                          <button
                            type="button"
                            disabled={sortingGallery || galleryImages[0]?.id === selectedProduct.id}
                            onClick={() => handleSortGallery('move-first', undefined, selectedProduct.id)}
                            className="py-1.5 px-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40 text-neutral-800 text-[11px] font-semibold cursor-pointer"
                          >
                            Move 1st
                          </button>
                          <button
                            type="button"
                            disabled={sortingGallery || galleryImages[0]?.id === selectedProduct.id}
                            onClick={() => handleSortGallery('move-prev', undefined, selectedProduct.id)}
                            className="py-1.5 px-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40 text-neutral-800 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <ArrowLeft className="w-3 h-3" />
                            <span>Earlier</span>
                          </button>
                          <button
                            type="button"
                            disabled={
                              sortingGallery ||
                              galleryImages[galleryImages.length - 1]?.id === selectedProduct.id
                            }
                            onClick={() => handleSortGallery('move-next', undefined, selectedProduct.id)}
                            className="py-1.5 px-2 rounded-lg border border-neutral-300 bg-white hover:bg-neutral-100 disabled:opacity-40 text-neutral-800 text-[11px] font-semibold inline-flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <span>Later</span>
                            <ArrowRight className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                      {confirmDeleteProdId === selectedProduct.id ? (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteProduct(selectedProduct.id, selectedProduct.code)}
                            className="px-2.5 py-1 rounded-md bg-red-600 text-white text-[11px] font-bold cursor-pointer"
                          >
                            Confirm Delete
                          </button>
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteProdId(null)}
                            className="px-2.5 py-1 rounded-md border border-neutral-300 bg-white text-neutral-700 text-[11px] font-semibold cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProdId(selectedProduct.id)}
                          className="text-red-600 hover:text-red-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Delete this photo</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}

                <div className="pt-4 border-t border-neutral-200 space-y-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-neutral-700 block">
                    Manage Gallery
                  </span>

                  {!confirmClearOpen ? (
                    <button
                      type="button"
                      onClick={() => setConfirmClearOpen(true)}
                      className="w-full py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 active:bg-red-800 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all"
                    >
                      <Trash2 className="w-4 h-4 text-white" />
                      <span>Clear All Images in {galleryTitle}</span>
                    </button>
                  ) : (
                    <div className="p-3 rounded-xl bg-red-50 border border-red-200 space-y-2.5">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <p className="text-xs text-red-800 font-medium">
                          Delete all {galleryImages.length} images in &ldquo;{galleryTitle}&rdquo;? This cannot be undone.
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isClearingAll}
                          onClick={handleClearAllGalleryImages}
                          className="flex-1 py-1.5 px-2 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1"
                        >
                          {isClearingAll ? <Loader2 className="w-3 h-3 animate-spin" /> : null}
                          <span>Yes, Clear All</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmClearOpen(false)}
                          className="px-3 py-1.5 rounded-lg border border-neutral-300 bg-white text-neutral-700 text-xs font-medium"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile Bottom 3-Tab Switcher */}
      <nav
        aria-label="Mobile Collection Editor Tabs"
        className="md:hidden relative z-50 shrink-0 w-full bg-[#111215] border-t border-neutral-800 grid grid-cols-3 pb-[env(safe-area-inset-bottom,0px)]"
      >
        <button
          type="button"
          onClick={() => selectMobileTab('preview')}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'preview' ? 'text-amber-400 bg-white/5' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Eye className="w-4 h-4" />
          <span>Preview</span>
        </button>

        <button
          type="button"
          onClick={() => selectMobileTab('sections')}
          className={`h-14 flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'sections' ? 'text-amber-400 bg-white/5' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <Layers className="w-4 h-4" />
          <span>Sections</span>
        </button>

        <button
          type="button"
          onClick={() => selectMobileTab('edit')}
          className={`h-14 relative flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
            mobileTab === 'edit' ? 'text-amber-400 bg-white/5' : 'text-neutral-400 hover:text-white'
          }`}
        >
          <div className="relative">
            <SlidersHorizontal className="w-4 h-4" />
            {(selectedSubcategory || inGallery) && (
              <span className="absolute -top-0.5 -right-1 w-2 h-2 rounded-full bg-[#195799] ring-1 ring-[#111215]" />
            )}
          </div>
          <span>Edit</span>
        </button>
      </nav>
    </div>
  )
}
