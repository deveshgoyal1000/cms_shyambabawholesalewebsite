import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import {
  normalizeInstagramHandle,
  readInstagramConfig,
  writeInstagramConfig,
  toSafeInstagramConfig,
  fetchGraphInstagramMedia,
  fetchApiFeedInstagramMedia,
  type StoredInstagramConfig,
} from '@/lib/instagramFeed'

export const dynamic = 'force-dynamic'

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

export async function GET(request: NextRequest) {
  const cfg = await readInstagramConfig()
  const isAuth = getEditorSessionFromRequest(request).valid
  const safeCfg = toSafeInstagramConfig(cfg)

  // Public callers do not see internal feedUrl/masked token hints
  if (!isAuth) {
    return NextResponse.json({
      success: true,
      config: {
        connected: safeCfg.connected,
        handle: safeCfg.handle,
        profileUrl: safeCfg.profileUrl,
        connectionMethod: safeCfg.connectionMethod,
      },
    })
  }

  return NextResponse.json({
    success: true,
    config: safeCfg,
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
      const nextCfg: StoredInstagramConfig = {
        connected: false,
        handle: '',
        profileUrl: '',
        connectionMethod: 'handle',
        feedUrl: '',
        accessToken: '',
      }
      await writeInstagramConfig(nextCfg)
      try {
        revalidatePath('/', 'layout')
      } catch {}
      return NextResponse.json({ success: true, config: toSafeInstagramConfig(nextCfg) })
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

    if (action === 'syncApi') {
      const current = await readInstagramConfig()
      const feedUrl = (body.feedUrl || current.feedUrl || '').trim()
      if (!feedUrl) {
        return NextResponse.json(
          { success: false, error: 'Please enter a Behold / JSON API Feed URL.' },
          { status: 400 }
        )
      }

      const { items: fetchedItems, detectedHandle } = await fetchApiFeedInstagramMedia(feedUrl, false)
      const resolvedHandle = detectedHandle || current.handle || 'shreeshyambabajewellers'

      const updatedCfg: StoredInstagramConfig = {
        ...current,
        connected: true,
        handle: resolvedHandle,
        profileUrl: `https://www.instagram.com/${resolvedHandle}/`,
        connectionMethod: 'api',
        feedUrl,
        lastSyncedAt: new Date().toISOString(),
      }
      await writeInstagramConfig(updatedCfg)
      try {
        revalidatePath('/', 'layout')
      } catch {}

      return NextResponse.json({
        success: true,
        config: toSafeInstagramConfig(updatedCfg),
        fetchedItems,
      })
    }

    if (action === 'sync') {
      const current = await readInstagramConfig()
      const token = (body.accessToken || current.accessToken || process.env.INSTAGRAM_ACCESS_TOKEN || '').trim()
      if (!token) {
        return NextResponse.json(
          {
            success: false,
            error:
              'Paste a valid Meta Instagram Graph API Access Token (saved securely once entered).',
          },
          { status: 400 }
        )
      }

      const { items: fetchedItems, detectedHandle } = await fetchGraphInstagramMedia(token, false)
      const resolvedHandle = detectedHandle || current.handle || 'shreeshyambabajewellers'

      const updatedCfg: StoredInstagramConfig = {
        ...current,
        connected: true,
        handle: resolvedHandle,
        profileUrl: `https://www.instagram.com/${resolvedHandle}/`,
        connectionMethod: 'token',
        accessToken: token,
        lastSyncedAt: new Date().toISOString(),
      }
      await writeInstagramConfig(updatedCfg)
      try {
        revalidatePath('/', 'layout')
      } catch {}

      return NextResponse.json({
        success: true,
        config: toSafeInstagramConfig(updatedCfg),
        fetchedItems,
      })
    }

    // Default action: 'connect' handle
    const current = await readInstagramConfig()
    const handle = normalizeInstagramHandle(body.handle || '')
    const profileUrl = `https://www.instagram.com/${handle}/`

    const nextCfg: StoredInstagramConfig = {
      ...current,
      connected: true,
      handle,
      profileUrl,
    }
    await writeInstagramConfig(nextCfg)
    try {
      revalidatePath('/', 'layout')
    } catch {}

    return NextResponse.json({
      success: true,
      config: toSafeInstagramConfig(nextCfg),
    })
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || 'Instagram operation failed' },
      { status: 400 }
    )
  }
}
