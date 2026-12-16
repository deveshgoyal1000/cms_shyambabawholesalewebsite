import { NextRequest, NextResponse } from 'next/server'
import { put, list } from '@vercel/blob'
import { readFile, writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'

export const dynamic = 'force-dynamic'

export interface InstagramConnectionConfig {
  connected: boolean
  handle: string
  profileUrl: string
  hasEnvToken?: boolean
  lastSyncedAt?: string
}

const localConfigPath = path.join(process.cwd(), 'src', 'data', 'instagram-config.json')

const DEFAULT_CONFIG: InstagramConnectionConfig = {
  connected: true,
  handle: 'shreeshyambabajewellers',
  profileUrl: 'https://www.instagram.com/shreeshyambabajewellers/',
}

function normalizeHandle(input: string): string {
  const cleaned = (input || '').trim()
  if (!cleaned) return 'shreeshyambabajewellers'

  // Extract handle from Instagram URL if user pasted a full link
  const urlMatch = cleaned.match(/instagram\.com\/([^/?#]+)/i)
  if (urlMatch && urlMatch[1]) {
    return urlMatch[1].replace(/^@/, '')
  }
  return cleaned.replace(/^@/, '').replace(/\/+$/, '')
}

async function readConfig(): Promise<InstagramConnectionConfig> {
  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      const { blobs } = await list({ prefix: 'instagram-config.json' })
      if (blobs.length > 0) {
        const res = await fetch(`${blobs[0].url}?t=${Date.now()}`, { cache: 'no-store' })
        if (res.ok) {
          const parsed = await res.json()
          return { ...DEFAULT_CONFIG, ...parsed }
        }
      }
    } catch {}
  }

  try {
    const raw = await readFile(localConfigPath, 'utf-8')
    return { ...DEFAULT_CONFIG, ...JSON.parse(raw) }
  } catch {}

  return DEFAULT_CONFIG
}

async function writeConfig(cfg: InstagramConnectionConfig): Promise<void> {
  const safePayload = {
    connected: cfg.connected,
    handle: cfg.handle,
    profileUrl: cfg.profileUrl,
    lastSyncedAt: cfg.lastSyncedAt || null,
  }
  const jsonString = JSON.stringify(safePayload, null, 2)

  if (process.env.BLOB_READ_WRITE_TOKEN) {
    try {
      await put('instagram-config.json', jsonString, {
        access: 'public',
        addRandomSuffix: false,
        allowOverwrite: true,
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

function extractYouTubeId(url: string): string | null {
  const patterns = [
    /youtube\.com\/shorts\/([a-zA-Z0-9_-]{11})/,
    /youtube\.com\/watch\?v=([a-zA-Z0-9_-]{11})/,
    /youtu\.be\/([a-zA-Z0-9_-]{11})/,
  ]
  for (const re of patterns) {
    const m = url.match(re)
    if (m && m[1]) return m[1]
  }
  return null
}

async function fetchGraphInstagramMedia(token: string) {
  const apiUrl = `https://graph.instagram.com/me/media?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count&limit=12&access_token=${encodeURIComponent(token)}`
  const res = await fetch(apiUrl, { cache: 'no-store' })
  const json = await res.json()

  if (!res.ok || json.error) {
    throw new Error(json.error?.message || 'Instagram Graph API rejected the access token')
  }

  const listData = Array.isArray(json.data) ? json.data : []
  return listData.map((m: any) => {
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
}

export async function GET() {
  const cfg = await readConfig()
  return NextResponse.json({
    success: true,
    config: {
      ...cfg,
      hasEnvToken: Boolean(process.env.INSTAGRAM_ACCESS_TOKEN),
    },
  })
}

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const body = await request.json()
    const action = body?.action || 'connect'

    if (action === 'disconnect') {
      const nextCfg: InstagramConnectionConfig = {
        connected: false,
        handle: '',
        profileUrl: '',
      }
      await writeConfig(nextCfg)
      return NextResponse.json({ success: true, config: nextCfg })
    }

    if (action === 'lookupUrl') {
      const url = (body.url || '').trim()
      if (!url) {
        return NextResponse.json({ success: false, error: 'Please paste a URL' }, { status: 400 })
      }

      const ytId = extractYouTubeId(url)
      if (ytId) {
        return NextResponse.json({
          success: true,
          item: {
            title: (body.title || '').trim() || 'YouTube Short Showcase',
            postType: 'short',
            image: `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`,
            videoUrl: '',
            reelUrl: url,
          },
        })
      }

      const isIgReel = /instagram\.com\/reel\//i.test(url)
      const isIgPost = /instagram\.com\/p\//i.test(url)
      const isDirectVideo = /\.(mp4|webm|mov)(\?|$)/i.test(url)

      const resolvedType =
        body.postType ||
        (isIgReel ? 'reel' : isIgPost ? 'post' : isDirectVideo ? 'video' : 'reel')

      return NextResponse.json({
        success: true,
        item: {
          title:
            (body.title || '').trim() ||
            (resolvedType === 'post'
              ? 'New Jewellery Post'
              : resolvedType === 'short'
              ? 'Factory Short Video'
              : resolvedType === 'carousel'
              ? 'Jewellery Collection Carousel'
              : 'New Jewellery Reel'),
          postType: resolvedType,
          image: '/images/categories/cat-premium-jewellery.jpg',
          videoUrl: isDirectVideo ? url : '',
          reelUrl: isDirectVideo ? '' : url,
        },
      })
    }

    if (action === 'sync') {
      const token = (body.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim()
      if (!token) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Paste a valid Instagram Graph API Access Token (or set INSTAGRAM_ACCESS_TOKEN in env) to auto-sync live media.',
          },
          { status: 400 }
        )
      }

      const fetchedItems = await fetchGraphInstagramMedia(token)
      const current = await readConfig()
      const updatedCfg: InstagramConnectionConfig = {
        ...current,
        connected: true,
        lastSyncedAt: new Date().toISOString(),
      }
      await writeConfig(updatedCfg)
      return NextResponse.json({ success: true, config: updatedCfg, fetchedItems })
    }

    // Default action: 'connect'
    const handle = normalizeHandle(body.handle || '')
    const profileUrl = `https://www.instagram.com/${handle}/`
    const token = (body.accessToken || '').trim()

    let fetchedItems: any[] | undefined
    if (token) {
      fetchedItems = await fetchGraphInstagramMedia(token)
    }

    const nextCfg: InstagramConnectionConfig = {
      connected: true,
      handle,
      profileUrl,
      lastSyncedAt: fetchedItems ? new Date().toISOString() : undefined,
    }
    await writeConfig(nextCfg)

    return NextResponse.json({
      success: true,
      config: nextCfg,
      fetchedItems,
    })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Instagram operation failed' },
      { status: 400 }
    )
  }
}
