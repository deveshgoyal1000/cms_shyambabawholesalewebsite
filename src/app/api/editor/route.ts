import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { readFile, writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import { readCmsJson, writeCmsJson, hasCmsDatabase } from '@/lib/cmsStorage'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const localFilePath = path.join(process.cwd(), 'src', 'data', 'home-puck.json')

export async function GET() {
  try {
    const dbData = await readCmsJson<any>('home-puck')
    if (dbData && dbData.content?.length > 0) {
      return NextResponse.json(
        { success: true, data: dbData },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      )
    }

    const raw = await readFile(localFilePath, 'utf-8')
    const data = JSON.parse(raw)
    return NextResponse.json(
      { success: true, data },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    )
  } catch {
    return NextResponse.json(
      { success: false, data: null },
      { status: 500, headers: { 'Cache-Control': 'no-store, max-age=0' } }
    )
  }
}

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const body = await request.json()
    const jsonString = JSON.stringify(body, null, 2)

    const savedToDb = hasCmsDatabase() ? await writeCmsJson('home-puck', body) : false

    let savedToFs = false
    try {
      const dir = path.dirname(localFilePath)
      await mkdir(dir, { recursive: true })
      await writeFile(localFilePath, jsonString, 'utf-8')
      savedToFs = true
    } catch {}

    if (!savedToDb && !savedToFs) {
      return NextResponse.json(
        { success: false, error: 'Database not configured to save changes in production.' },
        { status: 500 }
      )
    }

    try {
      revalidatePath('/', 'layout')
    } catch (revErr) {
      console.warn('revalidatePath error:', revErr)
    }

    return NextResponse.json({ success: true })
  } catch (err: any) {
    console.error('Error in /api/editor:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to save' },
      { status: 500 }
    )
  }
}
