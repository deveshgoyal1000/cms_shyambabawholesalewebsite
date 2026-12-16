import { put, list } from '@vercel/blob'
import { readFile, writeFile, mkdir } from 'fs/promises'
import path from 'path'
import type { GalleryReelItem } from '@/components/GallerySection'

export type InstagramConnectionMethod = 'handle' | 'api' | 'token'

export interface StoredInstagramConfig {
  connected: boolean
  handle: string
  profileUrl: string
  connectionMethod: InstagramConnectionMethod
  feedUrl?: string
  accessToken?: string
  lastSyncedAt?: string
}

export interface SafeInstagramConfig {
  connected: boolean
  handle: string
  profileUrl: string
  connectionMethod: InstagramConnectionMethod
  feedUrl: string
  hasSavedToken: boolean
  maskedToken: string
  hasEnvToken: boolean
  lastSyncedAt?: string
}

const localConfigPath = path.join(process.cwd(), 'src', 'data', 'instagram-config.json')

export const DEFAULT_INSTAGRAM_CONFIG: StoredInstagramConfig = {
  connected: true,
  handle: 'shreeshyambabajewellers',
  profileUrl: 'https://www.instagram.com/shreeshyambabajewellers/',
  connectionMethod: 'handle',
  feedUrl: '',
  accessToken: '',
}

export function normalizeInstagramHandle(input: string): string {
  const cleaned = (input || '').trim()
  if (!cleaned) return 'shreeshyambabajewellers'

  const urlMatch = cleaned.match(/instagram\.com\/([^/?#]+)/i)
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1].replace(/^@/, '')
  }
  return cleaned.replace(/^@/, '').replace(/\/+$/, '')
}

export function toSafeInstagramConfig(cfg: StoredInstagramConfig): SafeInstagramConfig {
  const tok = (cfg.accessToken || '').trim()
  const maskedToken =
    tok.length > 8 ? `${tok.slice(0, 4)}••••${tok.slice(-4)}` : tok ? '••••••••' : ''
  return {
    connected: Boolean(cfg.connected),
    handle: cfg.handle || 'shreeshyambabajewellers',
    profileUrl: cfg.profileUrl || 'https://www.instagram.com/shreeshyambabajewellers/',
    connectionMethod: cfg.connectionMethod || 'handle',
    feedUrl: cfg.feedUrl || '',
    hasSavedToken: Boolean(tok),
    maskedToken,
    hasEnvToken: Boolean(process.env.INSTAGRAM_ACCESS_TOKEN),
    lastSyncedAt: cfg.lastSyncedAt,
  }
}

export function validateExternalFeedUrl(rawUrl: string): URL {
  let parsed: URL
  try {
    parsed = new URL(rawUrl.trim())
  } catch {
    throw new Error('Please enter a valid https:// API Feed URL.')
  }

  if (parsed.protocol !== 'https:') {
    throw new Error('Only HTTPS API Feed URLs are allowed.')
  }

  const host = parsed.hostname.toLowerCase()
  if (
    host === 'localhost' ||
    host === '[::1]' ||
    host.endsWith('.local') ||
    host.endsWith('.internal') ||
    /^127\./.test(host) ||
    /^10\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host) ||
    host === '0.0.0.0'
  ) {
    throw new Error('Private or local network URLs are not allowed.')
  }

  return parsed
}

export async function readInstagramConfig(): Promise<StoredInstagramConfig> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { blobs } = await list({ prefix: 'instagram-config.json' })
      if (blobs.length > 0) {
        const res = await fetch(`${blobs[0].url}?t=${Date.now()}`, { cache: 'no-store' })
        if (res.ok) {
          const parsed = await res.json()
          return { ...DEFAULT_INSTAGRAM_CONFIG, ...parsed }
        }
      }
    } catch {}
  }

  try {
    const raw = await readFile(localConfigPath, 'utf-8')
    return { ...DEFAULT_INSTAGRAM_CONFIG, ...JSON.parse(raw) }
  } catch {}

  return DEFAULT_INSTAGRAM_CONFIG
}

export async function writeInstagramConfig(cfg: StoredInstagramConfig): Promise<void> {
  const safePayload: StoredInstagramConfig = {
    connected: Boolean(cfg.connected),
    handle: cfg.handle || 'shreeshyambabajewellers',
    profileUrl: cfg.profileUrl || 'https://www.instagram.com/shreeshyambabajewellers/',
    connectionMethod: cfg.connectionMethod || 'handle',
    feedUrl: (cfg.feedUrl || '').trim(),
    accessToken: (cfg.accessToken || '').trim(),
    lastSyncedAt: cfg.lastSyncedAt || undefined,
  }
  const jsonString = JSON.stringify(safePayload, null, 2)

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await put('instagram-config.json', jsonString, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
        cacheControlMaxAge: 0,
      })
    } catch (err) {
      console.warn('Blob save warning (instagram-config):', err)
    }
  }

  try {
    await mkdir(path.dirname(localConfigPath), { recursive: true })
    await writeFile(localConfigPath, jsonString, 'utf-8')
  } catch {}
}

export async function fetchGraphInstagramMedia(
  token: string,
  useCache = false
): Promise<{ items: GalleryReelItem[]; detectedHandle?: string }> {
  const cleanToken = token.trim()
  const fetchOpts: RequestInit & { next?: { revalidate: number } } = {
    signal: AbortSignal.timeout(6500),
    ...(useCache ? { next: { revalidate: 900 } } : { cache: 'no-store' }),
  }

  const apiUrl = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=12&access_token=${encodeURIComponent(cleanToken)}`
  const res = await fetch(apiUrl, fetchOpts)
  const json = await res.json()

  if (!res.ok || json.error) {
    throw new Error(json.error?.message || 'Meta Graph API rejected this Access Token.')
  }

  let detectedHandle: string | undefined
  try {
    const profileRes = await fetch(
      `https://graph.instagram.com/me?fields=username&access_token=${encodeURIComponent(cleanToken)}`,
      fetchOpts
    )
    if (profileRes.ok) {
      const profileJson = await profileRes.json()
      if (profileJson?.username) detectedHandle = String(profileJson.username)
    }
  } catch {}

  const listData = Array.isArray(json.data) ? json.data : []
  const items: GalleryReelItem[] = listData.map((m: any) => {
    const rawCaption = typeof m.caption === 'string' ? m.caption.trim() : ''
    const firstLine = rawCaption.split('\n')[0].slice(0, 60) || 'Instagram Showcase'
    const isVideo = m.media_type === 'VIDEO'
    const isCarousel = m.media_type === 'CAROUSEL_ALBUM'

    return {
      title: firstLine,
      postType: isVideo ? 'reel' : isCarousel ? 'carousel' : 'post',
      image: isVideo
        ? m.thumbnail_url || ''
        : m.media_url || '/images/categories/cat-premium-jewellery.jpg',
      videoUrl: isVideo ? m.media_url || '' : '',
      reelUrl: m.permalink || 'https://www.instagram.com/shreeshyambabajewellers/reels/',
      likesCount: typeof m.like_count === 'number' ? m.like_count : 0,
      commentsCount: typeof m.comments_count === 'number' ? m.comments_count : 0,
      postedAt: m.timestamp || undefined,
    }
  })

  return { items, detectedHandle }
}

export async function fetchApiFeedInstagramMedia(
  rawFeedUrl: string,
  useCache = false
): Promise<{ items: GalleryReelItem[]; detectedHandle?: string }> {
  const safeUrl = validateExternalFeedUrl(rawFeedUrl)
  const fetchOpts: RequestInit & { next?: { revalidate: number } } = {
    signal: AbortSignal.timeout(6500),
    ...(useCache ? { next: { revalidate: 900 } } : { cache: 'no-store' }),
  }

  const res = await fetch(safeUrl.toString(), fetchOpts)
  if (!res.ok) {
    throw new Error(`API Feed returned HTTP ${res.status}. Please verify your feed URL.`)
  }

  const json = await res.json()
  const detectedHandle =
    typeof json?.username === 'string' && json.username.trim()
      ? json.username.trim()
      : undefined

  const rawList: any[] = Array.isArray(json)
    ? json
    : Array.isArray(json?.posts)
    ? json.posts
    : Array.isArray(json?.data)
    ? json.data
    : Array.isArray(json?.items)
    ? json.items
    : []

  if (!Array.isArray(rawList)) {
    throw new Error('API Feed response did not contain a posts array.')
  }

  const items: GalleryReelItem[] = rawList.slice(0, 12).map((m: any) => {
    const rawCaption =
      typeof m.prunedCaption === 'string'
        ? m.prunedCaption.trim()
        : typeof m.caption === 'string'
        ? m.caption.trim()
        : typeof m.title === 'string'
        ? m.title.trim()
        : ''
    const firstLine = rawCaption.split('\n')[0].slice(0, 60) || 'Instagram Showcase'
    const mediaType = String(m.mediaType || m.media_type || m.postType || '').toUpperCase()
    const videoSrc = m.videoUrl || (mediaType === 'VIDEO' ? m.mediaUrl || m.media_url : '') || ''
    const isVideo = Boolean(videoSrc) || mediaType === 'VIDEO' || m.isReel === true
    const isCarousel = mediaType === 'CAROUSEL_ALBUM' || mediaType === 'CAROUSEL'
    const imageSrc =
      m.thumbnailUrl ||
      m.thumbnail_url ||
      m.sizes?.medium?.mediaUrl ||
      m.sizes?.small?.mediaUrl ||
      (!isVideo ? m.mediaUrl || m.media_url || m.image : '') ||
      ''

    return {
      title: firstLine,
      postType: isVideo ? 'reel' : isCarousel ? 'carousel' : 'post',
      image: imageSrc || '/images/categories/cat-premium-jewellery.jpg',
      videoUrl: videoSrc,
      reelUrl: m.permalink || m.reelUrl || 'https://www.instagram.com/shreeshyambabajewellers/reels/',
      likesCount: typeof m.likeCount === 'number' ? m.likeCount : typeof m.like_count === 'number' ? m.like_count : 0,
      commentsCount:
        typeof m.commentsCount === 'number'
          ? m.commentsCount
          : typeof m.comments_count === 'number'
          ? m.comments_count
          : 0,
      postedAt: m.timestamp || m.postedAt || undefined,
    }
  })

  return { items, detectedHandle }
}

/**
 * Fetches live Instagram media items for the public homepage if the client configured
 * either an API Feed URL or Meta Access Token in CMS; falls back safely to null otherwise.
 */
export async function getLiveInstagramGalleryItems(): Promise<{
  items: GalleryReelItem[]
  handle?: string
} | null> {
  try {
    const cfg = await readInstagramConfig()
    if (!cfg.connected) return null

    if (cfg.connectionMethod === 'api' && cfg.feedUrl) {
      const { items, detectedHandle } = await fetchApiFeedInstagramMedia(cfg.feedUrl, true)
      if (items.length > 0) {
        return { items: items.slice(0, 6), handle: detectedHandle || cfg.handle }
      }
    }

    const token = (cfg.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim()
    if ((cfg.connectionMethod === 'token' || cfg.accessToken) && token) {
      const { items, detectedHandle } = await fetchGraphInstagramMedia(token, true)
      if (items.length > 0) {
        return { items: items.slice(0, 6), handle: detectedHandle || cfg.handle }
      }
    }
  } catch (err) {
    console.warn('Live Instagram feed fallback:', err)
  }

  return null
}
