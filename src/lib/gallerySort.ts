export type GallerySortMode =
  | 'custom'
  | 'newest'
  | 'oldest'
  | 'name-asc'
  | 'name-desc'

export const GALLERY_SORT_OPTIONS: { value: GallerySortMode; label: string }[] = [
  { value: 'custom', label: 'Custom / Default Order' },
  { value: 'newest', label: 'Date Added (Newest First)' },
  { value: 'oldest', label: 'Date Added (Oldest First)' },
  { value: 'name-asc', label: 'Name / Code (A → Z)' },
  { value: 'name-desc', label: 'Name / Code (Z → A)' },
]

export interface SortableGalleryItem {
  id: string
  code: string
  src?: string
  rawFilename?: string
  createdAt?: number | string
}

/**
 * Derive a deterministic numeric order key representing when an item was added:
 * - Explicit `createdAt` timestamp (ms) if present
 * - 13-digit epoch timestamp embedded in `id` or `src` (for CMS uploads)
 * - Trailing `-<seq>` index on seeded catalog IDs (lower than epoch ms so new uploads rank newer)
 */
export function getGalleryItemTimestamp(
  item: SortableGalleryItem,
  fallbackIndex = 0
): number {
  if (typeof item.createdAt === 'number' && Number.isFinite(item.createdAt)) {
    return item.createdAt
  }
  if (typeof item.createdAt === 'string' && item.createdAt.trim()) {
    const parsed = Date.parse(item.createdAt)
    if (!Number.isNaN(parsed)) return parsed
  }

  const combined = `${item.id || ''} ${item.src || ''}`
  const epochMatch = combined.match(/(?:^|[^\d])(1[6-9]\d{11})(?:[^\d]|$)/)
  if (epochMatch) {
    return Number(epochMatch[1])
  }

  const seqMatch = String(item.id || '').match(/-(\d+)$/)
  if (seqMatch) {
    return Number(seqMatch[1])
  }

  return fallbackIndex + 1
}

export function sortGalleryImages<T extends SortableGalleryItem>(
  images: T[],
  mode: GallerySortMode
): T[] {
  if (!Array.isArray(images) || images.length <= 1 || mode === 'custom') {
    return Array.isArray(images) ? [...images] : []
  }

  const decorated = images.map((item, idx) => ({
    item,
    idx,
    ts: getGalleryItemTimestamp(item, idx),
    name: String(item.code || item.rawFilename || item.id || '').trim(),
  }))

  decorated.sort((a, b) => {
    if (mode === 'newest') {
      if (b.ts !== a.ts) return b.ts - a.ts
      return a.idx - b.idx
    }
    if (mode === 'oldest') {
      if (a.ts !== b.ts) return a.ts - b.ts
      return a.idx - b.idx
    }
    const cmp = a.name.localeCompare(b.name, undefined, {
      numeric: true,
      sensitivity: 'base',
    })
    if (cmp !== 0) {
      return mode === 'name-asc' ? cmp : -cmp
    }
    return a.idx - b.idx
  })

  return decorated.map((d) => d.item)
}

export function moveGalleryItem<T extends SortableGalleryItem>(
  images: T[],
  productId: string,
  direction: 'first' | 'prev' | 'next'
): T[] {
  const idx = images.findIndex((item) => item.id === productId)
  if (idx === -1) return [...images]

  const copy = [...images]
  if (direction === 'first') {
    if (idx === 0) return copy
    const [picked] = copy.splice(idx, 1)
    copy.unshift(picked)
    return copy
  }

  const targetIdx = direction === 'prev' ? idx - 1 : idx + 1
  if (targetIdx < 0 || targetIdx >= copy.length) return copy

  const [picked] = copy.splice(idx, 1)
  copy.splice(targetIdx, 0, picked)
  return copy
}

export function isValidGallerySortMode(value: unknown): value is GallerySortMode {
  return (
    value === 'custom' ||
    value === 'newest' ||
    value === 'oldest' ||
    value === 'name-asc' ||
    value === 'name-desc'
  )
}
