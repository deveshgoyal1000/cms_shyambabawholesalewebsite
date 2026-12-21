import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { writeFile, mkdir } from 'fs/promises'
import path from 'path'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import { writeCmsJson, hasCmsDatabase } from '@/lib/cmsStorage'

export const dynamic = 'force-dynamic'
export const revalidate = 0

const localPuckPath = path.join(process.cwd(), 'src', 'data', 'home-puck.json')

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const body = await request.json()
    const puckData = body.data

    let savedToDb = false
    let savedToFs = false

    if (puckData) {
      const jsonString = JSON.stringify(puckData, null, 2)

      if (hasCmsDatabase()) {
        savedToDb = await writeCmsJson('home-puck', puckData)
      }

      try {
        await mkdir(path.dirname(localPuckPath), { recursive: true })
        await writeFile(localPuckPath, jsonString, 'utf-8')
        savedToFs = true
      } catch {}

      if (!savedToDb && !savedToFs) {
        return NextResponse.json(
          { success: false, error: 'Database not configured — unable to publish live changes.' },
          { status: 500 }
        )
      }
    }

    try {
      revalidatePath('/', 'layout')
      revalidatePath('/collections', 'layout')
      revalidatePath('/international', 'layout')
    } catch {}

    return NextResponse.json({
      success: true,
      url: 'https://shyambabawholesalewebsite.vercel.app',
      message: 'Published to Live Website! Changes are live now.',
    })
  } catch (err: any) {
    console.error('Error in /api/editor/publish:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Publish failed' },
      { status: 500 }
    )
  }
}
