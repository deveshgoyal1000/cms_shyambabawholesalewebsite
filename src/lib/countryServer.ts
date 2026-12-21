import fs from 'fs'
import path from 'path'
import { readCmsJson, writeCmsJson, hasCmsDatabase } from '@/lib/cmsStorage'
import {
  CountryWholesaleInfo,
  getCountryBySlug,
  internationalCountries,
} from '@/data/internationalCountries'

const overridesFilePath = path.join(process.cwd(), 'src', 'data', 'countryOverrides.json')

export type CountryOverridesMap = Record<string, Partial<CountryWholesaleInfo>>

export async function readCountryOverrides(): Promise<CountryOverridesMap> {
  const dbOverrides = await readCmsJson<CountryOverridesMap>('country-overrides')
  if (dbOverrides && typeof dbOverrides === 'object') {
    return dbOverrides
  }

  try {
    if (fs.existsSync(overridesFilePath)) {
      const content = fs.readFileSync(overridesFilePath, 'utf-8')
      const parsed = JSON.parse(content)
      if (parsed && typeof parsed === 'object') {
        return parsed
      }
    }
  } catch {}

  return {}
}

export async function writeCountryOverrides(overrides: CountryOverridesMap): Promise<void> {
  const savedToDb = hasCmsDatabase() ? await writeCmsJson('country-overrides', overrides) : false

  let savedToFs = false
  try {
    fs.writeFileSync(overridesFilePath, JSON.stringify(overrides, null, 2), 'utf-8')
    savedToFs = true
  } catch {}

  if (!savedToDb && !savedToFs) {
    throw new Error('Database not configured to persist country changes in production.')
  }
}

export async function getCountryBySlugDynamic(slug: string): Promise<CountryWholesaleInfo> {
  const normalized = slug.toLowerCase().trim()
  const base = getCountryBySlug(normalized)
  const overrides = await readCountryOverrides()
  const override = overrides[normalized]
  return override ? { ...base, ...override } : base
}

export async function getAllCountriesDynamic(): Promise<CountryWholesaleInfo[]> {
  const overrides = await readCountryOverrides()
  const uniqueMap = new Map<string, CountryWholesaleInfo>()
  for (const key of Object.keys(internationalCountries)) {
    const base = internationalCountries[key]
    const override = overrides[key] || overrides[base.slug]
    const merged = override ? { ...base, ...override } : base
    if (!uniqueMap.has(merged.shortName)) {
      uniqueMap.set(merged.shortName, merged)
    }
  }
  return Array.from(uniqueMap.values())
}
