import { NextRequest, NextResponse } from 'next/server'
import { readCmsMedia } from '@/lib/cmsStorage'

export const dynamic = 'force-dynamic'

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params
    const cleanId = decodeURIComponent(id || '').trim()
    if (!cleanId) {
      return NextResponse.json({ error: 'Missing media id' }, { status: 400 })
    }

    const media = await readCmsMedia(cleanId)
    if (!media) {
      return NextResponse.json({ error: 'Media not found' }, { status: 404 })
    }

    return new NextResponse(new Uint8Array(media.data), {
      status: 200,
      headers: {
        'Content-Type': media.contentType,
        'Content-Length': String(media.data.byteLength),
        'Content-Disposition': `inline; filename="${media.filename.replace(/"/g, '')}"`,
        'Cache-Control': 'public, max-age=31536000, immutable',
      },
    })
  } catch (err: any) {
    console.error('Error serving CMS media:', err)
    return NextResponse.json({ error: 'Failed to load media' }, { status: 500 })
  }
}
