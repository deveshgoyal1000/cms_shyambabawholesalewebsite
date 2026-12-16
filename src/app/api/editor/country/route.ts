import { NextRequest, NextResponse } from 'next/server'
import { put, list } from '@vercel/blob'
import fs from 'fs'
import path from 'path'
import { getCountryBySlug, internationalCountries } from '@/data/internationalCountries'
import { getEditorSessionFromRequest, unauthorizedEditorResponse } from '@/lib/editorAuth'

const overridesFilePath = path.join(process.cwd(), 'src', 'data', 'countryOverrides.json')

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const slug = searchParams.get('slug')

    if (slug) {
      const countryData = getCountryBySlug(slug)
      return NextResponse.json({ success: true, country: countryData })
    }

    // Return all supported countries
    const countries = Object.keys(internationalCountries).map((key) => getCountryBySlug(key))
    // Filter duplicates by country shortName
    const uniqueMap = new Map()
    for (const c of countries) {
      if (!uniqueMap.has(c.shortName)) {
        uniqueMap.set(c.shortName, c)
      }
    }
    return NextResponse.json({ success: true, countries: Array.from(uniqueMap.values()) })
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
    let currentOverrides: Record<string, any> = {}

    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        const { blobs } = await list({ prefix: 'countryOverrides.json' })
        if (blobs.length > 0) {
          const r = await fetch(`${blobs[0].url}?t=${Date.now()}`, { cache: 'no-store' })
          if (r.ok) currentOverrides = await r.json()
        }
      } catch {}
    }

    if (Object.keys(currentOverrides).length === 0 && fs.existsSync(overridesFilePath)) {
      try {
        const content = fs.readFileSync(overridesFilePath, 'utf-8')
        currentOverrides = JSON.parse(content)
      } catch {
        currentOverrides = {}
      }
    }

    currentOverrides[normalized] = {
      ...(currentOverrides[normalized] || {}),
      ...overrides,
    }

    const jsonString = JSON.stringify(currentOverrides, null, 2)
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      try {
        await put('countryOverrides.json', jsonString, {
          access: 'public',
          addRandomSuffix: false,
          allowOverwrite: true,
          cacheControlMaxAge: 0,
        })
      } catch {}
    }

    try {
      fs.writeFileSync(overridesFilePath, jsonString, 'utf-8')
    } catch {}

    return NextResponse.json({
      success: true,
      message: `Updated settings for ${slug}`,
      country: getCountryBySlug(normalized),
    })
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 })
  }
}
