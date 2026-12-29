/**
 * Compresses large mobile camera images (> 900 KB) on-device before uploading
 * so single uploads never exceed Vercel Serverless request body limits (4.5 MB).
 */
export async function prepareImageForUpload(file: File): Promise<File> {
  if (!file.type.startsWith('image/') || file.type === 'image/svg+xml' || file.type === 'image/gif') {
    return file
  }
  if (file.size <= 900 * 1024) {
    return file
  }

  try {
    const bitmap = await createImageBitmap(file)
    const maxDim = 1600
    const scale = Math.min(1, maxDim / Math.max(bitmap.width, bitmap.height))
    const targetW = Math.max(1, Math.round(bitmap.width * scale))
    const targetH = Math.max(1, Math.round(bitmap.height * scale))

    const canvas = document.createElement('canvas')
    canvas.width = targetW
    canvas.height = targetH
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      bitmap.close()
      return file
    }

    ctx.drawImage(bitmap, 0, 0, targetW, targetH)
    bitmap.close()

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.85)
    )
    if (!blob || blob.size >= file.size) {
      return file
    }

    const baseName = file.name.replace(/\.[^/.]+$/, '') || 'upload'
    return new File([blob], `${baseName}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now(),
    })
  } catch {
    return file
  }
}

export async function fetchWithRetry(
  input: RequestInfo | URL,
  init: RequestInit = {},
  retries = 2
): Promise<Response> {
  let lastError: unknown
  for (let attempt = 0; attempt <= retries; attempt++) {
    try {
      const res = await fetch(input, {
        credentials: 'same-origin',
        cache: 'no-store',
        ...init,
      })
      if (
        res.status === 401 &&
        typeof window !== 'undefined' &&
        typeof input === 'string' &&
        !input.includes('/api/editor/auth')
      ) {
        window.dispatchEvent(new CustomEvent('sb_editor_unauthorized'))
      }
      if ((res.status === 502 || res.status === 503 || res.status === 504) && attempt < retries) {
        await new Promise((r) => setTimeout(r, 350 * (attempt + 1)))
        continue
      }
      return res
    } catch (err) {
      lastError = err
      if (attempt < retries) {
        await new Promise((r) => setTimeout(r, 350 * (attempt + 1)))
        continue
      }
    }
  }
  throw lastError instanceof Error ? lastError : new Error('Network connection failed. Please try again.')
}

export async function parseApiResponse(res: Response): Promise<any> {
  const text = await res.text()
  try {
    return JSON.parse(text)
  } catch {
    return {
      success: false,
      error: res.status === 413
        ? 'File is too large for upload (max 4 MB per upload).'
        : `Server returned status ${res.status}`,
    }
  }
}

/**
 * Groups prepared upload items into HTTP batches staying safely under
 * Vercel's 4.5 MB Serverless Function payload ceiling while cutting catalog rewrites.
 */
export function buildUploadBatches<T extends { file: File }>(
  items: T[],
  maxBytes = 2_600_000,
  maxItemsPerBatch = 4
): T[][] {
  const batches: T[][] = []
  let current: T[] = []
  let currentBytes = 0

  for (const item of items) {
    const size = item.file.size || 0
    if (
      current.length > 0 &&
      (current.length >= maxItemsPerBatch || currentBytes + size > maxBytes)
    ) {
      batches.push(current)
      current = []
      currentBytes = 0
    }
    current.push(item)
    currentBytes += size
  }

  if (current.length > 0) {
    batches.push(current)
  }
  return batches
}
