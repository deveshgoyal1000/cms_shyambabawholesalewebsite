import { NextRequest, NextResponse } from 'next/server'
import { revalidatePath } from 'next/cache'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'
import {
  getAllCountriesDynamic,
  getCountryBySlugDynamic,
  readCountryOverrides,
  writeCountryOverrides,
} from '@/lib/countryServer'

export const dynamic = 'force-dynamic'
export const revalidate = 0

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get('slug')

    if (slug) {
      const countryData = await getCountryBySlugDynamic(slug)
      return NextResponse.json(
        { success: true, country: countryData },
        { headers: { 'Cache-Control': 'no-store, max-age=0' } }
      )
    }

    const countries = await getAllCountriesDynamic()
    return NextResponse.json(
      { success: true, countries },
      { headers: { 'Cache-Control': 'no-store, max-age=0' } }
    )
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  if (!getEditorSessionFromRequest(request).valid) {
    return unauthorizedEditorResponse()
  }
  try {
    const body = await request.json()
    const { slug, overrides } = body

    if (!slug || !overrides) {
      return NextResponse.json(
        { success: false, error: 'Missing slug or overrides data' },
        { status: 400 }
      )
    }

    const normalized = slug.toLowerCase().trim()
    const currentOverrides = await readCountryOverrides()

    currentOverrides[normalized] = {
      ...(currentOverrides[normalized] || {}),
      ...overrides,
    }

    await writeCountryOverrides(currentOverrides)

    try {
      revalidatePath('/international', 'layout')
      revalidatePath(`/international/${normalized}`, 'page')
    } catch {}

    return NextResponse.json({
      success: true,
      country: currentOverrides[normalized],
      message: `Saved & published live updates for ${overrides.country || normalized}!`,
    })
  } catch (err: any) {
    console.error('Error saving country overrides:', err)
    return NextResponse.json(
      { success: false, error: err.message || 'Failed to save country overrides' },
      { status: 500 }
    )
  }
}
